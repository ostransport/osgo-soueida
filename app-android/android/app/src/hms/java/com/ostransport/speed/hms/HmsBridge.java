package com.ostransport.speed.hms;

import android.content.Context;
import com.huawei.agconnect.AGConnectOptionsBuilder;
import com.huawei.hms.aaid.HmsInstanceId;

/** Huawei Push Kit : jeton de l'appareil (téléphones Huawei sans services Google). Compilé seulement avec agconnect-services.json. */
public final class HmsBridge {
    private HmsBridge() {}
    public static String token(Context ctx) throws Exception {
        String appId = new AGConnectOptionsBuilder().build(ctx).getString("client/app_id");
        return HmsInstanceId.getInstance(ctx).getToken(appId, "HCM");
    }
}
