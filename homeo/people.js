'use strict';
/* Homeo Mitra — patient profiles (self + family + others) and per-problem case records.
   hm_people: [{id,name,rel,age,sex,preg,chronic,allergy,meds,cases:[{id,d,last,title,comp,tags,dur,asked,res,ai,status}]}]
   hm_active: id of the selected person */
const PU = {
  whoFor: ['Consulting for', 'ఎవరి కోసం', 'किसके लिए'],
  add: ['Add person', 'వ్యక్తిని చేర్చండి', 'व्यक्ति जोड़ें'],
  edit: ['Edit', 'మార్చు', 'बदलें'],
  newP: ['New patient', 'కొత్త రోగి', 'नया मरीज़'],
  editP: ['Patient record', 'రోగి రికార్డు', 'मरीज़ का रिकॉर्ड'],
  name: ['Name', 'పేరు', 'नाम'],
  namePh: ['e.g. Ravi', 'ఉదా: రవి', 'जैसे: रवि'],
  rel: ['Relation', 'సంబంధం', 'रिश्ता'],
  rels: { self: ['Myself', 'నేనే', 'मैं खुद'], spouse: ['Spouse', 'భార్య / భర్త', 'पति / पत्नी'], child: ['Son / Daughter', 'కొడుకు / కూతురు', 'बेटा / बेटी'],
    parent: ['Mother / Father', 'అమ్మ / నాన్న', 'माँ / पिता'], sib: ['Brother / Sister', 'అన్న / అక్క / తమ్ముడు / చెల్లి', 'भाई / बहन'], other: ['Relative / Friend', 'బంధువు / స్నేహితులు', 'रिश्तेदार / दोस्त'] },
  age: ['Age (years — 0 for baby under 1)', 'వయసు (ఏళ్లు — 1 ఏడాది లోపు అయితే 0)', 'उम्र (साल — 1 साल से कम हो तो 0)'],
  sex: ['Sex', 'లింగం', 'लिंग'],
  male: ['Male', 'పురుషుడు', 'पुरुष'], female: ['Female', 'స్త్రీ', 'महिला'], boy: ['boy', 'అబ్బాయి', 'लड़का'], girl: ['girl', 'అమ్మాయి', 'लड़की'],
  preg: ['Pregnant now', 'ప్రస్తుతం గర్భిణీ', 'अभी गर्भवती'],
  chronic: ['Long-term illnesses', 'దీర్ఘకాల వ్యాధులు', 'पुरानी बीमारियाँ'],
  chronicPh: ['e.g. diabetes, BP, thyroid, asthma', 'ఉదా: షుగర్, బీపీ, థైరాయిడ్, ఆస్తమా', 'जैसे: शुगर, बीपी, थायरॉइड, अस्थमा'],
  allergy: ['Allergies', 'అలర్జీలు', 'एलर्जी'],
  meds: ['Current medicines', 'ప్రస్తుతం వాడుతున్న మందులు', 'अभी चल रही दवाएँ'],
  nature: ['Nature / constitution (optional)', 'స్వభావం / శరీర తత్వం (ఐచ్ఛికం)', 'स्वभाव / प्रकृति (वैकल्पिक)'],
  naturePh: ['e.g. feels cold easily, anxious, likes sweets', 'ఉదా: చలి ఎక్కువ, ఆందోళన, తీపి ఇష్టం', 'जैसे: ठंड ज़्यादा लगती है, घबराहट, मीठा पसंद'],
  save: ['Save', 'సేవ్ చేయండి', 'सेव करें'],
  del: ['Delete', 'తొలగించు', 'हटाएँ'],
  cancel: ['Cancel', 'రద్దు', 'रद्द करें'],
  needName: ['Please enter a name', 'దయచేసి పేరు రాయండి', 'कृपया नाम लिखें'],
  delQ: ['Delete this person and all their records?', 'ఈ వ్యక్తిని, వారి అన్ని రికార్డులను తొలగించాలా?', 'इस व्यक्ति और उनके सभी रिकॉर्ड हटाएँ?'],
  yrs: ['yrs', 'ఏళ్లు', 'साल'], baby: ['baby', 'పసిబిడ్డ', 'शिशु'],
  hello: ['Namaste! 🙏 I am **Dr. Mitra**. Today I am seeing **{name}** ({info}).', 'నమస్కారం! 🙏 నేను **డాక్టర్ మిత్ర**. ఈరోజు **{name}** ({info}) గురించి చూస్తున్నాను.', 'नमस्ते! 🙏 मैं **डॉ. मित्र** हूँ। आज मैं **{name}** ({info}) को देख रहा हूँ।'],
  known: ['I already have the saved record: {k}. I won\'t ask these again.', 'సేవ్ చేసిన రికార్డు నా దగ్గర ఉంది: {k}. ఇవి మళ్ళీ అడగను.', 'सेव किया हुआ रिकॉर्ड मेरे पास है: {k}। ये दोबारा नहीं पूछूँगा।'],
  sameQ: ['Is this about an earlier problem, or something new?', 'ఇది ఇంతకు ముందు చూపించిన సమస్యేనా, లేక కొత్తదా?', 'क्या यह पहले वाली समस्या है, या कुछ नया?'],
  newProb: ['🆕 A new problem', '🆕 కొత్త సమస్య', '🆕 नई समस्या'],
  contCase: ['Continuing the **{t}** case from {d}. I have the full history{r} — I will only ask what has changed.', '{d} నాటి **{t}** కేసును కొనసాగిస్తున్నాను. పూర్తి చరిత్ర నా దగ్గర ఉంది{r} — ఏమి మారిందో మాత్రమే అడుగుతాను.', '{d} वाले **{t}** केस को आगे बढ़ा रहा हूँ। पूरी हिस्ट्री मेरे पास है{r} — सिर्फ़ यह पूछूँगा कि क्या बदला।'],
  lastRx: [' (last advice: {x})', ' (చివరి సూచన: {x})', ' (पिछली सलाह: {x})'],
  howNow: ['How is it now, compared to last time?', 'గతసారితో పోలిస్తే ఇప్పుడు ఎలా ఉంది?', 'पिछली बार की तुलना में अब कैसा है?'],
  st: [[['😊 Much better', '😊 చాలా మెరుగు', '😊 काफ़ी बेहतर'], 'better'], [['🙂 A little better', '🙂 కొంచెం మెరుగు', '🙂 थोड़ा बेहतर'], 'bit'],
    [['😐 Same', '😐 అలాగే ఉంది', '😐 वैसा ही'], 'same'], [['😟 Worse', '😟 ఎక్కువైంది', '😟 बढ़ गया'], 'worse'], [['➕ New symptoms too', '➕ కొత్త లక్షణాలు కూడా', '➕ नए लक्षण भी'], 'new']],
  better: ['Good to hear! 🌿 When improvement is clear, take the remedy **less often** (once a day, then stop when well). Don\'t switch remedies while it is working.', 'సంతోషం! 🌿 బాగా మెరుగైతే మందు **తక్కువసార్లు** వాడండి (రోజుకు ఒకసారి, బాగైతే ఆపండి). పని చేస్తుండగా మందు మార్చకండి.', 'अच्छी बात है! 🌿 सुधार साफ़ हो तो दवा **कम बार** लें (दिन में एक बार, ठीक होने पर बंद)। असर हो रहा हो तो दवा न बदलें।'],
  tellNew: ['Tell me what is new or different (type or 🎤), then tap **Show remedies**.', 'కొత్తగా ఏమి వచ్చింది / ఏమి మారింది చెప్పండి (టైప్ లేదా 🎤), తర్వాత **మందులు చూపించు** నొక్కండి.', 'क्या नया है या क्या बदला, बताइए (लिखें या 🎤), फिर **दवाएँ दिखाएँ** दबाएँ।'],
  moreQ: ['❓ Ask me a few more questions', '❓ ఇంకొన్ని ప్రశ్నలు అడగండి', '❓ कुछ और सवाल पूछिए'],
  records: ['Records', 'రికార్డులు', 'रिकॉर्ड'],
  noCases: ['No consultations yet.', 'ఇంకా సంప్రదింపులు లేవు.', 'अभी कोई परामर्श नहीं।'],
  visits: ['visits', 'సార్లు', 'बार'],
  fuAI: ['Follow-up of my earlier problem: {t}. Status now: {s}.', 'నా ముందటి సమస్య ఫాలో-అప్: {t}. ఇప్పుడు పరిస్థితి: {s}.', 'मेरी पिछली समस्या का फ़ॉलो-अप: {t}। अब स्थिति: {s}।'],
};
const STATUS_EN = { better: 'much better', bit: 'a little better', same: 'same', worse: 'worse', new: 'new symptoms also' };

