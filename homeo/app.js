// Homeo Mitra – AI homeopathic doctor. Online: Dr. Mitra AI (Gemini via Cloudflare worker, reads reports).
// Offline / fallback: adaptive repertory engine over data.js.
'use strict';
const AI_URL = 'https://nakshatra-ai.royalchess-help.workers.dev/';
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const LI = { en: 0, te: 1, hi: 2 };
let lang = LS.get('hm_lang', 'te');
const tr = a => Array.isArray(a) ? (a[LI[lang]] || a[0]) : String(a ?? '');
const optML = o => [o[0], o[1], o[3] || o[0]];
const rfML = r => [r[0], r[1], r[3] || r[0]];
const remName = r => lang === 'te' ? r.te : lang === 'hi' ? r.hi : r.s;
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const U = {
  title: ['Homeo Mitra', 'హోమియో మిత్ర', 'होम्यो मित्र'],
  sub: ['AI Homeopathic Doctor', 'AI హోమియో డాక్టర్', 'AI होम्योपैथिक डॉक्टर'],
  greet: ['Namaste! 🙏 I am **Dr. Mitra**, your homeopathic assistant. I ask questions the way a homeopath does in the clinic and then suggest suitable remedies. You can also upload lab reports (PDF / photo) with 📎.\n\nWho is the patient?',
    'నమస్కారం! 🙏 నేను **డాక్టర్ మిత్ర**, మీ హోమియో సహాయకుడిని. క్లినిక్‌లో హోమియో డాక్టర్ అడిగినట్లే ప్రశ్నలు అడిగి, సరైన మందులు సూచిస్తాను. 📎 ద్వారా ల్యాబ్ రిపోర్టులు (PDF / ఫోటో) కూడా పంపవచ్చు.\n\nరోగి ఎవరు?',
    'नमस्ते! 🙏 मैं **डॉ. मित्र** हूँ, आपका होम्योपैथिक सहायक। क्लिनिक में होम्योपैथ की तरह सवाल पूछकर सही दवा सुझाऊँगा। 📎 से लैब रिपोर्ट (PDF / फोटो) भी भेज सकते हैं।\n\nमरीज़ कौन है?'],
  patients: [[['Myself (adult)', 'నేనే (పెద్దవారు)', 'मैं खुद (वयस्क)'], 'adult'], [['Child (1–12 yrs)', 'పిల్లలు (1–12 ఏళ్లు)', 'बच्चा (1–12 साल)'], 'child'],
    [['Infant (under 1 yr)', 'పసిబిడ్డ (1 ఏడాది లోపు)', 'शिशु (1 साल से कम)'], 'infant'], [['Elderly (60+)', 'వృద్ధులు (60+)', 'बुज़ुर्ग (60+)'], 'elder'],
    [['Pregnant woman', 'గర్భిణీ', 'गर्भवती महिला'], 'preg']],
  complaintQ: ['What is the main problem? Type in your own words (🎤 voice works too) or choose below – up to 3.',
    'ముఖ్యమైన సమస్య ఏమిటి? మీ మాటల్లో టైప్ చేయండి (🎤 మాట్లాడవచ్చు) లేదా కింద ఎంచుకోండి – 3 వరకు.',
    'मुख्य समस्या क्या है? अपने शब्दों में लिखें (🎤 बोल भी सकते हैं) या नीचे से चुनें – 3 तक।'],
  complaintQai: ['Tell me the problem in your own words – when it started and how it feels. Or upload a report 📎.',
    'సమస్యను మీ మాటల్లో చెప్పండి – ఎప్పుడు మొదలైంది, ఎలా అనిపిస్తుంది. లేదా రిపోర్ట్ పంపండి 📎.',
    'समस्या अपने शब्दों में बताइए – कब शुरू हुई, कैसा लगता है। या रिपोर्ट भेजें 📎।'],
  redQ: ['Before we go on – is any of these present right now?', 'ముందుకు వెళ్లే ముందు – వీటిలో ఏదైనా ఇప్పుడు ఉందా?', 'आगे बढ़ने से पहले – क्या इनमें से कुछ अभी है?'],
  none: ['None of these ✓', 'ఇవేవీ లేవు ✓', 'इनमें से कोई नहीं ✓'],
  emergency: ['🚨 **This may be an emergency.** Please call **108** or go to the nearest hospital now. Homeopathy can support recovery but must never delay emergency care.',
    '🚨 **ఇది అత్యవసర పరిస్థితి కావచ్చు.** వెంటనే **108**కి కాల్ చేయండి లేదా దగ్గరలోని ఆసుపత్రికి వెళ్ళండి. హోమియోపతి సహాయపడుతుంది కానీ అత్యవసర చికిత్సను ఆలస్యం చేయకూడదు.',
    '🚨 **यह आपातकाल हो सकता है।** तुरंत **108** पर कॉल करें या नज़दीकी अस्पताल जाएँ। होम्योपैथी सहायक है, पर आपातकालीन इलाज में देरी नहीं होनी चाहिए।'],
  call108: ['📞 Call 108', '📞 108కి కాల్', '📞 108 पर कॉल'],
  contAnyway: ['Continue (for support only)', 'కొనసాగించు (సహాయం కోసం మాత్రమే)', 'जारी रखें (सिर्फ सहायता के लिए)'],
  durQ: ['Since when?', 'ఎప్పటి నుండి?', 'कब से?'],
  durs: [[['A few hours', 'కొన్ని గంటలు', 'कुछ घंटे'], 'hours'], [['1–3 days', '1–3 రోజులు', '1–3 दिन'], 'days'],
    [['About a week', 'సుమారు వారం', 'लगभग एक हफ्ता'], 'week'], [['Over 2 weeks / keeps coming back', '2 వారాలకు పైగా / మళ్ళీ మళ్ళీ వస్తోంది', '2 हफ्ते से ज़्यादा / बार-बार होता है'], 'chronic']],
  startQ: ['Thank you. Now a few questions to find the exact remedy – choose what fits best. You can type more details any time.',
    'ధన్యవాదాలు. సరైన మందు కోసం ఇప్పుడు కొన్ని ప్రశ్నలు – సరిపోయేది ఎంచుకోండి. ఎప్పుడైనా ఇంకా వివరాలు టైప్ చేయవచ్చు.',
    'धन्यवाद। सही दवा के लिए अब कुछ सवाल – जो सबसे सही लगे चुनें। कभी भी और जानकारी लिख सकते हैं।'],
  done: ['Done ✓', 'సరే ✓', 'हो गया ✓'], skip: ['Skip', 'దాటవేయి', 'छोड़ें'], notSure: ['Not sure', 'తెలియదు', 'पता नहीं'],
  extraQ: ['Anything else you noticed (other symptoms, food, sleep, mood)? Type it, or tap "Show remedies".',
    'ఇంకా ఏమైనా గమనించారా (ఇతర లక్షణాలు, ఆహారం, నిద్ర, మనసు)? టైప్ చేయండి, లేదా "మందులు చూపించు" నొక్కండి.',
    'और कुछ देखा (दूसरे लक्षण, खाना, नींद, मन)? लिखें, या "दवाएं दिखाएँ" दबाएँ।'],
  showRes: ['Show remedies 🌿', 'మందులు చూపించు 🌿', 'दवाएं दिखाएँ 🌿'],
  resTitle: ['🌿 Suggested remedies', '🌿 సూచించిన మందులు', '🌿 सुझाई गई दवाएं'],
  covers: ['matches {a} of {b} symptoms', '{b} లక్షణాల్లో {a} సరిపోయాయి', '{b} में से {a} लक्षण मिलते हैं'],
  why: ['Why: ', 'ఎందుకు: ', 'क्यों: '],
  doseH: ['**{r} 30C** – {n} globules every 2–3 hours for the first 3–4 doses, then 3 times a day. Stop when clearly better.',
    '**{r} 30C** – {n} గోళీలు మొదటి 3–4 డోసులు ప్రతి 2–3 గంటలకు, తర్వాత రోజుకు 3 సార్లు. బాగా తగ్గగానే ఆపండి.',
    '**{r} 30C** – {n} गोलियाँ पहली 3–4 खुराक हर 2–3 घंटे, फिर दिन में 3 बार। साफ़ आराम मिलते ही बंद करें।'],
  doseW: ['**{r} 30C** – {n} globules 3 times a day for 3 days, then stop and observe.',
    '**{r} 30C** – {n} గోళీలు రోజుకు 3 సార్లు, 3 రోజులు; తర్వాత ఆపి గమనించండి.',
    '**{r} 30C** – {n} गोलियाँ दिन में 3 बार, 3 दिन; फिर बंद करके देखें।'],
  doseC: ['**{r} 30C** – {n} globules twice a day for 3 days only. Long-standing problems need constitutional treatment from a registered homeopath.',
    '**{r} 30C** – {n} గోళీలు రోజుకు 2 సార్లు, 3 రోజులు మాత్రమే. దీర్ఘకాల సమస్యలకు రిజిస్టర్డ్ హోమియో డాక్టర్ ఇచ్చే కాన్స్టిట్యూషనల్ చికిత్స అవసరం.',
    '**{r} 30C** – {n} गोलियाँ दिन में 2 बार, सिर्फ 3 दिन। पुरानी समस्याओं के लिए पंजीकृत होम्योपैथ से संवैधानिक इलाज ज़रूरी है।'],
  rulesH: ['How to take', 'ఎలా వేసుకోవాలి', 'कैसे लें'],
  rules: ['Take on a clean tongue, 15 minutes away from food. Tip pills into the cap – don\'t touch with fingers. Avoid coffee, mint, camphor and strong perfumes near the dose. Give one remedy at a time. **No improvement in 24–48 hours, or any worsening → see a doctor.**',
    'శుభ్రమైన నాలుకపై, ఆహారానికి 15 నిమిషాల ముందు/తర్వాత వేసుకోండి. మూతలో వేసుకోండి – వేళ్లతో తాకవద్దు. డోసు సమయంలో కాఫీ, పుదీనా, కర్పూరం, ఘాటైన సెంట్లు వద్దు. ఒకసారి ఒకే మందు. **24–48 గంటల్లో మెరుగుదల లేకపోతే లేదా ఎక్కువైతే → డాక్టర్‌ను కలవండి.**',
    'साफ़ जीभ पर, खाने से 15 मिनट दूर लें। गोलियाँ ढक्कन में डालें – उँगलियों से न छुएँ। खुराक के आसपास कॉफ़ी, पुदीना, कपूर, तेज़ इत्र से बचें। एक समय में एक ही दवा। **24–48 घंटे में सुधार न हो या तकलीफ़ बढ़े → डॉक्टर को दिखाएँ।**'],
  tipsH: ['Self-care', 'జాగ్రత్తలు', 'देखभाल'],
  disclaimer: ['Educational guidance only – not a medical diagnosis. Consult a registered homeopath / doctor, especially for children, pregnancy, chronic illness, or if you take other medicines. Never stop prescribed medicines.',
    'ఇది అవగాహన కోసం మాత్రమే – వైద్య నిర్ధారణ కాదు. ముఖ్యంగా పిల్లలు, గర్భిణీలు, దీర్ఘకాల వ్యాధులు, ఇతర మందులు వాడేవారు రిజిస్టర్డ్ హోమియో డాక్టర్‌ను సంప్రదించండి. డాక్టర్ ఇచ్చిన మందులు ఆపవద్దు.',
    'यह केवल जानकारी के लिए है – चिकित्सा निदान नहीं। खासकर बच्चों, गर्भावस्था, पुरानी बीमारी या दूसरी दवाएं लेने पर पंजीकृत होम्योपैथ / डॉक्टर से सलाह लें। डॉक्टर की दी दवाएं बंद न करें।'],
  addMore: ['➕ Add more symptoms', '➕ ఇంకా లక్షణాలు చెప్పు', '➕ और लक्षण जोड़ें'],
  newC: ['🆕 New consultation', '🆕 కొత్త సంప్రదింపు', '🆕 नया परामर्श'],
  share: ['📤 Share', '📤 షేర్', '📤 शेयर'],
  askAI: ['✨ Ask AI doctor', '✨ AI డాక్టర్‌ని అడుగు', '✨ AI डॉक्टर से पूछें'],
  offlineQ: ['The offline doctor understands only symptoms, so it can’t answer your own question. ✨ **AI doctor mode** reads anything you type – questions, doubts, reports – and answers in your language.',
    'ఆఫ్‌లైన్ డాక్టర్ లక్షణాలను మాత్రమే అర్థం చేసుకుంటుంది, మీ సొంత ప్రశ్నలకు జవాబు ఇవ్వలేదు. ✨ **AI డాక్టర్ మోడ్** మీరు టైప్ చేసే ఏ ప్రశ్ననైనా, సందేహాన్నైనా, రిపోర్టునైనా చదివి మీ భాషలో జవాబిస్తుంది.',
    'ऑफ़लाइन डॉक्टर सिर्फ़ लक्षण समझता है, आपके अपने सवालों का जवाब नहीं दे सकता। ✨ **AI डॉक्टर मोड** आपका कोई भी सवाल, शंका या रिपोर्ट पढ़कर आपकी भाषा में जवाब देता है।'],
  aiHint: ['✨ Turn on AI doctor – ask anything in your own words', '✨ AI డాక్టర్ ఆన్ చేయండి – మీ మాటల్లో ఏదైనా అడగవచ్చు', '✨ AI डॉक्टर चालू करें – अपने शब्दों में कुछ भी पूछें'],
  askThisAI: ['✨ Ask the AI doctor this', '✨ దీన్ని AI డాక్టర్‌ని అడుగు', '✨ यह AI डॉक्टर से पूछें'],
  keepGoing: ['Continue here', 'ఇక్కడే కొనసాగు', 'यहीं जारी रखें'],
  notUnderstood: ['I could not recognise the problem from that. Please choose from the list below or describe it differently.',
    'దాని నుండి సమస్యను గుర్తించలేకపోయాను. కింద జాబితా నుండి ఎంచుకోండి లేదా వేరేలా చెప్పండి.',
    'मैं समस्या पहचान नहीं पाया। नीचे की सूची से चुनें या दूसरे शब्दों में बताएँ।'],
  noted: ['Noted: ', 'గమనించాను: ', 'नोट किया: '],
  infantWarn: ['👶 Infants need extra care – any fever under 3 months, poor feeding, or unusual drowsiness needs a paediatrician first.',
    '👶 పసిపిల్లలకు ప్రత్యేక జాగ్రత్త – 3 నెలల లోపు జ్వరం, పాలు తాగకపోవడం, అసాధారణ మగత ఉంటే ముందుగా పిల్లల డాక్టర్‌కు చూపించండి.',
    '👶 शिशुओं में ख़ास सावधानी – 3 महीने से छोटे में बुखार, दूध न पीना या असामान्य सुस्ती हो तो पहले बाल रोग विशेषज्ञ को दिखाएँ।'],
  pregWarn: ['🤰 During pregnancy take any remedy only after confirming with your doctor / registered homeopath.',
    '🤰 గర్భధారణ సమయంలో ఏ మందు అయినా మీ డాక్టర్ / రిజిస్టర్డ్ హోమియో డాక్టర్‌తో నిర్ధారించుకున్న తర్వాతే వాడండి.',
    '🤰 गर्भावस्था में कोई भी दवा अपने डॉक्टर / पंजीकृत होम्योपैथ से पूछकर ही लें।'],
  aiConsent: ['✨ **AI doctor mode** sends your symptoms, the patient’s saved health details (age, sex, illnesses, allergies, medicines, earlier visits for the same problem) and any report you upload securely to our AI server (Google Gemini) to reply. Your name is not sent. Do not upload anything you don\'t want to share. Turn it on?',
    '✨ **AI డాక్టర్ మోడ్**‌లో సమాధానం కోసం మీ లక్షణాలు, రోగి సేవ్ చేసిన ఆరోగ్య వివరాలు (వయసు, లింగం, వ్యాధులు, అలర్జీలు, మందులు, అదే సమస్యకు ముందటి సంప్రదింపులు), మీరు పంపే రిపోర్టులు సురక్షితంగా మా AI సర్వర్‌కు (Google Gemini) వెళ్తాయి. మీ పేరు పంపబడదు. పంచుకోకూడదనుకునేవి పంపవద్దు. ఆన్ చేయాలా?',
    '✨ **AI डॉक्टर मोड** में जवाब के लिए आपके लक्षण, मरीज़ की सेव की गई स्वास्थ्य जानकारी (उम्र, लिंग, बीमारियाँ, एलर्जी, दवाएँ, उसी समस्या के पिछले परामर्श) और भेजी गई रिपोर्ट सुरक्षित रूप से हमारे AI सर्वर (Google Gemini) पर जाते हैं। आपका नाम नहीं भेजा जाता। जो साझा न करना हो वह न भेजें। चालू करें?'],
  agree: ['Turn on', 'ఆన్ చేయి', 'चालू करें'], cancel: ['Not now', 'ఇప్పుడు వద్దు', 'अभी नहीं'],
  aiOnNote: ['✨ AI doctor is ON. A new consultation has started.', '✨ AI డాక్టర్ ఆన్ అయింది. కొత్త సంప్రదింపు మొదలైంది.', '✨ AI डॉक्टर चालू। नया परामर्श शुरू हुआ।'],
  aiOffNote: ['Offline doctor mode. A new consultation has started.', 'ఆఫ్‌లైన్ డాక్టర్ మోడ్. కొత్త సంప్రదింపు మొదలైంది.', 'ऑफ़लाइन डॉक्टर मोड। नया परामर्श शुरू हुआ।'],
  aiFail: ['The AI doctor is not reachable right now – continuing with the offline doctor.', 'AI డాక్టర్ ప్రస్తుతం అందుబాటులో లేరు – ఆఫ్‌లైన్ డాక్టర్‌తో కొనసాగిస్తున్నాం.', 'AI डॉक्टर अभी उपलब्ध नहीं – ऑफ़लाइन डॉक्टर के साथ जारी।'],
  reportOffline: ['Reading reports needs internet and AI mode ✨. Turn on AI mode to upload a report.', 'రిపోర్టులు చదవడానికి ఇంటర్నెట్, AI మోడ్ ✨ అవసరం. రిపోర్ట్ పంపడానికి AI మోడ్ ఆన్ చేయండి.', 'रिपोर्ट पढ़ने के लिए इंटरनेट और AI मोड ✨ ज़रूरी है। रिपोर्ट भेजने के लिए AI मोड चालू करें।'],
  aiBusy: ['⏳ The AI doctor is busy right now (free service limit). Your answers are kept – try again in a few seconds, or continue with the offline doctor.',
    '⏳ AI డాక్టర్ ప్రస్తుతం బిజీగా ఉన్నారు (ఉచిత సేవ పరిమితి). మీ జవాబులు సేవ్ అయ్యాయి – కొన్ని సెకన్ల తర్వాత మళ్ళీ ప్రయత్నించండి, లేదా ఆఫ్‌లైన్ డాక్టర్‌తో కొనసాగండి.',
    '⏳ AI डॉक्टर अभी व्यस्त हैं (मुफ़्त सेवा की सीमा)। आपके जवाब सुरक्षित हैं – कुछ सेकंड बाद फिर कोशिश करें, या ऑफ़लाइन डॉक्टर के साथ आगे बढ़ें।'],
  retryAI: ['🔄 Try again', '🔄 మళ్ళీ ప్రయత్నించు', '🔄 फिर कोशिश करें'],
  goOffline: ['🩺 Continue offline', '🩺 ఆఫ్‌లైన్‌లో కొనసాగు', '🩺 ऑफ़लाइन जारी रखें'],
  turnOnAI: ['✨ Turn on AI', '✨ AI ఆన్ చేయి', '✨ AI चालू करें'],
  tooBig: ['That file is too large (max 10 MB). Please send a smaller PDF or a photo.', 'ఫైల్ చాలా పెద్దది (గరిష్టం 10 MB). చిన్న PDF లేదా ఫోటో పంపండి.', 'फ़ाइल बहुत बड़ी है (अधिकतम 10 MB)। छोटी PDF या फोटो भेजें।'],
  reading: ['Reading your report…', 'మీ రిపోర్ట్ చదువుతున్నాను…', 'आपकी रिपोर्ट पढ़ रहा हूँ…'],
  thinking: ['Dr. Mitra is thinking…', 'డాక్టర్ మిత్ర ఆలోచిస్తున్నారు…', 'डॉ. मित्र सोच रहे हैं…'],
  reportMsg: ['📄 Report: ', '📄 రిపోర్ట్: ', '📄 रिपोर्ट: '],
  placeholder: ['Type symptoms…', 'లక్షణాలు టైప్ చేయండి…', 'लक्षण लिखें…'],
  history: ['Past consultations', 'గత సంప్రదింపులు', 'पिछले परामर्श'], noHistory: ['No saved consultations yet.', 'ఇంకా సేవ్ చేసినవి లేవు.', 'अभी कोई सहेजा परामर्श नहीं।'],
  close: ['Close', 'మూసివేయి', 'बंद करें'], del: ['Delete all', 'అన్నీ తొలగించు', 'सब हटाएँ'],
  discTitle: ['Before you start', 'మొదలుపెట్టే ముందు', 'शुरू करने से पहले'],
  iUnderstand: ['I understand', 'అర్థమైంది', 'मैं समझ गया/गई'],
  noRemedy: ['I could not find a clear remedy for this combination. Please consult a registered homeopath.', 'ఈ లక్షణాలకు స్పష్టమైన మందు దొరకలేదు. రిజిస్టర్డ్ హోమియో డాక్టర్‌ను సంప్రదించండి.', 'इन लक्षणों के लिए स्पष्ट दवा नहीं मिली। पंजीकृत होम्योपैथ से सलाह लें।'],
  privacy: ['Privacy', 'గోప్యత', 'गोपनीयता'],
  micNA: ['Voice input is not supported on this device.', 'ఈ పరికరంలో వాయిస్ ఇన్‌పుట్ లేదు.', 'इस डिवाइस पर वॉइस इनपुट उपलब्ध नहीं।'],
  caseH: ['Case summary', 'కేసు సారాంశం', 'केस सारांश'],
  morning: ['Good morning 🌤️', 'శుభోదయం 🌤️', 'सुप्रभात 🌤️'], afternoon: ['Good afternoon ☀️', 'శుభ మధ్యాహ్నం ☀️', 'नमस्कार ☀️'],
  evening: ['Good evening 🌙', 'శుభ సాయంత్రం 🌙', 'शुभ संध्या 🌙'],
  hTitle: ['How are you feeling today?', 'ఈ రోజు మీ ఆరోగ్యం ఎలా ఉంది?', 'आज आप कैसा महसूस कर रहे हैं?'],
  hSub: ['Dr. Mitra takes your case like a homeopath and suggests the right remedy.', 'డాక్టర్ మిత్ర హోమియో డాక్టర్‌లా మీ కేసు తీసుకుని సరైన మందు సూచిస్తారు.', 'डॉ. मित्र होम्योपैथ की तरह आपका केस लेकर सही दवा सुझाते हैं।'],
  hStart: ['Start consultation', 'సంప్రదింపు మొదలుపెట్టండి', 'परामर्श शुरू करें'],
  hRepT: ['Read my report', 'నా రిపోర్ట్ చదవండి', 'मेरी रिपोर्ट पढ़ें'], hRepS: ['Upload a lab report PDF or photo', 'ల్యాబ్ రిపోర్ట్ PDF / ఫోటో పంపండి', 'लैब रिपोर्ट PDF या फोटो भेजें'],
  hHisS: ['Your saved advice', 'మీరు సేవ్ చేసిన సలహాలు', 'आपकी सहेजी सलाह'],
  hCommon: ['Common problems', 'సాధారణ సమస్యలు', 'आम समस्याएँ'],
  tr1: ['classical remedies', 'క్లాసికల్ మందులు', 'क्लासिकल दवाएं'], tr2: ['languages', 'భాషలు', 'भाषाएँ'], tr3: ['works offline too', 'ఆఫ్‌లైన్‌లోనూ పనిచేస్తుంది', 'ऑफ़लाइन भी चलता है'],
  hDisc: ['⚠️ Not a substitute for a doctor. In an emergency call 108.', '⚠️ డాక్టర్‌కు ప్రత్యామ్నాయం కాదు. అత్యవసరంలో 108కి కాల్ చేయండి.', '⚠️ डॉक्टर का विकल्प नहीं। आपातकाल में 108 पर कॉल करें।'],
  online: ['Online · Dr. Mitra AI ✨', 'ఆన్‌లైన్ · డాక్టర్ మిత్ర AI ✨', 'ऑनलाइन · डॉ. मित्र AI ✨'],
  offlineDr: ['Available · offline doctor', 'అందుబాటులో · ఆఫ్‌లైన్ డాక్టర్', 'उपलब्ध · ऑफ़लाइन डॉक्टर']
};
const HOME_TILES = ['fever', 'cold', 'cough', 'headache', 'acidity', 'diarrhea', 'jointpain', 'skin', 'anxiety', 'insomnia', 'menstrual', 'injury'];

