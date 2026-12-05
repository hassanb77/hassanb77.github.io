'use strict';
/* ================= DATA ================= */
const VS = '︎';
const SIGNS = [
  { n: 'Aries', v: 'Mesha', te: 'మేషం', g: '♈', el: 'Fire', q: 'Cardinal', ruler: 'Mars', dates: 'Mar 21 – Apr 19', col: '#ef4444', traits: ['Bold', 'Energetic', 'Pioneering', 'Impatient', 'Honest'], about: 'The trailblazer of the zodiac. Aries leads with courage and raw enthusiasm, loves a challenge and acts fast — sometimes before thinking.' },
  { n: 'Taurus', v: 'Vrishabha', te: 'వృషభం', g: '♉', el: 'Earth', q: 'Fixed', ruler: 'Venus', dates: 'Apr 20 – May 20', col: '#22c55e', traits: ['Loyal', 'Patient', 'Sensual', 'Stubborn', 'Reliable'], about: 'Grounded and steady, Taurus loves comfort, beauty and good food. Slow to change, but once committed, utterly dependable.' },
  { n: 'Gemini', v: 'Mithuna', te: 'మిథునం', g: '♊', el: 'Air', q: 'Mutable', ruler: 'Mercury', dates: 'May 21 – Jun 20', col: '#facc15', traits: ['Curious', 'Witty', 'Adaptable', 'Restless', 'Social'], about: 'Quick-minded and endlessly curious, Gemini thrives on conversation, ideas and variety. Two sides, many talents.' },
  { n: 'Cancer', v: 'Karka', te: 'కర్కాటకం', g: '♋', el: 'Water', q: 'Cardinal', ruler: 'Moon', dates: 'Jun 21 – Jul 22', col: '#e2e8f0', traits: ['Caring', 'Intuitive', 'Protective', 'Moody', 'Loyal'], about: 'The nurturer. Cancer feels deeply, protects loved ones fiercely and treasures home, family and memories.' },
  { n: 'Leo', v: 'Simha', te: 'సింహం', g: '♌', el: 'Fire', q: 'Fixed', ruler: 'Sun', dates: 'Jul 23 – Aug 22', col: '#f59e0b', traits: ['Confident', 'Generous', 'Creative', 'Proud', 'Warm'], about: 'Radiant and big-hearted, Leo was born to shine. Natural leaders who love to celebrate life and the people in it.' },
  { n: 'Virgo', v: 'Kanya', te: 'కన్య', g: '♍', el: 'Earth', q: 'Mutable', ruler: 'Mercury', dates: 'Aug 23 – Sep 22', col: '#84cc16', traits: ['Analytical', 'Helpful', 'Precise', 'Critical', 'Modest'], about: 'Practical perfectionists, Virgos notice every detail and find joy in being useful, organised and healthy.' },
  { n: 'Libra', v: 'Tula', te: 'తుల', g: '♎', el: 'Air', q: 'Cardinal', ruler: 'Venus', dates: 'Sep 23 – Oct 22', col: '#f472b6', traits: ['Charming', 'Fair', 'Diplomatic', 'Indecisive', 'Artistic'], about: 'Seekers of harmony and beauty, Libras balance every scale — relationships, aesthetics and justice matter most.' },
  { n: 'Scorpio', v: 'Vrischika', te: 'వృశ్చికం', g: '♏', el: 'Water', q: 'Fixed', ruler: 'Mars', dates: 'Oct 23 – Nov 21', col: '#b91c1c', traits: ['Intense', 'Passionate', 'Loyal', 'Secretive', 'Brave'], about: 'Deep, magnetic and transformative. Scorpio feels everything intensely and never does anything halfway.' },
  { n: 'Sagittarius', v: 'Dhanu', te: 'ధనుస్సు', g: '♐', el: 'Fire', q: 'Mutable', ruler: 'Jupiter', dates: 'Nov 22 – Dec 21', col: '#a855f7', traits: ['Optimistic', 'Adventurous', 'Philosophical', 'Blunt', 'Free'], about: 'The archer aims high — travel, wisdom and freedom fuel Sagittarius, along with a great sense of humour.' },
  { n: 'Capricorn', v: 'Makara', te: 'మకరం', g: '♑', el: 'Earth', q: 'Cardinal', ruler: 'Saturn', dates: 'Dec 22 – Jan 19', col: '#64748b', traits: ['Ambitious', 'Disciplined', 'Responsible', 'Reserved', 'Patient'], about: 'Steady climbers, Capricorns build lasting success through patience, planning and hard work.' },
  { n: 'Aquarius', v: 'Kumbha', te: 'కుంభం', g: '♒', el: 'Air', q: 'Fixed', ruler: 'Saturn', dates: 'Jan 20 – Feb 18', col: '#06b6d4', traits: ['Original', 'Humanitarian', 'Independent', 'Detached', 'Visionary'], about: 'Inventive free thinkers, Aquarians care about the bigger picture and love to break the mould.' },
  { n: 'Pisces', v: 'Meena', te: 'మీనం', g: '♓', el: 'Water', q: 'Mutable', ruler: 'Jupiter', dates: 'Feb 19 – Mar 20', col: '#818cf8', traits: ['Dreamy', 'Compassionate', 'Artistic', 'Sensitive', 'Spiritual'], about: 'Gentle dreamers with boundless empathy, Pisces swim between imagination and intuition.' },
];
const PLANETS = {
  Sun: { g: '☉', te: 'సూర్యుడు', ab: 'Su', col: '#fbbf24', mean: 'Soul, ego, vitality, father, authority' },
  Moon: { g: '☽', te: 'చంద్రుడు', ab: 'Mo', col: '#e5e7eb', mean: 'Mind, emotions, mother, comfort' },
  Mercury: { g: '☿', te: 'బుధుడు', ab: 'Me', col: '#34d399', mean: 'Intellect, speech, trade, learning' },
  Venus: { g: '♀', te: 'శుక్రుడు', ab: 'Ve', col: '#f9a8d4', mean: 'Love, beauty, art, luxury, marriage' },
  Mars: { g: '♂', te: 'కుజుడు', ab: 'Ma', col: '#f87171', mean: 'Energy, courage, siblings, property' },
  Jupiter: { g: '♃', te: 'గురువు', ab: 'Ju', col: '#fcd34d', mean: 'Wisdom, wealth, children, luck, teachers' },
  Saturn: { g: '♄', te: 'శని', ab: 'Sa', col: '#93c5fd', mean: 'Discipline, karma, delays, longevity' },
  Rahu: { g: '☊', te: 'రాహువు', ab: 'Ra', col: '#a78bfa', mean: 'Desire, obsession, foreign, technology' },
  Ketu: { g: '☋', te: 'కేతువు', ab: 'Ke', col: '#c4b5fd', mean: 'Detachment, spirituality, past karma' },
};
const NAK = [
  ['Ashwini', 'అశ్విని', 'Ketu'], ['Bharani', 'భరణి', 'Venus'], ['Krittika', 'కృత్తిక', 'Sun'], ['Rohini', 'రోహిణి', 'Moon'], ['Mrigashira', 'మృగశిర', 'Mars'],
  ['Ardra', 'ఆరుద్ర', 'Rahu'], ['Punarvasu', 'పునర్వసు', 'Jupiter'], ['Pushya', 'పుష్యమి', 'Saturn'], ['Ashlesha', 'ఆశ్లేష', 'Mercury'], ['Magha', 'మఖ', 'Ketu'],
  ['Purva Phalguni', 'పుబ్బ', 'Venus'], ['Uttara Phalguni', 'ఉత్తర', 'Sun'], ['Hasta', 'హస్త', 'Moon'], ['Chitra', 'చిత్త', 'Mars'], ['Swati', 'స్వాతి', 'Rahu'],
  ['Vishakha', 'విశాఖ', 'Jupiter'], ['Anuradha', 'అనూరాధ', 'Saturn'], ['Jyeshtha', 'జ్యేష్ఠ', 'Mercury'], ['Mula', 'మూల', 'Ketu'], ['Purva Ashadha', 'పూర్వాషాఢ', 'Venus'],
  ['Uttara Ashadha', 'ఉత్తరాషాఢ', 'Sun'], ['Shravana', 'శ్రవణం', 'Moon'], ['Dhanishta', 'ధనిష్ఠ', 'Mars'], ['Shatabhisha', 'శతభిషం', 'Rahu'], ['Purva Bhadrapada', 'పూర్వాభాద్ర', 'Jupiter'],
  ['Uttara Bhadrapada', 'ఉత్తరాభాద్ర', 'Saturn'], ['Revati', 'రేవతి', 'Mercury'],
];
const TITHI = [['Pratipada', 'పాడ్యమి'], ['Dwitiya', 'విదియ'], ['Tritiya', 'తదియ'], ['Chaturthi', 'చవితి'], ['Panchami', 'పంచమి'], ['Shashthi', 'షష్ఠి'], ['Saptami', 'సప్తమి'], ['Ashtami', 'అష్టమి'], ['Navami', 'నవమి'], ['Dashami', 'దశమి'], ['Ekadashi', 'ఏకాదశి'], ['Dwadashi', 'ద్వాదశి'], ['Trayodashi', 'త్రయోదశి'], ['Chaturdashi', 'చతుర్దశి']];
const VARA = [['Sunday', 'ఆదివారం'], ['Monday', 'సోమవారం'], ['Tuesday', 'మంగళవారం'], ['Wednesday', 'బుధవారం'], ['Thursday', 'గురువారం'], ['Friday', 'శుక్రవారం'], ['Saturday', 'శనివారం']];
const CITIES = [
  ['Hyderabad', 17.385, 78.487, 5.5], ['Vijayawada', 16.506, 80.648, 5.5], ['Visakhapatnam', 17.687, 83.219, 5.5], ['Guntur', 16.307, 80.437, 5.5], ['Tirupati', 13.629, 79.419, 5.5],
  ['Warangal', 17.969, 79.594, 5.5], ['Nellore', 14.443, 79.987, 5.5], ['Kurnool', 15.828, 78.037, 5.5], ['Kakinada', 16.989, 82.248, 5.5], ['Rajahmundry', 17.001, 81.804, 5.5],
  ['Karimnagar', 18.439, 79.129, 5.5], ['Anantapur', 14.682, 77.601, 5.5], ['Kadapa', 14.468, 78.824, 5.5], ['Ongole', 15.506, 80.049, 5.5], ['Nizamabad', 18.672, 78.094, 5.5],
  ['Chennai', 13.083, 80.271, 5.5], ['Bengaluru', 12.972, 77.595, 5.5], ['Mumbai', 19.076, 72.878, 5.5], ['Delhi', 28.614, 77.209, 5.5], ['Kolkata', 22.573, 88.364, 5.5],
  ['Pune', 18.520, 73.857, 5.5], ['Ahmedabad', 23.023, 72.571, 5.5], ['Kochi', 9.931, 76.267, 5.5], ['Dubai', 25.205, 55.271, 4], ['Singapore', 1.352, 103.820, 8],
  ['London', 51.507, -0.128, 0], ['New York', 40.713, -74.006, -5], ['Dallas', 32.777, -96.797, -6], ['San Francisco', 37.775, -122.419, -8], ['Sydney', -33.869, 151.209, 10],
];
const HOUSE_TOPIC = ['self & confidence', 'money & family', 'courage & communication', 'home & emotional comfort', 'romance & creativity', 'health & daily work', 'partnerships', 'transformation & secrets', 'luck & higher learning', 'career & reputation', 'gains & friendships', 'rest & spirituality'];
const MOON_HOUSE_TIP = [
  'you feel fresh and noticed — take the lead.', 'focus on savings and kind words at home.', 'a great time to call, write or start something brave.',
  'mood may swing; spend time somewhere cosy.', 'creativity and romance glow — enjoy yourself.', 'clear pending tasks; small wins add up.',
  'others play a key role — cooperate and listen.', 'keep plans private and avoid risks.', 'faith and luck support you; seek guidance.',
  'work takes centre stage — show what you can do.', 'wishes move closer; friends bring good news.', 'slow down, rest and reflect.'];
