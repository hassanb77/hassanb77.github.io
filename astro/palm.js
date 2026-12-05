'use strict';
/* ================= PALMISTRY — DEEP SCAN =================
   1. Find the hand: skin mask → close → largest blob → fill holes.
   2. Find the palm: distance transform → biggest inscribed circle = palm centre + radius.
   3. Orientation: thin parts outside the palm = fingers → rotate so fingers point up;
      thumb side detected from thin parts beside the palm.
   4. Crop + straighten + zoom the ORIGINAL photo to just the palm (sized to the palm).
   5. Crease map (black-hat) → trace 6 lines (heart, head, life, fate, sun, mercury)
      column-by-column / row-by-row / along an arc, measuring strength, length and breaks;
      count relationship lines under the little finger.
   Left hand = born with; right hand = what you have built. */
const PALM = { left: null, right: null, stream: null, side: null };
function store_get(k) { try { return JSON.parse(localStorage.getItem('nk_' + k)); } catch (e) { return null; } }
function store_set(k, v) { try { localStorage.setItem('nk_' + k, JSON.stringify(v)); } catch (e) { toast(t('storageFull')); } }
for (const s of ['left', 'right']) { const r = store_get('palm_' + s); PALM[s] = r && r.v === 2 ? r : null; }

const CW = 320, CH = 340;                 // normalised palm canvas
const LINES = {                            // right hand, palm facing camera, fingers up, thumb on the right
  heart:   { kind: 'h', x0: .03, x1: .82, y0: .06, y1: .32, col: '#ec4899', icon: '♥', en: 'Heart line', te: 'హృదయ రేఖ' },
  head:    { kind: 'h', x0: .12, x1: .95, y0: .28, y1: .52, col: '#38bdf8', icon: '✦', en: 'Head line', te: 'శిరో రేఖ' },
  life:    { kind: 'a', cx: 1.02, cy: .88, a0: 160, a1: 255, r0: .30, r1: .70, col: '#34d399', icon: '✚', en: 'Life line', te: 'ఆయుర్ రేఖ' },
  fate:    { kind: 'v', x0: .42, x1: .56, y0: .40, y1: .98, col: '#fbbf24', icon: '★', en: 'Fate line', te: 'భాగ్య రేఖ' },
  sun:     { kind: 'v', x0: .22, x1: .38, y0: .45, y1: .92, col: '#fb923c', icon: '☀', en: 'Sun line', te: 'సూర్య రేఖ' },
  mercury: { kind: 'v', x0: .05, x1: .21, y0: .40, y1: .92, col: '#a78bfa', icon: '☿', en: 'Mercury line', te: 'బుధ రేఖ' },
};
const MARRIAGE = { x0: .02, x1: .14, y0: 0, y1: .17 };