/* ───────────── state ───────────── */
let st;
function fresh() {
  st = { id: Date.now(), step: 'patient', patient: null, complaints: [], tags: {}, asked: new Set(), qn: 0, dur: null, curQ: null,
    msgs: [], mode: aiOn() ? 'ai' : 'offline', saved: false, pid: null, caseId: null, prev: '', fuStatus: null, caseTouched: false };
}
function aiURL() { const dev = LS.get('hm_aiDev', ''); return (location.hostname === 'localhost' && dev) || AI_URL; }
function aiOn() { return !!(aiURL() && LS.get('hm_ai', false)); }

/* ───────────── text understanding ───────────── */
const PATS = (() => { const a = []; for (const [ps, tags] of KEYWORDS) for (const p of ps) a.push([p.toLowerCase(), tags]); return a.sort((x, y) => y[0].length - x[0].length); })();
const isW = c => /[a-z0-9]/.test(c || '');
function findIn(x, p) {
  let i = x.indexOf(p);
  while (i >= 0) {
    if (!/^[a-z0-9]/.test(p) || !isW(x[i - 1])) return i;
    i = x.indexOf(p, i + 1);
  }
  return -1;
}
function parseText(s) {
  let x = ' ' + s.toLowerCase() + ' '; const found = new Set();
  for (const [p, tags] of PATS) {
    const i = findIn(x, p);
    if (i >= 0) { tags.forEach(t => found.add(t)); x = x.slice(0, i) + ' '.repeat(p.length) + x.slice(i + p.length); }
  }
  return [...found];
}
function redFlags(s) {
  const x = ' ' + s.toLowerCase() + ' ';
  return RED_FLAGS.filter(r => r[2].some(k => findIn(x, k.toLowerCase()) >= 0));
}
function addTag(t, w) {
  if (!TAGS[t]) return false;
  const comp = COMPLAINTS.includes(t);
  st.tags[t] = Math.max(st.tags[t] || 0, comp ? 3 : (w || 1));
  if (comp && !st.complaints.includes(t)) st.complaints.push(t);
  return true;
}

