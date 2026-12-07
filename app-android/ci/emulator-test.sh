#!/usr/bin/env bash
# Test de Speed sur un téléphone Android virtuel SANS services Google (comme un Huawei).
# 1) APK publié (release) : installation, ouverture, pas de plantage, capture d'écran
# 2) APK de test (debug, même code) : GPS natif, appli en arrière-plan et écran verrouillé
set -u
OUT="${RESULTS:-/tmp/results}"; mkdir -p "$OUT"
PKG=com.speedsweida.driver
log() { echo "[test] $*" | tee -a "$OUT/log.txt"; }
adb wait-for-device
adb shell settings put global window_animation_scale 0; adb shell settings put global transition_animation_scale 0; adb shell settings put global animator_duration_scale 0
log "Android $(adb shell getprop ro.build.version.release | tr -d '\r') · Google Play Services : $(adb shell pm list packages com.google.android.gms | tr -d '\r' | grep -c gms || true) paquet(s)"

# ---------- 1. APK publié ----------
adb install -r "$APK_RELEASE" > "$OUT/install-release.txt" 2>&1; log "installation release : $(tail -1 "$OUT/install-release.txt" | tr -d '\r')"
adb shell dumpsys package $PKG | grep -E "versionName|versionCode" | head -2 | tr -d '\r' | sed 's/^ */[test] /' | tee -a "$OUT/log.txt"
adb logcat -c
adb shell monkey -p $PKG -c android.intent.category.LAUNCHER 1 > /dev/null 2>&1
sleep 30
adb exec-out screencap -p > "$OUT/1-release-ouverture.png"
PID=$(adb shell pidof $PKG | tr -d '\r'); log "release lancée, processus : ${PID:-AUCUN}"
adb logcat -d -b crash > "$OUT/crash-release.txt" 2>&1; log "plantages release : $(grep -c 'FATAL EXCEPTION' "$OUT/crash-release.txt" || true)"
adb uninstall $PKG > /dev/null 2>&1

# ---------- 2. GPS en arrière-plan ----------
adb install -r "$APK_DEBUG" > "$OUT/install-debug.txt" 2>&1; log "installation test : $(tail -1 "$OUT/install-debug.txt" | tr -d '\r')"
for p in ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION POST_NOTIFICATIONS; do adb shell pm grant $PKG android.permission.$p 2>/dev/null; done
adb emu geo fix 36.5660 32.7090 > /dev/null
adb logcat -c
adb shell am start -n $PKG/com.ostransport.speed.MainActivity > /dev/null
sleep 30
adb exec-out screencap -p > "$OUT/2-accueil.png"
python3 "$(dirname "$0")/cdp_test.py" "$OUT" 2>&1 | tee -a "$OUT/log.txt"
adb logcat -d -b crash > "$OUT/crash-debug.txt" 2>&1; log "plantages test : $(grep -c 'FATAL EXCEPTION' "$OUT/crash-debug.txt" || true)"
adb logcat -d | grep -iE "speed|LocationService|Capacitor" | tail -200 > "$OUT/logcat.txt"
exit 0
