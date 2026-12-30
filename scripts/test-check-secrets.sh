#!/bin/sh
# Tests scripts/check-secrets.sh in a throwaway repository, with fake values.
# Run: npm run test:secrets
set -eu

here="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

failures=0
ok() { echo "ok    $1"; }
bad() {
  echo "FAIL  $1"
  failures=$((failures + 1))
}

# Starts an empty repository that holds a copy of the check.
new_repo() {
  rm -rf "$work/repo"
  mkdir -p "$work/repo/scripts"
  cd "$work/repo"
  git init -q
  git config user.email "test@example.com"
  git config user.name "Test"
  git config commit.gpgsign false
  cp "$here/scripts/check-secrets.sh" "$here/scripts/check-image-metadata.sh" "$here/scripts/image-metadata.mjs" \
    "$here/scripts/strip-image-metadata.mjs" scripts/
  cp "$here/.gitleaks.toml" .
  # The image check needs sharp; borrow the project's copy.
  ln -s "$here/node_modules" node_modules
  printf 'node_modules\n' > .gitignore
  git add -A
  git commit -q -m "Start"
}

# result <mode>: prints "allowed" or "blocked".
result() {
  if sh scripts/check-secrets.sh "$1" >/dev/null 2>&1; then echo allowed; else echo blocked; fi
}

# expect <blocked|allowed> <description> <path> <content>
# Stages one file, runs the staged check, and takes the file away again.
expect() {
  want="$1"
  what="$2"
  path="$3"
  mkdir -p "$(dirname "$path")"
  printf '%s\n' "$4" > "$path"
  git add -f -- "$path"
  got=$(result staged)
  git rm -q --cached -f -- "$path"
  rm -f -- "$path"
  if [ "$got" = "$want" ]; then ok "$what"; else bad "$what: expected $want, got $got"; fi
}

# expect_mode <blocked|allowed> <mode> <description>
expect_mode() {
  got=$(result "$2")
  if [ "$got" = "$1" ]; then ok "$3"; else bad "$3: expected $1, got $got"; fi
}

# expect_message <mode> <words of the message> <description> [<argument>]
# The check must fail, and for the stated reason.
expect_message() {
  if sh scripts/check-secrets.sh "$1" ${4:+"$4"} > "$work/out" 2>&1; then
    bad "$3: expected blocked, got allowed"
  elif grep -q -- "$2" "$work/out"; then
    ok "$3"
  else
    bad "$3: blocked, but not with the message '$2'"
  fi
}

# make_image <path> <jpeg|png|webp|tiff> <clean|exif|xmp|text|comment>
make_image() {
  node --input-type=module -e '
    import { writeFileSync } from "node:fs";
    import { crc32 } from "node:zlib";
    import sharp from "sharp";
    const [path, format, kind] = process.argv.slice(1);
    let image = sharp({ create: { width: 8, height: 8, channels: 3, background: "#c2321a" } }).toFormat(format);
    if (kind === "exif") image = image.withExif({ IFD0: { Copyright: "Example" } });
    if (kind === "xmp") image = image.withXmp("<x:xmpmeta xmlns:x=\"adobe:ns:meta/\"><rdf:RDF xmlns:rdf=\"http://www.w3.org/1999/02/22-rdf-syntax-ns#\"/></x:xmpmeta>");
    let bytes = await image.toBuffer();
    if (kind === "text") {
      // A tEXt chunk, placed after the PNG header chunk (8 + 25 bytes).
      const body = Buffer.from("tEXtComment\0/home/example/picture.png", "latin1");
      const chunk = Buffer.alloc(body.length + 8);
      chunk.writeUInt32BE(body.length - 4, 0);
      body.copy(chunk, 4);
      chunk.writeUInt32BE(crc32(body), body.length + 4);
      bytes = Buffer.concat([bytes.subarray(0, 33), chunk, bytes.subarray(33)]);
    }
    if (kind === "comment") {
      // A comment segment, placed after the JPEG start marker.
      const words = Buffer.from("/home/example/picture.jpg", "latin1");
      const segment = Buffer.alloc(words.length + 4);
      segment.writeUInt16BE(0xfffe, 0);
      segment.writeUInt16BE(words.length + 2, 2);
      words.copy(segment, 4);
      bytes = Buffer.concat([bytes.subarray(0, 2), segment, bytes.subarray(2)]);
    }
    writeFileSync(path, bytes);
  ' "$1" "$2" "$3"
}