/* ───────────── repertory engine ───────────── */
function scoreAll() {
  const pt = Object.entries(st.tags), out = [];
  for (const r of REMEDIES) {
    if (st.complaints.length && !st.complaints.some(c => r.t[c])) continue;
    let s = 0; const cov = [];
    for (const [t, w] of pt) {
      const rw = r.t[t] || 0;
      if (rw) { s += w * rw; cov.push(t); }
      else if (OPPOSITE[t] && r.t[OPPOSITE[t]]) s -= w * r.t[OPPOSITE[t]] * 0.6;
    }
    out.push({ r, s: s / (1 + 0.015 * Object.keys(r.t).length), cov });
  }
  return out.sort((a, b) => b.s - a.s);
}
function nextQ() {
  const ranked = scoreAll().slice(0, 8); if (!ranked.length) return null;
  const top = ranked[0].s, T = Math.max(1.5, Math.abs(top) / 5);
  let ps = ranked.map(x => Math.exp((x.s - top) / T)); const Z = ps.reduce((a, b) => a + b, 0); ps = ps.map(p => p / Z);
  let best = null, bu = 0.02;
  for (const q of QUESTIONS) {
    if (st.asked.has(q.id)) continue;
    if (q.scope && !q.scope.some(c => st.complaints.includes(c))) continue;
    const opts = q.opts.filter(o => o[2].length);
    if (opts.some(o => o[2].every(t => st.tags[t])) && !q.multi) continue;   // already answered by free text
    let u = 0;
    for (const o of opts) {
      let m = 0; ranked.forEach((x, i) => { m += ps[i] * Math.max(0, ...o[2].map(t => x.r.t[t] || 0)) / 3; });
      u += m * (1 - m);
    }
    if (q.core) u += 0.04;
    if (u > bu) { bu = u; best = q; }
  }
  return best;
}