const GOOD = { Moon: [1, 3, 6, 7, 10, 11], Sun: [3, 6, 10, 11], Mars: [3, 6, 11], Mercury: [2, 4, 6, 8, 10, 11], Jupiter: [2, 5, 7, 9, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12], Saturn: [3, 6, 11] };
const BAD = { Moon: [4, 8, 12], Sun: [1, 8, 12], Mars: [1, 8, 12], Mercury: [12], Jupiter: [8, 12], Venus: [6, 7], Saturn: [1, 8, 12] };
const CATS = {
  love: { icon: '♥', name: 'Love', col: '#ec4899', w: { Venus: 2, Moon: 1.5, Mars: .5, Jupiter: .5 },
    good: ['Sweet words flow easily — express what you feel.', 'Romance sparkles; a small gesture means a lot today.', 'Singles may catch someone\'s eye unexpectedly.', 'A warm, affectionate day — plan time together.'],
    mid: ['Listen more than you speak in matters of the heart.', 'Keep expectations gentle and things stay warm.', 'A quiet, comfortable day in love — no drama needed.'],
    low: ['Don\'t read too much into a short reply.', 'Give your partner some space; tension passes quickly.', 'Old misunderstandings may resurface — stay calm and kind.'] },
  career: { icon: '★', name: 'Career', col: '#38bdf8', w: { Sun: 1.5, Saturn: 1.5, Jupiter: 1, Moon: 1, Mercury: 1 },
    good: ['Your ideas get noticed — speak up in meetings.', 'An excellent day to begin an important task.', 'Recognition for past effort may finally arrive.', 'Interviews and presentations go well today.'],
    mid: ['Finish pending work before starting anything new.', 'Steady focus beats multitasking today.', 'Routine work goes smoothly if you stay organised.'],
    low: ['Double-check every detail before submitting.', 'Avoid clashes with seniors — let results speak.', 'Delays are likely; keep a backup plan ready.'] },
  money: { icon: '◈', name: 'Money', col: '#fbbf24', w: { Jupiter: 2, Mercury: 1, Venus: 1, Moon: 1 },
    good: ['A favourable day for planned purchases or savings.', 'Helpful financial advice or a small gain may come your way.', 'Money matters you started earlier start to pay off.'],
    mid: ['Stick to your budget and everything stays smooth.', 'Review your expenses — small leaks add up.', 'A neutral day for money; avoid hasty choices.'],
    low: ['Avoid lending money or impulse buys today.', 'Postpone big financial decisions if you can.', 'Read the fine print before signing anything.'] },
  health: { icon: '✚', name: 'Health', col: '#34d399', w: { Sun: 1.5, Mars: 1.5, Moon: 1.5, Saturn: .5 },
    good: ['Energy is high — a great day for exercise or yoga.', 'Body and mind feel in sync; enjoy the glow.', 'A brisk walk in fresh air lifts you even higher.'],
    mid: ['Drink more water and keep meals simple.', 'Short breaks every couple of hours keep you sharp.', 'Sleep a little earlier tonight to recharge.'],
    low: ['Rest well — don\'t push through tiredness.', 'Stress may show up as headaches; breathe deeply.', 'Go easy on oily food and late nights.'] },
};
const OPEN = {
  good: ['The cosmos is firmly on your side today.', 'A bright, lucky current runs through your day.', 'Doors that felt stuck begin to open with ease.', 'Your natural charm is amplified — people notice you.', 'This is a day to dream big and act on it.'],
  mid: ['A steady, balanced day — slow and sure wins.', 'Today asks for patience more than speed.', 'Small, consistent steps bring quiet progress.', 'Mixed energies today; keep your centre and you\'ll do well.'],
  low: ['Energy may feel scattered — protect your peace.', 'Take things slowly; not every battle needs fighting today.', 'Rest and reflection serve you better than rushing.', 'A day for caution, not for gambles.'],
};
const CLOSE = ['Trust your intuition when choices appear.', 'A kind act will come back to you multiplied.', 'Write down an idea that comes to you in the evening.', 'Gratitude will turn an ordinary moment into magic.', 'Someone from your past may be thinking of you.', 'Light a lamp at dusk — invite calm energy home.', 'Say yes to an invitation you\'d usually skip.', 'Clear one cluttered corner; your mind will follow.', 'An honest conversation clears the air.', 'Spend a few minutes in silence before bed.'];
const AFFIRM = ['I am aligned with the rhythm of the universe.', 'I welcome abundance in every form.', 'My heart is open and my mind is clear.', 'I trust the timing of my life.', 'I radiate confidence, warmth and light.', 'Every challenge makes me wiser and stronger.', 'I attract people who uplift me.', 'I release what I cannot control.', 'Today I choose peace over worry.', 'I am worthy of love and success.', 'My intuition guides me well.', 'I grow a little brighter every day.', 'I am grateful for this moment.', 'Good things are flowing toward me now.'];
const COLORS = [['Red', '#ef4444'], ['Orange', '#f97316'], ['Gold', '#fbbf24'], ['Green', '#22c55e'], ['Sky Blue', '#38bdf8'], ['Royal Blue', '#3b82f6'], ['Purple', '#a855f7'], ['Pink', '#ec4899'], ['White', '#f8fafc'], ['Silver', '#cbd5e1'], ['Maroon', '#9f1239'], ['Turquoise', '#14b8a6'], ['Cream', '#fef3c7'], ['Yellow', '#fde047']];
const ORB = ['Yes, definitely ✦', 'The stars say yes', 'Signs point to yes', 'Very likely', 'Ask again after sunset', 'Not now — wait a little', 'The answer is within you', 'Unclear — the Moon is shifting', 'Doubtful', 'No, choose another path', 'Without a doubt', 'Trust your first instinct', 'Only if you act today', 'Patience brings a yes'];

