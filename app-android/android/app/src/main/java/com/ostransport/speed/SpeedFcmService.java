package com.ostransport.speed;

import androidx.annotation.NonNull;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;

/**
 * Réception FCM (Android avec services Google) : les appels Speed Connect arrivent en message « données » prioritaire
 * et font sonner l'écran d'appel natif, même appli fermée ou téléphone verrouillé ; le reste passe au module Capacitor.
 */
public class SpeedFcmService extends MessagingService {
    @Override public void onMessageReceived(@NonNull RemoteMessage m) {
        if (CallUi.onPush(getApplicationContext(), m.getData())) return;
        super.onMessageReceived(m);
    }
}
