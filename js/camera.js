// Prise de photo EN DIRECT avec la caméra du téléphone (aucun choix depuis la galerie).
// Utilisé pour la carte d'identité, le selfie, le véhicule et ses documents.

let stream = null;

function el() {
  let c = document.getElementById('cam');
  if (c) return c;
  c = document.createElement('div');
  c.id = 'cam'; c.className = 'cam'; c.hidden = true;
  c.innerHTML = `<div class="camin"><b class="camt"></b><p class="note camh"></p>
    <div class="camv"><video playsinline autoplay muted></video><img alt="" hidden><div class="cams" hidden></div></div>
    <p class="err came" role="alert"></p>
    <div class="row"><button class="pri camshot"></button><button class="camretake" hidden></button></div>
    <button class="pri camuse" hidden></button><button class="camclose"></button></div>`;
  document.body.appendChild(c);
  return c;
}

function stop() { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }

/**
 * Ouvre la caméra et renvoie (Promise) la photo en data URL JPEG, ou null si annulé.
 * o = { title, hint, facing: 'user' | 'environment', txt: { shot, retake, use, close, camErr } }
 */
// Caméra arrière PRINCIPALE, zoom 1×, mise au point continue (QR et photos).
// Sur les téléphones à plusieurs objectifs (Huawei, Samsung, iPhone), « environment » peut ouvrir le téléobjectif
// ou un mode recadré : on choisit l'objectif principal par son nom, sinon le premier objectif arrière.
export async function rearStream(facing, qr, deviceId) {
  const gum = c => navigator.mediaDevices.getUserMedia({ video: c, audio: false });
  // resizeMode « none » : l'image native du capteur. Sans cela, Chrome / WebView fait « crop-and-scale » pour respecter
  // la résolution demandée et RECADRE l'image (effet de zoom). Pas de rapport largeur/hauteur imposé.
  const base = qr ? { width: { ideal: 1920 }, height: { ideal: 1440 }, resizeMode: { ideal: 'none' } } : { width: { ideal: 1920 }, height: { ideal: 1080 } };
  let s = await gum(deviceId ? { deviceId: { exact: deviceId }, ...base } : { facingMode: { ideal: facing || 'environment' }, ...base });
  if (!deviceId && (facing || 'environment') === 'environment') try {
    const ds = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.label);
    const back = ds.filter(d => /back|rear|environment|arri[eè]re|خلف/i.test(d.label)), bad = /tele|ultra|wide|macro|depth|zoom|[0-9]x\b/i;
    const main = back.find(d => /camera2? 0\b/i.test(d.label)) || back.find(d => /^back camera$/i.test(d.label.trim())) || back.find(d => !bad.test(d.label)) || back[0];
    const cur = (s.getVideoTracks()[0].getSettings() || {}).deviceId;
    if (main && main.deviceId && main.deviceId !== cur) { s.getTracks().forEach(t => t.stop()); s = await gum({ deviceId: { exact: main.deviceId }, ...base }).catch(() => gum({ facingMode: { ideal: 'environment' }, ...base })); }
  } catch (e) {}
  const tr = s.getVideoTracks()[0], cp = tr && tr.getCapabilities ? tr.getCapabilities() : {};
  // scanner : la plus grande image que le capteur donne sans recadrage
  if (qr && cp.width && cp.height && cp.width.max && cp.height.max) try { await tr.applyConstraints({ width: { ideal: Math.min(cp.width.max, 2592) }, height: { ideal: Math.min(cp.height.max, 1944) }, ...(cp.resizeMode && cp.resizeMode.includes('none') ? { resizeMode: 'none' } : {}) }); } catch (e) {}
  // zoom : le minimum réellement disponible pour le scanner (champ le plus large), 1× pour les photos
  if (cp.zoom) try { await tr.applyConstraints({ advanced: [{ zoom: qr ? cp.zoom.min : Math.min(cp.zoom.max, Math.max(cp.zoom.min, 1)) }] }); } catch (e) {}
  if (cp.focusMode && cp.focusMode.includes('continuous')) try { await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }); } catch (e) {}
  return s;
}
// toutes les caméras du téléphone (noms visibles après l'autorisation)
export async function cameras() { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch (e) { return []; } }
export function takePhoto(o) {
  const c = el(), v = c.querySelector('video'), img = c.querySelector('img'), e = c.querySelector('.came');
  const shot = c.querySelector('.camshot'), re = c.querySelector('.camretake'), use = c.querySelector('.camuse'), close = c.querySelector('.camclose');
  c.querySelector('.camt').textContent = o.title; c.querySelector('.camh').textContent = o.hint || '';
  shot.textContent = o.txt.shot; re.textContent = o.txt.retake; use.textContent = o.txt.use; close.textContent = o.txt.close;
  v.classList.toggle('mirror', o.facing === 'user');
  let data = null;
  const live = on => { v.hidden = !on; img.hidden = on; shot.hidden = !on; re.hidden = on; use.hidden = on; };
  return new Promise(resolve => {
    const done = val => { stop(); c.hidden = true; shot.onclick = re.onclick = use.onclick = close.onclick = null; resolve(val); };
    const start = async () => {
      e.textContent = ''; live(true); shot.disabled = true;
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no-camera');
        stream = await rearStream(o.facing);
        v.srcObject = stream; await v.play().catch(() => {}); shot.disabled = false;
      } catch (err) { e.textContent = o.txt.camErr; shot.disabled = true; }
    };
    shot.onclick = () => {
      if (!v.videoWidth) return;
      let max = 1280, q = 0.75;
      for (let k = 0; k < 6; k++) {
        const sc = Math.min(1, max / Math.max(v.videoWidth, v.videoHeight));
        const cv = document.createElement('canvas'); cv.width = Math.round(v.videoWidth * sc); cv.height = Math.round(v.videoHeight * sc);
        cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
        data = cv.toDataURL('image/jpeg', q);
        if (data.length < 650000) break;
        max *= 0.8; q = Math.max(0.45, q - 0.08);
      }
      img.src = data; stop(); live(false);
    };
    re.onclick = () => { data = null; start(); };
    use.onclick = () => done(data);
    close.onclick = () => done(null);
    c.hidden = false; start();
  });
}