const People = {
  all() { return LS.get('hm_people', []); },
  saveAll(a) { LS.set('hm_people', a); },
  get(id) { return this.all().find(p => p.id === id) || null; },
  active() { const a = this.all(); return a.find(p => p.id === LS.get('hm_active', '')) || a[0] || null; },
  setActive(id) { LS.set('hm_active', id); },
  upsert(p) { const a = this.all(), i = a.findIndex(x => x.id === p.id); if (i >= 0) a[i] = p; else a.push(p); this.saveAll(a); },
  remove(id) { this.saveAll(this.all().filter(p => p.id !== id)); LS.set('hm_hist', LS.get('hm_hist', []).filter(h => h.pid !== id)); },
};
function groupOf(p) {
  if (!p) return 'adult';
  const a = p.age === '' || p.age == null ? null : +p.age;
  if (p.sex === 'f' && p.preg) return 'preg';
  if (a != null && a < 1) return 'infant';
  if (a != null && a < 13) return 'child';
  if (a != null && a >= 60) return 'elder';
  return 'adult';
}
const AVA = { self: '🧑', spouse: '💑', child: '🧒', parent: '🧓', sib: '👫', other: '🙂' };
function avatarOf(p) { const a = +p.age; if (p.age !== '' && a < 1) return '👶'; if (p.age !== '' && a < 13) return p.sex === 'f' ? '👧' : '👦'; if (a >= 60) return p.sex === 'f' ? '👵' : '👴'; if (p.preg) return '🤰'; return p.sex === 'f' ? '👩' : p.sex === 'm' ? '👨' : AVA[p.rel] || '🙂'; }
function infoML(p) {
  const ag = p.age === '' || p.age == null ? null : +p.age;
  return [0, 1, 2].map(i => [PU.rels[p.rel] ? PU.rels[p.rel][i] : '', ag == null ? '' : ag < 1 ? PU.baby[i] : ag + ' ' + PU.yrs[i], p.sex ? (ag != null && ag < 13 ? (p.sex === 'f' ? PU.girl : PU.boy) : (p.sex === 'f' ? PU.female : PU.male))[i] : '', p.preg ? PU.preg[i] : ''].filter(Boolean).join(', '));
}
function knownML(p) {
  const parts = [[PU.chronic, p.chronic], [PU.allergy, p.allergy], [PU.meds, p.meds], [PU.nature, p.nature]].filter(x => x[1]);
  if (!parts.length) return null;
  return [0, 1, 2].map(i => parts.map(([l, v]) => l[i].replace(/ \(.*\)$/, '') + ': ' + v).join('; '));
}
/* profile string for the AI (English labels) */
function profileText(p) {
  if (!p) return '';
  const g = { adult: 'adult', child: 'child', infant: 'infant under 1 year', elder: 'elderly', preg: 'pregnant woman' }[groupOf(p)];
  return [`Name: ${p.name}`, `relation to app user: ${p.rel}`, p.age !== '' ? `age: ${p.age}` : '', p.sex ? `sex: ${p.sex === 'f' ? 'female' : 'male'}` : '', `group: ${g}`,
    p.chronic ? `long-term illnesses: ${p.chronic}` : '', p.allergy ? `allergies: ${p.allergy}` : '', p.meds ? `current medicines: ${p.meds}` : '', p.nature ? `constitution/nature: ${p.nature}` : ''].filter(Boolean).join('; ');
}
function caseText4AI(c) {
  if (!c) return '';
  const rem = (c.res || []).map(id => REMEDIES.find(r => r.id === id)?.s).filter(Boolean);
  return [`First seen ${c.d.slice(0, 10)}, last ${c.last.slice(0, 10)}, visits ${c.n || 1}`,
    `symptoms: ${(c.tags || []).map(t => TAGS[t] ? TAGS[t][0] : t).join(', ')}`, c.dur ? `duration: ${c.dur}` : '',
    rem.length ? `remedies suggested: ${rem.join(', ')}` : '', c.status ? `status at last visit: ${STATUS_EN[c.status] || c.status}` : '',
    c.ai ? `last advice given: ${c.ai}` : ''].filter(Boolean).join('; ');
}

