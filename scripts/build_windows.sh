#!/bin/bash
set -e

if [ -z "$1" ]; then
    echo "Missing version argument"
    exit 1
fi

version=${1#v}
export PANDORA_RELEASE_VERSION=$version

cargo build --release --frozen --target x86_64-pc-windows-msvc
if command -v llvm-strip >/dev/null 2>&1; then
    llvm-strip target/x86_64-pc-windows-msvc/release/pandora_launcher.exe
fi

mkdir -p dist

mv target/x86_64-pc-windows-msvc/release/pandora_launcher.exe dist/PKLauncher-Windows-x86_64.exe

cargo install cargo-packager
env -u CARGO_PACKAGER_SIGN_PRIVATE_KEY cargo packager --config '{'\
'  "name": "pk-launcher",'\
'  "outDir": "./dist",'\
'  "productName": "PK Launcher",'\
'  "version": "'"$version"'",'\
'  "identifier": "com.pklauncher.launcher",'\
'  "resources": [],'\
'  "authors": ["PK Launcher"],'\
'  "binaries": [{ "path": "PKLauncher-Windows-x86_64.exe", "main": true }],'\
'  "icons": ["package/windows.ico"]'\
'}'

mv -f dist/PKLauncher-Windows-x86_64.exe dist/PKLauncher-Windows-x86_64-Portable.exe
mv -f 'dist/PKLauncher-Windows-x86_64_'$version'_x64-setup.exe' dist/PKLauncher-Windows-x86_64-Setup.exe

if [[ -n "$CARGO_PACKAGER_SIGN_PRIVATE_KEY" ]]; then
    cargo packager signer sign dist/PKLauncher-Windows-x86_64-Portable.exe

    echo "{
    \"version\": \"$version\",
    \"downloads\": {
        \"x86_64\": {
            \"executable\": {
                \"download\": \"https://github.com/talha2223/PK-Launcher/releases/download/v$version/PKLauncher-Windows-x86_64-Portable.exe\",
                \"size\": $(wc -c < dist/PKLauncher-Windows-x86_64-Portable.exe),
                \"sha1\": \"$(sha1sum dist/PKLauncher-Windows-x86_64-Portable.exe | cut -d ' ' -f 1)\",
                \"sig\": \"$(cat dist/PKLauncher-Windows-x86_64-Portable.exe.sig)\"
            }
        }
    }
}" > dist/update_manifest_windows.json

    rm dist/*.sig
fi