/* ───────────── rendering ───────────── */
function md(s) {
  const lines = esc(s).split('\n'); let html = '', list = null;
  const inline = t => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*(\S.+?)\*/g, '$1<i>$2</i>').replace(/(📞\s*)?\b108\b/g, m => `<a href="tel:108">${m}</a>`);
  for (const ln of lines) {
    const m = ln.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
    if (m) { if (!list) { list = /^\s*\d/.test(ln) ? 'ol' : 'ul'; html += `<${list}>`; } html += `<li>${inline(m[1])}</li>`; continue; }
    if (list) { html += `</${list}>`; list = null; }
    const h = ln.match(/^#{1,4}\s+(.*)/);
    if (h) html += `<h4>${inline(h[1])}</h4>`;
    else if (ln.trim()) html += `<p>${inline(ln)}</p>`;
  }
  if (list) html += `</${list}>`;
  return html;
}
function msgHTML(m) {
  if (m.res) return resultHTML(m.res);
  if (m.em) return `<div class="em">${md(tr(U.emergency))}${m.em.length ? '<ul>' + m.em.map(r => `<li>${esc(tr(r))}</li>`).join('') + '</ul>' : ''}<a class="btn108" href="tel:108">${esc(tr(U.call108))}</a></div>`;
  const text = m.ml ? tr(m.ml) : m.txt;
  return m.f === 'me' ? esc(text).replace(/\n/g, '<br>') : md(text);
}
function makeEl(m) {
  const d = document.createElement('div');
  d.className = 'msg ' + (m.f === 'me' ? 'me' : 'bot') + (m.ai ? ' ai' : '');
  d.innerHTML = msgHTML(m);
  if (m.f === 'me') return d;
  const w = document.createElement('div'); w.className = 'line' + (m.res || m.em || (m.txt && m.txt.length > 300) ? ' wide' : '');
  w.innerHTML = '<img class="av" src="icons/icon-192.png" alt="">'; w.appendChild(d); return w;
}
const inHome = () => !$('#home').hidden;
function showHome(on) {
  $('#home').hidden = !on; $('#chat').hidden = on; $('#composer').hidden = on;
  $('#homeBtn').hidden = on;
  if (on) $('#home').scrollTop = 0;
}
function renderHome() {
  const h = new Date().getHours();
  $('#hHello').textContent = tr(h < 12 ? U.morning : h < 17 ? U.afternoon : U.evening);
  for (const k of ['hTitle', 'hSub', 'hRepT', 'hRepS', 'hHisS', 'hCommon', 'tr1', 'tr2', 'tr3', 'hDisc']) $('#' + k).textContent = tr(U[k]);
  $('#hStartT').textContent = tr(U.hStart); $('#hHisT').textContent = tr(U.history); $('#hPriv').textContent = tr(U.privacy);
  $('#tiles').innerHTML = HOME_TILES.map(c => `<button class="tile" data-c="${c}"><span>${COMPLAINT_ICON[c]}</span>${esc(tr(tagML(c)).split(' / ')[0])}</button>`).join('');
  $('#tiles').querySelectorAll('.tile').forEach(b => b.onclick = () => start(null, { complaint: b.dataset.c }));
  renderPeople();
  const hb = $('#hAI'); if (hb) { hb.hidden = !aiURL() || st.mode === 'ai'; hb.textContent = tr(U.aiHint); }
}
function render() {
  document.documentElement.lang = lang;
  $('#title').textContent = inHome() ? tr(U.title) : (lang === 'te' ? 'డాక్టర్ మిత్ర' : lang === 'hi' ? 'डॉ. मित्र' : 'Dr. Mitra');
  $('#sub').textContent = inHome() ? tr(U.sub) : tr(st.mode === 'ai' ? U.online : U.offlineDr);
  $('#inp').placeholder = tr(U.placeholder);
  document.querySelectorAll('#langs button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
  $('#aiBtn').classList.toggle('on', st.mode === 'ai');
  $('#aiBtn').hidden = !aiURL();
  renderHome();
  const box = $('#chat'); box.innerHTML = '';
  for (const m of st.msgs) box.appendChild(makeEl(m));
  renderChips();
  box.scrollTop = box.scrollHeight;
}
function push(m, speakIt = true) {
  st.msgs.push(m);
  const box = $('#chat'), d = makeEl(m);
  box.appendChild(d);
  requestAnimationFrame(() => d.scrollIntoView({ behavior: 'smooth', block: m.res || (m.txt && m.txt.length > 400) ? 'start' : 'end' }));
  if (m.f === 'bot' && speakIt) speak(m.res ? '' : (m.ml ? tr(m.ml) : m.em ? tr(U.emergency) : m.txt));
}
const bot = (ml, extra) => push(Object.assign({ f: 'bot', ml }, extra));
const me = ml => push(Array.isArray(ml) ? { f: 'me', ml } : { f: 'me', txt: ml });

let chips = null;   // {items:[{ml|txt, v}], multi, pick:fn, sel:Set}
function setChips(items, pick, multi = false) { chips = { items, pick, multi, sel: new Set() }; renderChips(); }
function renderChips() {
  const c = $('#chips'); c.innerHTML = '';
  if (!chips) return;
  chips.items.forEach((it, i) => {
    const b = document.createElement('button');
    b.className = 'chip' + (chips.sel.has(i) ? ' sel' : '') + (it.cls ? ' ' + it.cls : '');
    b.textContent = it.ml ? tr(it.ml) : it.txt;
    b.onclick = () => {
      if (chips.multi && !it.solo) { chips.sel.has(i) ? chips.sel.delete(i) : chips.sel.add(i); renderChips(); return; }
      const ch = chips; chips = null; renderChips(); ch.pick([it]);
    };
    c.appendChild(b);
  });
  if (chips.multi) {
    const b = document.createElement('button'); b.className = 'chip go'; b.textContent = tr(U.done);
    b.onclick = () => { const ch = chips; const picked = [...ch.sel].map(i => ch.items[i]); chips = null; renderChips(); ch.pick(picked); };
    c.appendChild(b);
  }
}
const mlJoin = list => [0, 1, 2].map(i => list.map(ml => ml[i] || ml[0]).join(', '));
const tagML = t => TAGS[t] ? [TAGS[t][0], TAGS[t][1], TAGS[t][2] || TAGS[t][0]] : [t, t, t];

let typingEl = null;
function typing(on, label) {
  if (typingEl) { typingEl.remove(); typingEl = null; }
  if (!on) return;
  typingEl = document.createElement('div'); typingEl.className = 'line';
  typingEl.innerHTML = `<img class="av" src="icons/icon-192.png" alt=""><div class="msg bot typing"><span class="dots"><i></i><i></i><i></i></span>${label ? '<span>' + esc(tr(label)) + '</span>' : ''}</div>`;
  $('#chat').appendChild(typingEl); typingEl.scrollIntoView({ block: 'end' });
}
const wait = ms => new Promise(r => setTimeout(r, ms));
async function botSay(ml, extra) { typing(true); await wait(450 + Math.random() * 350); typing(false); bot(ml, extra); }

/* ───────────── consultation flow (offline engine) ───────────── */
function beginFor(p) {
  fresh(); st.pid = p.id; st.patient = groupOf(p); st.caseId = 'c' + st.id; chips = null; showHome(false); render();
}
async function start(note, opts = {}) {
  const p = People.active();
  if (!p) return openPerson(null, () => start(note, opts));
  beginFor(p);
  if (note) bot(note, { note: 1 });
  await botSay([0, 1, 2].map(i => fmt(PU.hello[i], { name: p.name, info: infoML(p)[i] || '—' })));
  const k = knownML(p);
  if (k) await botSay([0, 1, 2].map(i => fmt(PU.known[i], { k: k[i] })));
  if (st.patient === 'infant') await botSay(U.infantWarn);
  if (st.patient === 'preg') await botSay(U.pregWarn);
  const cs = recentCases(p);
  if (opts.complaint) { const c = cs.find(x => (x.comp || []).includes(opts.complaint)); return c ? continueCase(c) : beginNew(opts.complaint); }
  if (!cs.length) return beginNew();
  await botSay(PU.sameQ);
  setChips(cs.map(c => ({ ml: [0, 1, 2].map(i => (c.title ? c.title[i] : '✨ AI') + ' · ' + dateStr(c.last)), c }))
    .concat([{ ml: PU.newProb, v: 'new', cls: 'go' }]), ([it]) => { me(it.ml); it.c ? continueCase(it.c) : beginNew(); });
}
function beginNew(c) {
  if (c && st.mode === 'ai') return sendAI(tr(tagML(c)));
  if (c) { addTag(c); me(tagML(c)); return askRed(); }
  askComplaint();
}
async function continueCase(c) {
  st.caseId = c.id; st.prev = caseText4AI(c); st.dur = c.dur || null;
  (c.tags || []).forEach(t => addTag(t));
  (c.asked || []).forEach(q => st.asked.add(q));
  const rem = (c.res || []).map(id => REMEDIES.find(r => r.id === id)).filter(Boolean)[0];
  const title = c.title || ['AI', 'AI', 'AI'];
  await botSay([0, 1, 2].map(i => fmt(PU.contCase[i], { t: title[i], d: dateStr(c.d), r: rem ? fmt(PU.lastRx[i], { x: remName(rem) }) : '' })));
  await botSay(PU.howNow);
  setChips(PU.st.map(([ml, v]) => ({ ml, v })), async ([it]) => {
    st.fuStatus = it.v; me(it.ml);
    if (st.mode === 'ai') return sendAI(fmt(PU.fuAI[LI[lang]], { t: tr(title), s: tr(it.ml).replace(/^\S+\s/, '') }), null, true);
    if (it.v === 'better' || it.v === 'bit') await botSay(PU.better);
    st.step = 'extra';
    await botSay(PU.tellNew);
    setChips([{ ml: U.showRes, v: 'res', cls: 'go' }, { ml: PU.moreQ, v: 'q' }], ([x]) => x.v === 'res' ? showResult() : (st.step = 'q', askNext()));
  });
}
async function askComplaint() {
  st.step = 'complaint';
  if (st.mode === 'ai') {
    await botSay(U.complaintQai);
    setChips(COMPLAINTS.map(c => ({ ml: [COMPLAINT_ICON[c] + ' ' + TAGS[c][0], COMPLAINT_ICON[c] + ' ' + TAGS[c][1], COMPLAINT_ICON[c] + ' ' + (TAGS[c][2] || TAGS[c][0])], v: c })),
      ([it]) => sendAI(tr(it.ml).replace(/^\S+\s/, '')));
    return;
  }
  await botSay(U.complaintQ);
  setChips(COMPLAINTS.map(c => ({ ml: [COMPLAINT_ICON[c] + ' ' + TAGS[c][0], COMPLAINT_ICON[c] + ' ' + TAGS[c][1], COMPLAINT_ICON[c] + ' ' + (TAGS[c][2] || TAGS[c][0])], v: c })),
    picked => {
      if (!picked.length) return askComplaint();
      picked.slice(0, 3).forEach(it => addTag(it.v));
      me(mlJoin(picked.slice(0, 3).map(it => it.ml)));
      askRed();
    }, true);
}
async function askRed() {
  st.step = 'redflag';
  await botSay(U.redQ);
  const items = RED_FLAGS.map(r => ({ ml: rfML(r), r }));
  items.unshift({ ml: U.none, solo: true, v: 'none', cls: 'go' });
  setChips(items, async picked => {
    const flags = picked.filter(p => p.r).map(p => p.r);
    if (!flags.length) { me(U.none); return askDur(); }
    me(mlJoin(flags.map(rfML)));
    emergency(flags.map(rfML), askDur);
  }, true);
}
async function emergency(list, cont) {
  typing(false); push({ f: 'bot', em: list || [] });
  if (cont) setChips([{ ml: U.call108, v: 'call' }, { ml: U.contAnyway, v: 'go' }], ([it]) => {
    if (it.v === 'call') { location.href = 'tel:108'; setTimeout(() => emergency(null, cont), 300); return; }
    me(U.contAnyway); cont();
  });
}
async function askDur() {
  st.step = 'duration';
  await botSay(U.durQ);
  setChips(U.durs.map(([ml, v]) => ({ ml, v })), async ([it]) => {
    st.dur = it.v; me(it.ml);
    if (it.v === 'hours') addTag('onset_sudden');
    await botSay(U.startQ);
    st.step = 'q'; askNext();
  });
}
async function askNext() {
  const ranked = scoreAll();
  const clear = ranked.length > 1 && ranked[0].s > 0 && ranked[0].s >= 1.5 * Math.max(ranked[1].s, 0.1);
  const q = (st.qn >= 10 || (st.qn >= 5 && clear)) ? null : nextQ();
  if (!q) return askExtra();
  const again = st.curQ === q; st.curQ = q;
  if (!again) await botSay([q.q[0], q.q[1], q.q[2] || q.q[0]]);
  const items = q.opts.map(o => ({ ml: optML(o), tags: o[2] }));
  if (!q.multi) items.push({ ml: U.notSure, tags: [] });
  setChips(items, picked => {
    st.asked.add(q.id); st.qn++; st.curQ = null;
    picked.forEach(it => it.tags.forEach(t => addTag(t)));
    me(picked.length ? mlJoin(picked.map(p => p.ml)) : U.skip);
    askNext();
  }, !!q.multi);
}
async function askExtra() {
  st.step = 'extra'; st.curQ = null;
  await botSay(U.extraQ);
  setChips([{ ml: U.showRes, v: 'res', cls: 'go' }], () => showResult());
}
function caseSummaryML() { return mlJoin(Object.keys(st.tags).map(tagML)); }
async function showResult() {
  st.step = 'result';
  typing(true); await wait(900); typing(false);
  const ranked = scoreAll().filter(x => x.s > 0).slice(0, 3);
  const n = Object.keys(st.tags).length;
  push({ f: 'bot', res: { ids: ranked.map(x => x.r.id), cov: ranked.map(x => x.cov), n, dur: st.dur, pat: st.patient, comp: st.complaints.slice(), tags: Object.keys(st.tags) } });
  saveConsult();
  resultChips();
}
function resultChips() {
  const items = [{ ml: U.addMore, v: 'more' }];
  if (aiURL()) items.push({ ml: U.askAI, v: 'ai' });
  items.push({ ml: U.share, v: 'share' }, { ml: U.newC, v: 'new' });
  setChips(items, ([it]) => {
    if (it.v === 'more') { st.step = 'extra'; askNextAfterMore(); }
    else if (it.v === 'new') start();
    else if (it.v === 'share') shareLast();
    else if (it.v === 'ai') { if (!LS.get('hm_ai', false)) return consentAI(() => { st.mode = 'ai'; render(); sendAI(caseText()); }); st.mode = 'ai'; render(); sendAI(caseText()); }
  });
}
async function askNextAfterMore() {
  const q = nextQ();
  if (q && st.qn < 14) { st.step = 'q'; return askNext(); }
  askExtra();
}
function caseText() {
  const L = { en: 'Please review my case and explain the best remedy.', te: 'నా కేసును పరిశీలించి సరైన మందును వివరించండి.', hi: 'कृपया मेरा केस देखकर सबसे सही दवा समझाइए।' };
  return L[lang];
}
function resultHTML(res) {
  const rem = res.ids.map(id => REMEDIES.find(r => r.id === id)).filter(Boolean);
  if (!rem.length) return `<p>${esc(tr(U.noRemedy))}</p>`;
  const nP = (res.pat === 'child' || res.pat === 'infant') ? 2 : 4;
  const doseT = res.dur === 'chronic' ? U.doseC : res.dur === 'week' ? U.doseW : U.doseH;
  let h = `<h3>${esc(tr(U.resTitle))}</h3>`;
  rem.forEach((r, i) => {
    const cov = res.cov[i] || [], pct = Math.round(100 * cov.length / Math.max(1, res.n));
    h += `<div class="rem${i === 0 ? ' best' : ''}"><div class="rh"><span class="rk">${i + 1}</span><div><b>${esc(remName(r))}</b>${lang !== 'en' ? ` <small>(${esc(r.s)})</small>` : ''}<div class="lat">${esc(r.n)}</div></div></div>
      <div class="bar"><i style="width:${pct}%"></i></div><div class="cv">${esc(fmt(tr(U.covers), { a: cov.length, b: res.n }))}</div>
      <p class="why"><b>${esc(tr(U.why))}</b>${esc(cov.filter(t => !COMPLAINTS.includes(t)).map(t => tr(tagML(t))).join(' · ') || cov.map(t => tr(tagML(t))).join(' · '))}</p>
      <p class="key">${esc(tr(r.k))}</p>
      <div class="dose">💊 ${md(fmt(tr(doseT), { r: r.s, n: nP }))}</div></div>`;
  });
  h += `<details open><summary>${esc(tr(U.rulesH))}</summary>${md(tr(U.rules))}</details>`;
  const tips = res.comp.filter(c => TIPS[c]);
  if (tips.length) h += `<details><summary>${esc(tr(U.tipsH))}</summary><ul>${tips.map(c => `<li><b>${esc(tr(tagML(c)))}:</b> ${esc(tr(TIPS[c]))}</li>`).join('')}</ul></details>`;
  h += `<details><summary>${esc(tr(U.caseH))}</summary><p>${esc(res.tags.map(t => tr(tagML(t))).join(' · '))}</p></details>`;
  if (res.pat === 'preg') h += `<p class="warn">${esc(tr(U.pregWarn))}</p>`;
  if (res.pat === 'infant') h += `<p class="warn">${esc(tr(U.infantWarn))}</p>`;
  h += `<p class="disc">⚠️ ${esc(tr(U.disclaimer))}</p>`;
  return h;
}

/* ───────────── free text input ───────────── */
async function onSend() {
  const inp = $('#inp'), s = inp.value.trim(); if (!s) return;
  inp.value = ''; autosize();
  const flags = redFlags(s);
  if (st.mode === 'ai') {
    if (flags.length) { me(s); emergency(flags.map(rfML), null); return sendAI(s, null, true); }
    return sendAI(s);
  }
  me(s);
  if (flags.length) {
    const cont = chips ? (ch => () => { chips = ch; renderChips(); })(chips) : null;
    return emergency(flags.map(rfML), cont || (() => {}));
  }
  const tags = parseText(s).filter(t => TAGS[t]);
  const isQ = /\?|\b(what|why|how|when|which|can|should|is it|dose|side effect|safe)\b|ఏమిటి|ఎందుకు|ఎలా|ఎప్పుడు|ఎంత|ఏది|వాడవచ్చా|చెప్పండి|ఉందా|కదా|क्या|क्यों|कैसे|कब|कितन|कौन|बताइए|सकते/i.test(s);
  if (aiURL() && (isQ || !tags.length)) {
    tags.forEach(t => addTag(t));
    const back = chips ? (ch => () => { chips = ch; renderChips(); })(chips) : null;
    await botSay(U.offlineQ);
    return setChips([{ ml: U.askThisAI, v: 'ai', cls: 'go' }, { ml: U.keepGoing, v: 'stay' }], ([it]) => {
      if (it.v === 'stay') { chips = null; renderChips(); if (back) return back(); return st.step === 'complaint' || st.step === 'patient' ? askComplaint() : st.step === 'q' ? askNext() : st.step === 'result' ? resultChips() : askExtra(); }
      const go = () => { st.mode = 'ai'; if (!st.patient) st.patient = 'adult'; render(); sendAI(s, null, true); };
      LS.get('hm_ai', false) ? go() : consentAI(go);
    });
  }
  if (st.step === 'patient') {
    tags.forEach(t => addTag(t));
    if (!st.patient) { st.patient = 'adult'; chips = null; renderChips(); }
    return st.complaints.length ? askRed() : askComplaint();
  }
  if (st.step === 'complaint') {
    tags.forEach(t => addTag(t));
    if (!st.complaints.length) return botSay(U.notUnderstood);
    await botSay(mlJoin([U.noted, ...[]]).map((p, i) => p + Object.keys(st.tags).map(t => tagML(t)[i]).join(', ')));
    chips = null; return askRed();
  }
  tags.forEach(t => addTag(t));
  if (tags.length) await botSay([0, 1, 2].map(i => U.noted[i] + tags.map(t => tagML(t)[i]).join(', ')));
  else if (st.step === 'q' || st.step === 'extra') await botSay(U.notUnderstood);
  if (st.step === 'q') { chips = null; return askNext(); }
  if (st.step === 'result') return showResult();
  if (st.step === 'extra') return;
}

/* ───────────── AI doctor ───────────── */
let aiBusy = false;
function histForAI() {
  return st.msgs.filter(m => !m.em && !m.note).slice(-17, -1).map(m => ({
    r: m.f === 'me' ? 'me' : 'bot',
    t: m.res ? 'Offline engine suggested: ' + m.res.ids.map(id => REMEDIES.find(r => r.id === id)?.s).join(', ') : (m.ml ? m.ml[0] : m.txt)
  }));
}
function engineText() {
  if (!st.complaints.length && Object.keys(st.tags).length < 2) return '';
  return scoreAll().filter(x => x.s > 0).slice(0, 5).map((x, i) =>
    `${i + 1}. ${x.r.n} (score ${x.s.toFixed(1)}; matches: ${x.cov.map(t => TAGS[t][0]).join(', ')}) – ${x.r.k[0]}`).join('\n');
}
async function sendAI(text, files, noEcho, tries = 0) {
  if (aiBusy) return; aiBusy = true;
  chips = null; renderChips();
  if (!noEcho) { if (files && files.length) me(tr(U.reportMsg) + files.map(f => f.name).join(', ') + (text ? '\n' + text : '')); else me(text); }
  parseText(text || '').forEach(t => addTag(t));
  st.step = 'ai';
  typing(true, files && files.length ? U.reading : U.thinking);
  const P = { adult: 'adult', child: 'child 1–12 years', infant: 'infant under 1 year', elder: 'elderly 60+', preg: 'pregnant woman' };
  const body = {
    app: 'homeo', lang, q: text || '', patient: P[st.patient] || '', profile: profileText(st.pid && People.get(st.pid)), prev: st.prev || '', today: new Date().toDateString(),
    ctx: Object.keys(st.tags).map(t => TAGS[t][0]).join('; ') + (st.dur ? `; duration: ${st.dur}` : ''),
    engine: engineText(), tagList: Object.keys(TAGS).join(','), hist: histForAI(),
    files: (files || []).map(f => ({ mime: f.mime, data: f.data }))
  };
  let d = null;
  try {
    const r = await fetch(aiURL(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(files && files.length ? 100000 : 75000) });
    d = await r.json();
    if (!r.ok || !d.reply) throw new Error(d.error || 'bad');
  } catch (e) {
    typing(false); aiBusy = false;
    if (d && d.error === 'too_big') { bot(U.tooBig); return aiChips([]); }
    if (navigator.onLine !== false) {
      // free Gemini tier gives short "busy" bursts: wait and retry once by itself, then let the user choose
      if (tries < 1) { typing(true, U.thinking); await wait(6000); typing(false); return sendAI(text, files, true, tries + 1); }
      bot(U.aiBusy, { note: 1 });
      return setChips([{ ml: U.retryAI, v: 'r', cls: 'go' }, { ml: U.goOffline, v: 'o' }], ([it]) => {
        if (it.v === 'r') return sendAI(text, files, true, 0);
        me(U.goOffline); goOfflineNow(files);
      });
    }
    return goOfflineNow(files);
  }
  typing(false); aiBusy = false;
  (d.tags || []).forEach(t => addTag(t));
  push({ f: 'bot', txt: d.reply, ai: 1 });
  if (d.stage === 'emergency') emergency([], null);
  if (d.stage === 'advice' || d.stage === 'report') saveConsult();
  aiChips(d.options || []);
}
function goOfflineNow(files) {
  bot(U.aiFail); st.mode = 'offline'; render();
  if (files && files.length) bot(U.reportOffline);
  if (!st.patient) st.patient = 'adult';
  // keep what the AI already learned: skip the red-flag/duration steps if the case is under way
  if (st.complaints.length && Object.keys(st.tags).length > 2) { st.dur = st.dur || 'days'; st.step = 'q'; return askNext(); }
  return st.complaints.length ? (st.dur ? (st.step = 'q', askNext()) : askRed()) : askComplaint();
}
function aiChips(opts) {
  const items = opts.map(o => ({ txt: o }));
  items.push({ ml: U.newC, v: 'new', cls: 'ghost' });
  setChips(items, ([it]) => it.v === 'new' ? start() : sendAI(it.txt));
}
function consentAI(then) {
  modal(tr(U.title) + ' ✨', md(tr(U.aiConsent)), [[tr(U.cancel), null], [tr(U.agree), () => { LS.set('hm_ai', true); then && then(); }]]);
}
function toggleAI() {
  const home = inHome();
  if (st.mode === 'ai') { LS.set('hm_ai', false); if (home) { st.mode = 'offline'; return render(); } return start(U.aiOffNote); }
  consentAI(() => { if (home) { st.mode = 'ai'; return render(); } start(U.aiOnNote); });
}

/* ───────────── reports ───────────── */
function readFile(f) {
  return new Promise((res, rej) => {
    if (f.type.startsWith('image/')) {
      const img = new Image(), url = URL.createObjectURL(f);
      img.onload = () => {
        const k = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        res({ name: f.name, mime: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.85).split(',')[1] });
      };
      img.onerror = rej; img.src = url; return;
    }
    const fr = new FileReader();
    fr.onload = () => res({ name: f.name, mime: f.type || 'application/pdf', data: String(fr.result).split(',')[1] });
    fr.onerror = rej; fr.readAsDataURL(f);
  });
}
async function onFiles(list) {
  const fs = [...list].slice(0, 3); $('#file').value = '';
  if (!fs.length) return;
  if (inHome()) { const p = People.active(); if (!p) return openPerson(null, () => onFiles(fs)); beginFor(p); }
  if (st.mode !== 'ai') {
    bot(U.reportOffline);
    return setChips([{ ml: U.turnOnAI, v: 'ai', cls: 'go' }], () => consentAI(() => start(U.aiOnNote)));
  }
  if (fs.some(f => f.size > 10e6 && !f.type.startsWith('image/'))) return bot(U.tooBig);
  if (!st.patient) { st.patient = 'adult'; }
  const files = await Promise.all(fs.map(readFile));
  const text = $('#inp').value.trim(); $('#inp').value = '';
  sendAI(text, files);
}

