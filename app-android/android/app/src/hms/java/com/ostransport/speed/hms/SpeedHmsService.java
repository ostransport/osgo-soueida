package com.ostransport.speed.hms;

import com.huawei.hms.push.HmsMessageService;

/** Réception Huawei Push Kit : les notifications « notification » sont affichées par le système, même appli fermée. */
public class SpeedHmsService extends HmsMessageService {
    @Override public void onNewToken(String token) { getSharedPreferences("speed", MODE_PRIVATE).edit().putString("hmsToken", token).apply(); }
}
