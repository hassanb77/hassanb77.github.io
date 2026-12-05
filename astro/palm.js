'use strict';
/* ================= PALMISTRY =================
   Camera / photo → crop → skin mask → crease map (dark-line "black-hat" filter)
   → strength of heart, head, life and fate line zones → reading.
   Left hand = what you were born with; right hand = what you have built. */
const PALM = { left: store_get('palm_left'), right: store_get('palm_right'), stream: null, side: null };
function store_get(k) { try { return JSON.parse(localStorage.getItem('nk_' + k)); } catch (e) { return null; } }
function store_set(k, v) { try { localStorage.setItem('nk_' + k, JSON.stringify(v)); } catch (e) { toast('Phone storage full — palm photo not saved'); } }

const PW = 300, PH = 400; // analysis canvas
/* zones in normalised coords for a RIGHT hand, palm facing camera, fingers up (thumb on the right) */
const ZONES = {
  heart: { x0: .22, x1: .74, y0: .45, y1: .55, col: '#ec4899', name: 'Heart line', te: 'హృదయ రేఖ', icon: '♥' },
  head: { x0: .28, x1: .78, y0: .55, y1: .65, col: '#38bdf8', name: 'Head line', te: 'శిరో రేఖ', icon: '✦' },
  life: { x0: .52, x1: .76, y0: .52, y1: .93, col: '#34d399', name: 'Life line', te: 'ఆయుర్ రేఖ', icon: '✚' },
  fate: { x0: .43, x1: .57, y0: .62, y1: .95, col: '#fbbf24', name: 'Fate line', te: 'భాగ్య రేఖ', icon: '★' },
};
const LINE_TXT = {
  heart: {
    strong: 'A deep, clear heart line — you love wholeheartedly and express feelings openly. Loyal and warm, relationships are central to your happiness.',
    mid: 'A balanced heart line — caring but sensible. You open up once trust is earned and keep a healthy balance of head and heart.',
    faint: 'A light heart line — you guard your emotions and show love through actions more than words. Depth reveals itself slowly.' },
  head: {
    strong: 'A strong head line — focused, logical and decisive. You think clearly under pressure and enjoy solving problems.',
    mid: 'A steady head line — practical intelligence mixed with imagination. You learn best by doing.',
    faint: 'A soft head line — an intuitive, creative thinker who trusts feelings over formulas. Ideas arrive in flashes.' },
  life: {
    strong: 'A bold, well-curved life line — abundant vitality, enthusiasm and resilience. (It shows energy, not lifespan!)',
    mid: 'A clear life line — steady energy and a grounded approach. You pace yourself well.',
    faint: 'A delicate life line — sensitive energy that recharges with rest, nature and calm people around you.' },
  fate: {
    strong: 'A distinct fate line — a strong sense of purpose. Your career path feels guided and you pursue goals with determination.',
    mid: 'A partial fate line — you shape your own path; direction becomes clearer with experience.',
    faint: 'A faint or missing fate line — a free spirit! You are not bound to one road and can reinvent yourself many times.' },
};
const HAND_TYPES = {
  Earth: 'Square palm, shorter fingers — practical, dependable and hands-on. You build things that last.',
  Air: 'Square palm, longer fingers — communicative, curious and intellectual. Ideas and conversation energise you.',
  Fire: 'Long palm, shorter fingers — energetic, passionate and spontaneous. You lead with enthusiasm.',
  Water: 'Long palm, long fingers — intuitive, creative and emotionally deep. You sense what others feel.',
};

function zoneFor(side, z) { return side === 'left' ? { ...z, x0: 1 - z.x1, x1: 1 - z.x0 } : z; }