/* ================= HELPERS ================= */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const G = s => `<span class="g">${s}${VS}</span>`;
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
const signOf = lon => Math.floor(norm(lon) / 30);
const fmtDeg = lon => { const d = norm(lon) % 30; return `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`; };
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  let a = h >>> 0;
  return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
const buzz = (ms = 12) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };
function toast(html, ms = 2600) { const t = $('#toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms); }
const dkey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;

/* ================= STATE ================= */
const store = {
  get(k, def) { try { const v = localStorage.getItem('nk_' + k); return v ? JSON.parse(v) : def; } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem('nk_' + k, JSON.stringify(v)); } catch (e) { } },
};
const S = {
  mode: store.get('mode', 'vedic'), view: 'today', profile: store.get('profile', null),
  viewSign: null, dayOff: 0, period: 'day', monOff: 0, yearOff: 0, skyOff: 0, matchA: null, matchB: null, chartStyle: null, playing: false,
};
const isVedic = () => S.mode === 'vedic';

/* natal data */
function natal(p = S.profile) {
  if (!p) return null;
  const [y, m, d] = p.date.split('-').map(Number);
  const [hh, mm] = (p.timeKnown && p.time ? p.time : '12:00').split(':').map(Number);
  const c = CITIES.find(c => c[0] === p.city) || CITIES[0];
  const jd = jdFromLocal(y, m, d, hh, mm, c[3]);
  const sid = isVedic();
  const pos = positions(jd, sid);
  const asc = ascendant(jd, c[1], c[2], sid);
  const moon = pos.find(x => x.key === 'Moon'), sun = pos.find(x => x.key === 'Sun');
  return { jd, pos, asc, moon, sun, city: c, sunSignDate: sunSignByDate(m, d), timeKnown: p.timeKnown };
}
/* user's main sign: Western → Sun sign, Vedic → Moon sign (Rashi) */
function mySign() {
  const n = natal(); if (!n) return 0;
  return isVedic() ? signOf(n.moon.lon) : signOf(n.sun.lon);
}

/* ================= LANGUAGE HELPERS ================= */
const sName = s => isTe() ? s.te : (isVedic() ? s.v : s.n);
const sAlt = s => isTe() ? (isVedic() ? s.v : s.n) : s.te;
const pName = k => isTe() ? PLANETS[k].te : k;
const pMean = k => isTe() ? TE.planetMean[k] : PLANETS[k].mean;
const nakName = i => isTe() ? NAK[i][1] : NAK[i][0];
const nakAlt = i => isTe() ? NAK[i][0] : NAK[i][1];
const elName = e => isTe() ? TE.el[e] : e;
const qName = q => isTe() ? TE.q[q] : q;
const ordH = n => isTe() ? n + 'వ' : ord(n);
const sAbout = i => isTe() ? TE.signs[i][0] : SIGNS[i].about;
const sTraits = i => isTe() ? TE.signs[i][1] : SIGNS[i].traits;
const locale = () => isTe() ? 'te-IN' : undefined;
const pool = () => isTe()
  ? { cats: TE.cats, open: TE.open, close: TE.close, affirm: TE.affirm, colors: TE.colors, ht: TE.houseTopic, mt: TE.moonTip, orb: TE.orb }
  : { cats: CATS, open: OPEN, close: CLOSE, affirm: AFFIRM, colors: COLORS.map(c => c[0]), ht: HOUSE_TOPIC, mt: MOON_HOUSE_TIP, orb: ORB };

/* ================= HOROSCOPE ENGINE ================= */
function skyAt(date) { return positions(jdFromDate(date), isVedic()); }
function reading(signIdx, date) {
  const pos = skyAt(date), rng = seeded(`${dkey(date)}|${signIdx}|${S.mode}`), L = pool();
  const house = k => (signOf(pos.find(p => p.key === k).lon) - signIdx + 12) % 12 + 1;
  const pts = k => { const h = house(k); return GOOD[k].includes(h) ? 1 : BAD[k].includes(h) ? -1 : 0; };
  const scores = {}, texts = {};
  for (const [c, def] of Object.entries(CATS)) {
    let s = 0, tw = 0;
    for (const [pl, w] of Object.entries(def.w)) { s += pts(pl) * w; tw += w; }
    let v = Math.round(58 + (s / tw) * 32 + (rng() - .5) * 18);
    v = Math.max(18, Math.min(97, v));
    scores[c] = v;
    texts[c] = pick(rng, v >= 70 ? L.cats[c].good : v >= 45 ? L.cats[c].mid : L.cats[c].low);
  }
  const avg = Object.values(scores).reduce((a, b) => a + b) / 4;
  const tone = avg >= 68 ? 'good' : avg >= 48 ? 'mid' : 'low';
  const mh = house('Moon'), jh = house('Jupiter'), sh = house('Saturn');
  const opener = pick(rng, L.open[tone]);
  let overview;
  if (isTe()) {
    overview = `${opener} చంద్రుడు మీ ${mh}వ ఇంట్లో (${L.ht[mh - 1]}) సంచరిస్తున్నాడు — ${L.mt[mh - 1]} `;
    overview += GOOD.Jupiter.includes(jh) ? `గురువు మీ ${jh}వ ఇంట్లో ఉండి ${L.ht[jh - 1]} విషయాల్లో ఆశీర్వదిస్తున్నాడు. ` : `గురువు మీ ${jh}వ ఇంట్లో ఉన్నాడు — ${L.ht[jh - 1]} విషయాల్లో వివేకంతో వ్యవహరించండి. `;
    if (BAD.Saturn.includes(sh)) overview += `శని మీ ${sh}వ ఇంట్లో సంచారం — ఓర్పు అవసరం; నిలకడైన శ్రమ తర్వాత ఫలిస్తుంది. `;
    else if (GOOD.Saturn.includes(sh)) overview += `శని మీ ${sh}వ ఇంట్లో ఉండి క్రమశిక్షణకు మంచి ఫలితాలు ఇస్తాడు. `;
  } else {
    overview = `${opener} With the Moon moving through your ${ord(mh)} house of ${L.ht[mh - 1]}, ${L.mt[mh - 1]} `;
    overview += GOOD.Jupiter.includes(jh) ? `Jupiter in your ${ord(jh)} house quietly blesses ${L.ht[jh - 1]}. ` : `Jupiter in your ${ord(jh)} house asks for wisdom around ${L.ht[jh - 1]}. `;
    if (BAD.Saturn.includes(sh)) overview += `Saturn's transit of your ${ord(sh)} house is a lesson in patience — steady effort pays off later. `;
    else if (GOOD.Saturn.includes(sh)) overview += `Saturn in your ${ord(sh)} house rewards discipline with solid results. `;
  }
  overview += pick(rng, L.close);
  const ci = Math.floor(rng() * COLORS.length), num = 1 + Math.floor(rng() * 9);
  const color = [L.colors[ci], COLORS[ci][1]];
  const hr = 6 + Math.floor(rng() * 14), fh = h => `${((h + 11) % 12) + 1}${h % 24 < 12 ? 'am' : 'pm'}`;
  const time = `${fh(hr)}–${fh(hr + 1)}`;
  return { scores, texts, overview, color, num, time, stars: Math.max(1, Math.min(5, Math.round(avg / 20))), affirm: pick(rng, L.affirm), mh };
}
function panchang(date) {
  const jd = jdFromDate(date), raw = positions(jd, true);
  const sun = raw[0].lon, moon = raw[1].lon, tt = tithi(sun, moon), nk = nakshatra(moon);
  const ti = tt.idx % 15;
  const tname = ti === 14 ? (tt.shukla ? ['Purnima', 'పౌర్ణమి'] : ['Amavasya', 'అమావాస్య']) : TITHI[ti];
  return { t: tt, tname, nk, moonSign: signOf(moon), vara: VARA[date.getDay()] };
}
const both = pair => isTe() ? `${pair[1]} <span class="muted">${pair[0]}</span>` : `${pair[0]} <span class="te muted">${pair[1]}</span>`;
function moonSVG(elong, size = 84) {
  const r = size / 2 - 4, c = size / 2, k = Math.abs(Math.cos(elong * RAD)), rx = r * k, top = c - r, bot = c + r;
  const d = elong < 180 ? `M${c},${top} A${r},${r} 0 0 1 ${c},${bot} A${rx},${r} 0 0 ${elong < 90 ? 0 : 1} ${c},${top}`
    : `M${c},${top} A${r},${r} 0 0 0 ${c},${bot} A${rx},${r} 0 0 ${elong > 270 ? 1 : 0} ${c},${top}`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><defs><radialGradient id="mg" cx="40%" cy="35%"><stop offset="0" stop-color="#fffbea"/><stop offset="1" stop-color="#e8d9a8"/></radialGradient><filter id="mglow"><feGaussianBlur stdDeviation="3"/></filter></defs>
  <circle cx="${c}" cy="${c}" r="${r}" fill="#1e1b3a" stroke="rgba(255,255,255,.15)"/><path d="${d}" fill="#fff3c4" opacity=".5" filter="url(#mglow)"/><path d="${d}" fill="url(#mg)"/></svg>`;
}

/* ================= TODAY VIEW ================= */
function renderToday() {
  const v = $('#v-today');
  if (!S.profile) { v.innerHTML = welcomeCard(); return; }
  const me = mySign(), si = S.viewSign ?? me, sign = SIGNS[si];
  const date = new Date(); date.setDate(date.getDate() + S.dayOff); date.setHours(12, 0, 0, 0);
  const R = reading(si, date), P = panchang(date), L = pool();
  const hour = new Date().getHours(), hi = t(hour < 12 ? 'gm' : hour < 17 ? 'ga' : 'ge');
  const label = isVedic() ? t('moonSignLbl') : t('sunSignLbl');
  v.innerHTML = `
  <div class="greet"><span class="muted small">${date.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span><b>${hi}, ${esc(S.profile.name.split(' ')[0])} ✨</b></div>
  <div class="card hero" style="--hero:${sign.col}">
    <div class="glyphRing">${ringSVG(sign.col)}<span class="big">${G(sign.g)}</span></div>
    <div style="flex:1;position:relative;z-index:1">
      <div class="muted small">${si === me ? t('your') + label : t('viewing')}</div>
      <div class="nm">${sName(sign)}</div>
      <div class="te muted">${sAlt(sign)}${isVedic() && !isTe() ? ' · ' + sign.n : ''}${!isVedic() ? ' · ' + sign.dates : ''}</div>
      <div class="row wrap" style="gap:6px;margin-top:8px"><span class="chip">${elName(sign.el)}</span><span class="chip">${qName(sign.q)}</span><span class="chip">${G(PLANETS[sign.ruler].g)} ${pName(sign.ruler)}</span></div>
    </div>
  </div>
  <div class="scroller" id="signScroll">${SIGNS.map((s, i) => `<button class="signchip ${i === si ? 'on' : ''} ${i === me ? 'me' : ''}" data-s="${i}">${G(s.g)}<span>${sName(s)}</span></button>`).join('')}</div>
  <div class="tabs">${['yest', 'today', 'tom'].map((k, i) => `<button data-d="${i - 1}" class="${S.period === 'day' && S.dayOff === i - 1 ? 'on' : ''}">${t(k)}</button>`).join('')}<button data-p="month" class="${S.period === 'month' ? 'on' : ''}">${t('monthT')}</button><button data-p="year" class="${S.period === 'year' ? 'on' : ''}">${t('yearT')}</button></div>
  ${S.period !== 'day' ? periodHTML(si) : `${Math.abs(S.dayOff) > 1 ? `<div class="muted small" style="text-align:center">${date.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</div>` : ''}
  <div class="card">
    <div class="row between"><h2>${t('daily')}</h2><span class="stars5">${'★'.repeat(R.stars)}<span style="opacity:.25">${'★'.repeat(5 - R.stars)}</span></span></div>
    <p class="${isTe() ? 'teText' : ''}">${R.overview}</p>
    <div class="row" style="justify-content:flex-end;margin-top:6px"><button class="btn ghost small" id="shareBtn" style="padding:8px 14px">${t('share')}</button></div>
  </div>
  <div class="card"><h3>${t('areas')}</h3>
    <div class="meters">${Object.entries(CATS).map(([k, c]) => `
      <button class="meter" data-m="${k}"><div class="top"><span style="color:${c.col}">${c.icon} ${isTe() ? TE.cats[k].name : c.name}</span><span class="pct">${R.scores[k]}%</span></div>
      <div class="bar"><i style="background:linear-gradient(90deg,${c.col}88,${c.col})" data-w="${R.scores[k]}"></i></div><div class="txt">${R.texts[k]}</div></button>`).join('')}</div>
  </div>
  <div class="card"><h3>${t('lucky')}</h3>
    <div class="lucky">
      <div><b>${R.num}</b><span>${t('number')}</span></div>
      <div><div class="swatch" style="background:${R.color[1]};color:${R.color[1]}"></div><span style="text-transform:none;font-size:12px;color:var(--text)">${R.color[0]}</span></div>
      <div><b style="font-size:14px;line-height:28px">${R.time}</b><span>${t('time')}</span></div>
      <div><b>${G(PLANETS[sign.ruler].g)}</b><span>${t('ruler')}</span></div>
    </div>
  </div>`}
  <div class="card"><h2>${isTe() ? 'పంచాంగం <span class="muted" style="font-size:14px">Panchangam</span>' : 'Panchangam <span class="te muted" style="font-size:14px">పంచాంగం</span>'}</h2>
    <div class="panch">${moonSVG(P.t.elong, 88)}
      <dl class="kv">
        <dt>${t('vara')}</dt><dd>${both(P.vara)}</dd>
        <dt>${t('tithi')}</dt><dd>${t(P.t.shukla ? 'shukla' : 'krishna')} ${both(P.tname)}</dd>
        <dt>${t('nak')}</dt><dd>${both(NAK[P.nk.idx])}</dd>
        <dt>${t('moonIn')}</dt><dd>${both([SIGNS[P.moonSign].v, SIGNS[P.moonSign].te])}</dd>
        <dt>${t('moon')}</dt><dd>${Math.round(P.t.illum * 100)}${t('lit')} · ${t(P.t.shukla ? 'waxing' : 'waning')}</dd>
      </dl></div>
    <p class="small muted" style="margin-top:10px">${t('panchNote')}</p>
  </div>
  <div class="card"><h3>${t('affirm')}</h3><div class="affirm">“${R.affirm}”</div></div>
  ${askCardHTML()}
  <p class="small muted" style="text-align:center;margin:18px 10px">${t('disclaimer')}<br><a href="privacy.html" style="color:var(--muted)">Privacy</a></p>`;
  requestAnimationFrame(() => v.querySelectorAll('.bar i').forEach(b => b.style.width = b.dataset.w + '%'));
  const on = v.querySelector('.signchip.on'); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
  v.querySelectorAll('.signchip').forEach(b => b.onclick = () => { buzz(); S.viewSign = +b.dataset.s; renderToday(); });
  v.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { buzz(); if (b.dataset.p) S.period = b.dataset.p; else { S.period = 'day'; S.dayOff = +b.dataset.d; } renderToday(); });
  bindPeriod(v); bindAskCard(v);
  v.querySelectorAll('.meter').forEach(m => m.onclick = () => { buzz(); m.classList.toggle('open'); });
  if ($('#shareBtn')) $('#shareBtn').onclick = () => {
    const cn = k => isTe() ? TE.cats[k].name : CATS[k].name;
    const txt = `${G2(sign.g)} ${sName(sign)} (${sAlt(sign)}) — ${date.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })}\n${R.overview}\n♥ ${cn('love')} ${R.scores.love}% · ★ ${cn('career')} ${R.scores.career}% · ◈ ${cn('money')} ${R.scores.money}% · ✚ ${cn('health')} ${R.scores.health}%\n— Nakshatra: https://hassanb77.github.io/astro/`;
    if (navigator.share) navigator.share({ title: t('daily'), text: txt }).catch(() => { });
    else navigator.clipboard.writeText(txt).then(() => toast(t('copied')));
  };
}
const G2 = s => s + VS;
function ringSVG(col) {
  return `<svg viewBox="0 0 86 86"><defs><linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#f7c96b"/><stop offset="1" stop-color="${col}"/></linearGradient></defs>
  <circle cx="43" cy="43" r="40" fill="none" stroke="url(#rg)" stroke-width="1.5" stroke-dasharray="2 5"/><circle cx="43" cy="43" r="33" fill="rgba(255,255,255,.04)" stroke="rgba(247,201,107,.4)"/>
  <circle cx="43" cy="3" r="3" fill="#ffe7a8"/></svg>`;
}
function welcomeCard() {
  return `<div class="card" style="text-align:center;padding:30px 20px">
    <div style="font-size:60px" class="g">✦</div><h2 style="font-size:28px">${t('welcome')}</h2>
    <p class="muted">${t('welcomeTxt')}</p>
    <button class="btn gold" onclick="openProfile()" style="margin-top:12px">${t('begin')}</button></div>`;
}
function sparkle(el, chars = ['✦', '✧', '⋆', '★']) {
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('div'); s.className = 'particle'; s.textContent = chars[i % chars.length];
    s.style.left = r.left + r.width / 2 + (Math.random() - .5) * r.width + 'px'; s.style.top = r.top + r.height / 2 + 'px';
    s.style.color = ['#f7c96b', '#ec4899', '#a78bfa', '#38bdf8'][i % 4]; s.style.setProperty('--dx', (Math.random() - .5) * 160 + 'px');
    s.style.animationDelay = i * 40 + 'ms'; document.body.appendChild(s); setTimeout(() => s.remove(), 2200);
  }
}

