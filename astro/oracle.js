'use strict';
/* =====================================================================
   Nakshatra Oracle: on-device "Jyotishi AI"
   - Detailed, chart-aware answers to free-text questions (EN / TE)
   - Monthly & yearly forecasts
   Uses globals from astro.js, i18n.js, palm.js, app.js. No network.
   ===================================================================== */
const L2 = (en, te) => isTe() ? te : en;
const DAY = 86400000;
const jdToDate = jd => new Date((jd - 2440587.5) * DAY);
const fmtD = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => d.toLocaleDateString(locale(), o);
const fmtM = d => d.toLocaleDateString(locale(), { month: 'long', year: 'numeric' });
const KENDRA_TRIKONA = [1, 4, 5, 7, 9, 10], DUSTHANA = [6, 8, 12];
const BENEFIC = ['Jupiter', 'Venus', 'Mercury', 'Moon'], MALEFIC = ['Saturn', 'Mars', 'Rahu', 'Ketu'];
const EXALT = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
const TGOOD = Object.assign({}, GOOD, { Rahu: [3, 6, 11], Ketu: [3, 6, 11] });
const TBAD = Object.assign({}, BAD, { Rahu: [1, 5, 8, 12], Ketu: [1, 5, 8, 12] });
const ht = h => pool().ht[h - 1];
const hOrd = h => L2(ord(h), h + 'వ');
const westernClean = s => isVedic() ? s : s.replace(/\s*\([^)]*\)/g, '');

/* ---------------- text tables ---------------- */
const TX = {
  jup: [
    ['Jupiter over your Moon sign brings new beginnings but can make you restless; guard your health and spending.', 'గురువు మీ జన్మ రాశిపై సంచరిస్తున్నాడు — కొత్త ఆరంభాలు, కానీ మనసు అశాంతిగా ఉండవచ్చు; ఆరోగ్యం, ఖర్చుల విషయంలో జాగ్రత్త.'],
    ['Jupiter in your 2nd brings money, family happiness and sweet speech — one of its best positions.', 'గురువు 2వ ఇంట్లో — ధనలాభం, కుటుంబ సంతోషం, మంచి మాట తీరు; ఇది గురువుకు ఉత్తమ స్థానాల్లో ఒకటి.'],
    ['Jupiter in your 3rd asks for effort; short trips and changes come, but gains are slower.', 'గురువు 3వ ఇంట్లో — ఎక్కువ శ్రమ అవసరం; చిన్న ప్రయాణాలు, మార్పులు ఉంటాయి, కానీ లాభాలు నెమ్మదిగా వస్తాయి.'],
    ['Jupiter in your 4th can bring worries about home or property; keep patience with family.', 'గురువు 4వ ఇంట్లో — ఇల్లు, ఆస్తి విషయంలో చింతలు రావచ్చు; కుటుంబంతో ఓర్పుగా ఉండండి.'],
    ['Jupiter in your 5th is excellent — love, children, studies and wise decisions all flourish.', 'గురువు 5వ ఇంట్లో — అద్భుతం! ప్రేమ, సంతానం, చదువు, తెలివైన నిర్ణయాలు అన్నీ వికసిస్తాయి.'],
    ['Jupiter in your 6th brings competition and a need for health care; avoid loans and disputes.', 'గురువు 6వ ఇంట్లో — పోటీ ఎక్కువ, ఆరోగ్యంపై శ్రద్ధ అవసరం; అప్పులు, వివాదాలకు దూరంగా ఉండండి.'],
    ['Jupiter in your 7th is a classic period for marriage, partnerships and good company.', 'గురువు 7వ ఇంట్లో — వివాహం, భాగస్వామ్యాలు, మంచి స్నేహాలకు చాలా అనుకూల కాలం.'],
    ['Jupiter in your 8th brings obstacles and sudden expenses; stay humble and careful.', 'గురువు 8వ ఇంట్లో — అడ్డంకులు, అనుకోని ఖర్చులు; వినయంగా, జాగ్రత్తగా ఉండండి.'],
    ['Jupiter in your 9th brings luck, blessings, pilgrimages and support from elders.', 'గురువు 9వ ఇంట్లో — అదృష్టం, పెద్దల ఆశీర్వాదం, తీర్థయాత్రలు, మద్దతు లభిస్తాయి.'],
    ['Jupiter in your 10th brings job changes and new responsibilities; work hard and stay ethical.', 'గురువు 10వ ఇంట్లో — ఉద్యోగ మార్పులు, కొత్త బాధ్యతలు; కష్టపడి, నిజాయితీగా పనిచేయండి.'],
    ['Jupiter in your 11th fulfils wishes — gains, promotions and helpful friends.', 'గురువు 11వ ఇంట్లో — కోరికలు నెరవేరుతాయి; లాభాలు, ప్రమోషన్, సహాయపడే స్నేహితులు.'],
    ['Jupiter in your 12th increases expenses and travel; good for spiritual and foreign matters.', 'గురువు 12వ ఇంట్లో — ఖర్చులు, ప్రయాణాలు పెరుగుతాయి; ఆధ్యాత్మిక, విదేశీ విషయాలకు మంచిది.'],
  ],
  sat: [
    ['Saturn over your Moon sign (peak of Sade Sati) — heavy responsibilities; health, patience and discipline are key.', 'శని మీ జన్మ రాశిపై (ఏలినాటి శని మధ్య దశ) — బాధ్యతలు ఎక్కువ; ఆరోగ్యం, ఓర్పు, క్రమశిక్షణ ముఖ్యం.'],
    ['Saturn in your 2nd (last phase of Sade Sati) — control expenses and speech; family needs care.', 'శని 2వ ఇంట్లో (ఏలినాటి శని చివరి దశ) — ఖర్చులు, మాట అదుపులో ఉంచండి; కుటుంబంపై శ్రద్ధ అవసరం.'],
    ['Saturn in your 3rd is excellent — courage, success through effort and victory over rivals.', 'శని 3వ ఇంట్లో — అద్భుతం; ధైర్యం, శ్రమతో విజయం, ప్రత్యర్థులపై గెలుపు.'],
    ['Saturn in your 4th (Ardhashtama Shani) — stress about home, property or mother\'s health; avoid hasty moves.', 'శని 4వ ఇంట్లో (అర్ధాష్టమ శని) — ఇల్లు, ఆస్తి, తల్లి ఆరోగ్యం విషయంలో ఒత్తిడి; తొందరపాటు నిర్ణయాలు వద్దు.'],
    ['Saturn in your 5th — worries about children or studies; think twice before speculation.', 'శని 5వ ఇంట్లో — సంతానం లేదా చదువు గురించి చింతలు; షేర్లు, జూదం వంటి రిస్క్‌లు వద్దు.'],
    ['Saturn in your 6th is very good — you defeat obstacles, clear debts and win disputes.', 'శని 6వ ఇంట్లో — చాలా మంచిది; అడ్డంకులు తొలగుతాయి, అప్పులు తీరుతాయి, వివాదాల్లో గెలుపు.'],
    ['Saturn in your 7th — marriage and partnerships need maturity; travel can tire you.', 'శని 7వ ఇంట్లో — వివాహం, భాగస్వామ్యాల్లో పరిపక్వత అవసరం; ప్రయాణాలు అలసట ఇస్తాయి.'],
    ['Saturn in your 8th (Ashtama Shani) — a testing time; drive carefully, avoid risks and stay patient.', 'శని 8వ ఇంట్లో (అష్టమ శని) — పరీక్షా కాలం; వాహనాలు జాగ్రత్తగా నడపండి, రిస్క్‌లు వద్దు, ఓర్పు అవసరం.'],
    ['Saturn in your 9th — luck feels slow and elders may need care; keep faith and keep working.', 'శని 9వ ఇంట్లో — అదృష్టం నెమ్మదిగా ఉంటుంది, పెద్దలకు శ్రద్ధ అవసరం; నమ్మకంతో పని కొనసాగించండి.'],
    ['Saturn in your 10th — heavy workload and pressure at work; steady effort builds a lasting position.', 'శని 10వ ఇంట్లో — ఉద్యోగంలో పని ఒత్తిడి ఎక్కువ; నిలకడైన శ్రమతో స్థిరమైన స్థానం ఏర్పడుతుంది.'],
    ['Saturn in your 11th is excellent — gains, income growth and long-awaited results arrive.', 'శని 11వ ఇంట్లో — అద్భుతం; లాభాలు, ఆదాయ వృద్ధి, ఎంతోకాలంగా ఎదురుచూసిన ఫలితాలు వస్తాయి.'],
    ['Saturn in your 12th (start of Sade Sati) — expenses, sleep and travel need attention; spiritual practice helps.', 'శని 12వ ఇంట్లో (ఏలినాటి శని ఆరంభం) — ఖర్చులు, నిద్ర, ప్రయాణాలపై శ్రద్ధ; ఆధ్యాత్మిక సాధన మేలు చేస్తుంది.'],
  ],
  rahu: [
    ['Rahu over your sign brings confusion and big ambitions; stay grounded and avoid shortcuts.', 'రాహువు మీ రాశిపై — గందరగోళం, పెద్ద ఆశయాలు; నేలపై కాళ్లు ఉంచండి, అడ్డదారులు వద్దు.'],
    ['Rahu in your 2nd — guard your money and words; family misunderstandings are possible.', 'రాహువు 2వ ఇంట్లో — డబ్బు, మాట జాగ్రత్త; కుటుంబంలో అపార్థాలు రావచ్చు.'],
    ['Rahu in your 3rd is strong — boldness, media, technology and short travel bring success.', 'రాహువు 3వ ఇంట్లో — బలమైన స్థానం; ధైర్యం, మీడియా, టెక్నాలజీ, చిన్న ప్రయాణాల్లో విజయం.'],
    ['Rahu in your 4th — restlessness at home; check property papers carefully.', 'రాహువు 4వ ఇంట్లో — ఇంట్లో అశాంతి; ఆస్తి పత్రాలను జాగ్రత్తగా పరిశీలించండి.'],
    ['Rahu in your 5th — sudden attractions and risky bets; keep a clear head in love and investments.', 'రాహువు 5వ ఇంట్లో — ఆకస్మిక ఆకర్షణలు, రిస్క్ పెట్టుబడులు; ప్రేమ, పెట్టుబడుల్లో స్పష్టంగా ఆలోచించండి.'],
    ['Rahu in your 6th is excellent — you beat competition and hidden enemies.', 'రాహువు 6వ ఇంట్లో — అద్భుతం; పోటీలో, దాగి ఉన్న శత్రువులపై గెలుపు.'],
    ['Rahu in your 7th — unusual relationships or foreign partners; avoid hasty commitments.', 'రాహువు 7వ ఇంట్లో — అసాధారణ సంబంధాలు లేదా విదేశీ భాగస్వాములు; తొందరపాటు ఒప్పందాలు వద్దు.'],
    ['Rahu in your 8th — sudden ups and downs; research and insurance are favoured, risks are not.', 'రాహువు 8వ ఇంట్లో — ఆకస్మిక ఎత్తుపల్లాలు; పరిశోధన, బీమాకు అనుకూలం, రిస్క్‌లకు కాదు.'],
    ['Rahu in your 9th — questions about beliefs; foreign travel is possible; respect elders.', 'రాహువు 9వ ఇంట్లో — నమ్మకాలపై ప్రశ్నలు, విదేశ ప్రయాణ అవకాశం; పెద్దలను గౌరవించండి.'],
    ['Rahu in your 10th — ambitious career moves, tech or foreign work; stay ethical.', 'రాహువు 10వ ఇంట్లో — కెరీర్‌లో పెద్ద అడుగులు, టెక్ లేదా విదేశీ ఉద్యోగం; నిజాయితీగా ఉండండి.'],
    ['Rahu in your 11th is excellent — large gains, networking and fulfilment of desires.', 'రాహువు 11వ ఇంట్లో — అద్భుతం; పెద్ద లాభాలు, కొత్త పరిచయాలు, కోరికల సాఫల్యం.'],
    ['Rahu in your 12th — foreign travel or settlement is possible, but watch expenses and sleep.', 'రాహువు 12వ ఇంట్లో — విదేశ ప్రయాణం లేదా అక్కడ స్థిరపడే అవకాశం, కానీ ఖర్చులు, నిద్రపై జాగ్రత్త.'],
  ],
  sun: [
    ['The Sun in your sign puts you in the spotlight — confidence is high, but watch your temper and health.', 'సూర్యుడు మీ రాశిలో — అందరి దృష్టి మీపై; ఆత్మవిశ్వాసం ఎక్కువ, కానీ కోపం, ఆరోగ్యం జాగ్రత్త.'],
    ['The Sun in your 2nd puts money and family in focus; speak gently.', 'సూర్యుడు 2వ ఇంట్లో — డబ్బు, కుటుంబంపై దృష్టి; మృదువుగా మాట్లాడండి.'],
    ['The Sun in your 3rd gives courage and initiative — a winning time for bold steps.', 'సూర్యుడు 3వ ఇంట్లో — ధైర్యం, చొరవ; సాహసోపేత అడుగులకు విజయవంతమైన సమయం.'],
    ['The Sun in your 4th turns attention to home and mother; inner peace needs care.', 'సూర్యుడు 4వ ఇంట్లో — ఇల్లు, తల్లిపై దృష్టి; మనశ్శాంతికి శ్రద్ధ అవసరం.'],
    ['The Sun in your 5th lights up creativity and children, but avoid ego in love.', 'సూర్యుడు 5వ ఇంట్లో — సృజనాత్మకత, సంతాన విషయాలు వెలుగులోకి; ప్రేమలో అహంకారం వద్దు.'],
    ['The Sun in your 6th is powerful — you beat rivals, clear pending work and gain vitality.', 'సూర్యుడు 6వ ఇంట్లో — బలమైన స్థానం; ప్రత్యర్థులపై గెలుపు, పెండింగ్ పనులు పూర్తి, ఆరోగ్యం మెరుగు.'],
    ['The Sun in your 7th puts partners in focus; avoid ego clashes and tiring travel.', 'సూర్యుడు 7వ ఇంట్లో — భాగస్వామిపై దృష్టి; అహంకార ఘర్షణలు, అలసట ప్రయాణాలు వద్దు.'],
    ['The Sun in your 8th asks for caution with health and money; keep a low profile.', 'సూర్యుడు 8వ ఇంట్లో — ఆరోగ్యం, డబ్బు విషయంలో జాగ్రత్త; హడావుడి లేకుండా ఉండండి.'],
    ['The Sun in your 9th brings blessings from elders and interest in higher learning.', 'సూర్యుడు 9వ ఇంట్లో — పెద్దల ఆశీస్సులు, ఉన్నత విద్యపై ఆసక్తి.'],
    ['The Sun in your 10th is excellent for career — recognition and authority grow.', 'సూర్యుడు 10వ ఇంట్లో — కెరీర్‌కు అద్భుతం; గుర్తింపు, అధికారం పెరుగుతాయి.'],
    ['The Sun in your 11th brings gains, rewards and support from influential people.', 'సూర్యుడు 11వ ఇంట్లో — లాభాలు, బహుమతులు, ప్రముఖుల మద్దతు.'],
    ['The Sun in your 12th slows things down — rest, plan and watch expenses.', 'సూర్యుడు 12వ ఇంట్లో — పనులు నెమ్మదిస్తాయి; విశ్రాంతి, ప్రణాళిక, ఖర్చులపై జాగ్రత్త.'],
  ],
  cat: {
    love: { good: ['Romance is well supported — a great time to express feelings, plan time together or talk about commitment.', 'ప్రేమకు బాగా అనుకూలం — మనసులోని భావాలు చెప్పడానికి, కలిసి సమయం గడపడానికి, భవిష్యత్ గురించి మాట్లాడటానికి మంచి సమయం.'],
      mid: ['Love stays steady; small efforts and patient listening keep things warm.', 'ప్రేమ జీవితం స్థిరంగా ఉంటుంది; చిన్న ప్రయత్నాలు, ఓపికగా వినడం బంధాన్ని బలపరుస్తాయి.'],
      low: ['Relationships need extra patience — avoid arguments and big decisions in love.', 'సంబంధాలలో ఎక్కువ ఓర్పు అవసరం — గొడవలు, ప్రేమలో పెద్ద నిర్ణయాలు వాయిదా వేయండి.'] },
    career: { good: ['Career moves forward — push for promotions, interviews or new projects.', 'కెరీర్ ముందుకు సాగుతుంది — ప్రమోషన్, ఇంటర్వ్యూలు, కొత్త ప్రాజెక్టులకు ప్రయత్నించండి.'],
      mid: ['Work is steady; focus on finishing tasks and building skills.', 'పని స్థిరంగా ఉంటుంది; పెండింగ్ పనులు పూర్తి చేయడం, నైపుణ్యాలు పెంచుకోవడంపై దృష్టి పెట్టండి.'],
      low: ['Expect pressure or delays at work — stay calm, keep records and avoid conflicts.', 'ఉద్యోగంలో ఒత్తిడి లేదా ఆలస్యాలు — ప్రశాంతంగా ఉండండి, గొడవలకు దూరంగా ఉండండి.'] },
    money: { good: ['A good phase for income, savings and planned investments.', 'ఆదాయం, పొదుపు, ప్రణాళికాబద్ధ పెట్టుబడులకు మంచి కాలం.'],
      mid: ['Finances are balanced — stick to a budget and avoid impulse buys.', 'ఆర్థికంగా సమతుల్యం — బడ్జెట్ పాటించండి, అనవసర కొనుగోళ్లు వద్దు.'],
      low: ['Be careful with money — avoid lending, new loans and risky investments.', 'డబ్బు విషయంలో జాగ్రత్త — అప్పు ఇవ్వడం, కొత్త లోన్లు, రిస్క్ పెట్టుబడులు వద్దు.'] },
    health: { good: ['Energy is strong — a good time to start a fitness routine.', 'శక్తి బాగుంటుంది — వ్యాయామం మొదలుపెట్టడానికి మంచి సమయం.'],
      mid: ['Health is fine with regular sleep, water and simple food.', 'సరైన నిద్ర, నీరు, సాధారణ ఆహారంతో ఆరోగ్యం బాగుంటుంది.'],
      low: ['Look after your health — rest well, avoid overwork and get check-ups if needed.', 'ఆరోగ్యంపై శ్రద్ధ — బాగా విశ్రాంతి తీసుకోండి, అతిగా పనిచేయకండి, అవసరమైతే వైద్య పరీక్షలు చేయించుకోండి.'] },
  },
  dasha: {
    Sun: ['authority, recognition, government matters and father', 'అధికారం, గుర్తింపు, ప్రభుత్వ వ్యవహారాలు, తండ్రి'],
    Moon: ['emotions, mother, home, travel and public life', 'మనసు, తల్లి, ఇల్లు, ప్రయాణాలు, ప్రజా సంబంధాలు'],
    Mars: ['energy, property, courage, siblings and competition', 'శక్తి, భూమి/ఆస్తి, ధైర్యం, తోబుట్టువులు, పోటీ'],
    Mercury: ['learning, business, communication and skills', 'చదువు, వ్యాపారం, మాటతీరు, నైపుణ్యాలు'],
    Jupiter: ['growth, wisdom, children, wealth and good fortune', 'అభివృద్ధి, జ్ఞానం, సంతానం, ధనం, అదృష్టం'],
    Venus: ['love, marriage, comforts, vehicles and the arts', 'ప్రేమ, వివాహం, సుఖాలు, వాహనాలు, కళలు'],
    Saturn: ['hard work, discipline, responsibility and slow but lasting results', 'కష్టపడి పని, క్రమశిక్షణ, బాధ్యతలు, ఆలస్యమైనా స్థిరమైన ఫలితాలు'],
    Rahu: ['ambition, foreign links, technology and sudden changes', 'ఆశయాలు, విదేశీ సంబంధాలు, సాంకేతికత, ఆకస్మిక మార్పులు'],
    Ketu: ['detachment, spirituality, research and letting go', 'వైరాగ్యం, ఆధ్యాత్మికత, పరిశోధన, వదిలిపెట్టడం'],
  },
  rem: {
    Sun: ['Offer water to the Sun at sunrise, chant Aditya Hrudayam or "Om Suryaya Namaha", and respect your father. Red/saffron is lucky on Sundays.', 'సూర్యోదయ సమయంలో సూర్యునికి అర్ఘ్యం ఇవ్వండి, ఆదిత్య హృదయం లేదా "ఓం సూర్యాయ నమః" జపించండి, తండ్రిని గౌరవించండి. ఆదివారం ఎరుపు/కాషాయ రంగు శుభం.'],
    Moon: ['Chant "Om Somaya Namaha" on Mondays, worship Lord Shiva, keep your mother happy and donate rice or milk. White suits you.', 'సోమవారం "ఓం సోమాయ నమః" జపించండి, శివుని పూజించండి, తల్లిని సంతోషంగా ఉంచండి, బియ్యం లేదా పాలు దానం చేయండి. తెలుపు రంగు మేలు.'],
    Mars: ['Recite Hanuman Chalisa on Tuesdays, donate red lentils and keep anger in check. Wear red on Tuesdays.', 'మంగళవారం హనుమాన్ చాలీసా పఠించండి, కందిపప్పు దానం చేయండి, కోపం అదుపులో ఉంచుకోండి. మంగళవారం ఎరుపు రంగు ధరించండి.'],
    Mercury: ['Worship Lord Vishnu or Ganesha on Wednesdays, feed green grass to cows and donate green gram. Green suits you.', 'బుధవారం విష్ణువు లేదా గణపతిని పూజించండి, ఆవులకు పచ్చగడ్డి పెట్టండి, పెసలు దానం చేయండి. ఆకుపచ్చ రంగు మేలు.'],
    Jupiter: ['Chant "Om Gurave Namaha" on Thursdays, respect teachers and elders, and donate yellow items or chana dal.', 'గురువారం "ఓం గురవే నమః" జపించండి, గురువులను, పెద్దలను గౌరవించండి, పసుపు వస్తువులు లేదా శనగపప్పు దానం చేయండి.'],
    Venus: ['Worship Goddess Lakshmi on Fridays, chant "Om Shukraya Namaha" and keep yourself and your home clean and fragrant. White or pink suits you.', 'శుక్రవారం లక్ష్మీదేవిని పూజించండి, "ఓం శుక్రాయ నమః" జపించండి, మీరు, మీ ఇల్లు శుభ్రంగా, సుగంధంగా ఉండేలా చూసుకోండి. తెలుపు/గులాబీ రంగు మేలు.'],
    Saturn: ['Light a sesame-oil lamp on Saturdays, recite Hanuman Chalisa or "Om Shanaischaraya Namaha", and help the elderly and workers.', 'శనివారం నువ్వుల నూనె దీపం వెలిగించండి, హనుమాన్ చాలీసా లేదా "ఓం శనైశ్చరాయ నమః" జపించండి, వృద్ధులు, శ్రామికులకు సహాయం చేయండి.'],
    Rahu: ['Worship Goddess Durga, chant "Om Rahave Namaha", avoid intoxicants and shortcuts, and donate to the needy on Saturdays.', 'దుర్గాదేవిని పూజించండి, "ఓం రాహవే నమః" జపించండి, మత్తు పదార్థాలు, అడ్డదారులు వద్దు; శనివారం పేదలకు దానం చేయండి.'],
    Ketu: ['Worship Lord Ganesha, chant "Om Ketave Namaha", feed street dogs and spend a few minutes in meditation daily.', 'గణపతిని పూజించండి, "ఓం కేతవే నమః" జపించండి, వీధి కుక్కలకు ఆహారం పెట్టండి, రోజూ కొద్దిసేపు ధ్యానం చేయండి.'],
  },
  line: { heart: ['heart line', 'హృదయ రేఖ'], head: ['head line', 'శిరో రేఖ'], life: ['life line', 'ఆయుర్ రేఖ'], fate: ['fate line', 'భాగ్య రేఖ'], sun: ['sun line', 'సూర్య రేఖ'], mercury: ['mercury line', 'బుధ రేఖ'] },
};
const tx = pair => isTe() ? pair[1] : pair[0];

