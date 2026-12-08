package com.ostransport.speed;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;

/**
 * Chauffeur validé mais hors ligne : petit service discret qui vérifie toutes les 40 s si l'admin
 * lui a proposé une commande (document calls/{uid}, une simple date). Si oui : notification avec la sonnerie Speed,
 * même appli fermée et sans services Google (téléphones Huawei).
 */
public class CallWatchService extends Service {
    static final String CH = "speed_standby";
    static final long EVERY = 40_000L;
    private HandlerThread th; private Handler h;
    private final Runnable tick = new Runnable() { @Override public void run() {
        SharedPreferences sp = getSharedPreferences(RushWorker.PREFS, Context.MODE_PRIVATE);
        if (!wanted(sp)) { stopSelf(); return; }
        RushWorker.checkCall(getApplicationContext(), sp);
        h.postDelayed(this, EVERY);
    } };

    static boolean wanted(SharedPreferences sp) {
        return sp.getBoolean("active", false) && !sp.getBoolean("online", false) && sp.getBoolean("standby", true) && !sp.getString("uid", "").isEmpty();
    }
    static void sync(Context ctx) {
        SharedPreferences sp = ctx.getSharedPreferences(RushWorker.PREFS, Context.MODE_PRIVATE);
        Intent i = new Intent(ctx, CallWatchService.class);
        try { if (wanted(sp)) ContextCompat.startForegroundService(ctx, i); else ctx.stopService(i); } catch (Exception e) { /* démarrage refusé par le système */ }
    }

    @Override public void onCreate() {
        super.onCreate();
        th = new HandlerThread("speed-calls"); th.start(); h = new Handler(th.getLooper());
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        SharedPreferences sp = getSharedPreferences(RushWorker.PREFS, Context.MODE_PRIVATE);
        String lang = sp.getString("lang", "ar");
        String title = "fr".equals(lang) ? "Speed Driver" : "en".equals(lang) ? "Speed Driver" : "Speed Driver";
        String text = "fr".equals(lang) ? "Hors ligne : vous serez prévenu si Speed vous propose une commande" : "en".equals(lang) ? "Offline: you'll be alerted if Speed offers you an order" : "غير متصل: سيصلك تنبيه إذا اقترح عليك Speed طلباً";
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null && nm.getNotificationChannel(CH) == null) {
                NotificationChannel ch = new NotificationChannel(CH, "Attente des propositions", NotificationManager.IMPORTANCE_MIN);
                ch.setShowBadge(false); nm.createNotificationChannel(ch);
            }
        }
        Intent open = getPackageManager().getLaunchIntentForPackage(getPackageName());
        if (open == null) open = new Intent(this, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(this, 7010, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification n = new NotificationCompat.Builder(this, CH).setSmallIcon(getApplicationInfo().icon).setContentTitle(title).setContentText(text)
            .setPriority(NotificationCompat.PRIORITY_MIN).setOngoing(true).setContentIntent(pi).build();
        try {
            if (Build.VERSION.SDK_INT >= 34) startForeground(7010, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
            else startForeground(7010, n);
        } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
        h.removeCallbacks(tick); h.post(tick);
        return START_STICKY;
    }

    @Override public void onDestroy() { if (h != null) h.removeCallbacks(tick); if (th != null) th.quitSafely(); super.onDestroy(); }
    @Override public IBinder onBind(Intent i) { return null; }
}