/* ================= WHEEL (SVG) ================= */
function wheelSVG(pos, { rot = 0, asc = null, size = 360, id = 'w', hl = null } = {}) {
  const c = size / 2, R1 = c - 6, R2 = R1 - 34, R3 = R2 - 4;
  const ang = L => (180 + (L - rot)) * RAD;
  const P = (L, r) => [c + r * Math.cos(ang(L)), c - r * Math.sin(ang(L))];
  let s = `<svg class="wheel" viewBox="0 0 ${size} ${size}" id="${id}"><defs>
    <radialGradient id="${id}bg"><stop offset="0" stop-color="#2a1f6b" stop-opacity=".9"/><stop offset="1" stop-color="#0b0a24" stop-opacity=".9"/></radialGradient>
    <filter id="${id}gl"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <circle cx="${c}" cy="${c}" r="${R1}" fill="url(#${id}bg)" stroke="rgba(247,201,107,.6)" stroke-width="1.5"/>
    <circle cx="${c}" cy="${c}" r="${R2}" fill="none" stroke="rgba(247,201,107,.45)"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = P(i * 30, R2), [x2, y2] = P(i * 30, R1), [gx, gy] = P(i * 30 + 15, (R1 + R2) / 2);
    const fill = { Fire: '#f87171', Earth: '#86efac', Air: '#fde68a', Water: '#93c5fd' }[SIGNS[i].el];
    const [a1, b1] = P(i * 30, R1), [a2, b2] = P(i * 30 + 30, R1), [a3, b3] = P(i * 30 + 30, R2), [a4, b4] = P(i * 30, R2);
    s += `<path d="M${a1},${b1} A${R1},${R1} 0 0 0 ${a2},${b2} L${a3},${b3} A${R2},${R2} 0 0 1 ${a4},${b4}Z" fill="${fill}" opacity=".07"/>`;
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(247,201,107,.45)"/>`;
    s += `<text x="${gx}" y="${gy}" fill="${fill}" font-size="17" text-anchor="middle" dominant-baseline="central" class="g">${SIGNS[i].g}${VS}</text>`;
    for (let k = 1; k < 6; k++) { const [u1, v1] = P(i * 30 + k * 5, R2), [u2, v2] = P(i * 30 + k * 5, R2 - 4); s += `<line x1="${u1}" y1="${v1}" x2="${u2}" y2="${v2}" stroke="rgba(255,255,255,.25)"/>`; }
  }
  if (asc != null) {
    for (let h = 0; h < 12; h++) {
      const L = asc + h * 30, [x1, y1] = P(L, 26), [x2, y2] = P(L, R3), [tx, ty] = P(L + 15, 40);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="rgba(255,255,255,${h % 3 === 0 ? .55 : .14})" ${h % 3 === 0 ? '' : 'stroke-dasharray="3 4"'}/>`;
      s += `<text x="${tx}" y="${ty}" fill="rgba(255,255,255,.4)" font-size="10" text-anchor="middle" dominant-baseline="central">${h + 1}</text>`;
    }
    const [ax, ay] = P(asc, R1 + 2); s += `<text x="${ax - 4}" y="${ay - 10}" fill="#f7c96b" font-size="10" font-weight="700" text-anchor="end">${isTe() ? 'లగ్నం' : 'ASC'}</text>`;
  }
  s += `<circle cx="${c}" cy="${c}" r="24" fill="rgba(247,201,107,.1)" stroke="rgba(247,201,107,.5)"/><text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="central" fill="#ffe7a8" font-size="20" class="g">⊕${VS}</text>`;
  const sorted = [...pos].sort((a, b) => a.lon - b.lon); let lastL = -99, lvl = 0;
  for (const p of sorted) { lvl = (p.lon - lastL < 9) ? lvl + 1 : 0; lastL = p.lon; p._lvl = lvl % 3; }
  for (const p of pos) {
    const r = R3 - 18 - p._lvl * 26, [x, y] = P(p.lon, r), [lx, ly] = P(p.lon, R3), [mx, my] = P(p.lon, r + 11), pl = PLANETS[p.key];
    const on = hl === p.key;
    s += `<g class="pl" data-p="${p.key}" style="opacity:${hl && !on ? .45 : 1}">
      <line x1="${lx}" y1="${ly}" x2="${mx}" y2="${my}" stroke="${pl.col}" stroke-opacity=".5"/>
      <circle cx="${x}" cy="${y}" r="${on ? 14 : 12}" fill="#120f33" stroke="${pl.col}" stroke-width="${on ? 2.5 : 1.5}" ${on ? `filter="url(#${id}gl)"` : ''}/>
      <text x="${x}" y="${y + 1}" fill="${pl.col}" font-size="14" text-anchor="middle" dominant-baseline="central" class="g">${pl.g}${VS}</text>
      ${p.retro && p.key !== 'Rahu' && p.key !== 'Ketu' ? `<text x="${x + 11}" y="${y - 9}" fill="#f87171" font-size="9" font-weight="800">R</text>` : ''}</g>`;
  }
  return s + '</svg>';
}

/* ================= SKY VIEW ================= */
let skyHL = null, playTimer = null;
const skyDateStr = d => d.toLocaleString(locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
function renderSky() {
  const v = $('#v-sky');
  const date = new Date(Date.now() + S.skyOff * 86400000);
  const pos = positions(jdFromDate(date), isVedic());
  const moon = pos[1], P = panchang(date), ms = SIGNS[signOf(moon.lon)];
  const retros = pos.filter(p => p.retro && !['Rahu', 'Ketu'].includes(p.key)).map(p => pName(p.key));
  const summary = isTe()
    ? `చంద్రుడు <b>${ms.te}</b> రాశిలో (${NAK[P.nk.idx][1]} నక్షత్రం, ${P.nk.pada}వ పాదం), ${Math.round(P.t.illum * 100)}% ప్రకాశంతో ఉన్నాడు. ${retros.length ? `ప్రస్తుతం వక్రంలో: <b>${retros.join(', ')}</b> — తొందరపడకుండా పునఃసమీక్షకు మంచి సమయం.` : 'ఏ గ్రహమూ వక్రంలో లేదు — ముందుకు సాగే స్పష్టమైన కాలం.'}`
    : `The Moon is in <b>${isVedic() ? ms.v : ms.n}</b> (${NAK[P.nk.idx][0]} nakshatra, pada ${P.nk.pada}), ${Math.round(P.t.illum * 100)}% illuminated. ${retros.length ? `Retrograde now: <b>${retros.join(', ')}</b> — a time to review rather than rush.` : 'No planets are retrograde — a clear, forward-moving sky.'}`;
  const d = t('days');
  v.innerHTML = `
  <div class="card" style="padding:12px">
    <div class="row between"><h2 style="margin:0">${t('liveSky')}</h2><span class="chip">${t(isVedic() ? 'sidereal' : 'tropical')}</span></div>
    <div id="wheelBox">${wheelSVG(pos, { id: 'sky', hl: skyHL })}</div>
    <div style="text-align:center;font-weight:700" id="skyDate">${skyDateStr(date)}</div>
    <input type="range" class="slider" id="skySlider" min="-365" max="365" step="1" value="${S.skyOff}">
    <div class="skyBtns">
      <button class="btn ghost" data-k="-30">« 30${d}</button><button class="btn ghost" data-k="-1">‹ 1${d}</button>
      <button class="btn gold" id="playBtn">${S.playing ? '❚❚' : '▶'}</button>
      <button class="btn ghost" data-k="1">1${d} ›</button><button class="btn ghost" data-k="0">${t('now')}</button>
    </div>
  </div>
  <div class="card"><h3>${t('skySum')}</h3><p>${summary}</p></div>
  <div class="card"><h3>${t('planetsTap')}</h3><div class="plist">${pos.map(p => {
    const sg = SIGNS[signOf(p.lon)], pl = PLANETS[p.key]; const nk = isVedic() ? nakshatra(p.lon) : null;
    return `<button class="prow ${skyHL === p.key ? 'hl' : ''}" data-p="${p.key}"><span class="pg g" style="color:${pl.col}">${pl.g}${VS}</span>
      <span><b>${pName(p.key)}</b> <span class="muted small">${isTe() ? p.key : pl.te}</span>${p.retro && !['Rahu', 'Ketu'].includes(p.key) ? '<span class="retro">R</span>' : ''}<br>
      <span class="small muted">${G(sg.g)} ${sName(sg)}${nk ? ' · ' + nakName(nk.idx) + ' ' + nk.pada : ''}</span></span>
      <span class="deg">${fmtDeg(p.lon)}</span></button>`;
  }).join('')}</div></div>`;
  const sl = $('#skySlider');
  sl.oninput = () => { S.skyOff = +sl.value; refreshSkyFast(); };
  sl.onchange = () => renderSky();
  v.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { buzz(); const k = +b.dataset.k; S.skyOff = k === 0 ? 0 : Math.max(-365, Math.min(365, S.skyOff + k)); renderSky(); });
  $('#playBtn').onclick = () => { buzz(); S.playing = !S.playing; S.playing ? startPlay() : stopPlay(); };
  v.querySelectorAll('[data-p]').forEach(el => el.onclick = () => selectPlanet(el.dataset.p));
}
function refreshSkyFast() {
  const date = new Date(Date.now() + S.skyOff * 86400000);
  $('#wheelBox').innerHTML = wheelSVG(positions(jdFromDate(date), isVedic()), { id: 'sky', hl: skyHL });
  $('#skyDate').textContent = skyDateStr(date);
  $('#skySlider').value = S.skyOff;
  $('#wheelBox').querySelectorAll('[data-p]').forEach(el => el.onclick = () => selectPlanet(el.dataset.p));
}
function selectPlanet(k) {
  buzz(); skyHL = skyHL === k ? null : k; const pl = PLANETS[k];
  if (skyHL) toast(`<b class="g" style="color:${pl.col}">${pl.g}${VS}</b> <b>${pName(k)}</b> <span class="muted">${isTe() ? k : pl.te}</span><br><span class="muted">${pMean(k)}</span>`, 3500);
  renderSky();
}
function startPlay() {
  $('#playBtn').textContent = '❚❚';
  playTimer = setInterval(() => { S.skyOff += 1; if (S.skyOff > 365) S.skyOff = -365; refreshSkyFast(); }, 70);
}
function stopPlay() { clearInterval(playTimer); S.playing = false; const b = $('#playBtn'); if (b) { b.textContent = '▶'; renderSky(); } }

/* ================= MATCH VIEW ================= */
function compat(a, b) {
  const dist = Math.min((a - b + 12) % 12, (b - a + 12) % 12);
  const rel = a === b ? 'same' : dist === 4 ? 'trine' : dist === 2 ? 'sextile' : dist === 6 ? 'opposite' : dist === 3 ? 'square' : dist === 1 ? 'semi' : 'quin';
  const base = { same: 80, trine: 92, sextile: 84, opposite: 76, square: 56, semi: 63, quin: 59 }[rel];
  const rng = seeded(`match${Math.min(a, b)}-${Math.max(a, b)}`);
  const j = s => Math.max(30, Math.min(99, Math.round(s + (rng() - .5) * 16)));
  const A = SIGNS[a], B = SIGNS[b];
  const txt = isTe() ? TE.compat[rel](A.te, B.te, TE.el[A.el], TE.el[B.el]) : {
    same: `Two ${A.n}s together — mirror souls! You understand each other instinctively, but you also share the same blind spots. Give each other room to be different.`,
    trine: `A natural, flowing harmony. Both ${A.el} signs, you share values, rhythm and outlook — love feels easy and familiar. Just don't let comfort turn into routine.`,
    sextile: `A friendly, stimulating match. ${A.el} and ${B.el} complement each other well — expect great conversations, shared laughs and an easy-going bond.`,
    opposite: `Opposites attract! ${A.n} and ${B.n} sit across the zodiac — strong magnetism and a lot to learn from each other. Balance is the key lesson here.`,
    square: `Sparks and friction. ${A.n}'s ${A.q.toLowerCase()} ${A.el.toLowerCase()} and ${B.n}'s ${B.q.toLowerCase()} ${B.el.toLowerCase()} clash at times — but challenge creates growth when both of you try.`,
    semi: `Zodiac neighbours with very different styles. ${A.n} and ${B.n} can teach each other a lot once you accept your differences.`,
    quin: `An unusual, intriguing pairing. ${A.n} and ${B.n} need some adjustment, but curiosity keeps the connection alive.`,
  }[rel];
  return { overall: j(base), love: j(base + 2), friend: j(base + 4), comm: j(base - 2), trust: j(base), txt, rel };
}
function renderMatch() {
  const v = $('#v-match');
  if (S.matchA == null) S.matchA = S.profile ? mySign() : 0;
  if (S.matchB == null) S.matchB = (S.matchA + 4) % 12;
  const grid = side => `<div class="pickgrid">${SIGNS.map((s, i) => `<button class="${(side === 'A' ? S.matchA : S.matchB) === i ? 'on' : ''}" data-side="${side}" data-i="${i}" aria-label="${s.n}">${G(s.g)}</button>`).join('')}</div>`;
  const A = SIGNS[S.matchA], B = SIGNS[S.matchB];
  v.innerHTML = `
  <div class="card"><h2>${t('loveCompat')}</h2>
    <h3 style="margin-top:8px">${t('you')}</h3>${grid('A')}
    <h3 style="margin-top:14px">${t('partner')}</h3>${grid('B')}
    <div class="vs"><div class="side">${G(A.g)}<b>${sName(A)}</b><div class="muted small">${sAlt(A)}</div></div><div class="heart">💞</div>
      <div class="side">${G(B.g)}<b>${sName(B)}</b><div class="muted small">${sAlt(B)}</div></div></div>
    <button class="btn" style="width:100%" id="reveal">${t('reveal')}</button>
  </div><div id="matchRes"></div>`;
  v.querySelectorAll('.pickgrid button').forEach(b => b.onclick = () => { buzz(); S['match' + b.dataset.side] = +b.dataset.i; renderMatch(); });
  $('#reveal').onclick = e => { buzz([15, 30, 15]); showMatch(); sparkle(e.target, ['💖', '✨', '💫', '❤']); };
}
function showMatch() {
  const r = compat(S.matchA, S.matchB), C = 2 * Math.PI * 72;
  $('#matchRes').innerHTML = `<div class="card">
    <div class="ringBox"><svg viewBox="0 0 170 170" width="170" height="170"><defs><linearGradient id="mrg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#ec4899"/><stop offset="1" stop-color="#f7c96b"/></linearGradient></defs>
      <circle cx="85" cy="85" r="72" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12"/>
      <circle id="mring" cx="85" cy="85" r="72" fill="none" stroke="url(#mrg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 85 85)" style="transition:stroke-dashoffset 1.6s cubic-bezier(.2,.8,.2,1)"/></svg>
      <div class="val"><div><span id="mnum">0</span>%<small>${t(r.overall >= 85 ? 'soul' : r.overall >= 72 ? 'great' : r.overall >= 60 ? 'goodPot' : 'needs')}</small></div></div></div>
    <p>${r.txt}</p>
    <div class="meters" style="margin-top:10px">${[[t('cLove'), r.love, '#ec4899'], [t('cFriend'), r.friend, '#34d399'], [t('cComm'), r.comm, '#38bdf8'], [t('cTrust'), r.trust, '#fbbf24']].map(([n, s, c]) => `
      <div class="meter"><div class="top"><span style="color:${c}">${n}</span><span class="pct">${s}%</span></div><div class="bar"><i style="background:${c}" data-w="${s}"></i></div></div>`).join('')}</div>
  </div>`;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $('#mring').style.strokeDashoffset = C * (1 - r.overall / 100);
    document.querySelectorAll('#matchRes .bar i').forEach(b => b.style.width = b.dataset.w + '%');
    let n = 0; const tm = setInterval(() => { n = Math.min(r.overall, n + 2); $('#mnum').textContent = n; if (n >= r.overall) clearInterval(tm); }, 25);
  }));
  $('#matchRes').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ================= CHART VIEW ================= */