/* ---------------- topics ---------------- */
const TOPICS = {
  marriage: { h: [7, 2], k: ['Venus', 'Jupiter'], tr: ['Jupiter', 'Venus', 'Saturn'], n: ['marriage', 'వివాహం'], palm: 'heart', icon: '💍',
    kw: ['marri', 'wedding', 'spouse', 'wife', 'husband', 'bride', 'groom', 'settle down', 'పెళ్ల', 'పెళ్లి', 'వివాహ', 'భార్య', 'భర్త', 'సంబంధం', 'కళ్యాణ'] },
  love: { h: [5, 7], k: ['Venus', 'Moon'], tr: ['Venus', 'Jupiter', 'Mars'], n: ['love life', 'ప్రేమ'], palm: 'heart', icon: '♥',
    kw: ['love', 'girlfriend', 'boyfriend', 'crush', 'relationship', 'partner', 'romance', 'breakup', 'ex ', 'ప్రేమ', 'లవ్', 'ప్రియ'] },
  career: { h: [10, 6], k: ['Sun', 'Saturn', 'Mercury'], tr: ['Jupiter', 'Saturn', 'Sun'], n: ['career', 'ఉద్యోగం / కెరీర్'], palm: 'fate', icon: '★',
    kw: ['job', 'career', 'work', 'promotion', 'office', 'boss', 'interview', 'govt', 'government', 'salary hike', 'transfer', 'ఉద్యోగ', 'జాబ్', 'ప్రమోషన్', 'పని', 'ఆఫీస్', 'కెరీర్', 'ఇంటర్వ్యూ', 'ప్రభుత్వ'] },
  business: { h: [7, 10, 11], k: ['Mercury', 'Jupiter'], tr: ['Jupiter', 'Mercury', 'Saturn'], n: ['business', 'వ్యాపారం'], palm: 'mercury', icon: '🏪',
    kw: ['business', 'startup', 'shop', 'trade', 'company', 'profit', 'వ్యాపార', 'బిజినెస్', 'షాపు', 'కంపెనీ'] },
  money: { h: [2, 11], k: ['Jupiter', 'Venus'], tr: ['Jupiter', 'Venus', 'Saturn'], n: ['money & wealth', 'ధనం / ఆర్థిక స్థితి'], palm: 'sun', icon: '◈',
    kw: ['money', 'financ', 'wealth', 'salary', 'loan', 'debt', 'invest', 'rich', 'income', 'lottery', 'stock', 'డబ్బు', 'ధన', 'అప్పు', 'జీతం', 'ఆదాయ', 'లోన్', 'ఆర్థిక', 'పెట్టుబడ'] },
  health: { h: [1, 6], k: ['Sun', 'Moon', 'Mars'], tr: ['Saturn', 'Mars', 'Jupiter'], n: ['health', 'ఆరోగ్యం'], palm: 'life', icon: '✚',
    kw: ['health', 'sick', 'disease', 'illness', 'hospital', 'surgery', 'pain', 'stress', 'ఆరోగ్య', 'జబ్బు', 'అనారోగ్య', 'హాస్పిటల్', 'ఆపరేషన్', 'నొప్పి'] },
  education: { h: [4, 5], k: ['Mercury', 'Jupiter'], tr: ['Jupiter', 'Mercury'], n: ['education & exams', 'చదువు / పరీక్షలు'], palm: 'head', icon: '📚',
    kw: ['study', 'studies', 'exam', 'education', 'college', 'school', 'result', 'degree', 'admission', 'eamcet', 'neet', 'చదువ', 'పరీక్ష', 'విద్య', 'ఎగ్జామ్', 'కాలేజ', 'ర్యాంక'] },
  travel: { h: [9, 12], k: ['Rahu', 'Moon'], tr: ['Jupiter', 'Rahu', 'Saturn'], n: ['foreign travel & settlement', 'విదేశ ప్రయాణం / స్థిరపడటం'], palm: 'life', icon: '✈',
    kw: ['abroad', 'foreign', 'visa', 'travel', 'usa', 'america', 'canada', 'australia', 'uk ', 'trip', 'h1b', 'green card', 'విదేశ', 'వీసా', 'ప్రయాణ', 'అమెరికా', 'ఫారిన్'] },
  property: { h: [4], k: ['Mars', 'Venus'], tr: ['Jupiter', 'Saturn', 'Mars'], n: ['house, land & vehicles', 'ఇల్లు, భూమి, వాహనాలు'], icon: '🏠',
    kw: ['house', 'home', 'land', 'property', 'flat', 'plot', 'vehicle', 'car', 'bike', 'construction', 'ఇల్లు', 'ఇంటి', 'భూమి', 'స్థలం', 'ఆస్తి', 'వాహన', 'కారు', 'ఫ్లాట్'] },
  children: { h: [5], k: ['Jupiter'], tr: ['Jupiter'], n: ['children', 'సంతానం'], icon: '👶',
    kw: ['child', 'baby', 'kids', 'son', 'daughter', 'pregnan', 'conceive', 'పిల్ల', 'సంతాన', 'బిడ్డ', 'కొడుకు', 'కూతురు', 'గర్భ'] },
  family: { h: [4, 9, 3], k: ['Moon', 'Sun'], tr: ['Jupiter', 'Saturn'], n: ['family & parents', 'కుటుంబం / తల్లిదండ్రులు'], icon: '👪',
    kw: ['mother', 'father', 'parent', 'family', 'brother', 'sister', 'in-law', 'తల్లి', 'తండ్రి', 'కుటుంబ', 'అమ్మ', 'నాన్న', 'అన్న', 'తమ్ముడు', 'అక్క', 'చెల్లి', 'అత్త'] },
  legal: { h: [6], k: ['Mars', 'Saturn'], tr: ['Saturn', 'Mars', 'Jupiter'], n: ['disputes & court matters', 'కోర్టు వ్యవహారాలు / వివాదాలు'], icon: '⚖',
    kw: ['court', 'case', 'legal', 'dispute', 'enemy', 'enemies', 'police', 'కోర్టు', 'కేసు', 'శత్రు', 'గొడవ', 'వివాద'] },
  spiritual: { h: [9, 12], k: ['Jupiter', 'Ketu'], tr: ['Jupiter', 'Saturn'], n: ['spiritual growth', 'ఆధ్యాత్మిక అభివృద్ధి'], icon: '🕉',
    kw: ['spiritual', 'god', 'temple', 'meditat', 'moksha', 'peace of mind', 'ఆధ్యాత్మ', 'దేవుడ', 'గుడి', 'ధ్యాన', 'మోక్ష', 'పూజ'] },
};
const INTENTS = {
  remedy: ['remed', 'mantra', 'gem', 'stone', 'puja', 'పరిహార', 'మంత్ర', 'రత్న', 'శాంతి', 'దోష'],
  personality: ['personality', 'nature', 'who am i', 'my character', 'strength', 'weakness', 'about me', 'స్వభావ', 'వ్యక్తిత్వ', 'నా గురించి', 'బలాలు'],
  dasha: ['dasha', 'dasa', 'mahadasha', 'period', 'దశ', 'అంతర్దశ'],
  sadesati: ['sade', 'sati', 'ఏలినాటి', 'అష్టమ శని', 'shani'],
  palm: ['palm', 'hand', 'హస్త', 'చేయి', 'రేఖ'],
  year: ['this year', 'next year', 'year ahead', '2026', '2027', '2028', 'yearly', 'ఈ సంవత్సర', 'వచ్చే సంవత్సర', 'ఏడాది'],
  month: ['this month', 'next month', 'monthly', 'ఈ నెల', 'వచ్చే నెల', 'నెలలో'],
  today: ['today', 'tomorrow', 'ఈరోజు', 'ఈ రోజు', 'రేపు'],
  hello: ['hello', 'hi ', 'hey', 'namaste', 'నమస్తే', 'నమస్కారం', 'హలో'],
};
const TIMING = ['when', 'which year', 'which month', 'how long', 'ఎప్పుడు', 'ఎన్నాళ్ల', 'ఏ సంవత్సర', 'ఏ నెల'];
const YESNO = ['will ', 'can ', 'should', 'is it', 'do i', 'am i', 'shall', 'ా?', 'తుందా', 'తానా', 'వస్తుందా', 'అవుతుందా', 'ఉందా', 'చేయవచ్చా', 'మంచిదా'];

