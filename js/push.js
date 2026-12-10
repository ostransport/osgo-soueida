// Notifications push (applis fermées) : enregistrement de l'appareil.
//  - téléphones Android avec Google et navigateurs : Firebase Cloud Messaging ;
//  - téléphones Huawei sans services Google : Huawei Push Kit (appli Android) ;
// Le jeton est rangé dans push/{uid} (lisible seulement par son propriétaire et le serveur). Les envois sont décidés par le serveur.
const FB = new URL('./vendor/firebase/', import.meta.url).href;
const h = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) >>> 0; return x.toString(36); };
let done = {};
export async function initPush({ store, uid, lang, app, SL }) {
  if (!store || store.mode !== 'firebase' || !uid || store.anon) return null;
  const save = (k, tok) => { if (!tok || done[k] === tok + lang) return; done[k] = tok + lang; return store.put('push', uid, { t: { [k + h(tok)]: { tok, k, app, lang, at: Date.now() } } }, 'set').catch(e => console.warn('push', e)); };
  try {
    const C = window.Capacitor, native = !!(C && C.isNativePlatform && C.isNativePlatform());
    if (native) {
      const info = SL && SL.pushInfo ? await SL.pushInfo({}).catch(() => null) : null;
      if (info && info.hms) { const r = await SL.hmsToken({}).catch(() => null); if (r && r.token) return save('hms', r.token); }
      const PN = C.Plugins && C.Plugins.PushNotifications;
      if (info && info.fcm && PN) {
        let p = await PN.checkPermissions(); if (p.receive === 'prompt') p = await PN.requestPermissions();
        if (p.receive !== 'granted') return null;
        await PN.addListener('registration', t => save('fcm', t.value));
        await PN.register(); return 'fcm';
      }
      return null;
    }
    // navigateur : seulement si la personne a déjà autorisé les notifications
    if (!('serviceWorker' in navigator) || !('Notification' in window) || Notification.permission !== 'granted' || !store.fbApp) return null;
    const M = await import(FB + 'firebase-messaging.js');
    if (M.isSupported && !(await M.isSupported())) return null;
    const reg = await navigator.serviceWorker.ready;
    const tok = await M.getToken(M.getMessaging(store.fbApp), { serviceWorkerRegistration: reg });
    return save('web', tok);
  } catch (e) { console.warn('push', e); return null; }
}
