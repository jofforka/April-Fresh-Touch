#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets/studio
root=https://raw.githubusercontent.com/kblood/CharacterCreator/852e48f316b90a0937234886630e4fb4cdfd1f78/output
while read -r name hash; do
  file="assets/studio/$name.glb"
  if [[ ! -f "$file" ]] || [[ "$(git hash-object "$file")" != "$hash" ]]; then
    curl --fail --location --silent --show-error --retry 3 --connect-timeout 15 --max-time 180 "$root/$name.glb" -o "$file.tmp"
    [[ "$(git hash-object "$file.tmp")" = "$hash" ]]
    mv "$file.tmp" "$file"
  fi
  [[ "$(git hash-object "$file")" = "$hash" ]]
done <<'ASSETS'
base_body a5632913dddae4f7f50188e9f8eb273b78d7d1b0
clothing_tshirt ce7966dfd52c4bc6158e1e3b21969e6a63b066da
hair_afro01 e8625c164cfd79a05d0dcdb7a5dcb1e6c57027f9
hair_bob01 8982bedabde11928b18bcedc9084fc77db9ee455
hair_bob02 5ea4a7c8cf49670ff3ec9214b8240fdf72aa144a
hair_braid01 e793d1dc8317e161434e140ef51f68ea1a42f175
hair_long01 3a898bb098bd81ff45b24422890a47320a5d922d
hair_ponytail01 eb86d1319e83feec5c314b4639a8b35fd31d866a
hair_short02 55243e1eb018ca44bd890f9acacb8c874eeb96f8
hair_short04 2be20f473553de135a73c04bcfaaa4b66ccca674
ASSETS
npm install --ignore-scripts --no-save --no-package-lock three@0.170.0 esbuild@0.24.2
./node_modules/.bin/esbuild hair-renderer.mjs --bundle --format=esm --target=safari16.4,chrome105 --minify --legal-comments=inline --outfile=assets/studio/renderer.mjs
cp node_modules/three/LICENSE assets/studio/THREE-LICENSE.txt
test -s assets/studio/renderer.mjs
