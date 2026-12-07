package com.ostransport.speed;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.media.AudioAttributes;
import android.net.Uri;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

/** Notifications Speed (nouvelle course, heure de pointe) : visibles même appli fermée ou en arrière-plan. */
final class Alerts {
    static final String CHANNEL = "speed_alerts";
    /** Nouvelles courses / commandes : son Speed (res/raw/speed_ride) */
    static final String RIDES = "speed_rides";

    static void show(Context ctx, int id, String title, String body) {
        final boolean ride = id == 7001 || id == 7003;
        final String chId = ride ? RIDES : CHANNEL;
        final Uri snd = Uri.parse("android.resource://" + ctx.getPackageName() + "/" + R.raw.speed_ride);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = ctx.getSystemService(NotificationManager.class);
            if (nm != null && nm.getNotificationChannel(chId) == null) {
                NotificationChannel ch = new NotificationChannel(chId, ride ? "Nouvelles courses" : "Heures de pointe et mises à jour", NotificationManager.IMPORTANCE_HIGH);
                ch.enableVibration(true);
                ch.setVibrationPattern(new long[] { 0, 400, 150, 400, 150, 400 });
                if (ride) ch.setSound(snd, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
                nm.createNotificationChannel(ch);
            }
        }
        Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        if (open == null) open = new Intent(ctx, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, chId)
            .setSmallIcon(ctx.getApplicationInfo().icon)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_MESSAGE)
            .setDefaults(ride ? NotificationCompat.DEFAULT_LIGHTS : NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pi);
        if (ride) b.setSound(snd).setVibrate(new long[] { 0, 400, 150, 400, 150, 400 });
        try { NotificationManagerCompat.from(ctx).notify(id, b.build()); } catch (SecurityException e) { /* notifications refusées */ }
    }
}
