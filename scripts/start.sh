#!/usr/bin/env bash
set -e

export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [ ! -s "$NVM_DIR/nvm.sh" ]; then
    echo "Cannot find nvm at $NVM_DIR/nvm.sh. Install nvm or set NVM_DIR." >&2
    exit 1
fi

. "$NVM_DIR/nvm.sh" --no-use
nvm use || nvm install
exec pnpm run dev "$@"
