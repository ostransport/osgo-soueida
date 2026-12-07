package com.ostransport.speed;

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
}