/* ---------- text ---------- */
const PT = {
  en: {
    lines: {
      heart: { strong: 'A deep, clear heart line — you love wholeheartedly and express feelings openly. Loyal and warm, relationships are central to your happiness.', mid: 'A balanced heart line — caring but sensible. You open up once trust is earned.', faint: 'A light heart line — you guard your emotions and show love through actions more than words.',
        long: 'It runs long across the palm — generous and idealistic in love.', short: 'It is fairly short — practical and private about feelings.', broken: 'Breaks hint at an emotional turning point that made you stronger.' },
      head: { strong: 'A strong head line — focused, logical and decisive. You think clearly under pressure.', mid: 'A steady head line — practical intelligence mixed with imagination.', faint: 'A soft head line — an intuitive, creative thinker; ideas arrive in flashes.',
        long: 'Long — a thorough thinker who considers every angle.', short: 'Shorter — quick, decisive thinking; you trust your instincts.', broken: 'A break suggests a major change in thinking or career direction.' },
      life: { strong: 'A bold, well-curved life line — abundant vitality, enthusiasm and resilience. (It shows energy, not lifespan!)', mid: 'A clear life line — steady energy and a grounded approach.', faint: 'A delicate life line — your energy recharges with rest, nature and calm people.',
        long: 'It sweeps wide around the thumb — plenty of stamina and love of activity.', short: 'A shorter life line does NOT mean a short life — it shows independence and self-reliance.', broken: 'A break marks a big life change — a move or a fresh beginning.' },
      fate: { strong: 'A distinct fate line — a strong sense of purpose and a guided career path.', mid: 'A partial fate line — you shape your own path; direction becomes clearer with experience.', faint: 'A faint or missing fate line — a free spirit who can reinvent yourself many times.',
        long: 'It climbs high — purpose that keeps growing over the years.', short: 'It covers only part of the palm — your direction became clear at a certain age.', broken: 'Breaks show career changes — each one a new chapter.' },
      sun: { strong: 'A clear Sun line — talent, recognition and joy in creative work.', mid: 'A partial Sun line — success grows through steady effort in what you love.', faint: 'A faint Sun line — happiness comes from private satisfaction more than fame.',
        long: 'Long — recognition can come early and last.', short: 'Short — success blossoms later in life.', broken: 'Breaks show changing interests and many talents.' },
      mercury: { strong: 'A clear Mercury line — sharp communication and good business sense.', mid: 'A moderate Mercury line — good intuition about people and money.', faint: 'A faint or missing Mercury line — traditionally a sign of good general health!',
        long: 'Long — a persuasive speaker.', short: 'Short — you choose words with care.', broken: 'Breaks — watch stress and digestion.' },
    },
    marriage: ['No clear relationship lines — love arrives on your own terms.', 'One clear relationship line — one deep, lasting bond.', 'Two relationship lines — two significant relationships, or a deep renewal of one.', 'Several relationship lines — a warm, sociable heart with many close bonds.'],
    hands: {
      Earth: 'Square palm, shorter fingers — practical, dependable and hands-on. You build things that last.', Air: 'Square palm, longer fingers — communicative, curious and intellectual.',
      Fire: 'Long palm, shorter fingers — energetic, passionate and spontaneous.', Water: 'Long palm, long fingers — intuitive, creative and emotionally deep.' },
    say: {
      heart: ['your emotional life has grown richer and more expressive over time', 'you have learned to protect your heart more than you naturally would'],
      head: ['you have sharpened your mind beyond your natural gifts — study and experience paid off', 'your natural intuition is stronger than you currently use; trust it more'],
      life: ['your vitality has grown — your lifestyle is strengthening you', 'you spend more energy than you restore; make time to recharge'],
      fate: ['you are actively shaping your destiny — your career direction is getting clearer', 'your inborn sense of purpose is strong — reconnect with early dreams'],
      sun: ['your talents are being recognised more and more', 'hidden talents are waiting to be expressed — share your gifts'],
      mercury: ['your communication skills have grown strongly', 'speak up more — your natural way with words is underused'] },
    same: 'Your hands are remarkably similar — you are living in tune with your natural potential.',
    strongest: { heart: 'Love and relationships are your greatest strength and teacher.', head: 'Your mind is your superpower — plan, learn and lead with it.', life: 'Your energy and resilience carry you through anything.',
      fate: 'Purpose drives you — you are meant to build something meaningful.', sun: 'Creativity and recognition light your path.', mercury: 'Words and wit open doors for you.' },
    ui: { found: 'Palm detected', notFound: 'No hand found — fill the frame with your open palm, in good light, on a plain background.', len: 'Length', brk: 'breaks', brk1: 'break',
      marriage: 'Relationship lines', measures: 'Palm measurements', shape: 'Palm', square: 'square', long: 'long', fingers: 'Fingers', fLong: 'long', fShort: 'short', thumb: 'Thumb side', tLeft: 'left', tRight: 'right',
      fill: 'Palm filled', ofPhoto: 'of the photo', six: '6 lines traced', deep: 'Deep scan',
      steps: ['Finding your hand…', 'Measuring palm size…', 'Straightening & zooming into the palm…', 'Tracing 6 major lines…', 'Counting relationship lines…', 'Consulting the stars…'] },
  },
  te: {
    lines: {
      heart: { strong: 'లోతైన, స్పష్టమైన హృదయ రేఖ — మీరు మనస్ఫూర్తిగా ప్రేమిస్తారు, భావాలను బహిరంగంగా చెప్తారు. అనుబంధాలే మీ సంతోషానికి కేంద్రం.', mid: 'సమతుల్యమైన హృదయ రేఖ — శ్రద్ధగల కానీ వివేకవంతమైన స్వభావం. నమ్మకం కుదిరాకే మనసు విప్పుతారు.', faint: 'తేలికైన హృదయ రేఖ — భావాలను దాచుకుంటారు, ప్రేమను మాటల కన్నా పనుల్లో చూపిస్తారు.',
        long: 'అరచేతి మీదుగా పొడవుగా సాగుతుంది — ప్రేమలో ఉదారత, ఆదర్శవాదం.', short: 'కాస్త పొట్టిగా ఉంది — భావాల విషయంలో ఆచరణాత్మకం, గోప్యత.', broken: 'విరామాలు ఒక భావోద్వేగ మలుపును సూచిస్తాయి — అది మిమ్మల్ని బలంగా చేసింది.' },
      head: { strong: 'బలమైన శిరో రేఖ — ఏకాగ్రత, తర్కం, నిర్ణయాత్మకత. ఒత్తిడిలోనూ స్పష్టంగా ఆలోచిస్తారు.', mid: 'నిలకడైన శిరో రేఖ — ఆచరణాత్మక తెలివి, ఊహాశక్తి కలయిక.', faint: 'మృదువైన శిరో రేఖ — అంతర్బుద్ధి గల సృజనాత్మక ఆలోచనాపరులు; ఆలోచనలు మెరుపులా వస్తాయి.',
        long: 'పొడవైనది — ప్రతి కోణం నుండి ఆలోచించే లోతైన ఆలోచనాపరులు.', short: 'పొట్టిది — వేగంగా నిర్ణయాలు తీసుకుంటారు; అంతర్బుద్ధిని నమ్ముతారు.', broken: 'విరామం ఆలోచనలో లేదా వృత్తిలో పెద్ద మార్పును సూచిస్తుంది.' },
      life: { strong: 'బలమైన, చక్కగా వంగిన ఆయుర్ రేఖ — అపారమైన జీవశక్తి, ఉత్సాహం. (ఇది శక్తిని సూచిస్తుంది, ఆయుష్షును కాదు!)', mid: 'స్పష్టమైన ఆయుర్ రేఖ — నిలకడైన శక్తి, స్థిరమైన విధానం.', faint: 'సున్నితమైన ఆయుర్ రేఖ — విశ్రాంతి, ప్రకృతి, ప్రశాంతమైన మనుషులతో శక్తి నిండుతుంది.',
        long: 'బొటనవేలి చుట్టూ విశాలంగా వంగుతుంది — చాలా ఓర్పు, చురుకుదనం.', short: 'పొట్టి ఆయుర్ రేఖ అంటే తక్కువ ఆయుష్షు కాదు — స్వతంత్రత, స్వయంశక్తిని చూపిస్తుంది.', broken: 'విరామం జీవితంలో పెద్ద మార్పును సూచిస్తుంది — ఊరు మారడం లేదా కొత్త ఆరంభం.' },
      fate: { strong: 'స్పష్టమైన భాగ్య రేఖ — బలమైన లక్ష్య భావన, దిశానిర్దేశమైన వృత్తి మార్గం.', mid: 'పాక్షిక భాగ్య రేఖ — మీ దారిని మీరే నిర్మించుకుంటారు; అనుభవంతో దిశ స్పష్టమవుతుంది.', faint: 'తేలికైన లేదా లేని భాగ్య రేఖ — స్వేచ్ఛా జీవి! ఎన్నోసార్లు కొత్తగా మలచుకోగలరు.',
        long: 'పైకి బాగా ఎక్కుతుంది — ఏళ్ళు గడిచే కొద్దీ లక్ష్యం పెరుగుతుంది.', short: 'అరచేతిలో కొంత భాగమే ఉంది — ఒక వయసులో మీ దిశ స్పష్టమైంది.', broken: 'విరామాలు వృత్తి మార్పులను సూచిస్తాయి — ప్రతిదీ కొత్త అధ్యాయం.' },
      sun: { strong: 'స్పష్టమైన సూర్య రేఖ — ప్రతిభ, గుర్తింపు, సృజనాత్మక పనిలో ఆనందం.', mid: 'పాక్షిక సూర్య రేఖ — ఇష్టమైన పనిలో నిలకడైన కృషితో విజయం పెరుగుతుంది.', faint: 'తేలికైన సూర్య రేఖ — కీర్తి కన్నా అంతరంగ సంతృప్తిలో ఆనందం.',
        long: 'పొడవైనది — గుర్తింపు త్వరగా వచ్చి నిలుస్తుంది.', short: 'పొట్టిది — విజయం జీవితంలో కాస్త ఆలస్యంగా వికసిస్తుంది.', broken: 'విరామాలు మారే ఆసక్తులను, అనేక ప్రతిభలను చూపిస్తాయి.' },
      mercury: { strong: 'స్పష్టమైన బుధ రేఖ — పదునైన మాటతీరు, మంచి వ్యాపార బుద్ధి.', mid: 'మధ్యస్థ బుధ రేఖ — మనుషులు, డబ్బు విషయంలో మంచి అంతర్బుద్ధి.', faint: 'తేలికైన లేదా లేని బుధ రేఖ — సాంప్రదాయంగా మంచి ఆరోగ్యానికి సూచన!',
        long: 'పొడవైనది — మాటలతో ఒప్పించగలరు.', short: 'పొట్టిది — మాటలు జాగ్రత్తగా ఎంచుకుంటారు.', broken: 'విరామాలు — ఒత్తిడి, జీర్ణక్రియ విషయంలో జాగ్రత్త.' },
    },
    marriage: ['స్పష్టమైన వివాహ రేఖలు లేవు — ప్రేమ మీ నిబంధనల ప్రకారమే వస్తుంది.', 'ఒక స్పష్టమైన వివాహ రేఖ — ఒక లోతైన, శాశ్వత బంధం.', 'రెండు వివాహ రేఖలు — రెండు ముఖ్యమైన అనుబంధాలు, లేదా ఒకే బంధం కొత్తగా బలపడటం.', 'అనేక వివాహ రేఖలు — ఎంతో మందితో ఆత్మీయ బంధాలు గల స్నేహశీల హృదయం.'],
    hands: {
      Earth: 'చతురస్ర అరచేయి, పొట్టి వేళ్లు — ఆచరణాత్మక, నమ్మదగిన స్వభావం. శాశ్వతమైనవి నిర్మిస్తారు.', Air: 'చతురస్ర అరచేయి, పొడవైన వేళ్లు — మాటకారి, జిజ్ఞాస, మేధావి.',
      Fire: 'పొడవైన అరచేయి, పొట్టి వేళ్లు — శక్తివంతులు, ఉద్వేగభరితులు, వెంటనే స్పందిస్తారు.', Water: 'పొడవైన అరచేయి, పొడవైన వేళ్లు — అంతర్బుద్ధి, సృజనాత్మకత, భావోద్వేగ లోతు.' },
    say: {
      heart: ['కాలక్రమేణా మీ భావోద్వేగ జీవితం మరింత సుసంపన్నమైంది', 'సహజంగా కన్నా ఎక్కువగా మీ హృదయాన్ని కాపాడుకోవడం నేర్చుకున్నారు'],
      head: ['చదువు, అనుభవంతో బుద్ధికి బాగా పదును పెట్టుకున్నారు', 'మీ సహజ అంతర్బుద్ధి ఇప్పుడు వాడుతున్న దానికన్నా బలమైనది; దాన్ని నమ్మండి'],
      life: ['మీ జీవశక్తి పెరిగింది — జీవనశైలి మిమ్మల్ని బలపరుస్తోంది', 'తిరిగి పొందే దానికన్నా ఎక్కువ శక్తి ఖర్చు చేస్తున్నారు; విశ్రాంతి తీసుకోండి'],
      fate: ['మీ భాగ్యాన్ని మీరే మలచుకుంటున్నారు — వృత్తి దిశ స్పష్టమవుతోంది', 'పుట్టుకతో వచ్చిన లక్ష్య భావన బలమైనది — పాత కలలతో మళ్ళీ కలవండి'],
      sun: ['మీ ప్రతిభకు గుర్తింపు పెరుగుతోంది', 'దాగిన ప్రతిభలు బయటకు రావాలని ఎదురుచూస్తున్నాయి — మీ కళను పంచుకోండి'],
      mercury: ['మీ మాటతీరు బాగా మెరుగుపడింది', 'ఇంకా ఎక్కువ మాట్లాడండి — మీ సహజ వాక్చాతుర్యం తక్కువగా వాడుతున్నారు'] },
    same: 'మీ రెండు చేతులు ఆశ్చర్యకరంగా ఒకేలా ఉన్నాయి — మీ సహజ సామర్థ్యానికి అనుగుణంగా జీవిస్తున్నారు.',
    strongest: { heart: 'ప్రేమ, అనుబంధాలే మీ గొప్ప బలం.', head: 'మీ బుద్ధే మీ మహాశక్తి — ప్రణాళిక వేయండి, నడిపించండి.', life: 'మీ శక్తి, తట్టుకునే గుణం ఏ పరిస్థితినైనా దాటిస్తాయి.',
      fate: 'లక్ష్యమే మిమ్మల్ని నడిపిస్తుంది — అర్థవంతమైనది నిర్మించడానికి పుట్టారు.', sun: 'సృజనాత్మకత, గుర్తింపు మీ దారిని వెలిగిస్తాయి.', mercury: 'మీ మాటలు, చమత్కారం తలుపులు తెరుస్తాయి.' },
    ui: { found: 'అరచేయి గుర్తించబడింది', notFound: 'చేయి కనిపించలేదు — మంచి వెలుతురులో, సాదా బ్యాక్‌గ్రౌండ్‌పై, తెరిచిన అరచేయి ఫోటోలో ఎక్కువ భాగం ఉండేలా తీయండి.', len: 'పొడవు', brk: 'విరామాలు', brk1: 'విరామం',
      marriage: 'వివాహ రేఖలు', measures: 'అరచేతి కొలతలు', shape: 'అరచేయి', square: 'చతురస్రం', long: 'పొడవు', fingers: 'వేళ్లు', fLong: 'పొడవు', fShort: 'పొట్టి', thumb: 'బొటనవేలు వైపు', tLeft: 'ఎడమ', tRight: 'కుడి',
      fill: 'ఫోటోలో అరచేయి', ofPhoto: '', six: '6 రేఖలు గుర్తించబడ్డాయి', deep: 'లోతైన scan',
      steps: ['మీ చేతిని వెతుకుతోంది…', 'అరచేతి కొలతలు తీస్తోంది…', 'అరచేతిని సరిచేసి దగ్గరగా చూస్తోంది…', '6 ముఖ్య రేఖలు గుర్తిస్తోంది…', 'వివాహ రేఖలు లెక్కిస్తోంది…', 'నక్షత్రాలను సంప్రదిస్తోంది…'] },
  },
};
const P = () => PT[isTe() ? 'te' : 'en'];
const lineName = k => isTe() ? LINES[k].te : LINES[k].en;

