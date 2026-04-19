#!/bin/bash
set -e

if [ -z "$1" ]; then
    echo "Missing version argument"
    exit 1
fi

version=${1#v}
export PANDORA_RELEASE_VERSION=$version

cargo build --release --frozen --target aarch64-apple-darwin
cargo build --release --frozen --target x86_64-apple-darwin

strip target/aarch64-apple-darwin/release/pandora_launcher
strip target/x86_64-apple-darwin/release/pandora_launcher

mkdir -p dist

lipo -create -output dist/PKLauncher-macOS-Universal target/x86_64-apple-darwin/release/pandora_launcher target/aarch64-apple-darwin/release/pandora_launcher

cargo install cargo-packager
env -u CARGO_PACKAGER_SIGN_PRIVATE_KEY cargo packager --config '{'\
'  "name": "pk-launcher",'\
'  "outDir": "./dist",'\
'  "formats": ["dmg", "app"],'\
'  "productName": "PK Launcher",'\
'  "version": "'"$version"'",'\
'  "identifier": "com.pklauncher.launcher",'\
'  "resources": [],'\
'  "authors": ["PK Launcher"],'\
'  "binaries": [{ "path": "PKLauncher-macOS-Universal", "main": true }],'\
'  "icons": ["package/mac.icns"]'\
'}'

mv -f dist/PKLauncher-macOS-Universal dist/PKLauncher-macOS-Universal-Portable
mv -f dist/PK\ Launcher*.dmg dist/PKLauncher.dmg
tar -czf dist/PKLauncher.app.tar.gz 'dist/PK Launcher.app'
rm -r 'dist/PK Launcher.app'

if [[ -n "$CARGO_PACKAGER_SIGN_PRIVATE_KEY" ]]; then
    cargo packager signer sign dist/PKLauncher-macOS-Universal-Portable
    cargo packager signer sign dist/PKLauncher.dmg
    cargo packager signer sign dist/PKLauncher.app.tar.gz

    echo "{
    \"version\": \"$version\",
    \"downloads\": {
        \"universal\": {
            \"executable\": {
                \"download\": \"https://github.com/talha2223/PK-Launcher/releases/download/v$version/PKLauncher-macOS-Universal-Portable\",
                \"size\": $(wc -c < dist/PKLauncher-macOS-Universal-Portable),
                \"sha1\": \"$(sha1sum dist/PKLauncher-macOS-Universal-Portable | cut -d ' ' -f 1)\",
                \"sig\": \"$(cat dist/PKLauncher-macOS-Universal-Portable.sig)\"
            },
            \"app\": {
                \"download\": \"https://github.com/talha2223/PK-Launcher/releases/download/v$version/PKLauncher.app.tar.gz\",
                \"size\": $(wc -c < dist/PKLauncher.app.tar.gz),
                \"sha1\": \"$(sha1sum dist/PKLauncher.app.tar.gz | cut -d ' ' -f 1)\",
                \"sig\": \"$(cat dist/PKLauncher.app.tar.gz.sig)\"
            }
        }
    }
}" > dist/update_manifest_macos.json

    rm dist/*.sig
fi
