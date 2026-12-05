#!/bin/sh
set -eu
cd -- "$(dirname -- "$0")"
if [ ! -f index.html ] || [ ! -f dist/app.js ]; then
  printf '%s\n' 'Impact Lab files are missing. Extract the complete ZIP first.'
  exit 1
fi
open ./index.html
