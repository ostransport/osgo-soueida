package com.ostransport.speed;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;

/** Bouton « Refuser » de la notification d'appel (sans ouvrir l'appli, même téléphone verrouillé) */
public class CallActionReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context ctx, Intent i) {
        if (i == null || !"decline".equals(i.getAction())) return;
        Bundle d = i.getExtras(); if (d == null) d = new Bundle();
        CallUi.decline(ctx, d);
    }
}
