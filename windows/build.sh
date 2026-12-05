#!/bin/sh
# Builds the Windows app and its installer on Linux.
# Needs: dotnet-sdk-8.0 and nsis (Ubuntu: apt install dotnet-sdk-8.0 nsis)
set -e
cd "$(dirname "$0")"
dotnet build -c Release -nologo
mkdir -p out
makensis -V2 installer.nsi
ls -la out/TheGamesRoom-Setup.exe