/* ---------- 1–3: find hand, palm, orientation ---------- */
const isSkin = (r, g, b) => {
  const cb = 128 - .168736 * r - .331264 * g + .5 * b, cr = 128 + .5 * r - .418688 * g - .081312 * b;
  return cr > 133 && cr < 182 && cb > 72 && cb < 135 && r > b && r > 45;
};
function detectHand(img) {
  const sc = 360 / Math.max(img.width, img.height), w = Math.max(1, Math.round(img.width * sc)), h = Math.max(1, Math.round(img.height * sc)), N = w * h;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  let m = new Uint8Array(N);
  for (let i = 0; i < N; i++) m[i] = isSkin(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) ? 1 : 0;
  const morph = (src, dil) => { const o = new Uint8Array(N); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = dil ? 0 : 1; for (let dy = -1; dy <= 1 && (dil ? !v : v); dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; const s = xx < 0 || yy < 0 || xx >= w || yy >= h ? 0 : src[yy * w + xx]; if (dil && s) { v = 1; break; } if (!dil && !s) { v = 0; break; } } o[y * w + x] = v; } return o; };
  m = morph(morph(m, true), true); m = morph(morph(m, false), false);          // close creases
  // largest connected component
  const lab = new Int32Array(N), stack = new Int32Array(N); let best = 0, bestN = 0, cur = 0;
  for (let i = 0; i < N; i++) if (m[i] && !lab[i]) {
    cur++; let sp = 0, n = 0; stack[sp++] = i; lab[i] = cur;
    while (sp) { const p = stack[--sp]; n++; const x = p % w, y = (p / w) | 0;
      if (x > 0 && m[p - 1] && !lab[p - 1]) { lab[p - 1] = cur; stack[sp++] = p - 1; } if (x < w - 1 && m[p + 1] && !lab[p + 1]) { lab[p + 1] = cur; stack[sp++] = p + 1; }
      if (y > 0 && m[p - w] && !lab[p - w]) { lab[p - w] = cur; stack[sp++] = p - w; } if (y < h - 1 && m[p + w] && !lab[p + w]) { lab[p + w] = cur; stack[sp++] = p + w; } }
    if (n > bestN) { bestN = n; best = cur; }
  }
  if (bestN < N * .05) return null;
  const hand = new Uint8Array(N); for (let i = 0; i < N; i++) hand[i] = lab[i] === best ? 1 : 0;
  // fill holes: background = non-hand reachable from the border
  const bg = new Uint8Array(N); let sp = 0;
  const seed = p => { if (!hand[p] && !bg[p]) { bg[p] = 1; stack[sp++] = p; } };
  for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); } for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
  while (sp) { const p = stack[--sp], x = p % w, y = (p / w) | 0; if (x > 0) seed(p - 1); if (x < w - 1) seed(p + 1); if (y > 0) seed(p - w); if (y < h - 1) seed(p + w); }
  let area = 0; for (let i = 0; i < N; i++) { hand[i] = bg[i] ? 0 : 1; area += hand[i]; }
  // chamfer distance transform (3-4)
  const D = new Float32Array(N); for (let i = 0; i < N; i++) D[i] = hand[i] ? 1e9 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (!D[i]) continue; let v = D[i];
    if (x > 0) v = Math.min(v, D[i - 1] + 3); else v = Math.min(v, 3); if (y > 0) { v = Math.min(v, D[i - w] + 3); if (x > 0) v = Math.min(v, D[i - w - 1] + 4); if (x < w - 1) v = Math.min(v, D[i - w + 1] + 4); } else v = Math.min(v, 3); D[i] = v; }
  let mx = 0, ci = 0;
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (!D[i]) continue; let v = D[i];
    if (x < w - 1) v = Math.min(v, D[i + 1] + 3); else v = Math.min(v, 3); if (y < h - 1) { v = Math.min(v, D[i + w] + 3); if (x < w - 1) v = Math.min(v, D[i + w + 1] + 4); if (x > 0) v = Math.min(v, D[i + w - 1] + 4); } else v = Math.min(v, 3); D[i] = v; if (v > mx) { mx = v; ci = i; } }
  const r = mx / 3, cx = ci % w, cy = (ci / w) | 0;
  if (r < 8) return null;
  // local thickness = max distance value within ~0.6r (separable max filter); thin = finger-like
  const kR = Math.max(2, Math.round(.6 * r)), tmp = new Float32Array(N), TH = new Float32Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let xx = Math.max(0, x - kR); xx <= Math.min(w - 1, x + kR); xx++) v = Math.max(v, D[y * w + xx]); tmp[y * w + x] = v; }
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { let v = 0; for (let yy = Math.max(0, y - kR); yy <= Math.min(h - 1, y + kR); yy++) v = Math.max(v, tmp[yy * w + x]); TH[y * w + x] = v / 3; }
  const thinAt = i => TH[i] < .42 * r;
  // fingers direction: histogram of hand parts outside the palm by angle; parts that run off the
  // photo edge (forearm/wrist) are down-weighted, thin parts (spread fingers) up-weighted
  const NB = 36, cnt = new Float32Array(NB), edge = new Uint8Array(NB);
  for (let i = 0; i < N; i++) if (hand[i]) { const x = i % w, y = (i / w) | 0, dx = x - cx, dy = y - cy, dd = Math.hypot(dx, dy);
    if (dd > 1.4 * r && dd < 4.5 * r) { const b = Math.min(NB - 1, Math.floor((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI) * NB)); cnt[b] += thinAt(i) ? 2 : 1; }
    if ((x < 3 || y < 3 || x > w - 4 || y > h - 4) && dd > 1.2 * r) edge[Math.min(NB - 1, Math.floor((Math.atan2(dy, dx) + Math.PI) / (2 * Math.PI) * NB))] = 1; }
  let bestB = -1, bestS = 0;
  for (let b = 0; b < NB; b++) { let s = 0, e = 0; for (let k = -2; k <= 2; k++) { const bb = (b + k + NB) % NB; s += cnt[bb]; e |= edge[bb]; } if (e) s *= .15; if (s > bestS) { bestS = s; bestB = b; } }
  let ang = -Math.PI / 2;
  if (bestB >= 0 && bestS > area * .02) {
    const a0 = (bestB + .5) / NB * 2 * Math.PI - Math.PI; let fx = 0, fy = 0;
    for (let i = 0; i < N; i++) if (hand[i]) { const dx = i % w - cx, dy = ((i / w) | 0) - cy, dd = Math.hypot(dx, dy);
      if (dd > 1.4 * r && dd < 4.5 * r) { let da = Math.atan2(dy, dx) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < .6) { fx += dx / dd; fy += dy / dd; } } }
    ang = Math.atan2(fy, fx);
  }
  const delta = -Math.PI / 2 - ang;                    // rotate so fingers point up
  const cs = Math.cos(delta), sn = Math.sin(delta);
  const rot = i => { const dx = i % w - cx, dy = ((i / w) | 0) - cy; return [dx * cs - dy * sn, dx * sn + dy * cs]; };
  // thumb side, palm width, finger length (in rotated frame)
  let tl = 0, tr = 0, pwMin = 0, pwMax = 0, top = 0;
  for (let i = 0; i < N; i++) if (hand[i]) { const [x, y] = rot(i), thin = thinAt(i);
    if (thin && y > -.6 * r && y < 1.1 * r && Math.abs(x) > 1.05 * r) { if (x < 0) tl++; else tr++; }
    if (!thin && Math.abs(y) < .25 * r) { pwMin = Math.min(pwMin, x); pwMax = Math.max(pwMax, x); }
    if (Math.abs(x) < 1.1 * r && y < top) top = y; }
  const thumbRight = tr >= tl;
  const palmW = Math.max(pwMax - pwMin, 1.6 * r), palmL = 2.45 * r, fingerLen = Math.max(0, -top - 1.25 * r);
  return { sc, w, h, cx, cy, r, delta, thumbRight, thumbConf: Math.abs(tr - tl) > 30, palmW, palmL, fingerLen, fill: area / N };
}