# expect_image <blocked|allowed> <description> <path in the repository> <format> <kind>
expect_image() {
  mkdir -p "$(dirname "$3")"
  make_image "$3" "$4" "$5"
  git add -f -- "$3"
  got=$(result staged)
  git rm -q --cached -f -- "$3"
  rm -f -- "$3"
  if [ "$got" = "$1" ]; then ok "$2"; else bad "$2: expected $1, got $got"; fi
}

# The value is built from short parts, under names that say nothing, so that
# this file itself holds no match.
part_a="q8Zr2LmX0v"
part_b="B7nT4kWc9Y"
part_c="dE6hJ1sAfGpU"
fake="$part_a$part_b$part_c"
with_symbol="Tr0ub4dor&3""$part_a"
eight="aB3""x9!qZ"
# Starts like a shell variable, but is a password.
dollar='$'"uperS3cret-99x!"

echo "# Staged changes: file names"
new_repo
expect blocked "a .env file" ".env" "A=1"
expect blocked "a .env.production file" ".env.production" "A=1"
expect blocked "a .env-production file" ".env-production" "A=1"
expect blocked "a file named '.env local'" ".env local" "A=1"
expect blocked "a .env.pub file" ".env.pub" "A=1"
expect blocked "a prod.env file" "config/prod.env" "A=1"
expect blocked "an upper-case .ENV file" "x/.ENV.local" "A=1"
expect blocked "a .envrc file" ".envrc" "export A=1"
expect blocked "a .dev.vars file" ".dev.vars" "A=1"
expect blocked "a .env file under a folder with a non-ASCII name" "nøgler/.env" "A=1"
expect blocked "a key file under a folder with a non-ASCII name" "nøgler/server.key" "x"
expect blocked "an upper-case PEM file" "certs/server.PEM" "x"
expect blocked "a private SSH key" "keys/id_ed25519_work" "x"
expect blocked "a PuTTY key" "keys/site.ppk" "x"
expect blocked "an .npmrc file" ".npmrc" "registry=https://registry.npmjs.org/"
expect blocked "a .git-credentials file" ".git-credentials" "x"
expect blocked "an AWS credentials file" ".aws/credentials" "x"
expect blocked "a .pypirc file" ".pypirc" "x"
expect blocked "a Terraform variables file" "infra/terraform.tfvars" "x"
expect blocked "a secrets.json file" "config/secrets.json" "{}"
expect blocked "local Claude settings" ".claude/settings.local.json" "{}"
expect blocked "a .gitleaksignore file" "docs/.gitleaksignore" "x"
for name in .netrc .htpasswd config/credentials.json service-account-prod.json cert.p12 cert.pfx \
  app.keystore app.jks vault.kdbx keys/id_rsa keys/id_dsa keys/id_ecdsa config/secrets.yaml config/secret.yml; do
  expect blocked "a file named $name" "$name" "x"
done
printf 'x\n' > notes.txt
git add notes.txt
git commit -q -m "Add notes"
git mv notes.txt .env
expect_message staged "must not be committed" "a tracked file renamed to .env"
git reset -q --hard
expect allowed "the example env file" ".env.example" "API_KEY="
expect allowed "a public SSH key" "keys/id_ed25519.pub" "ssh-ed25519 AAAA example"
expect allowed "a file that only mentions env" "docs/environment.md" "See .env.example"

