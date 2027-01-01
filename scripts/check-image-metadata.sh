#!/bin/sh
# Why: a photo can carry where and when it was taken, and on which device,
# and a drawing can carry the path of the folder it was saved in. Committed
# to a public repository, that data is published. This check stops an image
# that still holds EXIF, XMP, IPTC, PNG text, a JPEG comment or editor
# metadata. A TIFF is refused, because its tags cannot be read here.
#
# Not checked: video (a phone video carries a location), PDF (author and
# program names) and an <svg> written inside an .astro file. Look at those
# by hand before you commit one.
#
# Usage: <list> | scripts/check-image-metadata.sh <source>
#   index    the list holds paths; the staged copy of each file is read
#   objects  the list holds "<blob id> <path>" lines; each blob is read
#   disk     the list holds paths; the file on disk is read
#
# The staged copy matters: a commit takes what is in the index, which can
# differ from the file on disk.
set -eu

source="${1:-}"
cd "$(git rev-parse --show-toplevel)"

images=$(grep -Ei '\.(jpe?g|png|webp|avif|tiff?|heic|heif|gif|svg)$' || true)
[ -n "$images" ] || exit 0

# sharp reads the images. Without it the check cannot run, and a check that
# cannot run must not pass in silence.
if [ ! -d node_modules/sharp ]; then
  echo "check-image-metadata: cannot check the images, because sharp is not installed. Run: npm install" >&2
  exit 1
fi

printf '%s\n' "$images" | node scripts/image-metadata.mjs "$source"