const TE_AB = { Sun: 'సూ', Moon: 'చం', Mercury: 'బు', Venus: 'శు', Mars: 'కు', Jupiter: 'గు', Saturn: 'శ', Rahu: 'రా', Ketu: 'కే' };
function southIndian(pos, asc) {
  const cells = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0]];
  const W = 340, s = W / 4, lag = signOf(asc);
  let o = `<svg viewBox="0 0 ${W} ${W}" class="wheel"><rect x="1" y="1" width="${W - 2}" height="${W - 2}" rx="10" fill="rgba(20,16,56,.6)" stroke="#f7c96b" stroke-opacity=".6"/>`;
  cells.forEach(([r, c], i) => {
    const x = c * s, y = r * s, items = pos.filter(p => signOf(p.lon) === i);
    o += `<rect x="${x + 1}" y="${y + 1}" width="${s - 2}" height="${s - 2}" fill="${i === lag ? 'rgba(247,201,107,.14)' : 'transparent'}" stroke="rgba(247,201,107,.35)"/>`;
    o += `<text x="${x + 6}" y="${y + 14}" font-size="9.5" fill="rgba(255,255,255,.4)" class="te">${SIGNS[i].te}</text>`;
    if (i === lag) o += `<line x1="${x + s - 22}" y1="${y + 2}" x2="${x + s - 2}" y2="${y + 22}" stroke="#f7c96b" stroke-width="1.5"/><text x="${x + 6}" y="${y + s - 8}" font-size="11" font-weight="800" fill="#f7c96b">${isTe() ? 'లగ్నం' : 'Lagna'}</text>`;
    items.forEach((p, k) => {
      const col = k % 2, row = Math.floor(k / 2);
      o += `<text x="${x + 10 + col * 38}" y="${y + 34 + row * 17}" font-size="13" font-weight="700" fill="${PLANETS[p.key].col}">${isTe() ? TE_AB[p.key] : PLANETS[p.key].ab}${p.retro && !['Rahu', 'Ketu'].includes(p.key) ? '<tspan font-size="8" fill="#f87171">R</tspan>' : ''}</text>`;
    });
  });
  o += `<text x="${W / 2}" y="${W / 2 - 10}" text-anchor="middle" font-size="22" fill="#ffe7a8" font-family="Georgia,serif" font-weight="700">${isTe() ? 'రాశి చక్రం' : 'Rasi'}</text>
    <text x="${W / 2}" y="${W / 2 + 14}" text-anchor="middle" font-size="14" fill="rgba(255,255,255,.55)" class="te">${isTe() ? 'Rasi' : 'రాశి చక్రం'}</text></svg>`;
  return o;
}
function renderChart() {
  const v = $('#v-chart');
  if (!S.profile && !S.guest) { v.innerHTML = welcomeCard(); return; }
  const p = S.guest || S.profile, n = natal(p), ved = isVedic();
  const lag = signOf(n.asc), rasi = signOf(n.moon.lon), sunS = signOf(n.sun.lon), nk = nakshatra(ved ? n.moon.lon : norm(n.moon.lon - ayanamsa(n.jd)));
  const style = S.chartStyle || (ved ? 'south' : 'wheel');
  const pos = n.pos;
  const bd = new Date(p.date + 'T00:00');
  const big = ved
    ? [[t('lagna'), lag, t('asc')], [t('rashi'), rasi, t('moonSign')], [t('surya'), sunS, t('sunSign')]]
    : [[t('sun'), sunS, t('core')], [t('moon'), rasi, t('emo')], [t('rising'), lag, t('outer')]];
  const mi = ved ? rasi : sunS, main = SIGNS[mi];
  v.innerHTML = `
  <div class="guestBar">${S.guest ? `<span>🔭 ${isTe() ? 'అతిథి జాతకం' : 'Viewing guest chart'}</span><button class="chip" id="gBack">↩ ${isTe() ? 'నా జాతకం' : 'My chart'}</button>` : ''}<button class="chip gold" id="gNew">🔭 ${isTe() ? 'ఇతరుల జాతకం చూడండి' : "Check anyone's Jatakam"}</button></div>
  <div class="card"><div class="row between">
    <div><h2 style="margin:0">${esc(p.name)}</h2><div class="muted small">${bd.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' })} · ${p.timeKnown ? p.time : t('timeUnknown')} · ${esc(n.city[0])}</div></div>
    <button class="btn ghost" id="chEdit" style="padding:8px 12px">${t('edit')}</button></div>
    ${!p.timeKnown ? `<p class="small" style="color:#fcd34d">${t('noTimeWarn')}</p>` : ''}
  </div>
  ${ved ? '' : rasiCard(p)}
  <div class="card"><h3>${t(ved ? 'vedEss' : 'big3')}</h3>
    <div class="big3">${big.map(([tt, si, sub]) => `<div>${G(SIGNS[si].g)}<b>${sName(SIGNS[si])}</b><div class="small muted">${sAlt(SIGNS[si])}</div><span>${tt} · ${sub}</span></div>`).join('')}</div>
    <div style="margin-top:12px" class="row wrap">
      <span class="chip wide">☾ ${t('janma')}: <b>${nakName(nk.idx)}</b> <span class="muted">${nakAlt(nk.idx)}</span> · ${isTe() ? nk.pada + 'వ పాదం' : 'pada ' + nk.pada}</span>
      <span class="chip">${t('nakLord')}: ${pName(NAK[nk.idx][2])}</span>
    </div>
  </div>
  <div class="card">
    <div class="row between"><h2 style="margin:0">${t('birthChart')}</h2>
      <div class="seg" id="chartSeg"><span class="pill"></span><button data-c="south">${t('south')}</button><button data-c="wheel">${t('wheel')}</button></div></div>
    <div style="margin-top:12px">${style === 'south' ? southIndian(pos, n.asc) : wheelSVG(pos, { rot: n.asc, asc: n.asc, id: 'natal' })}</div>
    <p class="small muted" style="text-align:center">${ved ? t('ayan') + ayanamsa(n.jd).toFixed(2) + '°)' : t('tropZ')} · ${t(style === 'south' ? 'wsh' : 'eqh')}</p>
  </div>
  <div class="card"><h3>${t('positions')}</h3><table><tr><th>${t('thPlanet')}</th><th>${t('thSign')}</th><th>${t('thDeg')}</th><th>${t('thHouse')}</th></tr>
    ${[{ key: 'Lagna', lon: n.asc }, ...pos].map(x => {
      const sg = SIGNS[signOf(x.lon)], pl = PLANETS[x.key];
      return `<tr><td>${pl ? `<span class="g" style="color:${pl.col}">${pl.g}${VS}</span> ${pName(x.key)}` : `<b style="color:#f7c96b">${isTe() ? 'లగ్నం' : 'Asc Lagna'}</b>`}${x.retro && pl && !['Rahu', 'Ketu'].includes(x.key) ? '<span class="retro">R</span>' : ''}</td>
      <td>${G(sg.g)} ${sName(sg)}</td><td>${fmtDeg(x.lon)}</td><td>${(signOf(x.lon) - lag + 12) % 12 + 1}</td></tr>`;
    }).join('')}</table>
    ${ved ? `<p class="small muted" style="margin-top:10px">${t('nak')}: ${pos.filter(x => ['Moon', 'Sun', 'Mars'].includes(x.key)).map(x => `${pName(x.key)} – ${nakName(nakshatra(x.lon).idx)} ${nakshatra(x.lon).pada}`).join(' · ')}</p>` : ''}
  </div>
  ${dashaCard(p)}
  <div class="card" style="--hero:${main.col}"><h2>${G(main.g)} ${sName(main)}${isTe() ? ' రాశి' : ved ? ' Rashi' : ''}${t('personality')}</h2>
    <p>${sAbout(mi)}</p><div class="traits">${sTraits(mi).map(x => `<span class="chip">${x}</span>`).join('')}</div>
    <div class="kv" style="margin-top:12px"><dt>${t('element')}</dt><dd>${elName(main.el)}</dd><dt>${t('quality')}</dt><dd>${qName(main.q)}</dd><dt>${t('ruler')}</dt><dd>${pName(main.ruler)}</dd><dt>${t('wDates')}</dt><dd>${main.dates}</dd></div>
  </div>
  ${S.guest ? '' : `<div class="card"><h3>${t('settings')}</h3>
    <div class="row between"><span>${t('reset')}</span><button class="btn ghost" id="resetBtn" style="padding:8px 12px">${t('resetBtn')}</button></div></div>`}`;
  $('#gNew').onclick = () => { buzz(); openGuest(); };
  if ($('#gBack')) $('#gBack').onclick = () => { buzz(); S.guest = null; renderChart(); };
  $('#chEdit').onclick = () => S.guest ? openGuest() : openProfile();
  setupSeg($('#chartSeg'), style, val => { S.chartStyle = val; renderChart(); }, 'c');
  if ($('#resetBtn')) $('#resetBtn').onclick = () => { if (confirm(t('resetQ'))) { localStorage.clear(); location.reload(); } };
}