echo "# Staged changes: contents"
expect blocked "an API key in code" "src/a.ts" "const apiKey = \"$fake\";"
expect blocked "an API key with an inline gitleaks:allow comment" "src/a.ts" "const apiKey = \"$fake\"; // gitleaks:allow"
expect blocked "a passphrase" "src/b.ts" "const passphrase = \"$fake\";"
expect blocked "a password with a symbol in it" "src/b.ts" "const password = \"$with_symbol\";"
expect blocked "a password under a prefixed name" "src/b.ts" "const MYSQL_PWD = \"$fake\";"
expect blocked "a password under a camel-case name" "src/b.ts" "const dbPass = \"$fake\";"
expect blocked "a password that only starts like a placeholder" "src/b.ts" "const pass = \"Password$fake\";"
expect blocked "a password inside a URL" "src/c.ts" "const db = \"postgres://admin:$fake@db.internal:5432/app\";"
expect blocked "a password inside a URL with no user name" "src/c.ts" "const cache = \"redis://:$fake@cache.internal:6379\";"
expect blocked "a password of eight characters" "src/b.ts" "const password = \"$eight\";"
expect blocked "a password in backticks" "src/b.ts" "const password = \`$with_symbol\`;"
expect blocked "a password that starts with a dollar sign" "src/b.ts" "const password = \"$dollar\";"
expect blocked "a password that starts with a dollar sign, inside a URL" "src/c.ts" "const db = \"postgres://admin:$dollar@db.internal:5432/app\";"
printf 'export const title = "hello";\n' > changed.ts
git add changed.ts
git commit -q -m "Add a clean file"
printf 'const apiKey = "%s";\n' "$fake" > changed.ts
git add changed.ts
expect_mode blocked staged "a secret added to a file that is already tracked"
git reset -q --hard
expect allowed "ordinary code" "src/d.ts" "export const title = \"hello\";"
expect allowed "a design token name" "src/e.ts" "const token = \"color-background-primary-strong\";"
expect allowed "a word that ends in pass" "src/e.ts" "const compass = \"north-north-east\";"
expect allowed "a placeholder password" "docs/f.md" "password = \"example-password\""
expect allowed "a placeholder password inside a URL" "docs/f.md" "postgres://user:password@localhost:5432/app"
expect allowed "a placeholder password with digits" "docs/f.md" "password = \"example-password-123\""
expect allowed "a password shown as stars" "docs/f.md" "password = \"********\""
expect allowed "a password shown as a slot" "docs/f.md" "password = \"<your-password>\""
expect allowed "a password taken from a variable" "docs/f.sh" "url=\"postgres://user:\${DB_PASSWORD}@localhost/app\""
expect allowed "a password taken from a mixed-case variable" "docs/f.sh" "url=\"postgres://user:\${dbPassword}@localhost/app\""
expect allowed "a template slot for the password inside a URL" "docs/f.md" "postgres://user:{password}@localhost/app"

echo "# Staged changes: the check cannot be switched off"
printf 'src/a.ts:generic-api-key:1\n' > .gitleaksignore
expect_message staged "gitleaksignore file exists" "an untracked .gitleaksignore file"
rm .gitleaksignore
mkdir "$work/bin"
ln -s "$(command -v git)" "$work/bin/git"
if PATH="$work/bin" /bin/sh scripts/check-secrets.sh staged > "$work/out" 2>&1; then
  bad "gitleaks is missing: expected blocked, got allowed"
elif grep -q "gitleaks is not installed" "$work/out"; then
  ok "gitleaks is missing"
else
  bad "gitleaks is missing: blocked, but not for that reason"
fi

echo "# Commit messages"
printf 'Add the deploy step\n' > "$work/message"
if sh scripts/check-secrets.sh message "$work/message" >/dev/null 2>&1; then ok "an ordinary commit message"; else bad "an ordinary commit message: expected allowed, got blocked"; fi
printf 'Use apiKey = "%s" for the deploy\n' "$fake" > "$work/message"
expect_message message "in the commit message" "a secret in a commit message" "$work/message"
expect_message message "needs the file" "message mode without a file"