/* ── home strip ── */
function renderPeople() {
  const box = $('#people'); if (!box) return;
  const a = People.all(), act = People.active();
  $('#pWho').textContent = tr(PU.whoFor);
  box.innerHTML = a.map(p => `<button class="pchip${act && p.id === act.id ? ' on' : ''}" data-id="${p.id}"><span class="pav">${avatarOf(p)}</span><span class="pn">${esc(p.name)}</span>${act && p.id === act.id ? `<span class="ped" data-ed="${p.id}" title="${esc(tr(PU.edit))}">✎</span>` : ''}</button>`).join('')
    + `<button class="pchip add" id="pAdd"><span class="pav">＋</span><span class="pn">${esc(tr(PU.add))}</span></button>`;
  box.querySelectorAll('.pchip[data-id]').forEach(b => b.onclick = e => {
    if (e.target.dataset.ed) return openPerson(People.get(e.target.dataset.ed));
    People.setActive(b.dataset.id); renderPeople(); renderHomeRecords();
  });
  $('#pAdd').onclick = () => openPerson(null);
  renderHomeRecords();
}
function renderHomeRecords() {
  const p = People.active(), el = $('#hHisS'); if (!el) return;
  const n = p ? LS.get('hm_hist', []).filter(h => h.pid === p.id).length : LS.get('hm_hist', []).length;
  el.textContent = p ? `${p.name} · ${n} ${tr(PU.visits)}` : tr(U.hHisS);
}