/* ================= PROFILE SHEET ================= */
function openProfile() {
  const p = S.profile || { name: '', date: '1995-06-15', time: '06:30', timeKnown: true, city: 'Hyderabad' };
  $('#sheet').innerHTML = `
    <div style="text-align:center"><div class="g" style="font-size:40px;color:var(--gold2)">✦</div><h2 style="font-size:24px">${t('birthDetails')}</h2>
    <p class="muted small" style="margin:0">${t('storedLocal')}</p>
    <button class="chip" id="fLang" style="margin-top:10px">🌐 ${isTe() ? 'English' : 'తెలుగు'}</button></div>
    <label>${t('name')}</label><input id="fName" value="${esc(p.name)}" placeholder="${t('namePh')}" autocomplete="given-name">
    <label>${t('dob')}</label><input id="fDate" type="date" value="${p.date}" max="${new Date().toISOString().slice(0, 10)}">
    <label>${t('tob')}</label><input id="fTime" type="time" value="${p.time || '12:00'}" ${p.timeKnown ? '' : 'disabled'}>
    <label class="check"><input type="checkbox" id="fUnk" ${p.timeKnown ? '' : 'checked'}> ${t('noTime')}</label>
    <label>${t('pob')}</label><select id="fCity">${CITIES.map(c => `<option ${c[0] === p.city ? 'selected' : ''}>${c[0]}</option>`).join('')}</select>
    <p class="small muted">${t('nearest')}</p>
    <div class="row" style="margin-top:16px">${S.profile ? `<button class="btn ghost" id="fCancel" style="flex:1">${t('cancel')}</button>` : ''}<button class="btn gold" id="fSave" style="flex:2">${t('save')}</button></div>`;
  $('#modal').classList.add('on');
  $('#fLang').onclick = () => {
    const keep = { name: $('#fName').value, date: $('#fDate').value, time: $('#fTime').value, timeKnown: !$('#fUnk').checked, city: $('#fCity').value };
    setLang(isTe() ? 'en' : 'te'); const old = S.profile; S.profile = old; openProfileWith(keep);
  };
  $('#fUnk').onchange = e => $('#fTime').disabled = e.target.checked;
  if ($('#fCancel')) $('#fCancel').onclick = () => $('#modal').classList.remove('on');
  $('#fSave').onclick = () => {
    const name = $('#fName').value.trim(), date = $('#fDate').value;
    if (!name) return toast(t('needName'));
    if (!date) return toast(t('needDate'));
    S.profile = { name, date, time: $('#fTime').value || '12:00', timeKnown: !$('#fUnk').checked, city: $('#fCity').value };
    store.set('profile', S.profile); S.viewSign = null; S.matchA = null;
    $('#modal').classList.remove('on'); buzz([10, 40, 10]);
    const ms = SIGNS[mySign()]; toast(`${t('yourSignIs')}${isVedic() ? t('rashi') : t('sunSign')}: <b>${G(ms.g)} ${sName(ms)}</b> <span class="muted">${sAlt(ms)}</span>`);
    render();
  };
}
function openProfileWith(vals) {
  const saved = S.profile; S.profile = saved;
  openProfile();
  $('#fName').value = vals.name; if (vals.date) $('#fDate').value = vals.date; $('#fTime').value = vals.time;
  $('#fUnk').checked = !vals.timeKnown; $('#fTime').disabled = !vals.timeKnown; $('#fCity').value = vals.city;
}
$('#modal').onclick = e => { if (e.target.id === 'modal' && S.profile) $('#modal').classList.remove('on'); };

