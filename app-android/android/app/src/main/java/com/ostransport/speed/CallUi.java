package com.ostransport.speed;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.app.Person;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import org.json.JSONObject;

/**
 * Speed Connect : appel entrant quand l'appli est en arrière-plan, fermée ou le téléphone verrouillé.
 * Reçu par notification push « données » (FCM ou Huawei Push Kit) ou signalé par l'appli elle-même (arrière-plan).
 * Affiche une notification d'appel (sonnerie qui se répète, vibration, boutons Répondre / Refuser) et, écran verrouillé,
 * l'écran d'appel plein écran IncomingCallActivity. Jamais de numéro de téléphone : rôle et nom public de l'appelant.
 */
public final class CallUi {
    static final String CH = "speed_calls_v1";
    static final int NID = 7300;
    static final String ACT_END = "com.ostransport.speed.CALL_END";
    static final String ACT_ACCEPT = "com.ostransport.speed.CALL_ACCEPT";
    static final String PREFS = "speed_calls";
    /** l'appli est au premier plan : c'est elle qui fait sonner (pas d'écran natif en double) */
    static volatile boolean foreground = false;

    private CallUi() {}

    static String role(String fr, String lang) {
        boolean ar = !"fr".equals(lang) && !"en".equals(lang), fr0 = "fr".equals(lang);
        if ("c".equals(fr)) return ar ? "الزبون" : fr0 ? "Client" : "Client";
        if ("p".equals(fr)) return ar ? "السائق" : fr0 ? "Chauffeur" : "Driver";
        if ("r".equals(fr)) return ar ? "المطعم" : fr0 ? "Restaurant" : "Restaurant";
        return ar ? "دعم Speed" : "Speed Support";
    }
    static String txt(String lang, String ar, String fr, String en) { return "fr".equals(lang) ? fr : "en".equals(lang) ? en : ar; }

    /** Message push reçu (FCM / Huawei) : true s'il concernait Speed Connect */
    public static boolean onPush(Context ctx, Map<String, String> d) {
        if (d == null) return false;
        String kind = d.get("kind");
        if ("call".equals(kind)) { Bundle b = new Bundle(); for (Map.Entry<String, String> e : d.entrySet()) b.putString(e.getKey(), e.getValue()); ring(ctx, b, false); return true; }
        if ("call_end".equals(kind)) { stop(ctx, d.get("id")); return true; }
        return false;
    }
    public static boolean onPushJson(Context ctx, String json) {
        try { JSONObject o = new JSONObject(json); java.util.HashMap<String, String> m = new java.util.HashMap<>(); java.util.Iterator<String> it = o.keys(); while (it.hasNext()) { String k = it.next(); m.put(k, o.optString(k)); } return onPush(ctx, m); }
        catch (Exception e) { return false; }
    }