/* ---------- image analysis ---------- */
function analyzeImage(img, side) {
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const ar = img.width / img.height, tar = PW / PH; let sw, sh, sx, sy;
  if (ar > tar) { sh = img.height; sw = sh * tar; sx = (img.width - sw) / 2; sy = 0; } else { sw = img.width; sh = sw / tar; sx = 0; sy = (img.height - sh) / 2; }
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, PW, PH);
  const thumb = cv.toDataURL('image/jpeg', .72);
  const d = ctx.getImageData(0, 0, PW, PH).data, N = PW * PH;
  const gray = new Float32Array(N), skin = new Uint8Array(N);
  let minX = PW, maxX = 0, minY = PH, maxY = 0, skinN = 0;
  for (let i = 0; i < N; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    gray[i] = .299 * r + .587 * g + .114 * b;
    const cb = 128 - .168736 * r - .331264 * g + .5 * b, cr = 128 + .5 * r - .418688 * g - .081312 * b;
    if (cr > 133 && cr < 180 && cb > 77 && cb < 135 && gray[i] > 40) {
      skin[i] = 1; skinN++; const x = i % PW, y = (i / PW) | 0;
      if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  // local mean via integral image (box radius 7) → crease = mean - pixel
  const I = new Float64Array((PW + 1) * (PH + 1));
  for (let y = 0; y < PH; y++) { let row = 0; for (let x = 0; x < PW; x++) { row += gray[y * PW + x]; I[(y + 1) * (PW + 1) + x + 1] = I[y * (PW + 1) + x + 1] + row; } }
  const R = 7, crease = new Float32Array(N); let sum = 0, cnt = 0;
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(PW, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(PH, y + R + 1);
    const m = (I[y1 * (PW + 1) + x1] - I[y0 * (PW + 1) + x1] - I[y1 * (PW + 1) + x0] + I[y0 * (PW + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const i = y * PW + x, v = skin[i] ? Math.max(0, m - gray[i]) / (m + 20) : 0;
    crease[i] = v; if (skin[i]) { sum += v; cnt++; }
  }
  const globalMean = cnt ? sum / cnt : 0.0001;
  const skinFrac = skinN / N;
  // per-zone strength = mean of top 12% crease values, relative to hand average
  const scores = {};
  for (const [k, z0] of Object.entries(ZONES)) {
    const z = zoneFor(side, z0), vals = [];
    for (let y = Math.round(z.y0 * PH); y < z.y1 * PH; y++) for (let x = Math.round(z.x0 * PW); x < z.x1 * PW; x++) { const i = y * PW + x; if (skin[i]) vals.push(crease[i]); }
    vals.sort((a, b) => b - a);
    const top = vals.slice(0, Math.max(1, Math.round(vals.length * .12)));
    const m = top.reduce((a, b) => a + b, 0) / top.length;
    const rel = m / (globalMean * 4.5);
    scores[k] = Math.max(12, Math.min(98, Math.round(25 + rel * 50)));
  }
  // crease overlay image (gold where strong creases)
  const ov = ctx.createImageData(PW, PH), thr = globalMean * 3.2;
  for (let i = 0; i < N; i++) if (crease[i] > thr) { const a = Math.min(255, (crease[i] / thr - 1) * 300 + 80); ov.data[i * 4] = 255; ov.data[i * 4 + 1] = 215; ov.data[i * 4 + 2] = 120; ov.data[i * 4 + 3] = a; }
  ctx.clearRect(0, 0, PW, PH); ctx.putImageData(ov, 0, 0);
  const overlay = cv.toDataURL('image/png');
  const bw = maxX - minX, bh = maxY - minY, aspect = bh > 0 ? bw / bh : .8;
  // palm-length proxy: skin height / width (taller = long palm/fingers)
  const handType = aspect > .78 ? (scores.head > 55 ? 'Air' : 'Earth') : (scores.heart > 55 ? 'Water' : 'Fire');
  return { thumb, overlay, scores, handType, skinFrac, ok: skinFrac > .12, t: Date.now() };
}

/* ---------- UI ---------- */
function handOutline(side) {
  // simple palm + fingers guide, thumb on the right for right hand
  return `<svg viewBox="0 0 300 400" class="handGuide" style="${side === 'left' ? 'transform:scaleX(-1)' : ''}">
    <g fill="none" stroke="#ffe7a8" stroke-width="2.5" stroke-dasharray="8 6" opacity=".85">
      <rect x="66" y="176" width="168" height="200" rx="44"/>
      <rect x="70" y="102" width="34" height="96" rx="17"/><rect x="108" y="54" width="36" height="140" rx="18"/>
      <rect x="148" y="44" width="36" height="148" rx="18"/><rect x="188" y="74" width="34" height="120" rx="17"/>
      <rect x="236" y="196" width="34" height="110" rx="17" transform="rotate(28 253 251)"/>
    </g></svg>`;
}
function renderPalm() {
  const v = document.querySelector('#v-palm');
  const card = side => {
    const r = PALM[side];
    return `<div class="card palmCard">
      <div class="row between"><h2 style="margin:0">${side === 'left' ? 'Left hand' : 'Right hand'} <span class="te muted" style="font-size:14px">${side === 'left' ? 'ఎడమ చేయి' : 'కుడి చేయి'}</span></h2>
        ${r ? `<span class="chip">${r.handType} hand</span>` : ''}</div>
      <p class="small muted" style="margin:2px 0 10px">${side === 'left' ? 'Shows the gifts and nature you were born with.' : 'Shows what you have built and where you are heading.'}</p>
      ${r ? `<div class="palmImg"><img src="${r.thumb}" alt=""><img src="${r.overlay}" class="ov" alt="">${palmLinesSVG(side, r.scores)}</div>
        ${!r.ok ? '<p class="small" style="color:#fcd34d">Hand not clearly detected — try brighter light and a plain background for a better reading.</p>' : ''}
        <div class="meters" style="margin-top:12px">${Object.entries(ZONES).map(([k, z]) => `
          <button class="meter" data-m="${k}"><div class="top"><span style="color:${z.col}">${z.icon} ${z.name.replace(' line', '')}</span><span class="pct">${r.scores[k]}%</span></div>
          <div class="bar"><i style="background:${z.col};width:${r.scores[k]}%"></i></div>
          <div class="txt"><span class="te">${z.te}</span> — ${LINE_TXT[k][lvl(r.scores[k])]}</div></button>`).join('')}</div>
        <p class="small" style="margin-top:10px"><b>${r.handType} hand:</b> <span class="muted">${HAND_TYPES[r.handType]}</span></p>` :
        `<div class="palmEmpty">${handOutline(side)}<span>No scan yet</span></div>`}
      <div class="row" style="margin-top:12px"><button class="btn" style="flex:2" data-scan="${side}">📷 ${r ? "Rescan" : "Scan " + side + " hand"}</button>
        <button class="btn ghost" style="flex:1" data-up="${side}">🖼 Photo</button></div>
    </div>`;
  };
  v.innerHTML = `<div class="card"><h2>Palm Reading <span class="te muted" style="font-size:14px">హస్త సాముద్రికం</span></h2>
      <p class="muted small" style="margin:0">Hold your palm open, fingers together and pointing up, in good light. Fit your hand inside the outline and capture. Scan both hands for a full reading.</p></div>
    ${card('left')}${card('right')}${compareCard()}
    <p class="small muted" style="text-align:center;margin:16px 10px">Analysis runs privately on your phone — photos never leave the device. For entertainment.</p>
    <input type="file" accept="image/*" capture="environment" id="palmFile" hidden>`;
  v.querySelectorAll('[data-scan]').forEach(b => b.onclick = () => { buzz(); openCamera(b.dataset.scan); });
  v.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { buzz(); pickFile(b.dataset.up, false); });
  v.querySelectorAll('.meter').forEach(m => m.onclick = () => { buzz(); m.classList.toggle('open'); });
}
const lvl = s => s >= 66 ? 'strong' : s >= 42 ? 'mid' : 'faint';
function palmLinesSVG(side, sc) {
  const f = x => side === 'left' ? 300 - x : x; // mirror
  const paths = {
    heart: `M${f(68)},208 C${f(120)},186 ${f(170)},190 ${f(222)},176`,
    head: `M${f(226)},236 C${f(180)},236 ${f(130)},244 ${f(84)},262`,
    life: `M${f(226)},226 C${f(170)},262 ${f(168)},330 ${f(196)},376`,
    fate: `M${f(150)},372 C${f(152)},320 ${f(148)},280 ${f(152)},236`,
  };
  return `<svg viewBox="0 0 300 400" class="ov lines">${Object.entries(paths).map(([k, d], i) => `
    <path d="${d}" fill="none" stroke="${ZONES[k].col}" stroke-width="${2 + sc[k] / 25}" stroke-linecap="round" opacity="${.35 + sc[k] / 160}"
      style="stroke-dasharray:400;stroke-dashoffset:400;animation:drawLine 1.4s ${i * .35}s forwards;filter:drop-shadow(0 0 4px ${ZONES[k].col})"/>`).join('')}</svg>`;
}
function compareCard() {
  const L = PALM.left, R = PALM.right;
  if (!L || !R) return `<div class="card" style="text-align:center"><h3>Both hands</h3><p class="muted small">Scan ${!L && !R ? 'both hands' : !L ? 'your left hand' : 'your right hand'} to unlock the combined reading.</p></div>`;
  const notes = [];
  const diff = k => R.scores[k] - L.scores[k];
  const say = { heart: ['your emotional life has grown richer and more expressive over time', 'you have learned to protect your heart more than you naturally would'],
    head: ['you have sharpened your mind well beyond your natural gifts — study and experience have paid off', 'your natural intuition is stronger than you currently use; trust it more'],
    life: ['your vitality has grown — your lifestyle is strengthening you', 'you are spending more energy than you restore; make time to recharge'],
    fate: ['you are actively shaping your destiny — your career direction is getting clearer', 'your inborn sense of purpose is strong — reconnect with your early dreams'] };
  for (const k of Object.keys(ZONES)) { const dd = diff(k); if (Math.abs(dd) >= 8) notes.push(`<li><b style="color:${ZONES[k].col}">${ZONES[k].name}:</b> ${dd > 0 ? say[k][0] : say[k][1]}.</li>`); }
  if (!notes.length) notes.push('<li>Your hands are remarkably similar — you are living in tune with your natural potential. What you were born with and who you are now are in harmony.</li>');
  const strongest = Object.keys(ZONES).sort((a, b) => (R.scores[b] + L.scores[b]) - (R.scores[a] + L.scores[a]))[0];
  return `<div class="card"><h2>Combined reading</h2>
    <p>Your strongest line overall is the <b style="color:${ZONES[strongest].col}">${ZONES[strongest].name}</b> (<span class="te">${ZONES[strongest].te}</span>). ${{
      heart: 'Love and relationships are your greatest strength and teacher.', head: 'Your mind is your superpower — plan, learn and lead with it.',
      life: 'Your energy and resilience carry you through anything.', fate: 'Purpose drives you — you are meant to build something meaningful.' }[strongest]}</p>
    <h3 style="margin-top:12px">Born with → Became</h3><ul style="padding-left:18px;line-height:1.6;margin:6px 0">${notes.join('')}</ul>
    <p class="small muted">Hand types: left ${L.handType}, right ${R.handType}.</p></div>`;
}

/* camera */
async function openCamera(side) {
  PALM.side = side;
  const m = document.querySelector('#camModal');
  m.innerHTML = `<video id="camV" playsinline autoplay muted></video>${handOutline(side)}
    <div class="camTop"><b>${side === 'left' ? 'Left' : 'Right'} hand</b><span>Palm open · fingers up · good light</span></div>
    <div class="camBar"><button class="btn ghost" id="camX">✕</button><button class="shutter" id="camShot" aria-label="Capture"></button><button class="btn ghost" id="camUp">🖼</button></div>`;
  m.classList.add('on');
  document.querySelector('#camX').onclick = closeCamera;
  document.querySelector('#camUp').onclick = () => { closeCamera(); pickFile(side, false); };
  try {
    PALM.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
    const vid = document.querySelector('#camV'); vid.srcObject = PALM.stream;
    // torch if available
    const track = PALM.stream.getVideoTracks()[0];
    try { if (track.getCapabilities && track.getCapabilities().torch) track.applyConstraints({ advanced: [{ torch: true }] }); } catch (e) { }
    document.querySelector('#camShot').onclick = () => {
      buzz(30); const c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight;
      c.getContext('2d').drawImage(vid, 0, 0); closeCamera(); processImage(c, side);
    };
  } catch (e) {
    closeCamera(); toast('Camera not available here — opening photo picker'); pickFile(side, true);
  }
}
function closeCamera() { if (PALM.stream) PALM.stream.getTracks().forEach(t => t.stop()); PALM.stream = null; document.querySelector('#camModal').classList.remove('on'); }
function pickFile(side, capture) {
  const f = document.querySelector('#palmFile'); if (!f) return;
  if (capture) f.setAttribute('capture', 'environment'); else f.removeAttribute('capture');
  f.onchange = () => {
    const file = f.files[0]; if (!file) return; const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { processImage(img, side); URL.revokeObjectURL(url); }; img.src = url; f.value = '';
  };
  f.click();
}
function processImage(img, side) {
  const m = document.querySelector('#scanModal');
  const cv = document.createElement('canvas'); cv.width = 300; cv.height = 400;
  const ar = img.width / img.height; let sw, sh, sx, sy; if (ar > .75) { sh = img.height; sw = sh * .75; sx = (img.width - sw) / 2; sy = 0; } else { sw = img.width; sh = sw / .75; sx = 0; sy = (img.height - sh) / 2; }
  cv.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, 300, 400);
  m.innerHTML = `<div class="scanBox"><img src="${cv.toDataURL('image/jpeg', .8)}"><div class="beam"></div><div class="grid"></div></div>
    <div class="scanTxt" id="scanTxt">Detecting hand…</div>`;
  m.classList.add('on');
  const steps = ['Detecting hand…', 'Mapping palm creases…', 'Tracing heart & head lines…', 'Reading life & fate lines…', 'Consulting the stars…'];
  let i = 0; const t = setInterval(() => { i++; if (i < steps.length) document.querySelector('#scanTxt').textContent = steps[i]; }, 600);
  setTimeout(() => {
    let res; try { res = analyzeImage(img, side); } catch (e) { res = null; }
    setTimeout(() => {
      clearInterval(t); m.classList.remove('on');
      if (!res) return toast('Could not read that image — try another photo');
      PALM[side] = res; store_set('palm_' + side, res); buzz([10, 40, 10]);
      toast(res.ok ? `${side === 'left' ? 'Left' : 'Right'} palm read ✓` : 'Reading done — hand was hard to see, try brighter light');
      renderPalm();
      setTimeout(() => { const c = document.querySelectorAll('.palmCard')[side === 'left' ? 0 : 1]; c && c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
    }, Math.max(0, 3000 - 300));
  }, 300);
}