/* ---------------- Vedic chart core (always sidereal) ---------------- */
let _vc = null;
function vedicChart() {
  const p = S.profile; if (!p) return null;
  const key = JSON.stringify(p); if (_vc && _vc.key === key) return _vc;
  const [y, m, d] = p.date.split('-').map(Number);
  const [hh, mm] = (p.timeKnown && p.time ? p.time : '12:00').split(':').map(Number);
  const c = CITIES.find(c => c[0] === p.city) || CITIES[0];
  const jd = jdFromLocal(y, m, d, hh, mm, c[3]);
  const pos = positions(jd, true), P = {}; pos.forEach(x => P[x.key] = x);
  const moonSign = signOf(P.Moon.lon), lagna = p.timeKnown ? signOf(ascendant(jd, c[1], c[2], true)) : moonSign;
  const house = k => (signOf(P[k].lon) - lagna + 12) % 12 + 1;
  const lordOf = h => SIGNS[(lagna + h - 1) % 12].ruler;
  _vc = { key, jd, P, moonSign, lagna, house, lordOf, timeKnown: p.timeKnown, nak: nakshatra(P.Moon.lon), dasha: vimshottari(jd, P.Moon.lon) };
  return _vc;
}
const DL = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'], DY = [7, 20, 6, 10, 7, 18, 16, 19, 17];
function vimshottari(birthJd, moonLon) {
  const len = 360 / 27, idx = Math.floor(moonLon / len), frac = (moonLon % len) / len, l0 = idx % 9;
  let start = birthJd - frac * DY[l0] * 365.25; const mahas = [];
  for (let i = 0; i < 10; i++) {
    const li = (l0 + i) % 9, end = start + DY[li] * 365.25, antars = []; let a = start;
    for (let j = 0; j < 9; j++) { const aj = (li + j) % 9, ae = a + DY[li] * DY[aj] / 120 * 365.25; antars.push({ lord: DL[aj], s: a, e: ae }); a = ae; }
    mahas.push({ lord: DL[li], s: start, e: end, antars }); start = end;
  }
  return mahas;
}
function dashaAt(jd, mahas) {
  const M = mahas.find(m => jd >= m.s && jd < m.e) || mahas[mahas.length - 1];
  const ai = M.antars.findIndex(a => jd >= a.s && jd < a.e), A = M.antars[Math.max(0, ai)];
  const next = M.antars[ai + 1] || (mahas[mahas.indexOf(M) + 1] || M).antars[0];
  return { M, A, next };
}
function dignity(k, sign) {
  if (EXALT[k] == null) return '';
  if (EXALT[k] === sign) return L2('exalted — very powerful', 'ఉచ్ఛ స్థితిలో — చాలా బలంగా');
  if ((EXALT[k] + 6) % 12 === sign) return L2('debilitated — needs support through remedies', 'నీచ స్థితిలో — పరిహారాలతో బలం అవసరం');
  if (SIGNS[sign].ruler === k) return L2('in its own sign — strong', 'స్వక్షేత్రంలో — బలంగా');
  return '';
}

/* ---------------- transit helpers ---------------- */
function transitHouses(date, fromSign, sid = true) {
  const pos = positions(jdFromDate(date), sid), o = {};
  pos.forEach(x => o[x.key] = (signOf(x.lon) - fromSign + 12) % 12 + 1); return o;
}
const tScore = (k, h) => TGOOD[k] && TGOOD[k].includes(h) ? 1 : TBAD[k] && TBAD[k].includes(h) ? -1 : 0;
const _ingCache = {};
function ingresses(start, days, keys, sid) {
  const ck = `${start.toDateString()}|${days}|${keys}|${sid}`; if (_ingCache[ck]) return _ingCache[ck];
  const out = []; let prev = null;
  for (let i = 0; i <= days; i++) {
    const d = new Date(start.getTime() + i * DAY); d.setHours(12, 0, 0, 0);
    const pos = positions(jdFromDate(d), sid), cur = {};
    pos.forEach(x => cur[x.key] = signOf(x.lon));
    if (prev) keys.forEach(k => { if (cur[k] !== prev[k]) out.push({ k, d, sign: cur[k] }); });
    prev = cur;
  }
  return (_ingCache[ck] = out);
}
const tone = v => v >= 66 ? 'good' : v >= 48 ? 'mid' : 'low';
const scoreCol = v => v >= 66 ? '#34d399' : v >= 48 ? '#fbbf24' : '#f87171';

/* =====================================================================
   ANSWER ENGINE
   ===================================================================== */
function detect(q) {
  const s = ' ' + q.toLowerCase() + ' ';
  const hit = w => /^[a-z]/.test(w) ? new RegExp('(^|[^a-z])' + w).test(s) : s.includes(w);
  const has = arr => arr.some(hit);
  let topic = null, best = 0;
  for (const [k, t] of Object.entries(TOPICS)) { const n = t.kw.filter(hit).length; if (n > best) { best = n; topic = k; } }
  if (topic === 'love' && has(TOPICS.marriage.kw)) topic = 'marriage';
  let intent = null;
  for (const [k, arr] of Object.entries(INTENTS)) if (has(arr)) { intent = k; break; }
  if (['personality', 'dasha', 'sadesati'].includes(intent) && best < 2) topic = null;
  const ym = s.match(/20[2-4]\d/);
  return { topic, intent, timing: has(TIMING), yesno: has(YESNO) || /\?\s*$/.test(q.trim()) && !has(TIMING), year: ym ? +ym[0] : null };
}

function topicScore(T, vc, now) {
  let s = 50; const why = [];
  T.h.forEach((h, i) => {
    const w = i === 0 ? 1 : .5, lord = T.h[0] && vc.lordOf(h), lh = vc.house(lord);
    if (KENDRA_TRIKONA.includes(lh)) s += 8 * w; else if (DUSTHANA.includes(lh)) s -= 8 * w;
    Object.keys(vc.P).forEach(k => { if (vc.house(k) === h) s += (BENEFIC.includes(k) ? 6 : MALEFIC.includes(k) ? (h === 6 || h === 3 || h === 11 ? 4 : -5) : 1) * w; });
  });
  T.k.forEach(k => { const h = vc.house(k), dg = dignity(k, signOf(vc.P[k].lon)); if (KENDRA_TRIKONA.includes(h)) s += 4; if (DUSTHANA.includes(h)) s -= 4; if (EXALT[k] === signOf(vc.P[k].lon)) s += 5; if (EXALT[k] != null && (EXALT[k] + 6) % 12 === signOf(vc.P[k].lon)) s -= 5; });
  const D = dashaAt(jdFromDate(now), vc.dasha), rel = l => T.k.includes(l) || T.h.some(h => vc.lordOf(h) === l || vc.house(l) === h);
  if (rel(D.M.lord)) s += 8; if (rel(D.A.lord)) s += 7;
  const th = transitHouses(now, vc.moonSign);
  T.tr.forEach((k, i) => s += tScore(k, th[k]) * (k === 'Jupiter' ? 9 : i === 0 ? 7 : 5));
  return { score: Math.max(12, Math.min(95, Math.round(s))), D, rel, th };
}