echo "# Staged changes: images"
make_image "$work/exif.jpg" jpeg exif
make_image "$work/clean.jpg" jpeg clean
cp "$work/exif.jpg" photo.jpg
git add photo.jpg
expect_mode blocked staged "a photo with EXIF data"
# The trap: the file on disk is cleaned, but the staged copy is not.
cp "$work/clean.jpg" photo.jpg
expect_mode blocked staged "a photo cleaned on disk but not staged again"
git add photo.jpg
expect_mode allowed staged "a photo without metadata"
git rm -q --cached -f photo.jpg
rm -f photo.jpg
expect_image blocked "a photo with EXIF data and an upper-case extension" "art/PHOTO.JPG" jpeg exif
expect_image blocked "a WebP image with EXIF data" "art/photo.webp" webp exif
expect_image blocked "a photo with XMP data" "art/photo.jpg" jpeg xmp
expect_image blocked "a photo with a comment segment" "art/photo.jpg" jpeg comment
expect_image blocked "a PNG with a text chunk" "art/shot.png" png text
expect_image allowed "a PNG without metadata" "art/shot.png" png clean
expect_image allowed "a WebP image without metadata" "art/photo.webp" webp clean
expect_image blocked "a TIFF, which cannot be checked" "art/scan.tiff" tiff clean
cp "$work/exif.jpg" photo.jpg
node scripts/strip-image-metadata.mjs photo.jpg >/dev/null
git add photo.jpg
expect_mode allowed staged "a photo after the strip script"
git rm -q --cached -f photo.jpg
make_image photo.jpg jpeg comment
node scripts/strip-image-metadata.mjs photo.jpg >/dev/null
git add photo.jpg
expect_mode allowed staged "a photo with a comment after the strip script"
git rm -q --cached -f photo.jpg
rm -f photo.jpg
cp "$work/exif.jpg" photo.jpg
git add photo.jpg
rm node_modules
expect_message staged "sharp is not installed" "an image when sharp is missing"
ln -s "$here/node_modules" node_modules
git rm -q --cached -f photo.jpg
rm -f photo.jpg
expect blocked "a drawing with editor metadata" "art/logo.svg" '<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" inkscape:export-filename="/home/example/logo.png"><metadata>x</metadata></svg>'
expect blocked "a drawing with a metadata element only" "art/logo.svg" '<svg xmlns="http://www.w3.org/2000/svg"><metadata>x</metadata></svg>'
expect blocked "a drawing with an editor attribute only" "art/logo.svg" '<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" inkscape:export-filename="/home/example/logo.png"/>'
expect allowed "a plain drawing" "art/logo.svg" '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><circle r="1"/></svg>'
expect blocked "an image that cannot be read" "art/broken.png" "not an image"

echo "# History"
new_repo
expect_mode allowed history "a clean history"

printf 'A=1\n' > .env
git add -f .env
git commit -q -m "Add env"
git rm -q .env
git commit -q -m "Remove env"
expect_mode blocked history "a .env file that was committed and later removed"

new_repo
printf 'const apiKey = "%s";\n' "$fake" > a.ts
git add a.ts
git commit -q -m "Add key"
git rm -q a.ts
git commit -q -m "Remove key"
expect_mode blocked history "a secret that was committed and later removed"

new_repo
cp "$work/exif.jpg" photo.jpg
git add photo.jpg
git commit -q -m "Add photo"
cp "$work/clean.jpg" photo.jpg
git add photo.jpg
git commit -q -m "Clean photo"
expect_mode blocked history "a photo with EXIF data in an earlier commit"