    private static void channel(Context ctx) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CH) != null) return;
        NotificationChannel ch = new NotificationChannel(CH, "Appels Speed / مكالمات Speed", NotificationManager.IMPORTANCE_HIGH);
        Uri ring = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
        ch.setSound(ring, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
        ch.enableVibration(true);
        ch.setVibrationPattern(new long[] { 0, 800, 600, 800, 600, 800 });
        ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        ch.setShowBadge(false);
        nm.createNotificationChannel(ch);
    }

    /** Fait sonner : notification d'appel + écran plein écran (téléphone verrouillé). force = demandé par l'appli en arrière-plan. */
    static void ring(Context ctx, Bundle d, boolean force) {
        String id = d.getString("id", "");
        long exp = 0; try { exp = Long.parseLong(d.getString("exp", "0")); } catch (Exception ignored) {}
        if (id.isEmpty() || (exp > 0 && exp < System.currentTimeMillis())) return;   // appel déjà terminé (message en retard)
        if (!force && foreground) return;                                               // l'appli ouverte sonne elle-même
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (id.equals(sp.getString("ended", ""))) return;                                // fin reçue avant la sonnerie
        if (!d.containsKey("to") || d.getString("to", "").isEmpty()) d.putString("to", sp.getString("uid", ""));
        if (exp <= 0) { exp = System.currentTimeMillis() + 45_000L; d.putString("exp", String.valueOf(exp)); }
        sp.edit().putString("ringing", id).apply();
        channel(ctx);
        String lang = d.getString("lang", sp.getString("lang", "ar"));
        String who = role(d.getString("fr", ""), lang), nm = d.getString("nm", ""), no = d.getString("no", "");
        String title = nm.isEmpty() ? who : nm, sub = who + (no.isEmpty() ? "" : " · " + no);
        d.putString("who", who); d.putString("title", title); d.putString("sub", sub);

        Intent full = new Intent(ctx, IncomingCallActivity.class).putExtras(d).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent fpi = PendingIntent.getActivity(ctx, 7301, full, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        PendingIntent api = PendingIntent.getActivity(ctx, 7302, acceptIntent(ctx, id), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent dec = new Intent(ctx, CallActionReceiver.class).setAction("decline").putExtras(d);
        PendingIntent dpi = PendingIntent.getBroadcast(ctx, 7303, dec, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CH)
            .setSmallIcon(ctx.getApplicationInfo().icon)
            .setContentTitle(title)
            .setContentText(txt(lang, "مكالمة واردة · Speed", "Appel entrant · Speed", "Incoming call · Speed") + " · " + sub)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true).setAutoCancel(false)
            .setTimeoutAfter(Math.max(5_000L, exp - System.currentTimeMillis()))
            .setFullScreenIntent(fpi, true)
            .setContentIntent(fpi)
            .setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE), android.media.AudioManager.STREAM_RING)
            .setVibrate(new long[] { 0, 800, 600, 800, 600, 800 });
        try {
            Person caller = new Person.Builder().setName(title).setImportant(true).build();
            b.setStyle(NotificationCompat.CallStyle.forIncomingCall(caller, dpi, api));
        } catch (Exception e) {
            b.addAction(0, txt(lang, "رفض", "Refuser", "Decline"), dpi).addAction(0, txt(lang, "رد", "Répondre", "Answer"), api);
        }
        Notification n = b.build();
        n.flags |= Notification.FLAG_INSISTENT;   // la sonnerie se répète jusqu'à la réponse, le refus ou la fin
        try { NotificationManagerCompat.from(ctx).notify(NID, n); } catch (SecurityException e) { /* notifications refusées */ }
        // téléphone verrouillé ou écran éteint : écran d'appel directement (si Android l'autorise)
        try { if (isLocked(ctx)) ctx.startActivity(full); } catch (Exception ignored) {}
    }

    static boolean isLocked(Context ctx) {
        android.app.KeyguardManager km = (android.app.KeyguardManager) ctx.getSystemService(Context.KEYGUARD_SERVICE);
        android.os.PowerManager pm = (android.os.PowerManager) ctx.getSystemService(Context.POWER_SERVICE);
        return (km != null && km.isKeyguardLocked()) || (pm != null && !pm.isInteractive());
    }

    static Intent acceptIntent(Context ctx, String id) {
        return new Intent(ctx, MainActivity.class).setAction(ACT_ACCEPT).putExtra("cxId", id)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
    }

    /** Arrête la sonnerie (appel annulé, pris ailleurs, refusé, expiré, ou accepté) */
    public static void stop(Context ctx, String id) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String cur = sp.getString("ringing", "");
        if (id != null && !id.isEmpty()) sp.edit().putString("ended", id).apply();
        if (id == null || id.isEmpty() || id.equals(cur)) {
            try { NotificationManagerCompat.from(ctx).cancel(NID); } catch (Exception ignored) {}
            sp.edit().putString("ringing", "").apply();
            ctx.sendBroadcast(new Intent(ACT_END).setPackage(ctx.getPackageName()).putExtra("id", id == null ? "" : id));
        }
    }

    /** Répondu depuis la notification ou l'écran d'appel : l'appli s'ouvre et prend l'appel */
    static void accepted(Context ctx, String id) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("accept", id).putLong("acceptAt", System.currentTimeMillis()).putString("ringing", "").apply();
        try { NotificationManagerCompat.from(ctx).cancel(NID); } catch (Exception ignored) {}
        ctx.sendBroadcast(new Intent(ACT_END).setPackage(ctx.getPackageName()).putExtra("id", id));
    }

    /** Refus depuis l'écran verrouillé : prévient le serveur (signature de l'appel, sans session) */
    static void decline(Context ctx, Bundle d) {
        final String id = d.getString("id", ""), sig = d.getString("sig", "");
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        final String uid = d.getString("to", sp.getString("uid", "")), base = sp.getString("url", "");
        stop(ctx, id);
        if (id.isEmpty() || sig.isEmpty() || uid.isEmpty() || base.isEmpty()) return;
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL(base + "/c/nd").openConnection();
                c.setConnectTimeout(8000); c.setReadTimeout(8000); c.setRequestMethod("POST"); c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json");
                JSONObject o = new JSONObject(); o.put("id", id); o.put("uid", uid); o.put("sig", sig);
                try (OutputStream os = c.getOutputStream()) { os.write(o.toString().getBytes(StandardCharsets.UTF_8)); }
                c.getResponseCode(); c.disconnect();
            } catch (Exception ignored) {}
        }).start();
    }

    /** Appel répondu depuis l'extérieur de l'appli, en attente d'être pris par la page (60 s au plus) */
    static String pending(Context ctx, boolean clear) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String id = sp.getString("accept", "");
        if (id.isEmpty() || System.currentTimeMillis() - sp.getLong("acceptAt", 0) > 60_000L) return "";
        if (clear) sp.edit().putString("accept", "").apply();
        return id;
    }
}
