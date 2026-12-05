'use strict';
/* =====================================================================
   Kundli tools: chart for any birth date (guest) + Guna Milan matching
   Loaded after app.js, before oracle.js.
   ===================================================================== */
const LL = (en, te) => isTe() ? te : en;
const todayISO = () => new Date().toISOString().slice(0, 10);

/* ---------- reusable birth-details fields ---------- */
function birthFields(id, v = {}) {
  v = Object.assign({ name: '', date: '', time: '12:00', timeKnown: true, city: 'Hyderabad' }, v);
  return `<div class="bf" id="${id}">
    <input data-f="name" value="${esc(v.name)}" placeholder="${t('namePh')}">
    <div class="bfRow"><label>${t('dob')}<input data-f="date" type="date" value="${v.date}" max="${todayISO()}"></label>
      <label>${t('tob')}<input data-f="time" type="time" value="${v.time || '12:00'}" ${v.timeKnown ? '' : 'disabled'}></label></div>
    <label class="check"><input type="checkbox" data-f="unk" ${v.timeKnown ? '' : 'checked'}> ${t('noTime')}</label>
    <label>${t('pob')}<select data-f="city">${CITIES.map(c => `<option ${c[0] === v.city ? 'selected' : ''}>${c[0]}</option>`).join('')}</select></label></div>`;
}
function bindBirth(id) { const r = $('#' + id); if (!r) return; r.querySelector('[data-f=unk]').onchange = e => r.querySelector('[data-f=time]').disabled = e.target.checked; }
function readBirth(id, fallbackName) {
  const r = $('#' + id), g = f => r.querySelector(`[data-f=${f}]`);
  const date = g('date').value; if (!date) { toast(t('needDate')); return null; }
  return { name: g('name').value.trim() || fallbackName, date, time: g('time').value || '12:00', timeKnown: !g('unk').checked, city: g('city').value };
}
/* people the user has checked (stored locally) */
const people = () => store.get('people', []);
function rememberPerson(p) { const l = people().filter(x => !(x.name === p.name && x.date === p.date)); l.unshift(p); store.set('people', l.slice(0, 8)); }

/* sidereal essentials for any person */
function vedicOf(p) {
  const [y, m, d] = p.date.split('-').map(Number), [hh, mm] = (p.timeKnown && p.time ? p.time : '12:00').split(':').map(Number);
  const c = CITIES.find(c => c[0] === p.city) || CITIES[0], jd = jdFromLocal(y, m, d, hh, mm, c[3]);
  const pos = positions(jd, true), P = {}; pos.forEach(x => P[x.key] = x);
  const moonSign = signOf(P.Moon.lon), lagna = p.timeKnown ? signOf(ascendant(jd, c[1], c[2], true)) : moonSign;
  return { p, jd, P, moonSign, lagna, nak: nakshatra(P.Moon.lon), marsH: (signOf(P.Mars.lon) - lagna + 12) % 12 + 1, marsHm: (signOf(P.Mars.lon) - moonSign + 12) % 12 + 1 };
}