/* ================= NAV / MODE / LANGUAGE ================= */
function setupSeg(seg, value, cb, attr) {
  const btns = [...seg.querySelectorAll('button')], pill = seg.querySelector('.pill');
  const place = () => { const b = btns.find(x => x.dataset[attr] === value) || btns[0]; btns.forEach(x => x.classList.toggle('on', x === b)); pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; };
  btns.forEach(b => b.onclick = () => { if (b.dataset[attr] === value) return; buzz(); value = b.dataset[attr]; place(); cb(value); });
  requestAnimationFrame(place);
  seg._place = place;
}
function applyStatic() {
  document.documentElement.lang = isTe() ? 'te' : 'en';
  document.body.classList.toggle('lang-te', isTe());
  $('.brand small').textContent = t('brandSub');
  $('#modeSeg [data-mode="vedic"]').textContent = t('vedic');
  $('#modeSeg [data-mode="western"]').textContent = t('western');
  $('#langBtn').textContent = isTe() ? 'EN' : 'తె';
  const nav = { today: 'navToday', sky: 'navSky', match: 'navMatch', palm: 'navPalm', chart: 'navChart' };
  $('#nav').querySelectorAll('button').forEach(b => { const svg = b.querySelector('svg').outerHTML; b.innerHTML = svg + t(nav[b.dataset.v]); });
  const ms = $('#modeSeg'); ms._place && requestAnimationFrame(ms._place);
}
function setLang(l) { LANG = l; store.set('lang', l); applyStatic(); render(); }
setupSeg($('#modeSeg'), S.mode, m => { S.mode = m; store.set('mode', m); S.viewSign = null; S.matchA = null; S.chartStyle = null; toast(t(m === 'vedic' ? 'vedToast' : 'wesToast')); render(); }, 'mode');
$('#langBtn').onclick = () => { buzz(); setLang(isTe() ? 'en' : 'te'); toast(t('langToast')); };
$('#nav').querySelectorAll('button').forEach(b => b.onclick = () => { buzz(); go(b.dataset.v); });
function go(view) {
  if (S.playing) stopPlay();
  S.view = view; location.hash = view;
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on', x.id === 'v-' + view));
  $('#nav').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  render(); window.scrollTo({ top: 0, behavior: 'instant' });
}
function render() { ({ today: renderToday, sky: renderSky, match: renderMatch, palm: renderPalm, chart: renderChart })[S.view](); }
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== S.view && $('#v-' + h)) go(h); });