new_repo
mkdir -p "nøgler"
printf 'x\n' > "nøgler/server.key"
git add -f "nøgler/server.key"
git commit -q -m "Add key file"
expect_mode blocked history "a key file under a non-ASCII folder, in a commit"

new_repo
printf 'const apiKey = "%s";\n' "$fake" > a.ts
git add a.ts
git stash -q
expect_mode blocked history "a secret that is only in a stash"

new_repo
printf 'export const title = "hello";\n' > a.ts
git add a.ts
git commit -q -m "Add a clean file"
printf 'const apiKey = "%s";\n' "$fake" > a.ts
git stash -q
expect_mode blocked history "a secret in a stashed change that was never staged"
printf 'export const title = "other";\n' > a.ts
git stash -q
expect_mode blocked history "a secret in an older stash"

new_repo
printf 'A=1\n' > .netrc
git stash -q -u
expect_message history "must not be in the git history" "a forbidden file that is only in a stash"
printf 'x\n' > notes.txt
git stash -q -u
expect_message history "must not be in the git history" "a forbidden file that is only in an older stash"

new_repo
main_branch=$(git symbolic-ref --short HEAD)
git checkout -q -b side
printf 'A=1\n' > .env
git add -f .env
git commit -q -m "Add env"
git checkout -q "$main_branch"
expect_message history "must not be in the git history" "a .env file on another branch"

new_repo
main_branch=$(git symbolic-ref --short HEAD)
git checkout -q -b side
cp "$work/exif.jpg" photo.jpg
git add photo.jpg
git commit -q -m "Add photo"
git checkout -q "$main_branch"
expect_message history "hold metadata" "a photo with EXIF data on another branch"

# A secret written while a merge is resolved is in the merge commit only.
new_repo
main_branch=$(git symbolic-ref --short HEAD)
git checkout -q -b side
printf 'one\n' > side.txt
git add side.txt
git commit -q -m "Side"
git checkout -q "$main_branch"
printf 'two\n' > main.txt
git add main.txt
git commit -q -m "Main"
git merge -q --no-ff --no-commit side >/dev/null 2>&1
printf 'const apiKey = "%s";\n' "$fake" > a.ts
git add a.ts
git commit -q -m "Merge side"
expect_mode blocked history "a secret that is only in a merge commit"

new_repo
git commit -q --allow-empty -m "Use apiKey = \"$fake\" for the deploy"
expect_message history "in a commit message" "a secret in the message of a commit"

# git prints no changes for a file it treats as binary.
new_repo
printf '*.json -diff\n' > .gitattributes
mkdir config
printf '{ "apiKey": "%s" }\n' "$fake" > config/app.json
git add .gitattributes config/app.json
git commit -q -m "Add config"
expect_mode blocked history "a secret in a file that git treats as binary"

new_repo
git tag -a shot.png -m "A tag named like an image"
expect_mode allowed history "an annotated tag named like an image"

echo "# Built site"
new_repo
expect_mode blocked dist "a missing dist/"
mkdir dist
printf 'console.log("hello");\n' > dist/app.js
expect_mode allowed dist "a clean dist/"
printf 'const passphrase = "%s";\n' "$fake" > dist/app.js
expect_mode blocked dist "a secret in dist/"
printf 'console.log("hello");\n' > dist/app.js
printf '{}\n' > dist/app.js.map
expect_mode blocked dist "a source map in dist/"
rm dist/app.js.map
printf 'A=1\n' > dist/.env
expect_mode blocked dist "a .env file in dist/"
rm dist/.env
cp "$work/exif.jpg" dist/photo.jpg
expect_mode blocked dist "a photo with EXIF data in dist/"
cp "$work/clean.jpg" dist/photo.jpg
expect_mode allowed dist "a photo without metadata in dist/"

echo "# Usage"
expect_mode blocked nonsense "an unknown mode"

if [ "$failures" -gt 0 ]; then
  echo "$failures test(s) failed." >&2
  exit 1
fi
echo "All secret-check tests passed."