/* ---------- guest chart (My Chart tab) ---------- */
function openGuest() {
  const list = people();
  $('#sheet').innerHTML = `<div style="text-align:center"><div style="font-size:38px">🔭</div><h2 style="font-size:22px">${LL('Check anyone\'s Jatakam', 'ఎవరి జాతకమైనా చూడండి')}</h2>
    <p class="muted small" style="margin:0">${LL('Enter any birth details — your own profile stays unchanged.', 'ఏ జనన వివరాలైనా నమోదు చేయండి — మీ ప్రొఫైల్ మారదు.')}</p></div>
    ${list.length ? `<div class="askChips" style="margin:12px 0 4px">${list.map((x, i) => `<button data-pi="${i}">👤 ${esc(x.name)} · ${x.date.slice(0, 4)}</button>`).join('')}</div>` : ''}
    ${birthFields('gF', { date: '' })}
    <div class="row" style="margin-top:14px"><button class="btn ghost" id="gCancel" style="flex:1">${t('cancel')}</button><button class="btn gold" id="gGo" style="flex:2">${LL('Show Jatakam', 'జాతకం చూపించు')}</button></div>`;
  $('#modal').classList.add('on'); bindBirth('gF');
  $('#sheet').querySelectorAll('[data-pi]').forEach(b => b.onclick = () => showGuest(people()[+b.dataset.pi]));
  $('#gCancel').onclick = () => $('#modal').classList.remove('on');
  $('#gGo').onclick = () => { const p = readBirth('gF', LL('Guest', 'అతిథి')); if (p) { rememberPerson(p); showGuest(p); } };
}
function showGuest(p) { S.guest = p; S.chartStyle = null; $('#modal').classList.remove('on'); buzz([10, 40, 10]); if (S.view !== 'chart') go('chart'); else renderChart(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

/* Vimshottari dasha card for whoever is shown */
function dashaCard(p) {
  const v = vedicOf(p), mahas = vimshottari(v.jd, v.P.Moon.lon), now = jdFromDate(new Date()), D = dashaAt(now, mahas);
  const y = j => jdToDate(j).getFullYear();
  return `<div class="card"><h3>${LL('Vimshottari Dasha', 'వింశోత్తరి దశ')}</h3>
    <p style="margin:0 0 8px">${LL('Now running', 'ప్రస్తుతం')}: <b>${pName(D.M.lord)}</b> ${LL('Mahadasha', 'మహాదశ')} › <b>${pName(D.A.lord)}</b> ${LL('Antardasha', 'అంతర్దశ')} (${LL('till', 'వరకు')} ${fmtD(jdToDate(D.A.e))})</p>
    <div class="dashaBar">${mahas.filter(m => m.e > v.jd).slice(0, 9).map(m => `<div class="${m === D.M ? 'on' : ''}" style="flex:${(Math.min(m.e, v.jd + 110 * 365.25) - Math.max(m.s, v.jd))}"><b>${isTe() ? TE_AB[m.lord] : PLANETS[m.lord].ab}</b><span>${y(Math.max(m.s, v.jd))}</span></div>`).join('')}</div>
    <p class="small muted" style="margin:8px 0 0">${tx(TX.dasha[D.M.lord])}</p></div>`;
}

/* ---------- MATCH: Guna Milan (Ashtakoota) ---------- */
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];               // by moon sign: Brahmin 4 … Shudra 1
const VASHYA = ['c', 'c', 'n', 'j', 'v', 'n', 'n', 'k', 'n', 'c', 'n', 'j']; // chatushpada, nara, jala, vana, keeta
const YONI = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat', 'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer', 'Dog', 'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant'];
const YONI_ENEMY = [['Horse', 'Buffalo'], ['Elephant', 'Lion'], ['Sheep', 'Monkey'], ['Serpent', 'Mongoose'], ['Dog', 'Deer'], ['Cat', 'Rat'], ['Cow', 'Tiger']];
const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // 0 deva 1 manushya 2 rakshasa
const FR = { Sun: [['Moon', 'Mars', 'Jupiter'], ['Venus', 'Saturn']], Moon: [['Sun', 'Mercury'], []], Mars: [['Sun', 'Moon', 'Jupiter'], ['Mercury']],
  Mercury: [['Sun', 'Venus'], ['Moon']], Jupiter: [['Sun', 'Moon', 'Mars'], ['Mercury', 'Venus']], Venus: [['Mercury', 'Saturn'], ['Sun', 'Moon']], Saturn: [['Mercury', 'Venus'], ['Sun', 'Moon', 'Mars']] };
const rel = (a, b) => a === b ? 2 : FR[a][0].includes(b) ? 2 : FR[a][1].includes(b) ? 0 : 1; // 2 friend 1 neutral 0 enemy
function gunaMilan(B, G) {
  const bs = B.moonSign, gs = G.moonSign, bn = B.nak.idx, gn = G.nak.idx, K = [];
  K.push(['varna', 1, VARNA[bs] >= VARNA[gs] ? 1 : 0]);
  const vb = VASHYA[bs], vg = VASHYA[gs], pair = [vb, vg].sort().join('');
  K.push(['vashya', 2, vb === vg ? 2 : ['cn', 'cj', 'jk', 'jn'].includes(pair) ? 1 : ['cv', 'nv'].includes(pair) ? .5 : 0]);
  const tara = (a, b) => [3, 5, 7].includes(((b - a + 27) % 27 + 1) % 9) ? 0 : 1.5;
  K.push(['tara', 3, tara(gn, bn) + tara(bn, gn)]);
  const yb = YONI[bn], yg = YONI[gn];
  K.push(['yoni', 4, yb === yg ? 4 : YONI_ENEMY.some(e => e.includes(yb) && e.includes(yg)) ? 0 : 2]);
  const lb = SIGNS[bs].ruler, lg = SIGNS[gs].ruler, r1 = rel(lb, lg), r2 = rel(lg, lb), s = r1 + r2;
  K.push(['maitri', 5, lb === lg || s === 4 ? 5 : s === 3 ? 4 : s === 2 ? (r1 === 1 ? 3 : 1) : s === 1 ? .5 : 0]);
  const ga = GANA[bn], gg = GANA[gn];
  K.push(['gana', 6, ga === gg ? 6 : (ga + gg === 1) ? 5 : (ga + gg === 2) ? 1 : 0]);
  const d = (bs - gs + 12) % 12 + 1;
  K.push(['bhakoot', 7, [2, 12, 5, 9, 6, 8].includes(d) && lb !== lg ? 0 : 7]);
  const nadi = i => [0, 1, 2, 2, 1, 0][i % 6];
  K.push(['nadi', 8, nadi(bn) === nadi(gn) && bn !== gn ? 0 : 8]);
  return { K, total: K.reduce((a, k) => a + k[2], 0) };
}
const KNAME = { varna: ['Varna', 'వర్ణ', 'Spiritual & ego compatibility', 'ఆధ్యాత్మిక, స్వభావ అనుకూలత'], vashya: ['Vashya', 'వశ్య', 'Mutual attraction & influence', 'పరస్పర ఆకర్షణ, ప్రభావం'],
  tara: ['Tara', 'తార', 'Health & well-being of the couple', 'దంపతుల ఆరోగ్యం, శ్రేయస్సు'], yoni: ['Yoni', 'యోని', 'Physical & intimate harmony', 'శారీరక, సాన్నిహిత్య అనుకూలత'],
  maitri: ['Graha Maitri', 'గ్రహ మైత్రి', 'Mental wavelength & friendship', 'మానసిక సామరస్యం, స్నేహం'], gana: ['Gana', 'గణ', 'Temperament & nature', 'స్వభావం, ప్రవర్తన'],
  bhakoot: ['Bhakoot', 'భకూట', 'Family welfare, finance & love', 'కుటుంబ శ్రేయస్సు, ఆర్థికం, ప్రేమ'], nadi: ['Nadi', 'నాడి', 'Health & progeny (most important)', 'ఆరోగ్యం, సంతానం (అత్యంత ముఖ్యం)'] };

const _renderMatchSign = renderMatch;
renderMatch = function () {
  const v = $('#v-match'); S.matchMode = S.matchMode || 'dob';
  if (S.matchMode === 'sign') {
    _renderMatchSign();
    v.insertAdjacentHTML('afterbegin', matchSwitch()); bindMatchSwitch(); return;
  }
  const me = S.profile || {}, mb = S.matchBoy || (store.get('myGender', 'm') === 'm' ? me : {}), mg = S.matchGirl || (store.get('myGender', 'm') === 'f' ? me : {});
  v.innerHTML = `${matchSwitch()}
  <div class="card"><h2>${LL('Marriage matching', 'వివాహ పొంతన')} <span class="muted" style="font-size:14px">${LL('Guna Milan', 'గుణ మేళనం')}</span></h2>
    <p class="muted small" style="margin:0 0 10px">${LL('Enter birth details of both — Ashtakoota 36-point matching from the Moon\'s nakshatra, plus Kuja (Manglik) dosha check.', 'ఇద్దరి జనన వివరాలు నమోదు చేయండి — చంద్ర నక్షత్రం ఆధారంగా అష్టకూట 36 గుణాల పొంతన, కుజ దోష పరిశీలన.')}</p>
    <h3>🤵 ${LL('Boy', 'వరుడు')}</h3>${birthFields('mB', mb)}
    <div style="text-align:center;margin:8px 0"><button class="chip" id="mSwap">⇅ ${LL('swap', 'మార్చు')}</button></div>
    <h3>👰 ${LL('Girl', 'వధువు')}</h3>${birthFields('mG', mg)}
    <button class="btn" style="width:100%;margin-top:14px" id="mGo">💞 ${LL('Match Horoscopes', 'జాతకాలు పొంతన చూడండి')}</button>
  </div><div id="matchRes"></div>`;
  bindMatchSwitch(); bindBirth('mB'); bindBirth('mG');
  $('#mSwap').onclick = () => { buzz(); S.matchBoy = readRaw('mG'); S.matchGirl = readRaw('mB'); store.set('myGender', store.get('myGender', 'm') === 'm' ? 'f' : 'm'); renderMatch(); };
  $('#mGo').onclick = e => {
    const b = readBirth('mB', LL('Boy', 'వరుడు')), g = readBirth('mG', LL('Girl', 'వధువు')); if (!b || !g) return;
    S.matchBoy = b; S.matchGirl = g; buzz([15, 30, 15]); showGuna(b, g); sparkle(e.target, ['💖', '✨', '💫', '❤']);
  };
};
function readRaw(id) { const r = $('#' + id), g = f => r.querySelector(`[data-f=${f}]`); return { name: g('name').value, date: g('date').value, time: g('time').value, timeKnown: !g('unk').checked, city: g('city').value }; }
function matchSwitch() { return `<div class="tabs" id="matchMode"><button data-mm="dob" class="${S.matchMode === 'dob' ? 'on' : ''}">📅 ${LL('By birth details', 'జనన వివరాలతో')}</button><button data-mm="sign" class="${S.matchMode === 'sign' ? 'on' : ''}">♈ ${LL('By zodiac sign', 'రాశి ద్వారా')}</button></div>`; }
function bindMatchSwitch() { document.querySelectorAll('#matchMode button').forEach(b => b.onclick = () => { buzz(); S.matchMode = b.dataset.mm; renderMatch(); }); }

function showGuna(b, g) {
  const B = vedicOf(b), G = vedicOf(g), M = gunaMilan(B, G), tot = M.total, C = 2 * Math.PI * 72;
  const verdict = tot >= 28 ? LL('Excellent match', 'అత్యుత్తమ పొంతన') : tot >= 24 ? LL('Very good match', 'చాలా మంచి పొంతన') : tot >= 18 ? LL('Acceptable match', 'ఆమోదయోగ్యమైన పొంతన') : LL('Not recommended', 'పొంతన తక్కువ');
  const nadiD = M.K[7][2] === 0, bhakD = M.K[6][2] === 0, ganaD = M.K[5][2] === 0;
  const mang = v => v.p.timeKnown ? [1, 2, 4, 7, 8, 12].includes(v.marsH) : [1, 2, 4, 7, 8, 12].includes(v.marsHm);
  const mb = mang(B), mgl = mang(G);
  const mtxt = mb === mgl ? (mb ? LL('Both have Kuja dosha — it cancels out (dosha samyam). ✓', 'ఇద్దరికీ కుజ దోషం ఉంది — ఒకదానికొకటి సరిపోతుంది (దోష సామ్యం). ✓') : LL('Neither has Kuja dosha. ✓', 'ఇద్దరికీ కుజ దోషం లేదు. ✓'))
    : LL(`Kuja dosha only in the ${mb ? 'boy' : 'girl'}'s chart — consult an astrologer for remedies (e.g. Kuja shanti).`, `కుజ దోషం ${mb ? 'వరుడి' : 'వధువు'} జాతకంలో మాత్రమే ఉంది — పరిహారాల కోసం (ఉదా: కుజ శాంతి) జ్యోతిష్కుడిని సంప్రదించండి.`);
  const per = (x, nm) => `<div><b>${esc(x.p.name)}</b><span>${nm}</span><div class="small">${sName(SIGNS[x.moonSign])} · ${nakName(x.nak.idx)} ${x.nak.pada}</div></div>`;
  const summary = [];
  summary.push(LL(`${esc(b.name)} and ${esc(g.name)} score <b>${tot} out of 36</b> gunas — ${verdict.toLowerCase()}.`, `${esc(b.name)}, ${esc(g.name)} లకు <b>36 లో ${tot}</b> గుణాలు కలిశాయి — ${verdict}.`));
  if (nadiD) summary.push(LL('⚠ Nadi dosha: both share the same Nadi — traditionally considered serious for health and children; remedies are advised.', '⚠ నాడీ దోషం: ఇద్దరిదీ ఒకే నాడి — ఆరోగ్యం, సంతానం విషయంలో ముఖ్యమైన దోషంగా భావిస్తారు; పరిహారాలు అవసరం.'));
  if (bhakD) summary.push(LL('⚠ Bhakoot dosha: the Moon signs are in a 2/12, 5/9 or 6/8 relation — may affect finances or harmony.', '⚠ భకూట దోషం: చంద్ర రాశులు 2/12, 5/9 లేదా 6/8 స్థానాల్లో ఉన్నాయి — ఆర్థికం లేదా సామరస్యంపై ప్రభావం ఉండవచ్చు.'));
  if (ganaD) summary.push(LL('Gana mismatch — temperaments differ; patience and understanding are needed.', 'గణ దోషం — స్వభావాలు భిన్నం; ఓర్పు, అవగాహన అవసరం.'));
  if (!nadiD && !bhakD && tot >= 18) summary.push(LL('No major doshas in the koota matching. ✓', 'కూట పొంతనలో పెద్ద దోషాలు లేవు. ✓'));
  $('#matchRes').innerHTML = `<div class="card">
    <div class="big3 two">${per(B, '🤵 ' + LL('Boy', 'వరుడు'))}${per(G, '👰 ' + LL('Girl', 'వధువు'))}</div>
    <div class="ringBox"><svg viewBox="0 0 170 170" width="170" height="170"><defs><linearGradient id="mrg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ec4899"/><stop offset="1" stop-color="#f7c96b"/></linearGradient></defs>
      <circle cx="85" cy="85" r="72" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"/>
      <circle id="mring" cx="85" cy="85" r="72" fill="none" stroke="url(#mrg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 85 85)" style="transition:stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)"/></svg>
      <div class="val"><div><span id="mnum">0</span><span style="font-size:18px">/36</span><small>${verdict}</small></div></div></div>
    <p>${summary.join('<br>')}</p></div>
  <div class="card"><h3>${LL('Ashtakoota — 8 factors', 'అష్టకూటాలు — 8 అంశాలు')}</h3><div class="meters">${M.K.map(([k, max, s]) => `
    <div class="meter open"><div class="top"><span>${LL(KNAME[k][0], KNAME[k][1])} <span class="muted small">· ${LL(KNAME[k][2], KNAME[k][3])}</span></span><span class="pct">${s}/${max}</span></div>
    <div class="bar"><i style="background:${s / max >= .7 ? '#34d399' : s / max >= .4 ? '#fbbf24' : '#f87171'}" data-w="${Math.max(4, s / max * 100)}"></i></div></div>`).join('')}</div></div>
  <div class="card"><h3>🔥 ${LL('Kuja (Manglik) dosha', 'కుజ దోషం')}</h3>
    <p style="margin:0">${LL('Boy', 'వరుడు')}: <b>${mb ? LL('Yes', 'ఉంది') : LL('No', 'లేదు')}</b> (${LL('Mars in house', 'కుజుడు')} ${B.p.timeKnown ? B.marsH : B.marsHm}${isTe() ? 'వ ఇంట్లో' : ''}) · ${LL('Girl', 'వధువు')}: <b>${mgl ? LL('Yes', 'ఉంది') : LL('No', 'లేదు')}</b> (${LL('Mars in house', 'కుజుడు')} ${G.p.timeKnown ? G.marsH : G.marsHm}${isTe() ? 'వ ఇంట్లో' : ''})<br>${mtxt}</p>
    <p class="small muted" style="margin:8px 0 0">${LL('Traditional guidance only. 18+ gunas is generally accepted; love, understanding and family support matter most.', 'సాంప్రదాయ మార్గదర్శనం మాత్రమే. సాధారణంగా 18+ గుణాలు ఆమోదయోగ్యం; ప్రేమ, అవగాహన, కుటుంబ మద్దతే అన్నిటికన్నా ముఖ్యం.')}</p></div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $('#mring').style.strokeDashoffset = C * (1 - tot / 36);
    document.querySelectorAll('#matchRes .bar i').forEach(b => b.style.width = b.dataset.w + '%');
    let n = 0; const tm = setInterval(() => { n = Math.min(tot, n + .5); $('#mnum').textContent = n % 1 ? n.toFixed(1) : n; if (n >= tot) clearInterval(tm); }, 30);
  }));
  $('#matchRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* Vedic Rasi — one big highlight; Lagna & Sun sign shown small below */
function rasiCard(p) {
  const v = vedicOf(p), ms = SIGNS[v.moonSign], lg = SIGNS[v.lagna], ss = SIGNS[signOf(v.P.Sun.lon)], nk = v.nak, te = isTe();
  const nm = s => te ? s.te : s.v, alt = s => te ? `${s.v} · ${s.n}` : `${s.te} · ${s.n}`;
  const who = S.guest ? LL(`${esc(p.name)}'s Rasi`, `${esc(p.name)} రాశి`) : LL('Your Rasi', 'మీ రాశి');
  return `<div class="card hero rasiHero" style="--hero:${ms.col}">
    <div class="glyphRing">${ringSVG(ms.col)}<span class="big">${G(ms.g)}</span></div>
    <div style="flex:1;position:relative;z-index:1">
      <div class="muted small">${who} <span style="opacity:.7">(${LL('Janma Rashi', 'జన్మ రాశి')})</span></div>
      <div class="nm">${nm(ms)}</div>
      <div class="muted small">${alt(ms)}</div>
      <div class="rasiNak">☾ ${te ? NAK[nk.idx][1] : NAK[nk.idx][0]} ${LL('nakshatra', 'నక్షత్రం')} · ${te ? nk.pada + 'వ పాదం' : 'pada ' + nk.pada}</div>
    </div></div>
  <div class="rasiMini">
    <div><span>${LL('Lagna (Ascendant)', 'లగ్నం')}</span><b>${G(lg.g)} ${nm(lg)}</b>${p.timeKnown ? '' : `<i>${LL('time unknown', 'సమయం తెలియదు')}</i>`}</div>
    <div><span>${LL('Sun sign', 'సూర్య రాశి')}</span><b>${G(ss.g)} ${nm(ss)}</b></div>
    <div><span>${LL('Star lord', 'నక్షత్ర అధిపతి')}</span><b>${pName(NAK[nk.idx][2])}</b></div>
  </div>
  <p class="small muted" style="margin:-4px 4px 12px">${LL('Your Rasi is the Moon sign — used for daily predictions, marriage matching and Sade Sati. Lagna and Sun sign are other parts of the chart, not your Rasi.', 'మీ రాశి అంటే చంద్ర రాశి — దిన ఫలాలు, పెళ్లి పొంతన, ఏలినాటి శని దీనితోనే చూస్తారు. లగ్నం, సూర్య రాశి జాతకంలోని ఇతర అంశాలు, అవి మీ రాశి కాదు.')}</p>`;
}