function bestPeriods(T, vc, from, months = 18) {
  const res = [];
  for (let i = 0; i < months; i++) {
    const d = new Date(from.getFullYear(), from.getMonth() + i, 15, 12), th = transitHouses(d, vc.moonSign);
    let v = 0; T.tr.forEach((k, j) => v += tScore(k, th[k]) * (k === 'Jupiter' ? 2 : j === 0 ? 1.4 : 1));
    if (T.h.some(h => (signOf(positions(jdFromDate(d), true).find(x => x.key === 'Jupiter').lon) - vc.lagna + 12) % 12 + 1 === h)) v += 1.2;
    const D = dashaAt(jdFromDate(d), vc.dasha); if (T.k.includes(D.A.lord) || T.h.some(h => vc.lordOf(h) === D.A.lord)) v += 1;
    res.push({ d, v });
  }
  const top = [...res].sort((a, b) => b.v - a.v).filter(r => r.v > 0).slice(0, 4).sort((a, b) => a.d - b.d);
  const worst = [...res].sort((a, b) => a.v - b.v).slice(0, 2).filter(r => r.v < 0).sort((a, b) => a.d - b.d);
  return { top, worst };
}
/* merge consecutive months into ranges */
function monthRanges(list) {
  const out = []; list.forEach(r => {
    const last = out[out.length - 1];
    if (last && (r.d.getFullYear() * 12 + r.d.getMonth()) - (last.e.getFullYear() * 12 + last.e.getMonth()) === 1) last.e = r.d; else out.push({ s: r.d, e: r.d });
  });
  const mo = d => d.toLocaleDateString(locale(), { month: 'short', year: 'numeric' });
  return out.map(r => r.s === r.e ? mo(r.s) : `${mo(r.s)} – ${mo(r.e)}`).join(', ');
}

function natalSection(T, vc) {
  const tn = tx(T.n), out = [];
  const h = T.h[0], sg = (vc.lagna + h - 1) % 12, lord = vc.lordOf(h), lh = vc.house(lord), lsg = signOf(vc.P[lord].lon);
  const q = KENDRA_TRIKONA.includes(lh) ? L2('a strong placement that supports this area', 'ఇది బలమైన స్థానం — ఈ విషయానికి మద్దతు ఇస్తుంది')
    : DUSTHANA.includes(lh) ? L2('which brings some struggle or delay before success', 'దీని వల్ల విజయానికి ముందు కొంత శ్రమ లేదా ఆలస్యం ఉంటుంది')
      : L2('a moderate placement — results come through steady effort', 'ఇది మధ్యస్థ స్థానం — నిలకడైన ప్రయత్నంతో ఫలితాలు వస్తాయి');
  const dg = dignity(lord, lsg);
  out.push(L2(`${vc.timeKnown ? 'Your Lagna (ascendant) is' : 'Birth time unknown, so I read from your Moon sign'} ${SIGNS[vc.lagna].v} (${SIGNS[vc.lagna].n}). ${tn[0].toUpperCase() + tn.slice(1)} is seen from your ${ord(h)} house, which falls in ${SIGNS[sg].v}. Its lord ${pName(lord)} sits in your ${ord(lh)} house of ${ht(lh)}${dg ? ', ' + dg : ''} — ${q}.`,
    `${vc.timeKnown ? 'మీ లగ్నం' : 'జనన సమయం తెలియదు కాబట్టి చంద్ర లగ్నం'} ${SIGNS[vc.lagna].te}. ${tn} విషయాన్ని ${h}వ ఇంటి నుండి చూస్తారు — అది ${SIGNS[sg].te} రాశిలో ఉంది. దాని అధిపతి ${pName(lord)} మీ ${lh}వ ఇంట్లో (${ht(lh)}) ఉన్నాడు${dg ? ', ' + dg : ''} — ${q}.`));
  const occ = Object.keys(vc.P).filter(k => vc.house(k) === h);
  if (occ.length) {
    const ben = occ.filter(k => BENEFIC.includes(k)), mal = occ.filter(k => MALEFIC.includes(k));
    out.push(L2(`Planets in this house: ${occ.map(pName).join(', ')}. ${ben.length ? ben.map(pName).join(' & ') + (ben.length > 1 ? ' bring' : ' brings') + ' blessings and protection here. ' : ''}${mal.length ? mal.map(pName).join(' & ') + (h === 6 ? ' here actually help you defeat obstacles.' : (mal.length > 1 ? ' add' : ' adds') + ' intensity and tests — success comes after effort.') : ''}`,
      `ఈ ఇంట్లో ఉన్న గ్రహాలు: ${occ.map(pName).join(', ')}. ${ben.length ? ben.map(pName).join(', ') + ' ఇక్కడ శుభ ఫలితాలు, రక్షణ ఇస్తాయి. ' : ''}${mal.length ? mal.map(pName).join(', ') + (h === 6 ? ' ఇక్కడ ఉండటం వల్ల అడ్డంకులపై గెలుపు లభిస్తుంది.' : ' కొంత ఒత్తిడి, పరీక్షలు తెస్తాయి — శ్రమ తర్వాతే విజయం.') : ''}`));
  } else out.push(L2('No planets occupy this house, so its lord and the transits decide the results.', 'ఈ ఇంట్లో గ్రహాలు లేవు — దీని అధిపతి, గోచారం ఫలితాలను నిర్ణయిస్తాయి.'));
  const k = T.k[0], kh = vc.house(k), kd = dignity(k, signOf(vc.P[k].lon));
  out.push(L2(`${pName(k)}, the natural significator (karaka) of ${tn}, is in your ${ord(kh)} house in ${SIGNS[signOf(vc.P[k].lon)].v}${kd ? ' — ' + kd : ''}${DUSTHANA.includes(kh) ? '; this asks for patience' : KENDRA_TRIKONA.includes(kh) ? '; this is supportive' : ''}.`,
    `${tn} విషయానికి కారక గ్రహం ${pName(k)} మీ ${kh}వ ఇంట్లో, ${SIGNS[signOf(vc.P[k].lon)].te} రాశిలో ఉన్నాడు${kd ? ' — ' + kd : ''}${DUSTHANA.includes(kh) ? '; దీనికి ఓర్పు అవసరం' : KENDRA_TRIKONA.includes(kh) ? '; ఇది అనుకూలం' : ''}.`));
  return out.join(' ');
}

function dashaSection(T, vc, D, rel) {
  const tn = T ? tx(T.n) : '', d = j => fmtD(jdToDate(j));
  let s = L2(`You are running ${pName(D.M.lord)} Mahadasha (until ${d(D.M.e)}) with ${pName(D.A.lord)} Antardasha (until ${d(D.A.e)}). ${pName(D.M.lord)} periods highlight ${tx(TX.dasha[D.M.lord])}. `,
    `ప్రస్తుతం మీకు ${pName(D.M.lord)} మహాదశ (${d(D.M.e)} వరకు), అందులో ${pName(D.A.lord)} అంతర్దశ (${d(D.A.e)} వరకు) నడుస్తోంది. ${pName(D.M.lord)} దశ ${tx(TX.dasha[D.M.lord])} విషయాలను ముందుకు తెస్తుంది. `);
  if (!T) return s;
  const r = [D.M.lord, D.A.lord].filter(rel);
  s += r.length ? L2(`${r.map(pName).join(' and ')} ${r.length > 1 ? 'are' : 'is'} directly connected to your ${tn} in your chart, so this period can bring real movement and events in this area. `,
    `${r.map(pName).join(', ')} మీ జాతకంలో ${tn} విషయానికి నేరుగా సంబంధం కలిగి ఉన్నారు — కాబట్టి ఈ కాలంలో ఈ విషయంలో నిజమైన మార్పులు, సంఘటనలు జరిగే అవకాశం ఉంది. `)
    : L2(`The running period lords are not directly linked to ${tn}, so changes here come mainly through transits and your own effort. `,
      `ప్రస్తుత దశా నాథులకు ${tn} విషయంతో నేరుగా సంబంధం లేదు — కాబట్టి ఇక్కడ మార్పులు ప్రధానంగా గోచారం, మీ స్వంత ప్రయత్నం ద్వారా వస్తాయి. `);
  const N = D.next;
  s += rel(N.lord) ? L2(`The next sub-period, ${pName(N.lord)} (from ${d(N.s)}), is closely linked to this matter — watch for developments then.`, `తదుపరి అంతర్దశ ${pName(N.lord)} (${d(N.s)} నుండి) ఈ విషయానికి దగ్గర సంబంధం ఉన్నది — అప్పుడు జరిగే పరిణామాలను గమనించండి.`)
    : L2(`The next sub-period, ${pName(N.lord)}, begins ${d(N.s)} and shifts focus to ${tx(TX.dasha[N.lord])}.`, `తదుపరి అంతర్దశ ${pName(N.lord)} ${d(N.s)} నుండి మొదలై ${tx(TX.dasha[N.lord])} వైపు దృష్టి మళ్లిస్తుంది.`);
  return s;
}

function transitSection(T, vc, th) {
  const ks = ['Jupiter', 'Saturn'].concat(T ? T.tr.filter(k => !['Jupiter', 'Saturn'].includes(k)).slice(0, 1) : []);
  const parts = [L2(`From your Moon sign ${SIGNS[vc.moonSign].v}:`, `మీ జన్మ రాశి ${SIGNS[vc.moonSign].te} నుండి:`)];
  ks.forEach(k => {
    const h = th[k];
    if (k === 'Jupiter') parts.push(tx(TX.jup[h - 1]));
    else if (k === 'Saturn') parts.push(tx(TX.sat[h - 1]));
    else if (k === 'Rahu') parts.push(tx(TX.rahu[h - 1]));
    else { const sc = tScore(k, h); parts.push(L2(`${pName(k)} in your ${ord(h)} house (${ht(h)}) is ${sc > 0 ? 'helpful' : sc < 0 ? 'a little challenging' : 'neutral'} right now.`, `${pName(k)} ప్రస్తుతం మీ ${h}వ ఇంట్లో (${ht(h)}) — ${sc > 0 ? 'అనుకూలం' : sc < 0 ? 'కొంచెం ప్రతికూలం' : 'తటస్థం'}.`)); }
  });
  return parts.join(' ');
}

function palmSection(T) {
  if (!T || !T.palm || typeof PALM === 'undefined') return '';
  const r = PALM.right || PALM.left; if (!r || !r.lines || !r.lines[T.palm]) return '';
  const sc = Math.round(r.lines[T.palm].score), ln = tx(TX.line[T.palm]);
  let s = L2(`Your palm scan agrees: your ${ln} scores ${sc}% — ${sc >= 65 ? 'clear and strong, a good sign for this matter' : sc >= 40 ? 'of average strength — effort shapes the outcome' : 'faint, so lean on planning and patience'}.`,
    `మీ హస్తరేఖ స్కాన్ కూడా సూచిస్తోంది: మీ ${ln} ${sc}% — ${sc >= 65 ? 'స్పష్టంగా, బలంగా ఉంది; ఈ విషయానికి శుభ సూచన' : sc >= 40 ? 'మధ్యస్థ బలం — మీ ప్రయత్నమే ఫలితాన్ని నిర్ణయిస్తుంది' : 'బలహీనంగా ఉంది — ప్రణాళిక, ఓర్పు అవసరం'}.`);
  if (T === TOPICS.marriage && r.marriage != null) s += ' ' + L2(`It also shows ${r.marriage} relationship line${r.marriage === 1 ? '' : 's'}.`, `వివాహ రేఖలు: ${r.marriage}.`);
  return s;
}

function remedyFor(planets) {
  return [...new Set(planets)].slice(0, 2).map(k => `<b>${G2(PLANETS[k].g)} ${pName(k)}:</b> ${tx(TX.rem[k])}`).join('<br>');
}
function weakPlanets(vc, T) {
  const list = [];
  (T ? T.k : ['Sun', 'Moon', 'Jupiter', 'Venus', 'Mercury', 'Mars', 'Saturn']).forEach(k => {
    const sg = signOf(vc.P[k].lon);
    if ((EXALT[k] != null && (EXALT[k] + 6) % 12 === sg) || DUSTHANA.includes(vc.house(k))) list.push(k);
  });
  const th = transitHouses(new Date(), vc.moonSign);
  if ([12, 1, 2, 4, 8].includes(th.Saturn)) list.push('Saturn');
  if (!list.length) list.push(T ? T.k[0] : dashaAt(jdFromDate(new Date()), vc.dasha).M.lord);
  return list;
}