/* corners of the palm box in detection-image coords (for the scan overlay) */
function palmBoxCorners(det) {
  const { cx, cy, r, delta } = det, cs = Math.cos(-delta), sn = Math.sin(-delta), hw = 1.15 * r;
  return [[-hw, -1.25 * r], [hw, -1.25 * r], [hw, 1.2 * r], [-hw, 1.2 * r]].map(([x, y]) => [cx + x * cs - y * sn, cy + x * sn + y * cs]);
}

/* ---------- 4: crop, straighten, zoom ---------- */
function cropPalm(img, det) {
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const k = 1 / det.sc, s = CW / (2.3 * det.r * k);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, CW, CH);
  ctx.translate(CW / 2, CH * (1.25 / 2.45)); ctx.rotate(det.delta); ctx.scale(s, s); ctx.translate(-det.cx * k, -det.cy * k);
  ctx.drawImage(img, 0, 0);
  return cv;
}

/* ---------- 5: crease map + line tracing ---------- */
function analyzeCrop(cv, thumbRight) {
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const d = ctx.getImageData(0, 0, CW, CH).data, N = CW * CH;
  const gray = new Float32Array(N), skin = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2]; gray[i] = .299 * r + .587 * g + .114 * b; skin[i] = isSkin(r, g, b) || (r > 60 && r > b && Math.abs(r - g) < 90) ? 1 : 0; }
  const I = new Float64Array((CW + 1) * (CH + 1));
  for (let y = 0; y < CH; y++) { let row = 0; for (let x = 0; x < CW; x++) { row += gray[y * CW + x]; I[(y + 1) * (CW + 1) + x + 1] = I[y * (CW + 1) + x + 1] + row; } }
  // skin integral → ignore pixels within 5px of the hand border (edge shadows are not creases)
  const SI = new Float64Array((CW + 1) * (CH + 1));
  for (let y = 0; y < CH; y++) { let row = 0; for (let x = 0; x < CW; x++) { row += skin[y * CW + x]; SI[(y + 1) * (CW + 1) + x + 1] = SI[y * (CW + 1) + x + 1] + row; } }
  const inner = (x, y) => { const e = 5, x0 = Math.max(0, x - e), x1 = Math.min(CW, x + e + 1), y0 = Math.max(0, y - e), y1 = Math.min(CH, y + e + 1);
    return SI[y1 * (CW + 1) + x1] - SI[y0 * (CW + 1) + x1] - SI[y1 * (CW + 1) + x0] + SI[y0 * (CW + 1) + x0] >= (x1 - x0) * (y1 - y0) * .97; };
  const R = 8, cr = new Float32Array(N); let sum = 0, cnt = 0;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(CW, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(CH, y + R + 1);
    const m = (I[y1 * (CW + 1) + x1] - I[y0 * (CW + 1) + x1] - I[y1 * (CW + 1) + x0] + I[y0 * (CW + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const i = y * CW + x, v = skin[i] && inner(x, y) ? Math.max(0, m - gray[i]) / (m + 20) : 0; cr[i] = v; if (skin[i]) { sum += v; cnt++; }
  }
  // light smoothing along both axes
  const sm = new Float32Array(N);
  for (let y = 1; y < CH - 1; y++) for (let x = 1; x < CW - 1; x++) { const i = y * CW + x; sm[i] = (cr[i] * 4 + cr[i - 1] + cr[i + 1] + cr[i - CW] + cr[i + CW]) / 8; }
  const gm = cnt ? sum / cnt : 1e-4, thr = gm * 2.6;
  const X = nx => (thumbRight ? nx : 1 - nx) * CW;      // normalised (right-hand) → pixel x
  const at = (x, y) => { x = Math.round(x); y = Math.round(y); return x < 1 || y < 1 || x >= CW - 1 || y >= CH - 1 ? 0 : sm[y * CW + x]; };
  const res = {};
  for (const [k, L] of Object.entries(LINES)) {
    const samples = [];                                  // [x, y, v]
    if (L.kind === 'h') {
      const xa = Math.min(X(L.x0), X(L.x1)), xb = Math.max(X(L.x0), X(L.x1));
      for (let x = Math.ceil(xa); x < xb; x += 2) { let bv = 0, by = 0; for (let y = L.y0 * CH; y < L.y1 * CH; y++) { const v = at(x, y); if (v > bv) { bv = v; by = y; } } samples.push([x, by, bv]); }
    } else if (L.kind === 'v') {
      const xa = Math.min(X(L.x0), X(L.x1)), xb = Math.max(X(L.x0), X(L.x1));
      for (let y = Math.ceil(L.y0 * CH); y < L.y1 * CH; y += 2) { let bv = 0, bx = 0; for (let x = xa; x < xb; x++) { const v = at(x, y); if (v > bv) { bv = v; bx = x; } } samples.push([bx, y, bv]); }
    } else {
      for (let a = L.a0; a <= L.a1; a += 1.5) { let bv = 0, bp = [0, 0]; const ca = Math.cos(a * RAD), sa = Math.sin(a * RAD);
        for (let rr = L.r0 * CW; rr < L.r1 * CW; rr++) { const px = X(L.cx + rr * ca / CW), py = L.cy * CH + rr * sa, v = at(px, py); if (v > bv) { bv = v; bp = [px, py]; } }
        samples.push([bp[0], bp[1], bv]); }
    }
    // median-smooth the path position (removes single-pixel jumps)
    const coord = L.kind === 'v' ? 0 : 1;
    const sp = samples.map((s, i) => { const win = samples.slice(Math.max(0, i - 2), i + 3).map(q => q[coord]).sort((a, b) => a - b); const c = s.slice(); if (L.kind !== 'a') c[coord] = win[win.length >> 1]; return c; });
    const on = sp.map(s => s[2] > thr);
    const first = on.indexOf(true), last = on.lastIndexOf(true);
    let covered = 0, vs = 0, breaks = 0, gap = 0; const segs = []; let seg = [];
    for (let i = 0; i < sp.length; i++) {
      if (on[i]) { covered++; vs += sp[i][2]; if (gap >= 4 && i > first) breaks++; gap = 0; seg.push([Math.round(sp[i][0]), Math.round(sp[i][1])]); }
      else { if (i > first && i < last) gap++; if (seg.length) { if (gap >= 3) { if (seg.length > 2) segs.push(seg); seg = []; } } }
    }
    if (seg.length > 2) segs.push(seg);
    const len = sp.length ? covered / sp.length : 0, strength = covered ? (vs / covered) / thr : 0;
    const score = covered ? Math.round(Math.max(12, Math.min(98, 14 + 48 * len + 38 * Math.min(1, (strength - 1) / 1.4) * Math.min(1, len / .3)))) : 12;
    res[k] = { score, len: Math.round(len * 100), breaks, segs };
  }
  // relationship (marriage) lines: horizontal creases on the little-finger edge, below the finger
  const mxA = Math.min(X(MARRIAGE.x0), X(MARRIAGE.x1)), mxB = Math.max(X(MARRIAGE.x0), X(MARRIAGE.x1)), rows = [];
  for (let y = Math.round(MARRIAGE.y0 * CH) + 1; y < MARRIAGE.y1 * CH; y++) { let s = 0, n = 0; for (let x = mxA; x < mxB; x++) { s += at(x, y); n++; } rows.push(n ? s / n : 0); }
  let marriage = 0, lastPk = -9;
  for (let i = 1; i < rows.length - 1; i++) if (rows[i] > gm * 1.6 && rows[i] >= rows[i - 1] && rows[i] >= rows[i + 1] && i - lastPk >= 5) { marriage++; lastPk = i; }
  // crease overlay
  const ov = ctx.createImageData(CW, CH), othr = gm * 3;
  for (let i = 0; i < N; i++) if (sm[i] > othr) { ov.data[i * 4] = 255; ov.data[i * 4 + 1] = 215; ov.data[i * 4 + 2] = 120; ov.data[i * 4 + 3] = Math.min(255, (sm[i] / othr - 1) * 260 + 60); }
  const oc = document.createElement('canvas'); oc.width = CW; oc.height = CH; oc.getContext('2d').putImageData(ov, 0, 0);
  return { lines: res, marriage: Math.min(3, marriage), overlay: oc.toDataURL('image/png'), skinFrac: cnt / N };
}

function deepScan(img, side) {
  const det = detectHand(img);
  if (!det) return { error: 'nohand' };
  const crop = cropPalm(img, det);
  const thumb = crop.toDataURL('image/jpeg', .78);
  const thumbRight = det.thumbConf ? det.thumbRight : side === 'right';
  const a = analyzeCrop(crop, thumbRight);
  const square = det.palmW / det.palmL >= .8, longF = det.fingerLen / det.palmL >= .72;
  const handType = square ? (longF ? 'Air' : 'Earth') : (longF ? 'Water' : 'Fire');
  const scores = {}; for (const k in a.lines) scores[k] = a.lines[k].score;
  return { v: 2, thumb, overlay: a.overlay, lines: a.lines, scores, marriage: a.marriage, handType, thumbRight, square, longF,
    fill: Math.round(det.fill * 100), ok: a.skinFrac > .45, det: { w: det.w, h: det.h, box: palmBoxCorners(det) }, t: Date.now() };
}

/* ---------- UI ---------- */
function handOutline(side) {
  return `<svg viewBox="0 0 300 400" class="handGuide" style="${side === 'left' ? 'transform:scaleX(-1)' : ''}">
    <g fill="none" stroke="#ffe7a8" stroke-width="2.5" stroke-dasharray="8 6" opacity=".85">
      <rect x="66" y="176" width="168" height="200" rx="44"/>
      <rect x="70" y="102" width="34" height="96" rx="17"/><rect x="108" y="54" width="36" height="140" rx="18"/>
      <rect x="148" y="44" width="36" height="148" rx="18"/><rect x="188" y="74" width="34" height="120" rx="17"/>
      <rect x="236" y="196" width="34" height="110" rx="17" transform="rotate(28 253 251)"/>
    </g></svg>`;
}
const lvl = s => s >= 66 ? 'strong' : s >= 42 ? 'mid' : 'faint';
function lineReading(k, L) {
  const T = P().lines[k]; let s = T[lvl(L.score)];
  if (L.len >= 70) s += ' ' + T.long; else if (L.len < 40 && L.score > 20) s += ' ' + T.short;
  if (L.breaks >= 2 || (k === 'fate' && L.breaks >= 1)) s += ' ' + T.broken;
  return s;
}
function palmLinesSVG(r) {
  let i = 0;
  return `<svg viewBox="0 0 ${CW} ${CH}" class="ov lines">${Object.entries(r.lines).map(([k, L]) => L.segs.map(sg => `
    <polyline points="${sg.map(p => p.join(',')).join(' ')}" fill="none" stroke="${LINES[k].col}" stroke-width="${2 + L.score / 30}" stroke-linecap="round" stroke-linejoin="round"
      pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:drawLine 1.2s ${(i++) * .12}s forwards;filter:drop-shadow(0 0 3px ${LINES[k].col})"/>`).join('')).join('')}</svg>`;
}
function renderPalm() {
  const v = document.querySelector('#v-palm'), U = P().ui;
  const handName = h => isTe() ? TE.el[h] : h;
  const card = side => {
    const r = PALM[side];
    const brk = n => n ? ` · ${n} ${n === 1 ? U.brk1 : U.brk}` : '';
    return `<div class="card palmCard">
      <div class="row between"><h2 style="margin:0">${t(side === 'left' ? 'leftHand' : 'rightHand')}</h2>
        ${r ? `<span class="chip">✦ ${U.deep}</span>` : ''}</div>
      <p class="small muted" style="margin:2px 0 10px">${t(side === 'left' ? 'leftDesc' : 'rightDesc')}</p>
      ${r ? `<div class="palmImg"><img src="${r.thumb}" alt=""><img src="${r.overlay}" class="ov" alt="">${palmLinesSVG(r)}</div>
        <div class="row wrap" style="gap:6px;justify-content:center;margin-top:8px">
          <span class="chip">${U.fill}: ${r.fill}% ${U.ofPhoto}</span><span class="chip">${U.six}</span></div>
        ${!r.ok ? `<p class="small" style="color:#fcd34d">${t('notDetected')}</p>` : ''}
        <div class="meters" style="margin-top:12px">${Object.entries(LINES).map(([k, z]) => { const L = r.lines[k]; return `
          <button class="meter" data-m="${k}"><div class="top"><span style="color:${z.col}">${z.icon} ${lineName(k).replace(isTe() ? ' రేఖ' : ' line', '')}</span><span class="pct">${L.score}%</span></div>
          <div class="bar"><i style="background:${z.col};width:${L.score}%"></i></div>
          <div class="small muted" style="font-size:11px">${U.len} ${L.len}%${brk(L.breaks)}</div>
          <div class="txt"><b>${lineName(k)}</b> — ${lineReading(k, L)}</div></button>`; }).join('')}</div>
        <div class="card" style="margin:12px 0 0;padding:12px"><h3>💍 ${U.marriage}: ${r.marriage}</h3><p class="small" style="margin:0">${P().marriage[r.marriage]}</p></div>
        <div class="card" style="margin:10px 0 0;padding:12px"><h3>${U.measures}</h3>
          <dl class="kv"><dt>${U.shape}</dt><dd>${r.square ? U.square : U.long}</dd><dt>${U.fingers}</dt><dd>${r.longF ? U.fLong : U.fShort}</dd><dt>${U.thumb}</dt><dd>${r.thumbRight ? U.tRight : U.tLeft}</dd></dl>
          <p class="small" style="margin:8px 0 0"><b>${handName(r.handType)}${t('hand')}:</b> <span class="muted">${P().hands[r.handType]}</span></p></div>` :
        `<div class="palmEmpty">${handOutline(side)}<span>${t('noScan')}</span></div>`}
      <div class="row" style="margin-top:12px"><button class="btn" style="flex:2" data-scan="${side}">📷 ${r ? t('rescan') : t(side === 'left' ? 'scanL' : 'scanR')}</button>
        <button class="btn ghost" style="flex:1" data-up="${side}">${t('photo')}</button></div>
    </div>`;
  };
  v.innerHTML = `<div class="card"><h2>${t('palmTitle')}</h2>
      <p class="muted small" style="margin:0">${t('palmHow')}</p></div>
    ${card('left')}${card('right')}${compareCard()}${typeof aiPalmCard === 'function' ? aiPalmCard() : ''}
    <p class="small muted" style="text-align:center;margin:16px 10px">${t('palmPrivacy')}</p>
    <input type="file" accept="image/*" capture="environment" id="palmFile" hidden>`;
  v.querySelectorAll('[data-scan]').forEach(b => b.onclick = () => { buzz(); openCamera(b.dataset.scan); });
  v.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { buzz(); pickFile(b.dataset.up, false); });
  v.querySelectorAll('.meter').forEach(m => m.onclick = () => { buzz(); m.classList.toggle('open'); });
  if (typeof bindAiPalm === 'function') bindAiPalm(v);
}
function compareCard() {
  const L = PALM.left, R = PALM.right, X = P();
  if (!L || !R) return `<div class="card" style="text-align:center"><h3>${t('bothHands')}</h3><p class="muted small">${t(!L && !R ? 'scanBoth' : !L ? 'scanLeftToo' : 'scanRightToo')}</p></div>`;
  const notes = [];
  for (const k of Object.keys(LINES)) { const dd = R.scores[k] - L.scores[k]; if (Math.abs(dd) >= 10) notes.push(`<li><b style="color:${LINES[k].col}">${lineName(k)}:</b> ${dd > 0 ? X.say[k][0] : X.say[k][1]}.</li>`); }
  if (!notes.length) notes.push(`<li>${X.same}</li>`);
  const st = Object.keys(LINES).sort((a, b) => (R.scores[b] + L.scores[b]) - (R.scores[a] + L.scores[a]))[0];
  const hn = h => isTe() ? TE.el[h] : h;
  return `<div class="card"><h2>${t('combined')}</h2>
    <p>${t('strongest')}<b style="color:${LINES[st].col}">${lineName(st)}</b>. ${X.strongest[st]}</p>
    <h3 style="margin-top:12px">${t('bornBecame')}</h3><ul style="padding-left:18px;line-height:1.7;margin:6px 0">${notes.join('')}</ul>
    <p class="small muted">${t('handTypes')}${hn(L.handType)}${t('rightW')}${hn(R.handType)} · 💍 ${L.marriage} / ${R.marriage}</p></div>`;
}

/* camera */
async function openCamera(side) {
  PALM.side = side;
  const m = document.querySelector('#camModal');
  m.innerHTML = `<video id="camV" playsinline autoplay muted></video>${handOutline(side)}
    <div class="camTop"><b>${t(side === 'left' ? 'leftHand' : 'rightHand')}</b><span>${t('camTip')}</span></div>
    <div class="camBar"><button class="btn ghost" id="camX">✕</button><button class="shutter" id="camShot" aria-label="Capture"></button><button class="btn ghost" id="camUp">🖼</button></div>`;
  m.classList.add('on');
  document.querySelector('#camX').onclick = closeCamera;
  document.querySelector('#camUp').onclick = () => { closeCamera(); pickFile(side, false); };
  try {
    PALM.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false });
    const vid = document.querySelector('#camV'); vid.srcObject = PALM.stream;
    const track = PALM.stream.getVideoTracks()[0];
    try { if (track.getCapabilities && track.getCapabilities().torch) track.applyConstraints({ advanced: [{ torch: true }] }); } catch (e) { }
    document.querySelector('#camShot').onclick = () => {
      buzz(30); const c = document.createElement('canvas'); c.width = vid.videoWidth; c.height = vid.videoHeight;
      c.getContext('2d').drawImage(vid, 0, 0); closeCamera(); processImage(c, side);
    };
  } catch (e) { closeCamera(); toast(t('noCam')); pickFile(side, true); }
}
function closeCamera() { if (PALM.stream) PALM.stream.getTracks().forEach(tr => tr.stop()); PALM.stream = null; document.querySelector('#camModal').classList.remove('on'); }
function pickFile(side, capture) {
  const f = document.querySelector('#palmFile'); if (!f) return;
  if (capture) f.setAttribute('capture', 'environment'); else f.removeAttribute('capture');
  f.onchange = () => {
    const file = f.files[0]; if (!file) return; const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { processImage(img, side); URL.revokeObjectURL(url); }; img.src = url; f.value = '';
  };
  f.click();
}
/* scan animation: show photo → outline the detected palm → zoom into the straightened palm → trace */
function processImage(img, side) {
  const m = document.querySelector('#scanModal'), U = P().ui;
  const prev = document.createElement('canvas'), ps = 900 / Math.max(img.width, img.height, 900);
  prev.width = Math.round(img.width * ps); prev.height = Math.round(img.height * ps); prev.getContext('2d').drawImage(img, 0, 0, prev.width, prev.height);
  m.innerHTML = `<div class="scanBox" id="scanBox"><img id="scanImg" src="${prev.toDataURL('image/jpeg', .8)}"><svg id="scanSvg" class="ov"></svg><div class="beam"></div><div class="grid"></div></div>
    <div class="scanTxt" id="scanTxt">${U.steps[0]}</div>`;
  m.classList.add('on');
  const say = i => { const e = document.querySelector('#scanTxt'); if (e) e.textContent = U.steps[i]; };
  setTimeout(() => {
    let res; try { res = deepScan(img, side); } catch (e) { console.error(e); res = null; }
    if (!res || res.error) { m.classList.remove('on'); toast(res && res.error === 'nohand' ? U.notFound : t('badImg'), 4500); return; }
    say(1);
    const { w, h, box } = res.det;
    document.querySelector('#scanSvg').setAttribute('viewBox', `0 0 ${w} ${h}`);
    document.querySelector('#scanSvg').innerHTML = `<polygon points="${box.map(p => p.join(',')).join(' ')}" fill="rgba(247,201,107,.12)" stroke="#f7c96b" stroke-width="${Math.max(w, h) / 150}" stroke-dasharray="${Math.max(w, h) / 40} ${Math.max(w, h) / 80}" class="boxPulse"/>
      <text x="${box[0][0]}" y="${box[0][1] - 6}" fill="#ffe7a8" font-size="${Math.max(w, h) / 22}" font-weight="700">${U.found}</text>`;
    buzz(15);
    setTimeout(() => { say(2); const im = document.querySelector('#scanImg'); if (im) { im.classList.add('zoomOut'); setTimeout(() => { im.src = res.thumb; im.classList.remove('zoomOut'); im.classList.add('zoomIn'); document.querySelector('#scanSvg').innerHTML = ''; document.querySelector('#scanBox').classList.add('palmMode'); }, 350); } }, 1100);
    setTimeout(() => { say(3); const sv = document.querySelector('#scanSvg'); if (sv) { sv.setAttribute('viewBox', `0 0 ${CW} ${CH}`); sv.outerHTML = palmLinesSVG(res).replace('class="ov lines"', 'class="ov lines" id="scanSvg"'); } }, 1900);
    setTimeout(() => say(4), 2900);
    setTimeout(() => say(5), 3400);
    setTimeout(() => {
      m.classList.remove('on');
      PALM[side] = res; store_set('palm_' + side, res); buzz([10, 40, 10]);
      toast(res.ok ? t(side === 'left' ? 'leftRead' : 'rightRead') : t('hardSee'));
      renderPalm();
      setTimeout(() => { const c = document.querySelectorAll('.palmCard')[side === 'left' ? 0 : 1]; c && c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
    }, 4000);
  }, 350);
}
