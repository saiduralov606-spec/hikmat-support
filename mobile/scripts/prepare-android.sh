#!/usr/bin/env bash
# Android loyihasini tayyorlaydi: Capacitor loyihasi, brend ikonkalari, ochilish ekrani va versiya.
# Foydalanish (repo ildizidan): bash mobile/scripts/prepare-android.sh 0.4.0
set -euo pipefail

VERSION="${1:?versiya kerak, masalan 0.4.0}"
IFS='.' read -r MAJOR MINOR PATCH <<< "${VERSION}"
VERSION_CODE=$(( MAJOR * 10000 + MINOR * 100 + PATCH ))

cd mobile
npm ci
[ -d android ] || npx cap add android
npx cap sync android

RES=android/app/src/main/res
# Capacitor'ning standart ochilish rasmlari o'rniga — brend fonidagi logotip
find "$RES" -name 'splash.png' -delete
cp -R resources/android/res/. "$RES/"

GRADLE=android/app/build.gradle
sed -i -E "s/versionCode [0-9]+/versionCode ${VERSION_CODE}/" "$GRADLE"
sed -i -E "s/versionName \"[^\"]+\"/versionName \"${VERSION}\"/" "$GRADLE"
grep -E 'versionCode|versionName|applicationId' "$GRADLE"
