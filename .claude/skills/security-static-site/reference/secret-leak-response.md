# When a secret leaks

A secret that reached a public repository is compromised, even if it was there for one minute and even if a later commit removed it. Bots scan public pushes within seconds. Removing it from history does not make it safe again.

An agent that finds a leaked secret stops its task and tells the repository owner at once. Do not print the secret in the report; give the file, the line and the kind of secret. The owner does steps 1 and 2. Do not rewrite history or force-push unless the owner asks for it.

## 1. Rotate first

1. Revoke the secret at the service that issued it. Do this before anything else.
2. Issue a new one. Store it outside the repository.
3. Update the places that use it (CI settings, local `.env`).

## 2. Check for use

1. Read the service's access log for the time the secret was exposed.
2. Look for things you did not do: new keys, new deploys, unknown addresses.
3. If you find any, treat it as a breach of that service and follow its recovery steps.

## 3. Find how far it spread

```sh
npm run secrets
git log --all --oneline -S"<a unique, non-secret part of the string>"
```

Note every commit and branch that holds it, and whether it was pushed. Check open pull requests, forks, issue comments, CI logs and the built site too.

## 4. Remove it

This step changes history, so the owner does it or asks for it in so many words. An agent does not amend, rebase or force-push on its own.

- **Never pushed:** fix the file, then amend or rebase the local commits. Nothing else is needed, but still rotate if the secret left your machine in any other way.
- **Pushed:** remove it from the current files in a normal commit. Then decide with the owner whether to purge history:
  - Purging rewrites commit hashes, breaks open pull requests and needs a force-push. Every clone must be re-cloned.
  - Use `git filter-repo` with a replacement file. Then ask GitHub Support to remove cached views and dangling commits.
  - Forks and clones made before the purge keep the secret. That is why step 1 comes first.
  - If the owner decides to keep the history, `npm run secrets` will fail on the dead secret from then on. For a secret found in a file's contents, the way out is one allowlist in `.gitleaks.toml` that names that commit and that file's path together (`condition = "AND"`), and nothing wider, with a comment that gives the date of the rotation. An allowlist by commit alone would switch off every finding in that commit. This is the only case where a real secret may be allowlisted, and only after it is rotated.
  - A file refused for its name (`.env`, a private key) or an image that holds metadata has no such way out: those two checks do not read `.gitleaks.toml`. Either the history is purged or the check stays red. Do not loosen `scripts/check-secrets.sh` to get past it; tell the owner.

## 5. Stop the same leak

- Add a gitleaks rule if the default rules missed this kind of secret.
- Find out why the hook did not stop it: not installed, skipped, or no rule. Fix that cause.
- Confirm that CI scans the full history, so that a skipped hook is still caught.
- Write a short note for the owner: what leaked, for how long, what was rotated, what changed.

## What not to do

- Do not "fix" a leak with only a new commit that deletes the line.
- Do not add a live secret to an allowlist to make the scanner pass.
- Do not test whether the secret still works.
- Do not copy the secret into chat, an issue or a commit message while you report it.
