#!/usr/bin/env bash
set -e
npx @vscode/vsce package --out "release/bc-xlf-studio-$(node -p "require('./package.json').version").vsix"