/* main entry: returns {sections:[{h,p}], chips:[...]} */
let lastTopic = null;
function answer(q) {
  const vc = vedicChart();
  if (!vc) return { sections: [{ h: '', p: L2('Please add your birth details first (tap your profile) so I can read your chart.', 'ముందుగా మీ జనన వివరాలు నమోదు చేయండి (ప్రొఫైల్‌పై తాకండి) — అప్పుడు మీ జాతకం చదివి చెబుతాను.') }] };
  const det = detect(q), now = new Date(), name = esc(S.profile.name.split(' ')[0]);
  if (!det.topic && det.timing && lastTopic && !det.intent) det.topic = lastTopic;
  const secs = [];
  const H = (en, te) => L2(en, te);

  if (det.topic) {
    lastTopic = det.topic;
    const T = TOPICS[det.topic], tn = tx(T.n), ts = topicScore(T, vc, now), sc = ts.score;
    const lvl = sc >= 72 ? 0 : sc >= 58 ? 1 : sc >= 45 ? 2 : 3;
    const V = [
      [`Overall, your chart strongly supports ${tn} right now (${sc}/100).`, `మొత్తంగా ప్రస్తుతం మీ జాతకం ${tn} విషయంలో బలంగా అనుకూలంగా ఉంది (${sc}/100).`, 'The answer leans clearly towards YES.', 'సమాధానం స్పష్టంగా "అవును" వైపు ఉంది.'],
      [`Your chart is favourable for ${tn} (${sc}/100) — results come with steady effort.`, `${tn} విషయంలో మీ జాతకం అనుకూలంగా ఉంది (${sc}/100) — నిలకడైన ప్రయత్నంతో ఫలితాలు వస్తాయి.`, 'The answer leans towards yes, with a little patience.', 'సమాధానం "అవును" వైపు ఉంది — కొంచెం ఓర్పుతో.'],
      [`The picture for ${tn} is mixed (${sc}/100) — some support, some delays.`, `${tn} విషయంలో ఫలితాలు మిశ్రమంగా ఉన్నాయి (${sc}/100) — కొంత మద్దతు, కొంత ఆలస్యం.`, 'It is possible, but timing matters — see the best periods below.', 'సాధ్యమే, కానీ సమయం ముఖ్యం — క్రింద ఉన్న మంచి కాలాలు చూడండి.'],
      [`Right now ${tn} needs patience (${sc}/100) — the planets ask you to prepare rather than rush.`, `ప్రస్తుతం ${tn} విషయంలో ఓర్పు అవసరం (${sc}/100) — తొందరపడకుండా సిద్ధం కావాలని గ్రహాలు సూచిస్తున్నాయి.`, 'Not immediately — better timing is coming.', 'వెంటనే కాదు — మంచి సమయం ముందుంది.'],
    ][lvl];
    secs.push({ h: `${T.icon} ${H('Short answer', 'సంక్షిప్త సమాధానం')}`, p: `${L2(V[0], V[1])}${det.yesno ? ' <b>' + L2(V[2], V[3]) + '</b>' : ''}`, meter: sc });
    secs.push({ h: H('🪐 In your birth chart', '🪐 మీ జన్మ జాతకంలో'), p: natalSection(T, vc) });
    secs.push({ h: H('⏳ Your current Dasha', '⏳ ప్రస్తుత దశ'), p: dashaSection(T, vc, ts.D, ts.rel) });
    secs.push({ h: H('🌍 Present transits (Gochara)', '🌍 ప్రస్తుత గోచారం'), p: transitSection(T, vc, ts.th) });
    const from = det.year && det.year > now.getFullYear() ? new Date(det.year, 0, 1) : now;
    const bp = bestPeriods(T, vc, from, det.year ? 12 : 18);
    let tp = bp.top.length ? L2(`Best windows for ${tn}: <b>${monthRanges(bp.top)}</b>. `, `${tn} విషయానికి మంచి సమయాలు: <b>${monthRanges(bp.top)}</b>. `)
      : L2(`No strongly favourable window shows in this range — steady effort matters more than timing. `, `ఈ కాలంలో ప్రత్యేకంగా బలమైన సమయం కనిపించడం లేదు — సమయం కంటే నిలకడైన ప్రయత్నమే ముఖ్యం. `);
    if (bp.worst.length) tp += L2(`Avoid starting major steps in ${monthRanges(bp.worst)}. `, `${monthRanges(bp.worst)} లో ముఖ్యమైన పనులు మొదలుపెట్టకండి. `);
    const jIng = ingresses(now, 400, ['Jupiter'], true).find(x => x.k === 'Jupiter');
    if (jIng) { const jh = (jIng.sign - vc.moonSign + 12) % 12 + 1, g = TGOOD.Jupiter.includes(jh);
      tp += L2(`Jupiter enters your ${ord(jh)} house on ${fmtD(jIng.d)}, which ${g ? 'strengthens' : 'slows'} this matter.`, `${fmtD(jIng.d)} న గురువు మీ ${jh}వ ఇంటిలోకి ప్రవేశిస్తాడు — ఇది ఈ విషయాన్ని ${g ? 'బలపరుస్తుంది' : 'కొంచెం నెమ్మదిస్తుంది'}.`); }
    secs.push({ h: H('📅 Best timing', '📅 అనుకూల సమయం'), p: tp });
    const pp = palmSection(T); if (pp) secs.push({ h: H('✋ Palm', '✋ హస్తరేఖ'), p: pp });
    const adv = lvl <= 1 ? L2('Act with confidence, but stay humble and keep your promises.', 'ఆత్మవిశ్వాసంతో ముందుకు సాగండి, కానీ వినయంగా ఉండి ఇచ్చిన మాట నిలబెట్టుకోండి.')
      : L2('Prepare quietly, strengthen your skills and relationships, and act in the favourable windows.', 'నిశ్శబ్దంగా సిద్ధం కండి, మీ నైపుణ్యాలు, సంబంధాలు బలపరచుకోండి, అనుకూల సమయంలో ముందడుగు వేయండి.');
    secs.push({ h: H('🙏 Advice & remedies', '🙏 సలహా & పరిహారాలు'), p: adv + '<br>' + remedyFor(weakPlanets(vc, T)) });
    return { sections: secs, chips: followChips(det.topic) };
  }

  const I = det.intent;
  if (I === 'remedy') {
    const wp = weakPlanets(vc, null), D = dashaAt(jdFromDate(now), vc.dasha);
    secs.push({ h: H('🙏 Remedies for you', '🙏 మీకు పరిహారాలు'), p: L2(`Based on the weaker planets in your chart, your running ${pName(D.M.lord)}–${pName(D.A.lord)} period and current Saturn transit:`, `మీ జాతకంలో బలహీన గ్రహాలు, ప్రస్తుత ${pName(D.M.lord)}–${pName(D.A.lord)} దశ, శని గోచారం ఆధారంగా:`) + '<br>' + remedyFor(wp.concat([D.A.lord])) });
    secs.push({ h: H('✨ Daily habit', '✨ రోజువారీ అలవాటు'), p: L2('Light a lamp at dusk, spend five quiet minutes in prayer or meditation and help someone in need every week — the simplest remedies are the most powerful.', 'సాయంత్రం దీపం వెలిగించండి, రోజూ ఐదు నిమిషాలు ప్రార్థన లేదా ధ్యానం చేయండి, ప్రతి వారం ఎవరికైనా సహాయం చేయండి — సరళమైన పరిహారాలే అత్యంత శక్తివంతమైనవి.') });
  } else if (I === 'personality') {
    secs.push({ h: H('🌅 Lagna (how you meet the world)', '🌅 లగ్నం (మీరు ప్రపంచానికి కనిపించే తీరు)'), p: `<b>${sName(SIGNS[vc.lagna])}</b> — ${sAbout(vc.lagna)} ${vc.timeKnown ? '' : L2('(birth time unknown — read from Moon sign)', '(జనన సమయం తెలియదు — చంద్ర లగ్నం ఆధారంగా)')}` });
    secs.push({ h: H('☽ Moon sign (your mind)', '☽ జన్మ రాశి (మీ మనసు)'), p: `<b>${sName(SIGNS[vc.moonSign])}</b> — ${sAbout(vc.moonSign)} ${L2('Key traits', 'ముఖ్య లక్షణాలు')}: ${sTraits(vc.moonSign).join(', ')}.` });
    secs.push({ h: H('✦ Birth star', '✦ జన్మ నక్షత్రం'), p: L2(`${NAK[vc.nak.idx][0]} pada ${vc.nak.pada}, ruled by ${pName(NAK[vc.nak.idx][2])} — you carry its qualities of ${tx(TX.dasha[NAK[vc.nak.idx][2]])}.`, `${NAK[vc.nak.idx][1]} ${vc.nak.pada}వ పాదం, అధిపతి ${pName(NAK[vc.nak.idx][2])} — మీలో ${tx(TX.dasha[NAK[vc.nak.idx][2]])} లక్షణాలు ఉంటాయి.`) });
    const strong = Object.keys(EXALT).filter(k => dignity(k, signOf(vc.P[k].lon)) && !((EXALT[k] + 6) % 12 === signOf(vc.P[k].lon)));
    if (strong.length) secs.push({ h: H('💪 Strengths', '💪 బలాలు'), p: strong.map(k => `${pName(k)} (${dignity(k, signOf(vc.P[k].lon))}) — ${pMean(k)}`).join('<br>') });
  } else if (I === 'dasha') {
    const D = dashaAt(jdFromDate(now), vc.dasha);
    secs.push({ h: H('⏳ Your current Dasha', '⏳ ప్రస్తుత దశ'), p: dashaSection(null, vc, D) });
    secs.push({ h: H('📜 Upcoming sub-periods', '📜 రాబోయే అంతర్దశలు'), p: D.M.antars.filter(a => a.e > jdFromDate(now)).slice(0, 5).map(a => `<b>${pName(a.lord)}</b>: ${fmtD(jdToDate(a.s))} – ${fmtD(jdToDate(a.e))} · ${tx(TX.dasha[a.lord])}`).join('<br>') });
    secs.push({ h: H('🗓 Mahadasha timeline', '🗓 మహాదశల క్రమం'), p: vc.dasha.filter(m => m.e > jdFromDate(now)).slice(0, 4).map(m => `${pName(m.lord)}: ${jdToDate(m.s).getFullYear()} – ${jdToDate(m.e).getFullYear()}`).join(' · ') });
  } else if (I === 'sadesati') {
    const th = transitHouses(now, vc.moonSign), h = th.Saturn;
    const st = [12, 1, 2].includes(h) ? L2('You ARE in Sade Sati now.', 'మీకు ప్రస్తుతం ఏలినాటి శని నడుస్తోంది.') : h === 8 ? L2('You are in Ashtama Shani now.', 'మీకు ప్రస్తుతం అష్టమ శని నడుస్తోంది.') : h === 4 ? L2('You are in Ardhashtama Shani now.', 'మీకు ప్రస్తుతం అర్ధాష్టమ శని నడుస్తోంది.') : L2('You are NOT in Sade Sati now.', 'ప్రస్తుతం మీకు ఏలినాటి శని లేదు.');
    const ing = ingresses(now, 3 * 365, ['Saturn'], true).filter(x => x.k === 'Saturn').slice(0, 3);
    secs.push({ h: H('♄ Saturn status', '♄ శని స్థితి'), p: `<b>${st}</b> ${tx(TX.sat[h - 1])}` });
    if (ing.length) secs.push({ h: H('📅 Saturn moves', '📅 శని రాశి మార్పులు'), p: ing.map(x => L2(`${fmtD(x.d)}: Saturn enters your ${ord((x.sign - vc.moonSign + 12) % 12 + 1)} house`, `${fmtD(x.d)}: శని మీ ${(x.sign - vc.moonSign + 12) % 12 + 1}వ ఇంటిలోకి`)).join('<br>') });
    secs.push({ h: H('🙏 Remedy', '🙏 పరిహారం'), p: tx(TX.rem.Saturn) });
  } else if (I === 'palm') {
    const r = (typeof PALM !== 'undefined') && (PALM.right || PALM.left);
    if (!r) secs.push({ h: H('✋ Palm', '✋ హస్తరేఖ'), p: L2('You have not scanned your palm yet. Open the Palm tab and scan both hands — then ask me again.', 'మీరు ఇంకా హస్తరేఖ scan చేయలేదు. Palm టాబ్‌లో రెండు చేతులు scan చేసి మళ్లీ అడగండి.') });
    else secs.push({ h: H('✋ Your palm lines', '✋ మీ చేతి రేఖలు'), p: Object.keys(TX.line).filter(k => r.lines[k]).map(k => `<b>${tx(TX.line[k])}</b>: ${Math.round(r.lines[k].score)}%`).join(' · ') + '<br>' + L2('Ask me about love, career or health and I will combine your palm with your chart.', 'ప్రేమ, ఉద్యోగం, ఆరోగ్యం గురించి అడగండి — మీ చేతి రేఖలను జాతకంతో కలిపి చెబుతాను.') });
  } else if (I === 'today') {
    const R = reading(vc.moonSign, (() => { const d = new Date(); if (/tomorrow|రేపు/.test(q.toLowerCase())) d.setDate(d.getDate() + 1); d.setHours(12); return d; })());
    secs.push({ h: H('☀ Your day', '☀ మీ రోజు'), p: R.overview });
    secs.push({ h: H('📊 Areas', '📊 రంగాలు'), p: Object.keys(CATS).map(k => `${CATS[k].icon} ${isTe() ? TE.cats[k].name : CATS[k].name}: <b>${R.scores[k]}%</b> — ${R.texts[k]}`).join('<br>') });
  } else if (I === 'month' || I === 'year') {
    const F = I === 'month' ? monthForecast(vc.moonSign, /next|వచ్చే|अगल/.test(q.toLowerCase()) ? 1 : 0, true) : yearForecast(vc.moonSign, det.year || (now.getFullYear() + (/next|వచ్చే|अगल/.test(q.toLowerCase()) ? 1 : 0)), true);
    secs.push({ h: (I === 'month' ? '🗓 ' : '📆 ') + F.title, p: F.overview });
    secs.push({ h: H('📊 Areas', '📊 రంగాలు'), p: Object.keys(CATS).map(k => `${CATS[k].icon} ${isTe() ? TE.cats[k].name : CATS[k].name}: <b>${F.avg[k]}%</b> — ${F.text[k]}${F.bestM ? ' ' + L2('Best', 'మంచి నెలలు') + ': ' + F.bestM[k] : ''}`).join('<br>') });
    if (F.best) secs.push({ h: H('✨ Best days', '✨ మంచి రోజులు'), p: F.best });
  } else {
    const D = dashaAt(jdFromDate(now), vc.dasha), th = transitHouses(now, vc.moonSign);
    secs.push({ h: `🙏 ${H('Namaste', 'నమస్తే')} ${name}`, p: L2(`I have read your chart: Lagna ${SIGNS[vc.lagna].v}, Moon sign ${SIGNS[vc.moonSign].v}, birth star ${NAK[vc.nak.idx][0]}. Here is your overall picture right now.`, `మీ జాతకం చూశాను: లగ్నం ${SIGNS[vc.lagna].te}, జన్మ రాశి ${SIGNS[vc.moonSign].te}, జన్మ నక్షత్రం ${NAK[vc.nak.idx][1]}. ప్రస్తుతం మీ మొత్తం పరిస్థితి ఇది.`) });
    secs.push({ h: H('⏳ Current Dasha', '⏳ ప్రస్తుత దశ'), p: dashaSection(null, vc, D) });
    secs.push({ h: H('🌍 Big transits', '🌍 ముఖ్య గోచారం'), p: [tx(TX.jup[th.Jupiter - 1]), tx(TX.sat[th.Saturn - 1]), tx(TX.rahu[th.Rahu - 1])].join(' ') });
    if (!I) secs.push({ h: H('💬 Ask me anything', '💬 ఏదైనా అడగండి'), p: L2('Ask in your own words — e.g. "When will I get a job?", "Will I go abroad?", "Is this a good year for marriage?" — I will read your birth chart, Dasha, transits and palm to answer in detail.', 'మీ మాటల్లోనే అడగండి — ఉదా: "నాకు ఉద్యోగం ఎప్పుడు వస్తుంది?", "నేను విదేశాలకు వెళ్తానా?", "ఈ సంవత్సరం పెళ్లికి మంచిదా?" — మీ జాతకం, దశ, గోచారం, హస్తరేఖలు చూసి వివరంగా చెబుతాను.') });
  }
  return { sections: secs, chips: followChips(null) };
}
function followChips(topic) {
  const all = {
    marriage: ['When will I get married?', 'నా పెళ్లి ఎప్పుడు అవుతుంది?'], career: ['How is my career this year?', 'ఈ సంవత్సరం నా ఉద్యోగం ఎలా ఉంటుంది?'],
    travel: ['Will I go abroad?', 'నేను విదేశాలకు వెళ్తానా?'], money: ['How will my finances be?', 'నా ఆర్థిక స్థితి ఎలా ఉంటుంది?'],
    health: ['Any health precautions?', 'ఆరోగ్యం విషయంలో జాగ్రత్తలు?'], remedy: ['What remedies should I do?', 'నేను ఏ పరిహారాలు చేయాలి?'],
    year: ['What does this year hold for me?', 'ఈ సంవత్సరం నాకు ఎలా ఉంటుంది?'], personality: ['Tell me about my personality', 'నా స్వభావం గురించి చెప్పండి'],
    sadesati: ['Am I in Sade Sati?', 'నాకు ఏలినాటి శని ఉందా?'], business: ['Should I start a business?', 'నేను వ్యాపారం మొదలుపెట్టవచ్చా?'],
    property: ['When can I buy a house?', 'ఇల్లు ఎప్పుడు కొనగలను?'], education: ['Will I pass my exams?', 'నా పరీక్షల్లో విజయం వస్తుందా?'],
    month: ['How is next month?', 'వచ్చే నెల ఎలా ఉంటుంది?'], dasha: ['Explain my Dasha', 'నా దశ వివరించండి'],
  };
  const keys = Object.keys(all).filter(k => k !== topic);
  const seed = seeded((topic || '') + dkey(new Date()) + Math.random());
  const out = []; while (out.length < 4 && keys.length) out.push(keys.splice(Math.floor(seed() * keys.length), 1)[0]);
  return out.map(k => tx(all[k]));
}

