package com.ostransport.speed;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.provider.Settings;
import android.provider.MediaStore;
import android.content.ContentValues;
import android.util.Base64;
import android.content.SharedPreferences;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Constraints;
import androidx.work.NetworkType;
import java.util.concurrent.TimeUnit;
import androidx.core.content.FileProvider;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/**
 * Position GPS pour Speed, avec le LocationManager d'Android (pas de Google Play Services) :
 * fonctionne donc aussi sur les téléphones Huawei sans services Google.
 *  - start()      : suivi continu dans un service de premier plan (continue écran verrouillé)
 *  - stop()       : arrête le suivi
 *  - getCurrent() : une position, tout de suite
 *  - battery()    : demande d'ignorer l'optimisation de batterie (important sur Huawei / EMUI)
 * Événement JS : "location" { lat, lon, acc, speed, heading, at }
 */
@CapacitorPlugin(
    name = "SpeedLocation",
    permissions = {
        @Permission(alias = "location", strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }),
        @Permission(alias = "notifications", strings = { "android.permission.POST_NOTIFICATIONS" })
    }
)
public class SpeedLocationPlugin extends Plugin {

    private static SpeedLocationPlugin instance;

    @Override
    public void load() { instance = this; channels(); }

    /** Canaux de notification : commandes et propositions (importantes, avec son) ; informations (normales) */
    private void channels() {
        if (android.os.Build.VERSION.SDK_INT < 26) return;
        android.app.NotificationManager nm = (android.app.NotificationManager) getContext().getSystemService(android.content.Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        android.app.NotificationChannel a = new android.app.NotificationChannel("speed_orders", "Commandes / الطلبات", android.app.NotificationManager.IMPORTANCE_HIGH);
        a.enableVibration(true); nm.createNotificationChannel(a);
        nm.createNotificationChannel(new android.app.NotificationChannel("speed_info", "Informations / معلومات", android.app.NotificationManager.IMPORTANCE_DEFAULT));
    }

    // ---------- Speed Connect : appels quand l'appli est en arrière-plan, fermée ou le téléphone verrouillé ----------
    /** Réglage : identifiant de la personne, adresse du serveur (refus depuis l'écran verrouillé), langue ; demande l'autorisation des notifications */
    @PluginMethod
    public void callSetup(PluginCall call) {
        getContext().getSharedPreferences(CallUi.PREFS, Context.MODE_PRIVATE).edit()
            .putString("uid", call.getString("uid", "")).putString("url", call.getString("url", "")).putString("lang", call.getString("lang", "ar")).apply();
        JSObject o = callState();
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) { requestPermissionForAlias("notifications", call, "callPerm"); return; }
        call.resolve(o);
    }
    @PermissionCallback
    private void callPerm(PluginCall call) { call.resolve(callState()); }
    private JSObject callState() {
        JSObject o = new JSObject();
        boolean fsi = true;
        android.app.NotificationManager nm = (android.app.NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 34 && nm != null) fsi = nm.canUseFullScreenIntent();
        o.put("fullScreen", fsi);
        o.put("notifications", androidx.core.app.NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        return o;
    }
    /** État des autorisations utiles aux appels (écran plein écran, notifications) */
    @PluginMethod
    public void callState(PluginCall call) { call.resolve(callState()); }
    /** Ouvre le réglage Android 14+ « Notifications plein écran » de l'appli (appel visible sur l'écran verrouillé) */
    @PluginMethod
    public void callFullScreenSettings(PluginCall call) {
        try {
            Intent i = Build.VERSION.SDK_INT >= 34 ? new Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + getContext().getPackageName()))
                : new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getContext().getPackageName());
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); getContext().startActivity(i);
        } catch (Exception e) { /* réglage absent */ }
        call.resolve();
    }
    /** La page a reçu un appel alors qu'elle est cachée (arrière-plan) : écran d'appel natif avec sonnerie */
    @PluginMethod
    public void callRing(PluginCall call) {
        Bundle b = new Bundle();
        for (String k : new String[] { "id", "nm", "fr", "no", "lang" }) b.putString(k, call.getString(k, ""));
        Long exp = call.getLong("exp"); b.putString("exp", String.valueOf(exp == null ? 0 : exp));
        CallUi.ring(getContext(), b, true);
        call.resolve();
    }
    /** Fin de la sonnerie (appel répondu dans l'appli, annulé, terminé) ; fin d'appel : plus d'affichage par-dessus le verrouillage */
    @PluginMethod
    public void callStop(PluginCall call) {
        CallUi.stop(getContext(), call.getString("id", ""));
        if (Boolean.TRUE.equals(call.getBoolean("over", false)) && getActivity() instanceof MainActivity) ((MainActivity) getActivity()).callOver();
        call.resolve();
    }
    /** Appel répondu depuis la notification / l'écran d'appel, que la page doit prendre */
    @PluginMethod
    public void callPending(PluginCall call) {
        JSObject o = new JSObject(); o.put("id", CallUi.pending(getContext(), Boolean.TRUE.equals(call.getBoolean("clear", true)))); call.resolve(o);
    }
    static void callAccepted(String id) {
        SpeedLocationPlugin p = instance; if (p == null) return;
        JSObject o = new JSObject(); o.put("id", id); p.notifyListeners("callAccept", o, true);
    }

    /** Notifications push disponibles sur ce téléphone : Google (FCM) et/ou Huawei (Push Kit, sans services Google) */
    @PluginMethod
    public void pushInfo(PluginCall call) {
        JSObject o = new JSObject();
        boolean gms = false, hms = false;
        try { gms = BuildConfig.HAS_FCM && getContext().getPackageManager().getPackageInfo("com.google.android.gms", 0) != null; } catch (Exception ignored) {}
        try { hms = BuildConfig.HAS_HMS && getContext().getPackageManager().getPackageInfo("com.huawei.hwid", 0) != null; } catch (Exception ignored) {}
        o.put("fcm", gms); o.put("hms", hms && !gms);
        call.resolve(o);
    }

    /** Jeton Huawei Push Kit (via HmsBridge, présent seulement dans les constructions Huawei) */
    @PluginMethod
    public void hmsToken(PluginCall call) {
        if (!BuildConfig.HAS_HMS) { call.reject("hms-absent"); return; }
        new Thread(() -> {
            try {
                Class<?> c = Class.forName("com.ostransport.speed.hms.HmsBridge");
                String t = (String) c.getMethod("token", android.content.Context.class).invoke(null, getContext());
                JSObject o = new JSObject(); o.put("token", t); call.resolve(o);
            } catch (Exception e) { call.reject("hms-error", e); }
        }).start();
    }

    static JSObject toJs(Location l) {
        JSObject o = new JSObject();
        o.put("lat", l.getLatitude());
        o.put("lon", l.getLongitude());
        o.put("acc", l.hasAccuracy() ? l.getAccuracy() : null);
        o.put("speed", l.hasSpeed() ? l.getSpeed() : null);
        o.put("heading", l.hasBearing() ? l.getBearing() : null);
        o.put("at", l.getTime());
        return o;
    }

    /** Appelé par le service à chaque nouvelle position */
    static void emit(Location l) {
        SpeedLocationPlugin p = instance;
        if (p != null) p.notifyListeners("location", toJs(l), false);
    }

    private boolean hasLocation() { return getPermissionState("location") == PermissionState.GRANTED; }

    @PluginMethod
    public void start(PluginCall call) {
        if (!hasLocation()) { requestPermissionForAlias("location", call, "afterLocationPerm"); return; }
        askNotificationsThenStart(call);
    }

    @PermissionCallback
    private void afterLocationPerm(PluginCall call) {
        if (!hasLocation()) { call.reject("permission-denied"); return; }
        askNotificationsThenStart(call);
    }

    private void askNotificationsThenStart(PluginCall call) {
        // Android 13+ : la notification du service doit pouvoir s'afficher
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "afterNotifPerm");
            return;
        }
        startService(call);
    }

    @PermissionCallback
    private void afterNotifPerm(PluginCall call) { startService(call); } // le suivi marche même si refusé

    private void startService(PluginCall call) {
        Context ctx = getContext();
        Intent i = new Intent(ctx, LocationService.class);
        i.putExtra("title", call.getString("title", "Speed"));
        i.putExtra("text", call.getString("text", "Position partagée pendant que vous êtes en ligne"));
        i.putExtra("interval", call.getInt("interval", 5000));
        i.putExtra("distance", call.getInt("distance", 10));
        try {
            ContextCompat.startForegroundService(ctx, i);
            JSObject r = new JSObject(); r.put("started", true); call.resolve(r);
        } catch (Exception e) { call.reject("start-failed: " + e.getMessage()); }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().stopService(new Intent(getContext(), LocationService.class));
        call.resolve();
    }

    @PluginMethod
    public void isRunning(PluginCall call) {
        JSObject r = new JSObject(); r.put("running", LocationService.running); call.resolve(r);
    }

    @PluginMethod
    public void getCurrent(PluginCall call) {
        if (!hasLocation()) { requestPermissionForAlias("location", call, "afterCurrentPerm"); return; }
        current(call);
    }

    @PermissionCallback
    private void afterCurrentPerm(PluginCall call) {
        if (!hasLocation()) { call.reject("permission-denied"); return; }
        current(call);
    }

    @SuppressLint("MissingPermission")
    private void current(PluginCall call) {
        LocationManager lm = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        if (lm == null) { call.reject("no-location-manager"); return; }
        Location best = null;
        for (String prov : lm.getProviders(true)) {
            try { Location l = lm.getLastKnownLocation(prov); if (l != null && (best == null || l.getTime() > best.getTime())) best = l; } catch (Exception ignored) {}
        }
        final Location last = best;
        if (last != null && System.currentTimeMillis() - last.getTime() < 60000) { call.resolve(toJs(last)); return; }
        final boolean[] done = { false };
        final Handler h = new Handler(Looper.getMainLooper());
        final LocationListener[] ref = new LocationListener[1];
        ref[0] = new LocationListener() {
            @Override public void onLocationChanged(Location l) {
                if (done[0]) return; done[0] = true;
                try { lm.removeUpdates(this); } catch (Exception ignored) {}
                call.resolve(toJs(l));
            }
            @Override public void onStatusChanged(String p, int s, Bundle b) {}
            @Override public void onProviderEnabled(String p) {}
            @Override public void onProviderDisabled(String p) {}
        };
        boolean any = false;
        for (String prov : new String[] { LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER }) {
            try { if (lm.isProviderEnabled(prov)) { lm.requestLocationUpdates(prov, 0, 0, ref[0], Looper.getMainLooper()); any = true; } } catch (Exception ignored) {}
        }
        if (!any) { if (last != null) call.resolve(toJs(last)); else call.reject("location-disabled"); return; }
        h.postDelayed(() -> {
            if (done[0]) return; done[0] = true;
            try { lm.removeUpdates(ref[0]); } catch (Exception ignored) {}
            if (last != null) call.resolve(toJs(last)); else call.reject("timeout");
        }, call.getInt("timeout", 20000));
    }

    /** Huawei / EMUI arrête souvent les applis en arrière-plan : on propose de les laisser tourner */
    @PluginMethod
    public void battery(PluginCall call) {
        Context ctx = getContext();
        JSObject r = new JSObject();
        try {
            PowerManager pm = (PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
            boolean ignoring = pm != null && pm.isIgnoringBatteryOptimizations(ctx.getPackageName());
            r.put("ignoring", ignoring);
            if (!ignoring && call.getBoolean("ask", true)) {
                Intent i = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + ctx.getPackageName()));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(i);
            }
        } catch (Exception e) { r.put("error", e.getMessage()); }
        call.resolve(r);
    }

    /**
     * Enregistre un PDF (relevé hebdomadaire) : copie dans Téléchargements (Android 10+), puis l'ouvre.
     * Paramètres : name (nom du fichier), data (base64, sans préfixe)
     */
    @PluginMethod
    public void savePdf(PluginCall call) {
        String name = call.getString("name", "speed.pdf").replaceAll("[^A-Za-z0-9._-]", "_");
        String data = call.getString("data", "");
        JSObject r = new JSObject();
        try {
            byte[] bytes = Base64.decode(data, Base64.DEFAULT);
            Context ctx = getContext();
            boolean saved = false;
            if (Build.VERSION.SDK_INT >= 29) {
                try {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                    v.put(MediaStore.Downloads.MIME_TYPE, "application/pdf");
                    v.put(MediaStore.Downloads.RELATIVE_PATH, "Download/Speed");
                    Uri u = ctx.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (u != null) { try (OutputStream os = ctx.getContentResolver().openOutputStream(u)) { os.write(bytes); } saved = true; }
                } catch (Exception ignored) { }
            }
            File dir = new File(ctx.getCacheDir(), "pdf"); dir.mkdirs();
            File f = new File(dir, name);
            try (FileOutputStream fo = new FileOutputStream(f)) { fo.write(bytes); }
            Uri cu = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", f);
            Intent view = new Intent(Intent.ACTION_VIEW).setDataAndType(cu, "application/pdf").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent send = new Intent(Intent.ACTION_SEND).setType("application/pdf").putExtra(Intent.EXTRA_STREAM, cu).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            Intent chooser = Intent.createChooser(view.resolveActivity(ctx.getPackageManager()) != null ? view : send, name);
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(chooser);
            r.put("saved", saved);
            call.resolve(r);
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    /** Notification immédiate (ex. nouvelle course pendant que l'appli est en arrière-plan) */
    @PluginMethod
    public void alert(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) { requestPermissionForAlias("notifications", call, "notifyPerm"); return; }
        Alerts.show(getContext(), call.getInt("id", 7001), call.getString("title", "Speed"), call.getString("body", ""));
        call.resolve();
    }
    @PermissionCallback
    private void notifyPerm(PluginCall call) {
        if (getPermissionState("notifications") == PermissionState.GRANTED) Alerts.show(getContext(), call.getInt("id", 7001), call.getString("title", "Speed"), call.getString("body", ""));
        call.resolve();
    }

    /** Chauffeur validé : active la vérification « heure de pointe » toutes les 15 min (même appli fermée) */
    @PluginMethod
    public void setDriver(PluginCall call) {
        boolean active = Boolean.TRUE.equals(call.getBoolean("active", false));
        SharedPreferences sp = getContext().getSharedPreferences(RushWorker.PREFS, Context.MODE_PRIVATE);
        sp.edit().putBoolean("active", active).putBoolean("online", Boolean.TRUE.equals(call.getBoolean("online", false))).putString("lang", call.getString("lang", "ar")).putString("uid", call.getString("uid", sp.getString("uid", ""))).apply();
        if (call.getBoolean("standby") != null) sp.edit().putBoolean("standby", Boolean.TRUE.equals(call.getBoolean("standby"))).apply();
        schedule();
        CallWatchService.sync(getContext());
        if (active && Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) { requestPermissionForAlias("notifications", call, "drvPerm"); return; }
        call.resolve();
    }
    @PermissionCallback
    private void drvPerm(PluginCall call) { call.resolve(); }

    /** Mise à jour dans l'appli : télécharge le nouvel APK puis ouvre l'installateur d'Android (sans désinstaller, données gardées) */
    @PluginMethod
    public void update(PluginCall call) {
        final String url = call.getString("url", "");
        if (!url.startsWith("https://")) { call.reject("url"); return; }
        final Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= 26 && !ctx.getPackageManager().canRequestPackageInstalls()) {
            // Android demande d'autoriser « installer des applis inconnues » pour Speed, une seule fois
            try {
                Intent s = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + ctx.getPackageName()));
                s.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); ctx.startActivity(s);
            } catch (Exception e) {}
            JSObject o = new JSObject(); o.put("needPerm", true); call.resolve(o); return;
        }
        new Thread(() -> {
            File f = new File(ctx.getCacheDir(), "speed-update.apk");
            try {
                java.net.HttpURLConnection c = null; String u = url;
                for (int i = 0; i < 6; i++) {   // suit les redirections (GitHub → serveur de fichiers)
                    c = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();
                    c.setInstanceFollowRedirects(false); c.setConnectTimeout(20000); c.setReadTimeout(60000);
                    c.setRequestProperty("Cache-Control", "no-cache");
                    int code = c.getResponseCode();
                    if (code >= 300 && code < 400 && c.getHeaderField("Location") != null) { u = new java.net.URL(new java.net.URL(u), c.getHeaderField("Location")).toString(); c.disconnect(); continue; }
                    if (code != 200) throw new Exception("HTTP " + code);
                    break;
                }
                long total = c.getContentLengthLong(), done = 0; int last = -1;
                try (java.io.InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(f)) {
                    byte[] b = new byte[65536]; int n;
                    while ((n = in.read(b)) > 0) { out.write(b, 0, n); done += n;
                        int pc = total > 0 ? (int) (done * 100 / total) : -1;
                        if (pc != last) { last = pc; JSObject p = new JSObject(); p.put("pct", pc); notifyListeners("update", p); } }
                }
                c.disconnect();
                Uri uri = FileProvider.getUriForFile(ctx, ctx.getPackageName() + ".fileprovider", f);
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri, "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                ctx.startActivity(i);
                JSObject o = new JSObject(); o.put("started", true); call.resolve(o);
            } catch (Exception e) { call.reject(String.valueOf(e.getMessage())); }
        }).start();
    }

    /** Version installée (pour proposer la mise à jour sans désinstaller) */
    @PluginMethod
    public void appInfo(PluginCall call) {
        JSObject o = new JSObject();
        try {
            android.content.pm.PackageInfo pi = getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0);
            o.put("versionCode", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode);
            o.put("versionName", pi.versionName);
            o.put("id", getContext().getPackageName());
        } catch (Exception e) { o.put("versionCode", 0); }
        call.resolve(o);
    }

    /** Vérification en arrière-plan (toutes les 15 min) : mises à jour pour toutes les applis, heure de pointe pour les chauffeurs */
    private void schedule() {
        Constraints cs = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        WorkManager.getInstance(getContext()).enqueueUniquePeriodicWork("speed_rush", ExistingPeriodicWorkPolicy.KEEP, new PeriodicWorkRequest.Builder(RushWorker.class, 15, TimeUnit.MINUTES).setConstraints(cs).build());
    }
    @PluginMethod
    public void bgStart(PluginCall call) {
        getContext().getSharedPreferences(RushWorker.PREFS, Context.MODE_PRIVATE).edit().putString("lang", call.getString("lang", "ar")).apply();
        schedule();
        call.resolve();
    }
}