/* ───────────── voice ───────────── */
let rec = null;
function mic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return bot(U.micNA);
  if (rec) { rec.stop(); return; }
  rec = new SR(); rec.lang = { te: 'te-IN', hi: 'hi-IN', en: 'en-IN' }[lang]; rec.interimResults = true;
  const base = $('#inp').value ? $('#inp').value + ' ' : '';
  rec.onresult = e => { $('#inp').value = base + [...e.results].map(r => r[0].transcript).join(''); autosize(); };
  rec.onend = () => { rec = null; $('#micBtn').classList.remove('rec'); if ($('#inp').value.trim()) onSend(); };
  rec.onerror = () => { rec = null; $('#micBtn').classList.remove('rec'); };
  $('#micBtn').classList.add('rec'); rec.start();
}
let speakOn = LS.get('hm_speak', false);
function speak(t) {
  if (!speakOn || !t || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const clean = t.replace(/[*#_`>]/g, '').replace(/\s+/g, ' ').slice(0, 900);
  const u = new SpeechSynthesisUtterance(clean); u.lang = { te: 'te-IN', hi: 'hi-IN', en: 'en-IN' }[lang];
  const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith(u.lang.slice(0, 2))); if (v) u.voice = v;
  u.rate = 0.95; speechSynthesis.speak(u);
}
function toggleSpeak() { speakOn = !speakOn; LS.set('hm_speak', speakOn); $('#spkBtn').textContent = speakOn ? '🔊' : '🔈'; if (!speakOn && window.speechSynthesis) speechSynthesis.cancel(); }

/* ───────────── history / share ───────────── */
function plainMsgs(msgs) {
  return msgs.filter(m => !m.note).map(m => {
    if (m.res) return { f: 'bot', res: m.res };
    if (m.em) return { f: 'bot', em: m.em };
    return { f: m.f, ml: m.ml, txt: m.txt, ai: m.ai };
  });
}
function saveConsult() {
  const H = LS.get('hm_hist', []);
  const title = st.complaints.map(c => tagML(c));
  const first = st.msgs.find(m => m.f === 'me' && m.txt), ft = first ? first.txt.slice(0, 40) : null;
  const rec = { id: st.id, pid: st.pid, d: new Date().toISOString(), title: title.length ? mlJoin(title) : ft ? [ft, ft, ft] : null, msgs: plainMsgs(st.msgs).slice(-60) };
  const i = H.findIndex(h => h.id === st.id); if (i >= 0) H[i] = rec; else H.unshift(rec);
  LS.set('hm_hist', H.slice(0, 60));
  try { saveCase(); } catch (e) { }
}
function showHistory() {
  const p = People.active(), all = LS.get('hm_hist', []);
  const H = p ? all.filter(h => !h.pid || h.pid === p.id) : all;
  const list = H.length ? H.map((h, i) => `<button class="hi" data-i="${i}"><b>${esc(h.title ? tr(h.title) : '✨ AI')}</b><small>${new Date(h.d).toLocaleString(lang === 'en' ? 'en-IN' : lang + '-IN')}</small></button>`).join('') : `<p>${esc(tr(U.noHistory))}</p>`;
  const m = modal(tr(U.history) + (p ? ' · ' + p.name : ''), `<div class="hlist">${list}</div>`, [[tr(U.close), null]].concat(H.length ? [[tr(U.del), () => LS.set('hm_hist', all.filter(h => !H.includes(h)))]] : []));
  m.querySelectorAll('.hi').forEach(b => b.onclick = () => {
    const h = H[+b.dataset.i];
    m.querySelector('.mbody').innerHTML = `<div class="hview">${h.msgs.map(x => `<div class="msg ${x.f === 'me' ? 'me' : 'bot'}${x.res ? ' wide' : ''}">${msgHTML(x)}</div>`).join('')}</div>`;
  });
}
async function shareLast() {
  const last = [...st.msgs].reverse().find(m => m.res || m.ai);
  let text = tr(U.title) + '\n\n';
  if (last && last.res) {
    text += last.res.ids.map((id, i) => { const r = REMEDIES.find(x => x.id === id); return `${i + 1}. ${r.s} 30C – ${tr(r.k)}`; }).join('\n\n');
  } else if (last) text += last.txt.replace(/[*#]/g, '');
  text += '\n\n⚠️ ' + tr(U.disclaimer);
  try { if (navigator.share) await navigator.share({ title: tr(U.title), text }); else { await navigator.clipboard.writeText(text); } } catch (e) {}
}

/* ───────────── modal ───────────── */
function modal(title, html, buttons) {
  const w = document.createElement('div'); w.className = 'modal';
  w.innerHTML = `<div class="mbox"><h3>${esc(title)}</h3><div class="mbody">${html}</div><div class="mbtns"></div></div>`;
  const bb = w.querySelector('.mbtns');
  buttons.forEach(([label, fn], i) => {
    const b = document.createElement('button'); b.textContent = label; if (i === buttons.length - 1) b.className = 'pri';
    b.onclick = () => { w.remove(); fn && fn(); }; bb.appendChild(b);
  });
  document.body.appendChild(w); return w;
}

/* ───────────── boot ───────────── */
function autosize() { const t = $('#inp'); t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; }
function setLang(l) { lang = l; LS.set('hm_lang', l); render(); }
window.addEventListener('DOMContentLoaded', () => {
  $('#send').onclick = onSend;
  $('#inp').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSend(); } });
  $('#inp').addEventListener('input', autosize);
  $('#attach').onclick = () => $('#file').click();
  $('#file').onchange = e => onFiles(e.target.files);
  $('#micBtn').onclick = mic;
  $('#spkBtn').onclick = toggleSpeak; $('#spkBtn').textContent = speakOn ? '🔊' : '🔈';
  $('#aiBtn').onclick = toggleAI;
  $('#homeBtn').onclick = () => { if (window.speechSynthesis) speechSynthesis.cancel(); showHome(true); render(); };
  $('#hStart').onclick = () => start();
  $('#hAI').onclick = () => consentAI(() => { st.mode = 'ai'; render(); });
  $('#hHist').onclick = showHistory;
  $('#hReport').onclick = () => aiOn() ? $('#file').click() : consentAI(() => { st.mode = 'ai'; render(); $('#file').click(); });
  document.querySelectorAll('#langs button').forEach(b => b.onclick = () => setLang(b.dataset.l));
  fresh(); showHome(true); render();
  if (!LS.get('hm_disc', false)) modal(tr(U.discTitle), `<p>⚠️ ${esc(tr(U.disclaimer))}</p><p>${esc(tr(U.emergency)).replace(/\*\*/g, '')}</p>`, [[tr(U.iUnderstand), () => LS.set('hm_disc', true)]]);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
});