/* =====================================================================
   MONTHLY & YEARLY FORECASTS
   ===================================================================== */
const _fc = {};
function monthForecast(si, off = 0, plain = false) {
  const now = new Date(), first = new Date(now.getFullYear(), now.getMonth() + off, 1, 12), ck = `m|${si}|${dkey(first)}|${S.mode}|${LANG}`;
  if (_fc[ck]) return _fc[ck];
  const nd = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), days = [], sum = { love: 0, career: 0, money: 0, health: 0 };
  for (let d = 1; d <= nd; d++) {
    const dt = new Date(first.getFullYear(), first.getMonth(), d, 12), R = reading(si, dt);
    const ov = Math.round(Object.values(R.scores).reduce((a, b) => a + b) / 4); days.push({ d: dt, ov, sc: R.scores });
    for (const k in sum) sum[k] += R.scores[k];
  }
  const avg = {}, text = {}; for (const k in sum) { avg[k] = Math.round(sum[k] / nd); text[k] = tx(TX.cat[k][tone(avg[k])]); }
  const mid = new Date(first.getFullYear(), first.getMonth(), 15, 12), th = transitHouses(mid, si, isVedic());
  const total = Math.round(Object.values(avg).reduce((a, b) => a + b) / 4);
  const opener = pick(seeded(ck), pool().open[tone(total + 4)]);
  const overview = `${opener} ${tx(TX.sun[th.Sun - 1])} ${westernClean(tx(TX.jup[th.Jupiter - 1]))} ${westernClean(tx(TX.sat[th.Saturn - 1]))}`;
  const sorted = [...days].sort((a, b) => b.ov - a.ov), dm = d => d.toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const bestD = sorted.slice(0, 4).sort((a, b) => a.d - b.d), worstD = sorted.slice(-3).sort((a, b) => a.d - b.d);
  const ing = ingresses(new Date(first.getTime() - DAY), nd, ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu'], isVedic())
    .map(x => { const h = (x.sign - si + 12) % 12 + 1; return { ...x, h, txt: L2(`<b>${dm(x.d)}</b> — ${pName(x.k)} enters your ${ord(h)} house (${ht(h)}) ${tScore(x.k, h) > 0 ? '✓' : tScore(x.k, h) < 0 ? '⚠' : ''}`, `<b>${dm(x.d)}</b> — ${pName(x.k)} మీ ${h}వ ఇంటిలోకి (${ht(h)}) ${tScore(x.k, h) > 0 ? '✓' : tScore(x.k, h) < 0 ? '⚠' : ''}`) }; });
  const F = { kind: 'month', title: fmtM(first), first, days, avg, text, total, overview, bestD, worstD, ing, stars: Math.max(1, Math.min(5, Math.round(total / 20))),
    best: L2('Best days', 'మంచి రోజులు') + ': ' + bestD.map(x => dm(x.d)).join(', ') + ' · ' + L2('Go slow on', 'జాగ్రత్త రోజులు') + ': ' + worstD.map(x => dm(x.d)).join(', ') };
  return (_fc[ck] = F);
}
function yearForecast(si, year, plain = false) {
  const ck = `y|${si}|${year}|${S.mode}|${LANG}`; if (_fc[ck]) return _fc[ck];
  const months = [], sum = { love: 0, career: 0, money: 0, health: 0 };
  for (let m = 0; m < 12; m++) {
    const sc = { love: 0, career: 0, money: 0, health: 0 }, samples = [3, 10, 17, 24];
    samples.forEach(d => { const R = reading(si, new Date(year, m, d, 12)); for (const k in sc) sc[k] += R.scores[k] / samples.length; });
    for (const k in sc) { sc[k] = Math.round(sc[k]); sum[k] += sc[k]; }
    months.push({ d: new Date(year, m, 1, 12), sc, ov: Math.round(Object.values(sc).reduce((a, b) => a + b) / 4) });
  }
  const avg = {}, text = {}, bestM = {}, mo = d => d.toLocaleDateString(locale(), { month: 'short' });
  for (const k in sum) { avg[k] = Math.round(sum[k] / 12); text[k] = tx(TX.cat[k][tone(avg[k])]); bestM[k] = [...months].sort((a, b) => b.sc[k] - a.sc[k]).slice(0, 3).sort((a, b) => a.d - b.d).map(x => mo(x.d)).join(', '); }
  const total = Math.round(Object.values(avg).reduce((a, b) => a + b) / 4);
  const jan = new Date(year, 0, 15, 12), th = transitHouses(jan, si, isVedic());
  const ing = ingresses(new Date(year, 0, 1, 12), 365, ['Jupiter', 'Saturn', 'Rahu'], isVedic())
    .map(x => { const h = (x.sign - si + 12) % 12 + 1; return { ...x, h, txt: (x.k === 'Jupiter' ? westernClean(tx(TX.jup[h - 1])) : x.k === 'Saturn' ? westernClean(tx(TX.sat[h - 1])) : tx(TX.rahu[h - 1])) } });
  let overview = L2(`At the start of ${year}: `, `${year} ప్రారంభంలో: `) + [westernClean(tx(TX.jup[th.Jupiter - 1])), westernClean(tx(TX.sat[th.Saturn - 1])), tx(TX.rahu[th.Rahu - 1])].join(' ');
  ing.forEach(x => overview += ' ' + L2(`From ${fmtD(x.d, { day: 'numeric', month: 'short' })}, ${pName(x.k)} moves to your ${ord(x.h)} house: `, `${fmtD(x.d, { day: 'numeric', month: 'short' })} నుండి ${pName(x.k)} మీ ${x.h}వ ఇంటిలోకి: `) + x.txt);
  const bm = [...months].sort((a, b) => b.ov - a.ov), best3 = bm.slice(0, 3).sort((a, b) => a.d - b.d), worst2 = bm.slice(-2).sort((a, b) => a.d - b.d);
  const F = { kind: 'year', title: L2(`Year ${year}`, `${year} సంవత్సర ఫలం`), year, months, avg, text, bestM, total, overview, ing, stars: Math.max(1, Math.min(5, Math.round(total / 20))),
    best: L2('Best months', 'మంచి నెలలు') + ': ' + best3.map(x => mo(x.d)).join(', ') + ' · ' + L2('Go slow in', 'జాగ్రత్త నెలలు') + ': ' + worst2.map(x => mo(x.d)).join(', ') };
  return (_fc[ck] = F);
}

