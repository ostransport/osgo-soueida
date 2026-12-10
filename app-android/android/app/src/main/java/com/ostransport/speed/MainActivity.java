package com.ostransport.speed;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Module natif Speed : GPS en arrière-plan sans services Google (compatible Huawei)
        registerPlugin(SpeedLocationPlugin.class);
        super.onCreate(savedInstanceState);
        callIntent(getIntent());
        EdgeToEdge.enable(this);
        // Comportement d'appli : pas de zoom, pas d'effet « élastique », taille du texte fixe (pas de mise en page cassée)
        WebView wv = getBridge().getWebView();
        WebSettings ws = wv.getSettings();
        ws.setSupportZoom(false);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setTextZoom(100);
        ws.setMediaPlaybackRequiresUserGesture(false); // sonnerie des nouvelles courses
        wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
        wv.setHorizontalScrollBarEnabled(false);
        wv.setVerticalScrollBarEnabled(false);
        wv.setHapticFeedbackEnabled(false);
        // Retour : revient en arrière dans l'appli (ferme d'abord les fenêtres ouvertes), ne quitte qu'à l'écran principal
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = getBridge().getWebView();
                if (w != null && w.canGoBack()) w.goBack();
                else { setEnabled(false); getOnBackPressedDispatcher().onBackPressed(); }
            }
        });
    }

    // Speed Connect : l'appli au premier plan fait sonner elle-même ; sinon l'écran d'appel natif s'en charge
    @Override public void onResume() { super.onResume(); CallUi.foreground = true; }
    @Override public void onPause() { CallUi.foreground = false; super.onPause(); }
    @Override protected void onNewIntent(Intent intent) { super.onNewIntent(intent); callIntent(intent); }

    /** Appel accepté depuis la notification ou l'écran d'appel : la page prend l'appel, affichée par-dessus le verrouillage */
    private void callIntent(Intent i) {
        if (i == null || !CallUi.ACT_ACCEPT.equals(i.getAction())) return;
        String id = i.getStringExtra("cxId");
        if (id == null || id.isEmpty()) return;
        CallUi.accepted(this, id);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        SpeedLocationPlugin.callAccepted(id);
    }
    /** Fin d'appel : l'appli ne s'affiche plus par-dessus l'écran verrouillé */
    void callOver() { if (Build.VERSION.SDK_INT >= 27) runOnUiThread(() -> { setShowWhenLocked(false); setTurnScreenOn(false); }); }
}