/* ── profile form ── */
function openPerson(p, after) {
  const isNew = !p;
  p = p || { id: 'p' + Date.now(), name: '', rel: People.all().length ? 'other' : 'self', age: '', sex: '', preg: false, chronic: '', allergy: '', meds: '', nature: '', cases: [] };
  const opt = Object.entries(PU.rels).map(([k, ml]) => `<option value="${k}" ${p.rel === k ? 'selected' : ''}>${esc(tr(ml))}</option>`).join('');
  const html = `<div class="pform">
    <label>${esc(tr(PU.name))}<input id="pfName" value="${esc(p.name)}" placeholder="${esc(tr(PU.namePh))}" autocomplete="off"></label>
    <div class="two"><label>${esc(tr(PU.rel))}<select id="pfRel">${opt}</select></label>
    <label>${esc(tr(PU.age)).replace(/ \(.*\)/, '')}<input id="pfAge" type="number" min="0" max="120" inputmode="numeric" value="${esc(p.age)}" placeholder="${esc(tr(PU.age).match(/\((.*)\)/)?.[1] || '')}"></label></div>
    <div class="seg"><span>${esc(tr(PU.sex))}</span><label><input type="radio" name="pfSex" value="m" ${p.sex === 'm' ? 'checked' : ''}> ${esc(tr(PU.male))}</label><label><input type="radio" name="pfSex" value="f" ${p.sex === 'f' ? 'checked' : ''}> ${esc(tr(PU.female))}</label></div>
    <label class="ck" id="pfPregL" ${p.sex === 'f' ? '' : 'hidden'}><input type="checkbox" id="pfPreg" ${p.preg ? 'checked' : ''}> 🤰 ${esc(tr(PU.preg))}</label>
    <label>${esc(tr(PU.chronic))}<input id="pfChr" value="${esc(p.chronic)}" placeholder="${esc(tr(PU.chronicPh))}"></label>
    <label>${esc(tr(PU.allergy))}<input id="pfAll" value="${esc(p.allergy)}"></label>
    <label>${esc(tr(PU.meds))}<input id="pfMed" value="${esc(p.meds)}"></label>
    <label>${esc(tr(PU.nature))}<input id="pfNat" value="${esc(p.nature || '')}" placeholder="${esc(tr(PU.naturePh))}"></label>
    ${isNew ? '' : `<button class="pdel" id="pfDel">🗑 ${esc(tr(PU.del))}</button>`}</div>`;
  const m = modal(tr(isNew ? PU.newP : PU.editP), html, [[tr(PU.cancel), null], [tr(PU.save), () => {}]]);
  const saveBtn = m.querySelector('.mbtns .pri');
  m.querySelectorAll('input[name=pfSex]').forEach(r => r.onchange = () => { m.querySelector('#pfPregL').hidden = r.value !== 'f'; });
  saveBtn.onclick = () => {
    const name = m.querySelector('#pfName').value.trim();
    if (!name) { m.querySelector('#pfName').focus(); m.querySelector('#pfName').placeholder = tr(PU.needName); return; }
    const sex = (m.querySelector('input[name=pfSex]:checked') || {}).value || '';
    const age = m.querySelector('#pfAge').value.trim();
    Object.assign(p, { name, rel: m.querySelector('#pfRel').value, age: age === '' ? '' : Math.max(0, Math.min(120, +age)), sex,
      preg: sex === 'f' && m.querySelector('#pfPreg').checked, chronic: m.querySelector('#pfChr').value.trim(), allergy: m.querySelector('#pfAll').value.trim(),
      meds: m.querySelector('#pfMed').value.trim(), nature: m.querySelector('#pfNat').value.trim() });
    People.upsert(p); People.setActive(p.id); m.remove(); renderPeople();
    after && after(p);
  };
  const d = m.querySelector('#pfDel');
  if (d) d.onclick = () => { if (!confirm(tr(PU.delQ))) return; People.remove(p.id); LS.set('hm_active', ''); m.remove(); renderPeople(); };
  setTimeout(() => isNew && m.querySelector('#pfName').focus(), 50);
}

