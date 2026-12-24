#!/bin/sh
# Collects what staging needs into upload/: the Node app in app/, server config beside it. Run after `npm run build`.
set -e
rm -rf upload
mkdir -p upload/app/tmp
cp deploy/staging/.htaccess deploy/staging/robots.txt upload/
cp deploy/staging/app-package.json upload/app/package.json
cp -R build content upload/app/
