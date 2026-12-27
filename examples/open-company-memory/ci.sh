set -e
[ -n "$MEKO_API_KEY" ] || { echo "MEKO_API_KEY is empty"; exit 1; }
node src/cli.js check
node ci-schema.mjs
