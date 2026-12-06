package com.ostransport.speed;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

import androidx.core.app.NotificationCompat;

/**
 * Service de premier plan (notification permanente) : garde le GPS actif quand l'écran est verrouillé
 * ou que l'appli est en arrière-plan. Utilise uniquement le LocationManager d'Android.
 */
public class LocationService extends Service implements LocationListener {

    static volatile boolean running = false;
    private static final String CHANNEL = "speed_location";
    private LocationManager lm;
    private PowerManager.WakeLock wake;

    @Override public IBinder onBind(Intent intent) { return null; }

    @SuppressLint("MissingPermission")
    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String title = intent != null && intent.getStringExtra("title") != null ? intent.getStringExtra("title") : "Speed";
        String text = intent != null && intent.getStringExtra("text") != null ? intent.getStringExtra("text") : "";
        long interval = intent != null ? intent.getIntExtra("interval", 5000) : 5000;
        float distance = intent != null ? intent.getIntExtra("distance", 10) : 10;

        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26 && nm != null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Position (en ligne)", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(this, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new NotificationCompat.Builder(this, CHANNEL)
            .setContentTitle(title).setContentText(text)
            .setSmallIcon(R.drawable.ic_stat_speed)
            .setOngoing(true).setOnlyAlertOnce(true).setContentIntent(pi)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .setForegroundServiceBehavior(NotificationCompat.FOREGROUND_SERVICE_IMMEDIATE) // afficher tout de suite (Android 12+)
            .build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(42, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            else startForeground(42, n);
        } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }

        if (lm == null) {
            lm = (LocationManager) getSystemService(Context.LOCATION_SERVICE);
            for (String prov : new String[] { LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER }) {
                try { if (lm != null && lm.getAllProviders().contains(prov)) lm.requestLocationUpdates(prov, interval, distance, this, Looper.getMainLooper()); } catch (Exception ignored) {}
            }
            try {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null) { wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "speed:location"); wake.setReferenceCounted(false); wake.acquire(); }
            } catch (Exception ignored) {}
        }
        running = true;
        return START_STICKY;
    }

    private Location lastGps;

    @Override
    public void onLocationChanged(Location l) {
        // Si le GPS répond, on ignore la position réseau moins précise pendant 30 s
        if (LocationManager.GPS_PROVIDER.equals(l.getProvider())) lastGps = l;
        else if (lastGps != null && l.getTime() - lastGps.getTime() < 30000) return;
        SpeedLocationPlugin.emit(l);
    }

    @Override public void onStatusChanged(String p, int s, Bundle b) {}
    @Override public void onProviderEnabled(String p) {}
    @Override public void onProviderDisabled(String p) {}

    @Override
    public void onDestroy() {
        running = false;
        try { if (lm != null) lm.removeUpdates(this); } catch (Exception ignored) {}
        try { if (wake != null && wake.isHeld()) wake.release(); } catch (Exception ignored) {}
        lm = null;
        super.onDestroy();
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) { stopSelf(); super.onTaskRemoved(rootIntent); }
}
