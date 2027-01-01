#!/bin/sh
# Why: one place for every secret check, so the git hooks, the npm scripts
# and CI cannot drift apart.
#
# Usage: scripts/check-secrets.sh <mode>
#   staged          what you are about to commit, as it is in the index
#                   (the pre-commit hook)
#   message <file>  the text of a commit message (the commit-msg hook)
#   history         every commit reachable from any branch, tag or stash:
#                   its files, its changes and its message (the pre-push
#                   hook and CI)
#   dist            the built site, which is what the public can download
#
# staged, history and dist check file names, image metadata and contents.
# Tested by scripts/test-check-secrets.sh. Add a case there with each change.
#
# Known limits. The staged check reads what `git diff` prints, so it skips a
# file that git treats as binary (UTF-16 text, or a `-diff` attribute); the
# history check reads those. gitleaks' own defaults skip lock files.
set -eu

mode="${1:-}"
root="$(git rev-parse --show-toplevel)"
cd "$root"
config="$root/.gitleaks.toml"

fail() {
  echo "check-secrets: $1" >&2
  exit 1
}

command -v gitleaks >/dev/null 2>&1 ||
  fail "gitleaks is not installed. See https://github.com/gitleaks/gitleaks#installing (macOS: brew install gitleaks)"

# gitleaks reads this file from the folder it runs in, tracked or not, and
# drops every finding the file names. Exceptions belong in .gitleaks.toml,
# where a reviewer sees them.
[ ! -e .gitleaksignore ] ||
  fail "a .gitleaksignore file exists here. It would switch findings off. Delete it; an exception belongs in .gitleaks.toml."

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# Files that hold secrets by their nature, one pattern a line. gitleaks reads
# content, so an empty or oddly formatted key file could pass it; the name
# is enough here. Matched without regard to case: macOS reads .ENV as .env.
cat > "$tmp/forbidden" <<'PATTERNS'
(^|/)\.env([ ._-][^/]*)?$
\.env$
(^|/)\.envrc$
(^|/)\.dev\.vars$
\.(pem|key|p12|pfx|ppk|keystore|jks|kdbx|tfvars)$
(^|/)id_(rsa|dsa|ecdsa|ed25519)[^/]*$
(^|/)\.npmrc$
(^|/)\.netrc$
(^|/)\.pypirc$
(^|/)\.htpasswd$
(^|/)\.git-credentials$
(^|/)\.aws/credentials$
credentials\.json$
(^|/)secrets?\.(json|ya?ml)$
service-account[^/]*\.json$
(^|/)\.claude/settings\.local\.json$
(^|/)\.gitleaksignore$
PATTERNS
# The documented example file and the public half of an SSH key are safe.
cat > "$tmp/allowed" <<'PATTERNS'
(^|/)\.env\.example$
(^|/)id_[^/]*\.pub$
PATTERNS

# check_names <file with one path a line> <what would happen> <what to do>
check_names() {
  bad=$(grep -Eif "$tmp/forbidden" "$1" | grep -Eivf "$tmp/allowed" | sort -u || true)
  if [ -n "$bad" ]; then
    echo "check-secrets: these files must not be $2:" >&2
    echo "$bad" | sed 's/^/  /' >&2
    echo "$3" >&2
    exit 1
  fi
}

# gitleaks flags shared by every mode. --ignore-gitleaks-allow: a
# "gitleaks:allow" comment in a file must not switch a finding off.
scan() {
  gitleaks "$@" --config "$config" --ignore-gitleaks-allow --redact --no-banner --verbose
}

case "$mode" in
  staged)
    # Why a file and not a pipe: a pipe would hide a failure of git.
    # Why -z: git otherwise wraps a path with a non-ASCII letter in quotes,
    # and the name patterns no longer match.
    git -c core.quotePath=false diff --cached --name-only -z --diff-filter=ACMR > "$tmp/raw" ||
      fail "git could not list the staged files."
    tr '\0' '\n' < "$tmp/raw" > "$tmp/names"
    check_names "$tmp/names" "committed" \
      "Unstage each one (git restore --staged <file>) and add it to .gitignore."
    sh scripts/check-image-metadata.sh index < "$tmp/names" || exit 1
    scan git --pre-commit --staged ||
      fail "gitleaks failed or found a secret in your staged changes. Remove the secret, stage the file again, then commit. False alarm? Add a narrow allowlist to .gitleaks.toml."
    ;;
  message)
    [ -f "${2:-}" ] || fail "message mode needs the file that holds the commit message."
    scan stdin < "$2" ||
      fail "gitleaks failed or found a secret in the commit message. Write the message again without it."
    ;;
  history)
    # --all reaches the newest stash only. The older ones are in its log.
    stashes=$(git stash list --format=%H | tr '\n' ' ' | sed 's/ *$//')
    # Every blob that is still reachable, as "<blob id> <path>": a file that
    # was committed and later deleted is still published. Each blob is listed
    # once, under the first path git meets it at.
    # --filter-provided-objects keeps tags and commits out of the list.
    # shellcheck disable=SC2086 # the ids must split into separate arguments
    git rev-list --all $stashes --objects --filter=object:type=blob --filter-provided-objects > "$tmp/raw" ||
      fail "git could not list the history (git 2.32 or later is needed)."
    grep -E '^[0-9a-f]+ .' "$tmp/raw" > "$tmp/objects" || true
    sed -E 's/^[0-9a-f]+ //' "$tmp/objects" > "$tmp/names"
    check_names "$tmp/names" "in the git history, on any branch or stash" \
      "Find the commits: git log --all --oneline -- <file>. Never pushed? Remove those commits or the stash. Pushed? Stop and tell the owner: what the file held must be rotated first."
    sh scripts/check-image-metadata.sh objects < "$tmp/objects" || exit 1
    # -m: without it git prints no changes for a merge commit, so a secret
    # written while resolving a merge would pass. A stash is a merge too.
    # --text: also read the files that git treats as binary.
    log_opts="--all --full-history -m --text${stashes:+ $stashes}"
    # gitleaks reports no leak when git itself fails, so git is tried first.
    # shellcheck disable=SC2086
    git log $log_opts --format=%H > /dev/null || fail "git could not read the history."
    scan git --log-opts="$log_opts" ||
      fail "gitleaks found a secret in the git history (every branch, tag and stash). Was it never pushed? Remove the commit or stash that holds it. Was it pushed? Stop and tell the owner: the secret must be rotated first. See .claude/skills/security-static-site/reference/secret-leak-response.md"
    # shellcheck disable=SC2086
    git log --all $stashes --format=%B > "$tmp/messages" || fail "git could not read the commit messages."
    scan stdin < "$tmp/messages" ||
      fail "gitleaks found a secret in a commit message. Never pushed? Reword that commit. Pushed? Stop and tell the owner: the secret must be rotated first."
    ;;
  dist)
    [ -d dist ] || fail "dist/ does not exist. Run: npm run build"
    find dist -type f > "$tmp/names" || fail "could not list the files in dist/."
    check_names "$tmp/names" "published" \
      "Find where each one comes from, most likely public/, and remove it there."
    maps=$(grep -E '\.map$' "$tmp/names" || true)
    [ -z "$maps" ] || fail "dist/ holds source maps, which expose source code: $maps"
    sh scripts/check-image-metadata.sh disk < "$tmp/names" || exit 1
    scan dir dist ||
      fail "gitleaks found a secret in the built site."
    ;;
  *)
    fail "unknown mode '$mode'. Use: staged, message <file>, history or dist"
    ;;
esac
