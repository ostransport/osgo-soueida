package com.ostransport.speed.hms;

import com.huawei.hms.push.HmsMessageService;
import com.huawei.hms.push.RemoteMessage;
import com.ostransport.speed.CallUi;

/**
 * Réception Huawei Push Kit (téléphones sans services Google) : les notifications « notification » sont affichées par le système,
 * les appels Speed Connect (messages « données » prioritaires) font sonner l'écran d'appel natif, même appli fermée.
 */
public class SpeedHmsService extends HmsMessageService {
    @Override public void onNewToken(String token) { getSharedPreferences("speed", MODE_PRIVATE).edit().putString("hmsToken", token).apply(); }
    @Override public void onMessageReceived(RemoteMessage m) {
        if (m == null) return;
        try { CallUi.onPushJson(getApplicationContext(), m.getData()); } catch (Exception ignored) {}
    }
}