function areaCard(F) {
  return `<div class="card"><h3>${t('areas')}</h3><div class="meters">${Object.entries(CATS).map(([k, c]) => `
    <div class="meter open"><div class="top"><span style="color:${c.col}">${c.icon} ${isTe() ? TE.cats[k].name : c.name}</span><span class="pct">${F.avg[k]}%</span></div>
    <div class="bar"><i style="background:linear-gradient(90deg,${c.col}88,${c.col})" data-w="${F.avg[k]}"></i></div><div class="txt">${F.text[k]}${F.bestM ? `<br><span class="muted small">${L2('Best months', 'మంచి నెలలు')}: ${F.bestM[k]}</span>` : ''}</div></div>`).join('')}</div></div>`;
}
function periodHTML(si) {
  if (S.period === 'month') {
    const F = monthForecast(si, S.monOff || 0), wd = (F.first.getDay() + 6) % 7, todayK = dkey(new Date());
    const wk = isTe() ? ['సో', 'మం', 'బు', 'గు', 'శు', 'శ', 'ఆ'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    return `<div class="card"><div class="pnav"><button class="btn ghost" data-mo="-1">‹</button><h2>${F.title}</h2><button class="btn ghost" data-mo="1">›</button></div>
      <div class="row between"><h3 style="margin:0">${L2('Monthly Horoscope', 'మాస ఫలం')}</h3><span class="stars5">${'★'.repeat(F.stars)}<span style="opacity:.25">${'★'.repeat(5 - F.stars)}</span></span></div>
      <p class="${isTe() ? 'teText' : ''}">${F.overview}</p></div>
    <div class="card"><h3>${L2('Day-by-day energy', 'రోజువారీ శక్తి')}</h3>
      <div class="cal">${wk.map(w => `<b>${w}</b>`).join('')}${'<span></span>'.repeat(wd)}${F.days.map(x => `<button class="${dkey(x.d) === todayK ? 'today' : ''}" data-day="${x.d.getTime()}" style="--c:${scoreCol(x.ov)}">${x.d.getDate()}<i></i></button>`).join('')}</div>
      <p class="small muted" style="margin-top:8px"><span style="color:#34d399">●</span> ${L2('good', 'మంచి')} <span style="color:#fbbf24">●</span> ${L2('average', 'మధ్యస్థ')} <span style="color:#f87171">●</span> ${L2('careful', 'జాగ్రత్త')} · ${L2('tap a day for its reading', 'రోజు ఫలం కోసం తాకండి')}</p>
      <p style="margin:8px 0 0">${F.best}</p></div>
    ${areaCard(F)}
    ${F.ing.length ? `<div class="card"><h3>${L2('Planet movements this month', 'ఈ నెల గ్రహ సంచారం')}</h3><p style="margin:0;line-height:1.9">${F.ing.map(x => x.txt).join('<br>')}</p></div>` : ''}`;
  }
  const year = new Date().getFullYear() + (S.yearOff || 0), F = yearForecast(si, year);
  const mo = d => d.toLocaleDateString(locale(), { month: 'short' });
  return `<div class="card"><div class="pnav"><button class="btn ghost" data-yo="-1">‹</button><h2>${F.title}</h2><button class="btn ghost" data-yo="1">›</button></div>
      <div class="row between"><h3 style="margin:0">${L2('Yearly Horoscope', 'సంవత్సర ఫలం')}</h3><span class="stars5">${'★'.repeat(F.stars)}<span style="opacity:.25">${'★'.repeat(5 - F.stars)}</span></span></div>
      <p class="${isTe() ? 'teText' : ''}">${F.overview}</p></div>
    <div class="card"><h3>${L2('Month by month', 'నెలవారీ')}</h3>
      <div class="ybars">${F.months.map((m, i) => `<button data-ym="${i}"><i style="height:${Math.max(8, (m.ov - 30) * 1.6)}%;background:${scoreCol(m.ov)}"></i><span>${mo(m.d)}</span></button>`).join('')}</div>
      <p style="margin:8px 0 0">${F.best}</p><p class="small muted" style="margin:4px 0 0">${L2('Tap a month for its detailed forecast', 'వివరమైన ఫలం కోసం నెలను తాకండి')}</p></div>
    ${areaCard(F)}`;
}
function bindPeriod(v) {
  v.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { buzz(); S.monOff = (S.monOff || 0) + +b.dataset.mo; renderToday(); });
  v.querySelectorAll('[data-yo]').forEach(b => b.onclick = () => { buzz(); S.yearOff = (S.yearOff || 0) + +b.dataset.yo; renderToday(); });
  v.querySelectorAll('[data-day]').forEach(b => b.onclick = () => {
    buzz(); const t0 = new Date(); t0.setHours(12, 0, 0, 0); const d = new Date(+b.dataset.day);
    S.period = 'day'; S.dayOff = Math.round((d - t0) / DAY); renderToday(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  v.querySelectorAll('[data-ym]').forEach(b => b.onclick = () => {
    buzz(); const now = new Date(), y = now.getFullYear() + (S.yearOff || 0);
    S.period = 'month'; S.monOff = (y - now.getFullYear()) * 12 + (+b.dataset.ym - now.getMonth()); renderToday(); window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* =====================================================================
   CHAT UI
   ===================================================================== */
const CHAT = { open: false, busy: false, hist: store.get('chat', []) };
function chatHeader() {
  const vc = vedicChart();
  return `<div class="chatTop"><button class="chatX" id="chatX" aria-label="close">‹</button>
    <div class="chatAv">🔮</div><div style="flex:1;min-width:0"><b>${L2('Jyotishi AI', 'జ్యోతిష్య AI')}</b><span>${vc ? `${esc(S.profile.name)} · ${sName(SIGNS[vc.moonSign])} · ${nakName(vc.nak.idx)}` : ''}</span></div>
    ${aiToggle()}<button class="chatX" id="chatClr" title="clear" style="font-size:15px">⟲</button></div>`;
}
function bubbleAI(sections) {
  return sections.map(s => `<div class="sec">${s.h ? `<h4>${s.h}</h4>` : ''}${s.meter != null ? `<div class="cmeter"><i style="width:${s.meter}%;background:${scoreCol(s.meter)}"></i></div>` : ''}<p>${s.p}</p></div>`).join('');
}
function openChat(q) {
  const m = $('#chatModal'); CHAT.open = true; m.classList.add('on'); document.body.style.overflow = 'hidden';
  const welcome = CHAT.hist.length ? '' : `<div class="msg ai">${bubbleAI([{ h: '🔮 ' + L2('Namaste!', 'నమస్తే!'), p: L2('I am your personal astrologer. I read your birth chart, Vimshottari Dasha, today\'s planetary transits and your palm scan to answer any question in detail. Ask in English or Telugu.', 'నేను మీ వ్యక్తిగత జ్యోతిష్కుడిని. మీ జన్మ జాతకం, వింశోత్తరి దశ, ప్రస్తుత గ్రహ గోచారం, మీ హస్తరేఖలు చూసి మీ ఏ ప్రశ్నకైనా వివరంగా సమాధానం ఇస్తాను. తెలుగు లేదా ఇంగ్లీష్‌లో అడగండి.') }])}</div>`;
  m.innerHTML = `${chatHeader()}<div class="chatBody" id="chatBody">${welcome}${CHAT.hist.map(h => `<div class="msg ${h.r}">${h.html}</div>`).join('')}</div>
    <div class="chatChips" id="chatChips">${followChips(null).map(c => `<button>${esc(c)}</button>`).join('')}</div>
    <form class="chatIn" id="chatForm"><textarea id="chatQ" rows="1" maxlength="300" placeholder="${L2('Ask about marriage, job, money, health…', 'పెళ్లి, ఉద్యోగం, డబ్బు, ఆరోగ్యం గురించి అడగండి…')}"></textarea>
    ${(window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="mic" id="chatMic" aria-label="voice">🎤</button>' : ''}<button class="send" aria-label="send">➤</button></form>`;
  const body = $('#chatBody'); body.scrollTop = body.scrollHeight;
  $('#chatX').onclick = closeChat;
  $('#chatClr').onclick = () => { CHAT.hist = []; store.set('chat', []); lastTopic = null; AI.conv = []; openChat(); };
  if ($('#aiTgl')) $('#aiTgl').onclick = () => { buzz(); store.set('aiOn', !AI.on()); $('#aiTgl').outerHTML = aiToggle(); openChat(); toast(AI.on() ? L2('✨ AI answers ON', '✨ AI జవాబులు ఆన్') : L2('AI answers OFF – offline chart reading', 'AI జవాబులు ఆఫ్ – ఆఫ్‌లైన్ జాతక విశ్లేషణ')); };
  bindChips();
  const ta = $('#chatQ');
  ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = Math.min(110, ta.scrollHeight) + 'px'; };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#chatForm').requestSubmit(); } };
  $('#chatForm').onsubmit = e => { e.preventDefault(); const v = ta.value.trim(); if (v) { ta.value = ''; ta.style.height = 'auto'; ask(v); } };
  const mic = $('#chatMic');
  if (mic) mic.onclick = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, r = new SR();
    r.lang = LANG === 'hi' ? 'hi-IN' : isTe() ? 'te-IN' : 'en-IN'; r.interimResults = false; mic.classList.add('rec');
    r.onresult = ev => { ta.value = ev.results[0][0].transcript; ta.oninput(); };
    r.onend = () => mic.classList.remove('rec'); r.onerror = () => mic.classList.remove('rec');
    try { r.start(); } catch (e) { mic.classList.remove('rec'); }
  };
  if (q) setTimeout(() => ask(q), 250); else if (!CHAT.hist.length) setTimeout(() => ta.focus(), 300);
}
function bindChips(list) {
  const c = $('#chatChips'); if (!c) return;
  if (list) c.innerHTML = list.map(x => `<button>${esc(x)}</button>`).join('');
  c.querySelectorAll('button').forEach(b => b.onclick = () => { buzz(); ask(b.textContent); });
}
function closeChat() { CHAT.open = false; $('#chatModal').classList.remove('on'); document.body.style.overflow = ''; }
function pushMsg(r, html, save = true) {
  const body = $('#chatBody'), el = document.createElement('div'); el.className = 'msg ' + r; el.innerHTML = html; body.appendChild(el);
  if (save) { CHAT.hist.push({ r, html }); CHAT.hist = CHAT.hist.slice(-30); store.set('chat', CHAT.hist); }
  body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); return el;
}
function ask(q) {
  if (CHAT.busy) return;
  if (AI_URL && !AI.asked() && vedicChart()) return aiConsent(q);
  CHAT.busy = true; buzz([10, 30, 10]);
  pushMsg('me', esc(q));
  const typing = pushMsg('ai typing', `<span class="dots"><i></i><i></i><i></i></span> <span class="muted small">${L2('Reading your chart…', 'మీ జాతకం చూస్తున్నాను…')}</span>`, false);
  if (AI.on()) setTimeout(() => { const s = typing.querySelector('.muted'); if (s && typing.classList.contains('typing')) s.textContent = L2('Writing a detailed answer…', 'వివరమైన జవాబు రాస్తున్నాను…'); }, 3500);
  setTimeout(async () => {
    let A; try { A = answer(q); } catch (e) { console.error(e); A = { sections: [{ h: '', p: L2('Sorry, I could not read that. Please try asking in a different way.', 'క్షమించండి, అర్థం కాలేదు. దయచేసి మరోలా అడగండి.') }] }; }
    if (AI.on() && vedicChart() && A && A.sections) {
      const r = await aiAnswer(q, A);
      if (r.sections) A = { sections: r.sections, chips: A.chips, ai: true };
      else A.sections.unshift({ h: '', p: `<span class="muted small">⚠ ${r.rate ? L2('AI limit reached for now – showing the standard chart reading.', 'ప్రస్తుతానికి AI పరిమితి దాటింది – సాధారణ జాతక విశ్లేషణ చూపిస్తున్నాను.') : L2('AI is not reachable right now – showing the standard chart reading.', 'AI ప్రస్తుతం అందుబాటులో లేదు – సాధారణ జాతక విశ్లేషణ చూపిస్తున్నాను.')}</span>` });
    }
    typing.className = 'msg ai'; typing.innerHTML = '';
    const body = $('#chatBody'); let i = 0;
    const step = () => {
      if (i < A.sections.length) {
        const d = document.createElement('div'); d.innerHTML = bubbleAI([A.sections[i++]]); const sec = d.firstChild; sec.classList.add('fadeIn'); typing.appendChild(sec);
        body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); setTimeout(step, 420);
      } else {
        typing.insertAdjacentHTML('beforeend', `<div class="aiFoot">${A.ai ? '<span class="aiTag">✨ AI</span> ' : ''}${L2('For guidance only — your choices shape your destiny.', 'మార్గదర్శనం కోసం మాత్రమే — మీ నిర్ణయాలే మీ భవిష్యత్తు.')}</div>`);
        CHAT.hist.push({ r: 'ai', html: typing.innerHTML }); CHAT.hist = CHAT.hist.slice(-30); store.set('chat', CHAT.hist);
        if (A.chips) bindChips(A.chips); CHAT.busy = false; sparkle(typing, ['✦', '✧']);
      }
    };
    step();
  }, AI.on() ? 200 : 1100 + Math.random() * 600);
}
function askCardHTML() {
  return `<div class="card askCard"><div class="row" style="gap:12px;align-items:center"><div class="chatAv big">🔮</div>
    <div style="flex:1"><h2 style="margin:0">${L2('Ask Jyotishi AI', 'జ్యోతిష్య AI ని అడగండి')}</h2><p class="muted small" style="margin:2px 0 0">${L2('Detailed answers from your birth chart, Dasha, transits & palm', 'మీ జాతకం, దశ, గోచారం, హస్తరేఖల ఆధారంగా వివరమైన సమాధానాలు')}</p></div></div>
    <form class="askRow" id="askForm"><input id="askQ" maxlength="300" placeholder="${L2('e.g. When will I get a job?', 'ఉదా: నాకు ఉద్యోగం ఎప్పుడు వస్తుంది?')}"><button class="btn gold">${L2('Ask', 'అడగండి')}</button></form>
    <div class="askChips">${followChips(null).slice(0, 3).map(c => `<button>${esc(c)}</button>`).join('')}</div></div>`;
}
function bindAskCard(v) {
  const f = v.querySelector('#askForm'); if (!f) return;
  f.onsubmit = e => { e.preventDefault(); const q = $('#askQ').value.trim(); openChat(q || null); };
  v.querySelectorAll('.askChips button').forEach(b => b.onclick = () => { buzz(); openChat(b.textContent); });
}
window.addEventListener('popstate', () => { if (CHAT.open) closeChat(); });

/* ================= REAL AI: Gemini through a Cloudflare Worker =================
   The chart maths stays on the phone; only the question, the computed chart facts and the
   rule-engine analysis are sent (no name). Falls back to the offline engine on any error. */
const AI_URL = (location.hostname === 'localhost' && localStorage.getItem('nk_aiDev')) || 'https://nakshatra-ai.royalchess-help.workers.dev/';
const AI = { on: () => !!AI_URL && store.get('aiOn', null) === true, asked: () => store.get('aiOn', null) !== null, conv: [] };
function aiToggle() { return AI_URL ? `<button class="chatX aiTgl ${AI.on() ? 'on' : ''}" id="aiTgl" title="AI">✨</button>` : ''; }
function aiConsent(q) {
  const el = pushMsg('ai', bubbleAI([{ h: '✨ ' + L2('Turn on real AI answers?', 'నిజమైన AI జవాబులు ఆన్ చేయాలా?'), p: L2(
    'Jyotishi AI can write richer, conversational answers using Google Gemini. To do this, your question and your computed chart details (signs, houses, Dasha, transits – <b>not your name</b>) are sent securely to Google for processing. Without it, answers are made fully offline on your phone. You can change this anytime with the ✨ button.',
    'Google Gemini సహాయంతో జ్యోతిష్య AI మరింత వివరంగా, మాట్లాడినట్టుగా జవాబులు ఇవ్వగలదు. దీని కోసం మీ ప్రశ్న, మీ జాతక వివరాలు (రాశులు, భావాలు, దశ, గోచారం – <b>మీ పేరు కాదు</b>) సురక్షితంగా Google కు పంపబడతాయి. వద్దనుకుంటే జవాబులు పూర్తిగా మీ ఫోన్‌లోనే తయారవుతాయి. ✨ బటన్‌తో ఎప్పుడైనా మార్చుకోవచ్చు.') }])
    + `<div class="aiAsk"><button class="btn" data-ai="1">✨ ${L2('Yes, use AI', 'సరే, AI వాడండి')}</button><button class="chip" data-ai="0">${L2('No, keep offline', 'వద్దు, ఆఫ్‌లైన్ చాలు')}</button></div>`, false);
  el.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => {
    buzz(); store.set('aiOn', b.dataset.ai === '1'); el.remove();
    const t = $('#aiTgl'); if (t) t.outerHTML = aiToggle();
    if ($('#aiTgl')) $('#aiTgl').onclick = () => { buzz(); store.set('aiOn', !AI.on()); openChat(); };
    ask(q);
  });
}
const plain = h => String(h).replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
function chartFacts() {
  const vc = vedicChart(), now = new Date(), jd = jdFromDate(now), D = dashaAt(jd, vc.dasha), th = transitHouses(now, vc.moonSign);
  const sn = i => `${SIGNS[i].v} (${SIGNS[i].n})`, dt = j => jdToDate(j).toISOString().slice(0, 10);
  const age = Math.floor((now - new Date(S.profile.date)) / (365.25 * DAY));
  const L = [];
  L.push(`Age: ${age}. Birth place: ${S.profile.city || '-'}. Birth time ${vc.timeKnown ? 'known' : 'UNKNOWN (Lagna = Moon sign, houses approximate)'}.`);
  L.push(`Lagna (Ascendant): ${sn(vc.lagna)}. Moon sign (Rasi): ${sn(vc.moonSign)}. Birth star: ${NAK[vc.nak.idx][0]} pada ${vc.nak.pada}, star lord ${NAK[vc.nak.idx][2]}.`);
  L.push('Planets (sign, house from Lagna, dignity):');
  ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].forEach(k => {
    const si = signOf(vc.P[k].lon), dg = dignity(k, si);
    L.push(`- ${k}: ${sn(si)}, house ${vc.house(k)}${dg ? ', ' + dg : ''}${vc.P[k].retro && k !== 'Rahu' && k !== 'Ketu' ? ', retrograde' : ''}`);
  });
  L.push('House lords: ' + Array.from({ length: 12 }, (_, i) => { const l = vc.lordOf(i + 1); return `H${i + 1} ${SIGNS[(vc.lagna + i) % 12].v} lord ${l} in H${vc.house(l)}`; }).join('; ') + '.');
  L.push(`Vimshottari: Mahadasha ${D.M.lord} (${dt(D.M.s)} to ${dt(D.M.e)}), Antardasha ${D.A.lord} (${dt(D.A.s)} to ${dt(D.A.e)}), next Antardasha ${D.next.lord} from ${dt(D.next.s)}.`);
  L.push('Upcoming Mahadashas: ' + vc.dasha.filter(m => m.e > jd).slice(0, 4).map(m => `${m.lord} ${jdToDate(m.s).getFullYear()}-${jdToDate(m.e).getFullYear()}`).join(', ') + '.');
  L.push(`Transits today counted from Moon sign: Jupiter H${th.Jupiter}, Saturn H${th.Saturn}, Rahu H${th.Rahu}, Ketu H${th.Ketu}, Mars H${th.Mars}, Venus H${th.Venus}.` + ([12, 1, 2].includes(th.Saturn) ? ' Sade Sati is running.' : th.Saturn === 8 ? ' Ashtama Shani is running.' : ''));
  const r = (typeof PALM !== 'undefined') && (PALM.right || PALM.left);
  if (r && r.lines) L.push('Palm line strengths: ' + Object.keys(r.lines).map(k => `${k} ${Math.round(r.lines[k].score)}%`).join(', ') + '.');
  return L.join('\n');
}
function mdSections(t) {
  const out = []; let cur = { h: '', p: [] };
  const inl = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  t.replace(/\r/g, '').split('\n').forEach(line => {
    const l = line.trim();
    const hm = l.match(/^#{1,4}\s*(.+)$/) || l.match(/^\*\*([^*]{2,80})\*\*:?$/);
    if (hm) { if (cur.h || cur.p.length) out.push(cur); cur = { h: inl(hm[1].replace(/\*\*/g, '')), p: [] }; return; }
    if (!l) { if (cur.p.length && cur.p[cur.p.length - 1] !== '') cur.p.push(''); return; }
    cur.p.push(/^[-*•]\s+/.test(l) ? '• ' + inl(l.replace(/^[-*•]\s+/, '')) : inl(l));
  });
  if (cur.h || cur.p.length) out.push(cur);
  return out.map(c => ({ h: c.h, p: c.p.join('<br>').replace(/(<br>){2,}/g, '<br><br>').replace(/^(<br>)+|(<br>)+$/g, '') })).filter(c => c.h || c.p);
}
async function aiCall(q, facts, engine, conv) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 50000);
  try {
    const r = await fetch(AI_URL, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang: LANG, q, today: new Date().toDateString(), facts, engine, hist: conv ? AI.conv.slice(-6) : [] }) });
    if (r.status === 429) return { rate: true };
    const d = await r.json(); if (!r.ok || !d.text) return {};
    if (conv) { AI.conv.push({ r: 'me', t: q }, { r: 'ai', t: d.text }); AI.conv = AI.conv.slice(-6); }
    const secs = mdSections(d.text); return secs.length ? { sections: secs, text: d.text } : {};
  } catch (e) { return {}; } finally { clearTimeout(to); }
}
function aiAnswer(q, A) {
  return aiCall(q, chartFacts(), A.sections.map(x => (x.h ? plain(x.h) + ': ' : '') + plain(x.p)).join('\n'), true);
}

