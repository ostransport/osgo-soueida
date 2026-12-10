package com.ostransport.speed;

import android.animation.ObjectAnimator;
import android.animation.ValueAnimator;
import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * Écran d'appel entrant Speed Connect (plein écran, aussi téléphone verrouillé) :
 * logo Speed, nom public et rôle de l'appelant (jamais de numéro), bouton vert « Répondre », bouton rouge « Refuser ».
 * La sonnerie et la vibration viennent de la notification d'appel (elles s'arrêtent avec elle).
 */
public class IncomingCallActivity extends Activity {
    private final Handler h = new Handler(Looper.getMainLooper());
    private Bundle d;
    private final BroadcastReceiver end = new BroadcastReceiver() { @Override public void onReceive(Context c, Intent i) {
        String id = i.getStringExtra("id"); if (id == null || id.isEmpty() || d == null || id.equals(d.getString("id"))) finish(); } };

    private int dp(float v) { return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()); }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON | WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        d = getIntent() != null && getIntent().getExtras() != null ? getIntent().getExtras() : new Bundle();
        build();
        IntentFilter f = new IntentFilter(CallUi.ACT_END);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(end, f, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(end, f);
        long exp = 0; try { exp = Long.parseLong(d.getString("exp", "0")); } catch (Exception ignored) {}
        long left = exp > 0 ? exp - System.currentTimeMillis() : 45_000L;
        if (left <= 0) { finish(); return; }
        h.postDelayed(this::finish, left);
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (i != null && i.getExtras() != null) { d = i.getExtras(); build(); } }

    private void build() {
        String lang = d.getString("lang", "ar");
        boolean rtl = !"fr".equals(lang) && !"en".equals(lang);
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL); root.setGravity(Gravity.CENTER_HORIZONTAL);
        root.setLayoutDirection(rtl ? View.LAYOUT_DIRECTION_RTL : View.LAYOUT_DIRECTION_LTR);
        root.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] { 0xFF0B2A36, 0xFF050B12, 0xFF000000 }));
        root.setPadding(dp(24), dp(72), dp(24), dp(56));

        TextView brand = text("Speed Connect", 15, 0xFF7FE9FF, true); brand.setLetterSpacing(0.04f);
        root.addView(brand);
        TextView inc = text(CallUi.txt(lang, "مكالمة واردة…", "Appel entrant…", "Incoming call…"), 17, 0xFFB8C7D1, false);
        root.addView(inc, lp(dp(6)));

        // logo Speed avec un halo qui respire
        ImageView logo = new ImageView(this);
        logo.setImageResource(getApplicationInfo().icon);
        GradientDrawable halo = new GradientDrawable(); halo.setShape(GradientDrawable.OVAL); halo.setColor(0x3300E0F0);
        logo.setBackground(halo); logo.setPadding(dp(18), dp(18), dp(18), dp(18));
        LinearLayout.LayoutParams ll = new LinearLayout.LayoutParams(dp(150), dp(150)); ll.topMargin = dp(48);
        root.addView(logo, ll);
        ObjectAnimator a = ObjectAnimator.ofFloat(logo, "alpha", 1f, .55f); a.setDuration(900); a.setRepeatMode(ValueAnimator.REVERSE); a.setRepeatCount(ValueAnimator.INFINITE); a.start();

        root.addView(text(d.getString("title", "Speed"), 32, Color.WHITE, true), lp(dp(28)));
        root.addView(text(d.getString("sub", ""), 18, 0xFF9FB3BF, false), lp(dp(6)));

        View sp = new View(this); root.addView(sp, new LinearLayout.LayoutParams(1, 0, 1f));

        LinearLayout row = new LinearLayout(this); row.setOrientation(LinearLayout.HORIZONTAL); row.setGravity(Gravity.CENTER);
        row.setLayoutDirection(View.LAYOUT_DIRECTION_LTR);
        row.addView(button(CallUi.txt(lang, "رفض", "Refuser", "Decline"), 0xFFE53935, true, v -> decline()));
        View gap = new View(this); row.addView(gap, new LinearLayout.LayoutParams(dp(90), 1));
        row.addView(button(CallUi.txt(lang, "رد", "Répondre", "Answer"), 0xFF22C55E, false, v -> accept()));
        root.addView(row, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        setContentView(root);
    }

    private LinearLayout.LayoutParams lp(int top) { LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT); p.topMargin = top; return p; }

    private TextView text(String s, float sp, int color, boolean bold) {
        TextView t = new TextView(this); t.setText(s); t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp); t.setTextColor(color); t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD); return t;
    }

    private View button(String label, int color, boolean hang, View.OnClickListener on) {
        LinearLayout col = new LinearLayout(this); col.setOrientation(LinearLayout.VERTICAL); col.setGravity(Gravity.CENTER_HORIZONTAL);
        TextView b = new TextView(this); b.setText("📞"); b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 34); b.setGravity(Gravity.CENTER);
        if (hang) b.setRotation(135f);
        GradientDrawable g = new GradientDrawable(); g.setShape(GradientDrawable.OVAL); g.setColor(color); b.setBackground(g);
        b.setOnClickListener(on); b.setContentDescription(label); b.setElevation(dp(8));
        col.addView(b, new LinearLayout.LayoutParams(dp(78), dp(78)));
        TextView l = text(label, 16, Color.WHITE, true); col.addView(l, lp(dp(10)));
        return col;
    }

    private void accept() {
        String id = d.getString("id", "");
        CallUi.accepted(this, id);
        Intent i = CallUi.acceptIntent(this, id);
        startActivity(i);   // l'appli s'affiche par-dessus l'écran verrouillé pendant l'appel (voir MainActivity)
        finish();
    }

    private void decline() { CallUi.decline(this, d); finish(); }

    @Override protected void onDestroy() { h.removeCallbacksAndMessages(null); try { unregisterReceiver(end); } catch (Exception ignored) {} super.onDestroy(); }
}