/* swipe between Yesterday/Today/Tomorrow on Today view */
let tx0 = null;
$('#v-today').addEventListener('touchstart', e => { tx0 = e.touches[0].clientX; }, { passive: true });
$('#v-today').addEventListener('touchend', e => {
  if (tx0 == null || !S.profile || S.period !== 'day') return; const dx = e.changedTouches[0].clientX - tx0; tx0 = null;
  if (e.target.closest('.scroller')) return;
  if (Math.abs(dx) > 70) { const n = S.dayOff + (dx < 0 ? 1 : -1); if (n >= -1 && n <= 1) { S.dayOff = n; buzz(); renderToday(); } }
});

/* ================= STARFIELD ================= */
(function stars() {
  const cv = $('#stars'), ctx = cv.getContext('2d'); let W, H, st = [], shoot = null; const dpr = Math.min(2, window.devicePixelRatio || 1);
  function size() { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; st = Array.from({ length: Math.round(innerWidth * innerHeight / 3500) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.2 + .3) * dpr, p: Math.random() * 6.28, s: .5 + Math.random() * 2, c: Math.random() < .15 ? '#ffe7a8' : Math.random() < .2 ? '#c4b5fd' : '#ffffff' })); }
  size(); addEventListener('resize', size);
  let last = 0;
  function frame(t) {
    const dt = (t - last) / 1000; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const s of st) { ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(s.p + t / 1000 * s.s * .6)); ctx.fillStyle = s.c; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill(); s.y += .02 * s.r; if (s.y > H) s.y = 0; }
    if (!shoot && Math.random() < .004) shoot = { x: Math.random() * W * .7 + W * .3, y: Math.random() * H * .4, vx: -9 * dpr, vy: 4 * dpr, life: 1 };
    if (shoot) {
      const g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 12, shoot.y - shoot.vy * 12);
      g.addColorStop(0, 'rgba(255,240,200,' + shoot.life + ')'); g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - shoot.vx * 12, shoot.y - shoot.vy * 12); ctx.stroke();
      shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.life -= dt * .9; if (shoot.life <= 0 || shoot.x < 0) shoot = null;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* BOOT lives at the end of oracle.js (loaded after this file) */