/* ---------- AI palm reading (palm metrics only — photos never leave the phone) ---------- */
function palmFacts() {
  const L = [];
  for (const side of ['left', 'right']) {
    const r = PALM[side]; if (!r) { L.push(`${side} hand: not scanned`); continue; }
    L.push(`${side.toUpperCase()} hand (${side === 'left' ? 'what you were born with' : 'what you have made of it'}): hand type ${r.handType} (${r.square ? 'square' : 'long'} palm, ${r.longF ? 'long' : 'short'} fingers), relationship lines ${r.marriage}, photo quality ${r.ok ? 'good' : 'weak'}.`);
    Object.keys(r.lines).forEach(k => { const x = r.lines[k]; L.push(`- ${k} line: strength ${Math.round(x.score)}%, length ${Math.round(x.len)}%, breaks ${x.breaks || 0}`); });
  }
  if (S.profile && vedicChart()) L.push('\nBirth chart (for combining with the palm):\n' + chartFacts());
  return L.join('\n');
}
function palmEngine() {
  const out = [];
  for (const side of ['left', 'right']) {
    const r = PALM[side]; if (!r) continue;
    out.push(side + ' hand: ' + Object.keys(LINES).map(k => `${LINES[k].en}: ${plain(lineReading(k, r.lines[k]))}`).join(' | ') + ` | relationship: ${PT.en.marriage[Math.min(r.marriage, 3)] || ''}`);
  }
  return out.join('\n');
}
const palmKey = () => ['left', 'right'].map(s => PALM[s] ? PALM[s].t : 0).join('-') + LANG;
function aiPalmCard() {
  if (!AI_URL || (!PALM.left && !PALM.right)) return '';
  const saved = store.get('palmAI', null), fresh = saved && saved.k === palmKey();
  return `<div class="card aiPalm" id="aiPalm"><div class="row" style="gap:12px;align-items:center"><div class="chatAv big">✨</div>
    <div style="flex:1"><h2 style="margin:0">${L2('AI palm reading', 'AI హస్తరేఖ విశ్లేషణ')}</h2>
    <p class="muted small" style="margin:2px 0 0">${L2('A detailed reading of your lines' + (PALM.left && PALM.right ? ', both hands together' : '') + ', combined with your birth chart.', 'మీ చేతి రేఖల వివరమైన విశ్లేషణ' + (PALM.left && PALM.right ? ' — రెండు చేతులు కలిపి' : '') + ', మీ జాతకంతో కలిపి.')}</p></div></div>
    <div id="aiPalmOut">${fresh ? saved.html : ''}</div>
    <button class="btn" style="width:100%;margin-top:12px" id="aiPalmGo">${fresh ? '🔄 ' + L2('Read again', 'మళ్ళీ చదవండి') : '✨ ' + L2('Read my palm with AI', 'AI తో నా చేయి చదవండి')}</button>
    ${PALM.left && PALM.right ? '' : `<p class="small muted" style="margin:8px 0 0">${L2('Tip: scan both hands for a fuller reading.', 'సూచన: రెండు చేతులు scan చేస్తే మరింత పూర్తి విశ్లేషణ వస్తుంది.')}</p>`}</div>`;
}
function bindAiPalm(v) {
  const go = v.querySelector('#aiPalmGo'); if (!go) return;
  go.onclick = () => {
    buzz(); const out = $('#aiPalmOut');
    if (!AI.on()) {
      out.innerHTML = `<div class="msg ai" style="max-width:100%;margin-top:12px">${bubbleAI([{ h: '✨ ' + L2('Use AI for this reading?', 'ఈ విశ్లేషణకు AI వాడాలా?'), p: L2('Your palm-line measurements (strength, length, breaks, hand type – <b>never the photo</b>) and your chart details are sent to Google Gemini to write the reading. You can switch AI off anytime with the ✨ button in the chat.', 'మీ చేతి రేఖల కొలతలు (బలం, పొడవు, విరుపులు, చేతి రకం – <b>ఫోటో కాదు</b>), మీ జాతక వివరాలు విశ్లేషణ రాయడానికి Google Gemini కు పంపబడతాయి. Chat లోని ✨ బటన్‌తో ఎప్పుడైనా AI ఆపవచ్చు.') }])}
        <div class="aiAsk"><button class="btn" data-ai="1">✨ ${L2('Yes, use AI', 'సరే, AI వాడండి')}</button><button class="chip" data-ai="0">${L2('No', 'వద్దు')}</button></div></div>`;
      out.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { buzz(); store.set('aiOn', b.dataset.ai === '1'); out.innerHTML = ''; if (AI.on()) go.onclick(); });
      return;
    }
    go.disabled = true;
    out.innerHTML = `<div class="msg ai typing" style="max-width:100%;margin-top:12px"><span class="dots"><i></i><i></i><i></i></span> <span class="muted small">${L2('Reading the lines of your palm…', 'మీ చేతి రేఖలు చదువుతున్నాను…')}</span></div>`;
    const q = L2('Give me a detailed palmistry reading from these palm measurements: personality, heart/love, head/career, life/health energy, fate and relationships. Compare the left hand (born with) and right hand (became) if both are given, and connect it with my birth chart where helpful. End with practical advice.',
      'ఈ చేతి రేఖల కొలతల ఆధారంగా నాకు వివరమైన హస్తరేఖా విశ్లేషణ ఇవ్వండి: స్వభావం, హృదయ రేఖ/ప్రేమ, శిరో రేఖ/ఉద్యోగం, ఆయుర్ రేఖ/ఆరోగ్య శక్తి, భాగ్య రేఖ, వివాహ రేఖలు. రెండు చేతులు ఉంటే ఎడమ చేయి (పుట్టుకతో వచ్చినది), కుడి చేయి (మీరు మారినది) పోల్చి చెప్పండి, అవసరమైన చోట నా జాతకంతో కలిపి చెప్పండి. చివరలో ఆచరణీయ సలహాలు ఇవ్వండి.');
    aiCall(q, palmFacts(), palmEngine(), false).then(r => {
      go.disabled = false;
      if (r.sections) {
        const html = `<div class="msg ai" style="max-width:100%;margin-top:12px">${bubbleAI(r.sections)}<div class="aiFoot"><span class="aiTag">✨ AI</span> ${L2('For guidance & entertainment.', 'మార్గదర్శనం, వినోదం కోసం.')}</div></div>`;
        out.innerHTML = html; store.set('palmAI', { k: palmKey(), html }); go.textContent = '🔄 ' + L2('Read again', 'మళ్ళీ చదవండి'); sparkle(go, ['✦', '✧']);
      } else out.innerHTML = `<p class="small" style="color:#fcd34d;margin:12px 0 0">⚠ ${r.rate ? L2('AI limit reached for now – please try again later.', 'ప్రస్తుతానికి AI పరిమితి దాటింది – కాసేపాగి మళ్ళీ ప్రయత్నించండి.') : L2('AI is not reachable right now – please check your internet and try again.', 'AI ప్రస్తుతం అందుబాటులో లేదు – ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.')}</p>`;
    });
  };
}

/* ================= BOOT ================= */
applyStatic();
go((location.hash.slice(1) && $('#v-' + location.hash.slice(1))) ? location.hash.slice(1) : 'today');
if (!S.profile) setTimeout(openProfile, 600);
$('#askFab').onclick = () => { buzz(); openChat(); };
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