/* ── case records ── */
function recentCases(p) {
  const lim = Date.now() - 180 * 864e5;
  return (p && p.cases || []).filter(c => Date.parse(c.last) > lim).sort((a, b) => b.last.localeCompare(a.last)).slice(0, 4);
}
function dateStr(iso) { return new Date(iso).toLocaleDateString(lang === 'en' ? 'en-IN' : lang + '-IN', { day: 'numeric', month: 'short' }); }
/* called by saveConsult(): store/refresh this problem's case inside the person's record */
function saveCase() {
  const p = st.pid && People.get(st.pid); if (!p) return;
  p.cases = p.cases || [];
  const last = [...st.msgs].reverse();
  const res = last.find(m => m.res), ai = last.find(m => m.ai);
  let c = p.cases.find(x => x.id === st.caseId);
  if (!c) { c = { id: st.caseId, d: new Date().toISOString(), n: 1 }; p.cases.unshift(c); }
  else if (!st.caseTouched) c.n = (c.n || 1) + 1;
  st.caseTouched = true;
  const comp = st.complaints.length ? st.complaints.slice() : (c.comp || []);
  Object.assign(c, { last: new Date().toISOString(), comp, title: comp.length ? mlJoin(comp.map(tagML)) : (c.title || null),
    tags: Object.keys(st.tags), dur: st.dur || c.dur || null, asked: [...st.asked], status: st.fuStatus || c.status || null,
    res: res ? res.res.ids : (c.res || []), ai: ai ? ai.txt.replace(/[*#>]/g, '').slice(0, 700) : (c.ai || '') });
  p.cases = p.cases.slice(0, 25);
  People.upsert(p);
}
