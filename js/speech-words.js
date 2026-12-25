/* ═══════════════════════════════════════════════════════════════ */
/* ENTOPIC — SPEECH WORDS (v1.14.0)                                 */
/*                                                                  */
/* The words voice typing has to understand: Hindi, Bengali and     */
/* Assamese, and how patients describe eye symptoms in everyday     */
/* language. Data and small readers only; js/speech.js records,     */
/* js/smart-intake.js writes the history up and draws the card.     */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

/* Hindi, Bengali and Assamese (v1.14.0). speechGist() turns common eye-history words said in
   these languages (own script, or Roman letters from an English recogniser) into rough English for
   the offline organiser and puts a "no" said after a word in front of it. What was said is kept as
   said; the AI organiser reads the languages and dialects directly. "*" marks a stem that takes
   endings (চোখে, চকুত, आँखों). To be checked by a clinician who speaks each language. */
var GIST_PHRASES = [
  ["no known allergies.", "कोई एलर्जी नहीं*|कोई एलर्जी नही|एलर्जी नहीं है|कोनो एलर्जी नहीं|কোনো অ্যালার্জি নেই|কোনো এলার্জি নেই|অ্যালার্জি নেই|এলার্জি নেই|কোনো এলাৰ্জি নাই|এলাৰ্জি নাই|koi allergy nahi"], ["taking", "ले रहे हैं|ले रही हैं|ले रहा हूँ|ले रहे हैं|ले रहे|ले रही|ले रहा|खा रहे हैं|खा रही हैं|खा रहे|खा रही|খাই আছে|খাই থাকে|le rahe|le rahi"],
  /* How patients put it, before the single words below take their parts. */
  ["can't see at night.", "रात को कम दिख*|रात में कम दिख*|रात में नहीं दिख*|রাতে কম দেখ*|রাতে দেখতে পাই না|ৰাতি কম দেখ*|ৰাতি দেখা নাপাওঁ|raat ko kam dikh*"], ["night blindness", "रतौंधी*|রাতকানা*|ৰাতিকণা*|ratondhi"],
  ["difficulty reading.", "पढ़ नहीं पा*|पढ़ने में दिक्कत*|पढ़ने में परेशानी*|পড়তে পারি না|পড়তে অসুবিধা*|পঢ়িব নোৱাৰ*|পঢ়োঁতে অসুবিধা*|padh nahi pa*"],
  ["photophobia", "रोशनी बर्दाश्त नहीं*|रोशनी से चुभ*|धूप में चुभ*|আলো সহ্য হয় না|আলো সহ্য করতে পারি না|রোদে তাকাতে পারি না|পোহৰ সহ্য কৰিব নোৱাৰ*|পোহৰ সহিব নোৱাৰ*|ৰ'দলৈ চাব নোৱাৰ*"],
  ["eyelid drooping", "पलक गिर*|पलक झुक*|चोख की पलक गिर*|চোখের পাতা পড়ে*|চোখের পাতা ঝুলে*|চকুৰ পতা পৰি*|চকুৰ পতা ওলমি*"], ["eye bulging", "आँख बाहर*|आंख बाहर*|চোখ ঠেলে*|চোখ বেরিয়ে*|চকু ওলাই আহি*"],
  ["eyes stuck together in the morning", "आँख चिपक*|आंख चिपक*|সকালে চোখ জোড়া লেগে*|চোখ জোড়া লেগে*|চকু লাগি ধৰে*|চকু জাপ খাই*"], ["cobwebs", "मकड़ी का जाला|जाला*|মাকড়সার জাল*|মকৰাৰ জাল*|জালি*|jaala"],
  ["headache", "सिर दर्द*|सर दर्द*|सिरदर्द*|মাথা ব্যথা*|মাথাব্যথা*|মাথা ধর*|মূৰ বিষ*|মূৰৰ বিষ*|sir dard|sar dard|matha byatha|matha betha|mur bix|mur bikh"], ["photophobia", "रोशनी बर्दाश्त नहीं*|रोशनी से चुभ*|আলো সহ্য হয় না|আলো সহ্য করতে পারি না|পোহৰ সহ্য কৰিব নোৱাৰ*|পোহৰ সহিব নোৱাৰ*"], ["vision less.", "कम दिख*|কম দেখ*|কম দেখা*"], ["2 years", "দুবছৰ*|দুবছর*"],
  ["double vision", "दो दो दिख*|दोहरा दिख*|ডবল দেখ*|দুটো দেখ*|দুটা দেখ*|দুটাকৈ দেখ*|do do dikh*"], ["watering", "पानी आ*|पानी गिर*|জল পড়*|জল পরে|পানী ওল*|পানী পৰ*|চকুপানী*|pani aa*|jol pore|jol pora"], ["flashes of light", "बिजली जैसी चमक*|আলোর ঝলক*|পোহৰ জিলিক*"], ["dark spots", "काले धब्बे|কালো দাগ|ক'লা দাগ|kale dhabbe"], ["right eye", "dan chokh|dayi aankh|dahini aankh"],
  ["left eye", "bam chokh|bayi aankh|baayi aankh"], ["both eyes", "dui chokh|duto chokh|dono aankh|dono aankhon"], ["gradually", "धीरे धीरे|धीरे-धीरे|ধীরে ধীরে|আস্তে আস্তে|লাহে লাহে|লাহে-লাহে|dhire dhire|aste aste|lahe lahe"], ["blood pressure", "ब्लड प्रेशर*|ब्लडप्रेशर*"], ["getting worse", "बढ़ रहा*|बढ़ता जा*|বাড়ছে|বাঢ়িছে|বাঢ়ি গৈছে"]
];
var GIST_WORDS = [
  ["smoky", "धुआँ*|धुंआ*|धुआं*|धुंध*|ধোঁয়া*|কুয়াশা*|ধোঁৱা*|কুঁৱলী*|dhuan|dhua|dhundh"], ["curtain", "परदा*|पर्दा*|পর্দা*|পৰ্দা*|parda"],
  ["lightning", "बिजली*|বিজলি*|বিজুলী*|bijli"], ["burning", "जलन*|জ্বালা*|জ্বলে*|জ্বলছে|জ্বলা*|জ্বলি*|jalan"], ["gritty", "किरकिर*|খচখচ*|কিচকিচ*|কৰকৰ*|বালি|kirkiri"],
  ["eye strain", "भारीपन*|थकान*|ক্লান্ত*|ভারী|গধুৰ*|ভাগৰ*"], ["lines bent", "टेढ़ा*|टेढ़ी*|টেঢ়া*|বাঁকা*|বেঁকা*"], ["squint", "भेंगा*|টেরা*|ট্যারা*|টেৰা*|bhenga*"],
  ["stye", "गुहेरी*|बिलनी*|অঞ্জনি*|আঞ্জনি*|guheri"], ["double", "डबल|ডবল"], ["far", "दूर*|দূরে*|দূরের*|দূৰৰ*|দূৰত*"], ["near", "पास*|কাছে*|কাছের*|ওচৰৰ*|ওচৰত*"],
  ["age", "उम्र*|आयु*|বয়স*|বয়স*|বয়স*"], ["light", "रोशनी*|উজ্জ্বল|আলো*|পোহৰ*|roshni"],
  ["eye", "आँख*|आंख*|नेत्र*|চোখ*|চক্ষু*|চকু*|aankh*|ankh*|chokh*|soku*|chaku*"], ["pain", "दर्द*|ব্যথা*|ব্যাথা*|বেথা*|বিষ*|dard|byatha|betha|bix|bikh"], ["blurred", "धुंधला*|धुँधला*|ঝাপসা*|অস্পষ্ট*|ধূসৰ*|dhundhla|dhundla|jhapsa"], ["redness", "लाल*|लाली|লাল*|ৰঙা*|laal|lal|ronga"], ["itching", "खुजली*|खुजला*|চুলকা*|খজুৱতি*|খজুৱা*|khujli|chulkani"],
  ["discharge", "कीचड़*|कीच|পিঁচুটি*|পিচুটি*|kichad|pichuti"], ["swelling", "सूजन*|सूज*|ফোলা*|ফুলে*|ফুলি*|ফুলা*|sujan|fola"], ["floaters", "मच्छर*|मक्खी*|মাছি*|মশা*|মহ|machhar"], ["flashes", "चमक*|ঝিলিক*|জিলিক*|chamak"], ["see.", "दिख*|দেখ*|dikh*"], ["sudden", "अचानक|एकदम|হঠাৎ*|হঠাতে|achanak|hothat"], ["right", "दाहिन*|दाईं|दायीं|दाएं|दाएँ|दायाँ|दायें|ডান*|সোঁ*|dayi|dayin|dahini|daye"],
  ["left", "बाईं|बायीं|बाएं|बाएँ|बायाँ|बायें|বাম*|বাঁ|বাওঁ*|bayi|baayi|baye"], ["both", "दोनों|দুয়োটা*|দুয়োখন*|দুয়ো|dono"], ["days", "दिन*|দিন*|din"], ["weeks", "हफ्त*|हफ़्त*|सप्ताह*|সপ্তাহ*|হপ্তা*|hafte|hafta"], ["months", "महीन*|মাস*|মাহ*|mahine|mahina"], ["years", "साल*|वर्ष*|বছর*|বছৰ*|বৎসৰ*|saal|bochor"], ["hours", "घंटे*|घंटा*|ঘণ্টা*|ghante"], ["yesterday", "कल|গতকাল|কাল|কালি|kal"],
  ["from", "से|থেকে|ধরে|পৰা|ধৰি|se|theke|dhore"], ["no.", "नहीं|नही|ना|न|না|নেই|নাই|নহয়|নোহোৱা|নাপায়|nahi|nahin|nai|nei"], ["yes", "हाँ|हां|জী|হ্যাঁ|হাঁ|haan|ha"], ["diabetes", "शुगर*|मधुमेह*|डायबिटीज*|सुगर*|সুগার*|ডায়াবেটিস*|ডায়াবেটিক*|বহুমূত্র*|চুগাৰ*|ডায়েবেটিছ*|মধুমেহ*"], ["blood pressure", "बीपी|रक्तचाप*|প্রেশার*|প্রেসার*|বিপি|রক্তচাপ*|প্ৰেছাৰ*|প্রেছার*|ৰক্তচাপ*"],
  ["thyroid", "थायराइड*|থাইরয়েড*|থাইৰইড*"], ["asthma", "दमा|অ্যাজমা*|হাঁপানি*|হাঁপানী*"], ["glasses", "चश्म*|চশম*|চছম*|chashma|choshma"], ["surgery", "ऑपरेशन*|आपरेशन*|অপারেশন*|অপাৰেচন*"], ["cataract", "मोतियाबिंद*|ছানি*"], ["glaucoma", "ग्लूकोमा*|গ্লুকোমা*|কালা মোতিয়া"], ["medicine", "दवा*|दवाई*|गोली*|ওষুধ*|ঔষধ*|দৰব*|টেবলেট*|ট্যাবলেট*|dawai|dawa|goli|oshudh"],
  ["drops", "ड्रॉप*|बूंद*|ড্রপ*"], ["allergy", "एलर्जी*|অ্যালার্জি*|এলার্জি*|এলাৰ্জি*"], ["father", "पिता*|पापा|बाबूजी|बाप|বাবা*|পিতা*|দেউতা*|papa|baba|deuta"], ["mother", "माँ|मां|माता*|मम्मी|মা|মায়ের|আই|মাক|maa|ma"], ["brother", "भाई*|ভাই*|ককাই*|bhai"], ["sister", "बहन*|বোন*|ভনী*|বাইদেউ*|behen"], ["family", "परिवार*|পরিবার*|পৰিয়াল*|parivar"],
  ["smoking", "सिगरेट*|बीड़ी*|धूम्रपान*|সিগারেট*|বিড়ি*|ধূমপান*|চিগাৰেট*|bidi"], ["alcohol", "शराब*|দারু*|মদ|sharab|daru"], ["work", "नौकरी*|काम|চাকরি*|কাজ*|চাকৰি*|কাম|naukri|kaam"], ["and", "और|आর|আর|এবং|আৰু|aur|ar|aru"], ["but", "लेकिन|पर|কিন্তু|lekin|kintu"],
  [".", "ওলাইছে|ওলায়|পড়ছে|পড়ে|লাগে|লাগছে|লাগিছে|है|हैं|था|थी|थे|हूँ|होता|होती|हुआ|हुई|गया|गई|আছে|ছিল|আছিল|হচ্ছে|হৈছে|হয়েছে|hai|hain|tha|thi"], ["wear", "পিন্ধ*|পরি|pindho"], ["taking", "लेता|लेती|लेते|खाता|खाती|खाते|খাই|খাচ্ছি|খাচ্ছেন|খাচ্ছে|খান|নিচ্ছেন|খাওঁ|খাইছোঁ|খাও|leta|leti|lete|khata"], ["", "জাতীয়|মতো|মত|মতন|যেন|কিছু|কিছুমান|जैसे|जैसा|जैसी|mein|raha|rahi|rahe|jaise|हो|रहा|रही|रहे|में|मे|को|का|की|के|ने|मेरी|मेरा|मेरे|मुझे|मैं|আমার|আমি|আমাৰ|মোৰ|মই|মোক|mera|meri|mere|mujhe|amar|ami|mor|moi"]
];
var GIST_NUM = { "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पाँच": 5, "पांच": 5, "छह": 6, "छः": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10, "बारह": 12, "पंद्रह": 15, "बीस": 20,
  "এক": 1, "দুই": 2, "দু": 2, "তিন": 3, "তিনি": 3, "চার": 4, "চাৰি": 4, "পাঁচ": 5, "ছয়": 6, "সাত": 7, "আট": 8, "আঠ": 8, "নয়": 9, "ন": 9, "দশ": 10, "দহ": 10, "বিশ": 20, "কুৰি": 20,
  ek: 1, do: 2, teen: 3, char: 4, paanch: 5, panch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10, dui: 2, tin: 3, pach: 5, dosh: 10 };
var _gistTab = null;
function _gistTable() {
  if (_gistTab) return _gistTab;
  var exact = {}, stems = [];
  GIST_WORDS.forEach(function (e) { e[1].split("|").forEach(function (w) {
    if (/\*$/.test(w)) stems.push([w.slice(0, -1), e[0]]); else if (!(w in exact)) exact[w] = e[0];
  }); });
  stems.sort(function (a, b) { return b[0].length - a[0].length; });
  var ph = [];
  GIST_PHRASES.forEach(function (e) { e[1].split("|").forEach(function (w) {
    var star = /\*$/.test(w), b = w.replace(/\*$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "[\\s-]+");
    ph.push([new RegExp("(^|[\\s,.;।?!])" + b + (star ? "[\\u0900-\\u09FFa-z]*" : "") + "(?=$|[\\s,.;।?!])", "gi"), e[0]]);
  }); });
  return (_gistTab = { exact: exact, stems: stems, ph: ph });
}
/* Rough English, and how many of the words were read from the three languages. */
function speechGistInfo(text) {
  var t = String(text || "").normalize ? String(text || "").normalize("NFC") : String(text || "");
  t = t.replace(/[\u200c\u200d]/g, "").replace(/[\u0966-\u096f]/g, function (d) { return d.charCodeAt(0) - 0x966; })
    .replace(/[\u09e6-\u09ef]/g, function (d) { return d.charCodeAt(0) - 0x9e6; });
  var tab = _gistTable(), hits = 0;
  tab.ph.forEach(function (p) { t = t.replace(p[0], function (m, pre) { hits++; return pre + " " + p[1] + " "; }); });
  var units = /^(?:days|weeks|months|years|hours)$/;
  var toks = t.split(/(\s+|[,.;।?!])/), out = [];
  toks.forEach(function (w) {
    if (!w || /^\s+$/.test(w)) { out.push(w); return; }
    var lw = w.toLowerCase(), en = null, indic = /[\u0900-\u09ff]/.test(w);
    if (Object.prototype.hasOwnProperty.call(tab.exact, lw)) en = tab.exact[lw];
    else for (var i = 0; i < tab.stems.length; i++) {
      var st = tab.stems[i][0];
      if (lw.indexOf(st) === 0 && (indic || lw === st || /[\u0900-\u09ff]/.test(st))) { en = tab.stems[i][1]; break; }
    }
    if (w === "।") { out.push("."); return; }
    var cu = indic && en === null && /^(দু|দুই|তিন|তিনি|চার|চাৰি|পাঁচ|সাত|আট|আঠ|দশ|দহ|এক)(দিন|সপ্তাহ|মাস|মাহ|বছর|বছৰ|ঘণ্টা)/.exec(w);
    if (cu) en = GIST_NUM[cu[1] === "দু" ? "দুই" : cu[1]] + " " + ({ "দিন": "days", "সপ্তাহ": "weeks", "মাস": "months", "মাহ": "months", "ঘণ্টা": "hours" }[cu[2]] || "years");
    /* A verb that ends a clause in Bengali or Assamese (উড়ছে, আহিছে, দেখোঁ). */
    if (indic && en === null && /[\u0980-\u09ff](?:ছে|ছি|ছেন|ছিল|ইছে|িছে|োঁ|লাম)$/.test(w)) { out.push(" . "); hits++; return; }
    if (en === null) { out.push(w); return; }
    if (indic || lw.length > 3 || hits) hits++;
    out.push(en);
  });
  /* "दो दिन से" / "দুই দিন ধরে": the number before a unit, and "for". */
  for (var i = 0; i < out.length; i++) {
    if (!units.test(out[i])) continue;
    for (var j = i - 1; j >= 0 && /^\s*$/.test(out[j]); j--) {}
    if (j >= 0 && Object.prototype.hasOwnProperty.call(GIST_NUM, String(out[j]).toLowerCase())) out[j] = String(GIST_NUM[String(out[j]).toLowerCase()]);
  }
  var g = out.join("").replace(/\byesterday\s+from\b/gi, "since yesterday")
    .replace(/\b(\d+\s+(?:days|weeks|months|years|hours))\s+from\b/gi, "for $1");
  if (!hits) return { text: String(text || ""), hits: 0 };
  /* Said in Hindi, Bengali or Assamese order: "pain no" is "no pain", "metformin taking" is
     "taking metformin", "8 years sugar" is "sugar for 8 years", "father glaucoma" is "father has glaucoma". */
  var cl = g.replace(/\bboth eye\b/gi, "both eyes").split(/[,.;?!]+|\s+(?:and|but)\s+/), keep = [];
  cl.forEach(function (c) {
    var t = c.replace(/\s{2,}/g, " ").trim(), m;
    if (!t) return;
    if (/^(?:no|yes)$/i.test(t)) { if (keep.length && /^no$/i.test(t)) keep[keep.length - 1] = "no " + keep[keep.length - 1].replace(/^no\s+/i, ""); return; }
    if (/\S\s+no\b/i.test(t)) t = "no " + t.replace(/\bno\b/gi, " ").replace(/\s{2,}/g, " ").trim();
    if (/^(?:for|since) \d+ \w+$/i.test(t) && keep.length) { keep[keep.length - 1] += " " + t; return; }
    if ((m = /^((?:for|since) \d+ (?:days|weeks|months|years|hours))\s+(\S.*)$/i.exec(t))) t = m[2] + " " + m[1];
    if ((m = /^(\S.*?)\s+(taking|wear)(\s+(?:for|since) \d+ \w+)?\s*$/i.exec(t))) t = (m[2].toLowerCase() === "wear" ? "wears " : "taking ") + m[1] + (m[3] || "");
    t = t.replace(/^(no\s+)?(father|mother|brother|sister)\s+(?!has|had|is|was)(\S.*)$/i, function (x, n, r, y) { return r + (n ? " does not have " : " has ") + y; });
    keep.push(t.replace(/^(right|left) eye\b/i, "in the $1 eye").replace(/^both eyes?\b/i, "in both eyes"));
  });
  g = keep.join(". ").replace(/\b1 (day|week|month|year|hour)s\b/g, "1 $1");
  return { text: g.replace(/\bfrom\b/gi, "since").replace(/\s{2,}/g, " ").replace(/\s+([,.])/g, "$1").trim(), hits: hits };
}
function speechGist(text) { return speechGistInfo(text).text; }
/* Said in one of the three languages, so the box keeps the patient's words. */
function speechIsForeign(text) { return /[\u0900-\u09ff]/.test(String(text || "")) || speechGistInfo(text).hits >= 3; }

/* Said in Hindi, Bengali or Assamese: the box keeps the patient's words
   and gains one line in English, which the engine reads. */
function speechWithEnglish(cc) {
  var base = String(cc || "").replace(/\n\(English\)[^\n]*$/, ""), save = V.cc, h;
  V.cc = base; h = (typeof speechDocNote === "function" ? speechDocNote() : "").split("\n")[0] || ""; V.cc = save;
  if (!/^HPI: /.test(h)) return base;
  h = h.replace(/^HPI: (?:Presents with )?/, "");
  return base + "\n(English) " + h.charAt(0).toUpperCase() + h.slice(1);
}

/* ── Patients' own words (v1.14.0) ──────────────────────────────── */
/* Patients rarely say "floaters" or "photophobia". They say cobwebs,  */
/* smoke, a curtain coming down, the light hurts, the mobile has to be */
/* held far. Each line below turns such words, in English or in the    */
/* rough English speechGist() makes of Hindi, Bengali and Assamese,    */
/* into the symptom the engine knows. A clinician confirms them; the   */
/* lists are to be widened from real consultations.                   */
var SPEECH_LAY = [
  ["floaters", "cobwebs?|spider ?webs?|mosquito(?:e?s)?|\\bflies\\b|insects?|tadpoles?|worms?|(?:hairs?|threads?|strings?|specks?|dots?|spots?|black things?|something)\\s+(?:are\\s+|is\\s+|keep\\s+)?(?:floating|moving|flying)|(?:floating|moving|flying)\\s+(?:black\\s+)?(?:dots?|spots?|things?|objects?)"],
  ["flashes", "lightning|sparks?|camera flash(?:es)?|flash(?:es)? of light|flashing lights?|seeing stars|stars? (?:in|before) (?:my |the )?eyes?|light (?:flickers?|flickering|keeps flashing)"],
  ["curtain_vision", "curtain|\\bveil\\b|(?:black|dark|grey) (?:sheet|cloth|wall)|shadow (?:coming|came|falling|moving|is coming) (?:down|up|over|across)|part of (?:my |the )?vision (?:is )?(?:gone|missing|blacked out|dark)"],
  ["peripheral_field_loss", "bump(?:ing|s|ed)? into (?:things|people|objects|doors|walls)|(?:can'?t|cannot|can not|unable to|not able to) see (?:on|to) the sides?"],
  ["vision_hazy", "smok(?:e|y)|\\bfog(?:gy)?\\b|\\bmist(?:y)?\\b|\\bhaz(?:e|y)\\b|cloudy|milky|like a (?:white )?(?:film|layer|glass)"],
  ["halos", "halos?|haloes|rings? (?:around|round) (?:the )?(?:lights?|bulbs?|lamps?)|rainbow (?:colou?rs? )?(?:around|round)|colou?red rings"],
  ["glare", "\\bglare\\b|dazzl\\w*|headlights? (?:bother|hurt|trouble)|oncoming lights?"],
  ["distance_blur", "(?:can'?t|cannot|can not|unable to|not able to) see (?:far|distance|the (?:board|blackboard|tv|bus numbers?|number plates?|road signs?|sign ?boards?))|far(?: away)?(?: things| objects)?\\s+(?:\\w+\\s+)?(?:blurry|blurred|not clear|unclear|smoky)|(?:board|blackboard|tv|bus numbers?|number plates?|sign ?boards?) (?:is |are )?(?:blurry|blurred|not clear|unclear|not visible)"],
  ["difficulty_reading", "(?:can'?t|cannot|can not|unable to|not able to) read|cannot read|unable to read|difficult(?:y)? (?:to |in |with )?read(?:ing)?|trouble reading"],
  ["near_blur", "(?:newspaper|mobile|phone|small print|book|letters|messages?|prices?)\\s+(?:is |are )?(?:blurry|blurred|not clear|unclear|hard to read)|near\\s+(?:\\w+\\s+)?(?:blurry|blurred|not clear)|threading (?:a )?needle"],
  ["holding_far", "(?:hold|keep|holding|keeping|move|moving)\\s+(?:the\\s+|my\\s+)?(?:mobile|phone|book|newspaper|paper)\\s+(?:far|away|at a distance)"],
  ["diplopia", "(?:see|seeing|everything|things)\\s+(?:looks?\\s+)?(?:double|two)\\b|two images|double (?:image|vision)|\\bdouble\\b(?! (?:check|bed|room))"],
  ["distortion", "(?:straight )?lines? (?:look |looks |are |is |appear )?(?:bent|wavy|crooked|curved|broken)|lines bent|wavy|things look bent"],
  ["central_scotoma", "(?:black|dark|grey) (?:spot|patch) in the (?:middle|centre|center)|(?:middle|centre|center) (?:is )?(?:dark|black|missing)"],
  ["night_blindness", "(?:can'?t|cannot|can not|unable to|not able to) see (?:at|in the|during) (?:night|dark)|night blind\\w*|difficult(?:y)? (?:seeing )?at night"],
  ["color_vision_loss", "colou?rs? (?:look |looks |are |seem )?(?:faded|dull|washed out|pale)|(?:can'?t|cannot|can not|unable to|not able to) (?:tell|make out) colou?rs"],
  ["burning", "\\bburn(?:ing|s)?\\b|stinging|chill?(?:i|ie)s? in (?:my |the )?eyes?"],
  ["grittiness", "\\bsand(?:y)?\\b|gritty|\\bgrit\\b|dust (?:in|inside)"],
  ["foreign_body_sensation", "something (?:is )?(?:in|inside|stuck in|fell (?:in|into)) (?:my |the )?eye|pricking|poking|\\bthorn\\b"],
  ["eye_strain", "eyes? (?:feel |are |get |gets )?(?:tired|heavy|strained|exhausted)|\\beye strain\\b|eye fatigue"],
  ["lid_sticking_morning", "(?:eyes?|lids?|eye ?lids?) (?:are |get |gets )?(?:stuck|glued|sticking)(?: together)?|(?:can'?t|cannot|can not|unable to|not able to) open (?:my |the )?eyes? in the morning|eyes stuck together"],
  ["discharge", "\\bgum\\b|\\bpus\\b|sticky (?:stuff|discharge)|dirt (?:in|from|coming from) (?:the |my )?eyes?|\\bmucus\\b|kichad"],
  ["photophobia", "(?:light|sunlight|sun|bright light)\\s+(?:\\w+\\s+)?(?:hurts|bothers|is painful|pains|troubles|pain)|(?:can'?t|cannot|can not|unable to|not able to) (?:bear|tolerate|stand|face|look at) (?:the )?(?:light|sun|sunlight|bright light)|sensitive to light"],
  ["ptosis", "(?:eye ?lid|lid) (?:is )?(?:drooping|falling|coming down|hanging)|eyelid drooping|droopy (?:eye ?)?lid|eye (?:looks |is )?(?:smaller|half closed)"],
  ["proptosis", "eyes? (?:is |are |looks? )?(?:bulging|popping|coming out|protruding|pushed out)|eye bulging"],
  ["manifest_squint", "\\bsquint\\b(?! to)|cross(?:ed)?[- ]eyed?|eye (?:turns?|goes|is turned|turning) (?:in|out|to the side|outward|inward)"],
  ["localized_lid_swelling", "\\bstye\\b|boil (?:on|in) (?:the )?(?:eye ?lid|lid)|lump (?:on|in) (?:the )?(?:eye ?lid|lid)|pimple on (?:the )?(?:eye ?lid|lid)"],
  ["lid_swelling_diffuse", "(?:eye ?lids?|lids?|eyes?) (?:are |is |look |looks )?(?:swollen|puffy|puffed)|\\bswelling\\b|\\bswollen\\b"],
  ["redness", "eyes? (?:is |are |looks? |became |become |turned )?(?:red|pink|bloodshot)|pink eye|bloodshot"],
  ["sudden_vision_loss", "(?:suddenly|all of a sudden) (?:(?:can'?t|cannot|can not|unable to|not able to)|couldn'?t|cannot|could not) see|vision (?:went|became|turned) (?:black|dark|off|completely)|lost (?:my )?(?:vision|sight) suddenly"],
  ["transient_vision_loss", "(?:vision|sight) (?:goes|went) (?:off|black|dark) for (?:a )?(?:few |some )?(?:seconds?|minutes?)|vision comes and goes"],
  ["reduced_vision", "(?:vision|eyesight|sight|eye ?sight)\\s+(?:is |has |got |became |become )*(?:weak|low|less|poor|reduced|decreased|dim|down|going down)|(?:can'?t|cannot|can not|unable to|not able to) see (?:properly|clearly|well)|not (?:able to )?see(?:ing)? (?:clearly|properly)"],
  ["dryness", "\\bdry(?:ness)?\\b"], ["lid_twitching", "(?:eye ?lid|eye|lid) (?:is )?(?:jumping|twitching|fluttering|throbbing)"],
  ["watering", "(?:tears?|water) (?:is |are )?(?:coming|falling|flowing|running)|eyes? (?:are |keep )?(?:watering|wet)"],
  ["headache_near", "head ?ache (?:while|when|after) (?:reading|studying|using (?:the )?(?:mobile|phone|computer|laptop))"],
  ["pain_eye_movement", "pain (?:when|while|on) (?:moving|i move|turning) (?:my |the )?eyes?"], ["vomiting", "vomit\\w*|nause\\w*|throwing up"],
  ["itching_dominant", "\\bitch\\w*|rubbing (?:my |the )?eyes?|khujli"]
];
var SPEECH_LAY_LABEL = { curtain_vision: "a shadow or curtain across vision", peripheral_field_loss: "loss of side vision", vision_hazy: "hazy vision",
  halos: "haloes around lights", glare: "glare", distance_blur: "blurred distance vision", difficulty_reading: "difficulty reading",
  near_blur: "blurred near vision", holding_far: "holding reading material further away", distortion: "distorted vision (metamorphopsia)",
  central_scotoma: "a central dark spot", night_blindness: "difficulty seeing at night", color_vision_loss: "altered colour vision",
  burning: "burning", grittiness: "a gritty sensation", foreign_body_sensation: "foreign body sensation", eye_strain: "eye strain",
  lid_sticking_morning: "lids stuck together on waking", discharge: "discharge", ptosis: "drooping eyelid (ptosis)", proptosis: "a protruding eye (proptosis)",
  manifest_squint: "a visible eye turn (squint)", localized_lid_swelling: "a lid lump (stye)", lid_swelling_diffuse: "lid swelling",
  transient_vision_loss: "transient loss of vision", reduced_vision: "reduced vision", dryness: "dryness", lid_twitching: "lid twitching",
  headache_near: "headache with near work", pain_eye_movement: "pain on eye movement", vomiting: "nausea or vomiting", dark_spots: "dark spots in vision" };
var _layRe = null;
/* The symptoms said in a patient's own words; a "no" before them is left out. */
function speechLayTokens(text) {
  if (!_layRe) _layRe = SPEECH_LAY.map(function (e) { return [e[0], new RegExp("(?:^|[^a-z])(?:" + e[1] + ")", "i")]; });
  var t = String(text || "").toLowerCase().replace(/[\u2019']/g, "'");
  try { if (typeof stripNegatedPhrases === "function") t = stripNegatedPhrases(t); } catch (e) {}
  var out = [];
  _layRe.forEach(function (e) { if (e[1].test(t) && out.indexOf(e[0]) < 0) out.push(e[0]); });
  return out;
}
/* The same words with any "no" taken away, to find what was denied. */
function speechLayAll(text) { return speechLayTokens(String(text || "").replace(/\b(?:no|not|never|nil|without|denies|deny|don'?t|doesn'?t|didn'?t)\b/gi, " ")); }

/* The age the patient gave, in any of the four languages, or null. */
function speechAgeSaid(text) {
  var t = String(text || "").replace(/[\u0966-\u096f]/g, function (d) { return d.charCodeAt(0) - 0x966; }).replace(/[\u09e6-\u09ef]/g, function (d) { return d.charCodeAt(0) - 0x9e6; });
  var m = /\b(\d{1,3})\s*(?:years?|yrs?)[\s-]*old\b|\b(?:my age is|age is|aged|i am aged)\s*(\d{1,3})\b|(?:उम्र|आयु|বয়স|বয়স|বয়স)\s*(?:है\s*|হল\s*|হৈছে\s*)?(\d{1,3})|(\d{1,3})\s*(?:साल|वर्ष|বছর|বছৰ)\s*(?:की|का|के)?\s*(?:उम्र|हूँ|হল|বয়স|বয়স)/i.exec(t);
  var n = m ? parseInt(m[1] || m[2] || m[3] || m[4], 10) : NaN;
  return (n >= 1 && n <= 110) ? n : null;
}

/* Complaint words that matched no symptom: shown to the clinician to place. */
var SPEECH_HINTS = [[/light|bright|sun|glare/, ["photophobia", "glare", "halos", "flashes"]], [/black|dark|spot|shadow|\bthings?\b/, ["floaters", "dark_spots", "curtain_vision"]],
  [/read|book|mobile|phone|newspaper|near|close/, ["near_blur", "difficulty_reading", "eye_strain"]], [/far|board|tv|bus|road|distance/, ["distance_blur", "glare"]],
  [/pain|hurt|ache|prick|poke|sore/, ["pain", "foreign_body_sensation", "headache"]], [/water|tear|wet/, ["watering", "discharge"]], [/red|blood/, ["redness"]],
  [/itch|scratch|rub|sand|dust/, ["itching_dominant", "grittiness", "foreign_body_sensation"]], [/lid|swell|lump|puff/, ["lid_swelling_diffuse", "localized_lid_swelling", "ptosis"]],
  [/double|two/, ["diplopia"]], [/night|dark/, ["night_blindness"]]];
function speechUnplaced(words) {
  if (!words || typeof speechOrganise !== "function" || typeof parseComplaintText !== "function") return [];
  var out = [];
  speechOrganise(words).complaint.forEach(function (seg) {
    var s = String(seg).toLowerCase(), toks = [];
    try { toks = parseComplaintText(s).concat(speechLayAll(s)); } catch (e) {}
    if (toks.length || s.split(/\s+/).length < 3 || speechAgeSaid(s) || /\bage\b|years? old/.test(s)) return;
    if (s.split(/\s+/).length < 6 && !/\b(?:eyes?|vision|see|seeing|sight|look\w*|light|lids?|tears?|read\w*)\b/.test(s)) return;
    if (/^(?:no\s|in the (?:right|left) eye|in both eyes|for \d|since|sudden|gradual)/.test(s) && s.split(/\s+/).length < 6) return;
    var sug = [];
    SPEECH_HINTS.forEach(function (h) { if (h[0].test(s)) h[1].forEach(function (k) { if (sug.indexOf(k) < 0) sug.push(k); }); });
    if (!sug.length) sug = ["reduced_vision", "distance_blur", "near_blur", "pain"];
    out.push({ text: String(seg), tokens: sug.slice(0, 4) });
  });
  return out.slice(0, 2);
}

/* Questions as a patient understands them, to read out, with the same
   question in the patient's language when one is chosen beside Voice.
   [English, Hindi, Bengali, Assamese]; to be checked by speakers of each. */
var SPEECH_ASK_PLAIN = {
  floaters: ["Do you see cobwebs, threads or spots floating?", "क्या आँख के आगे जाले या धब्बे तैरते दिखते हैं?", "চোখের সামনে কি মাকড়সার জাল বা দাগ ভাসতে দেখেন?", "চকুৰ আগত মকৰাৰ জাল বা দাগ ওপঙি থকা দেখেনে?"],
  flashes: ["Do you see flashes, like lightning?", "क्या बिजली जैसी चमक दिखती है?", "বিদ্যুতের মতো ঝলকানি দেখেন কি?", "বিজুলীৰ দৰে জিলিকনি দেখেনে?"],
  curtain_vision: ["Does a shadow or curtain come over your vision?", "क्या नज़र के आगे परदा या छाया आती है?", "চোখের সামনে কি পর্দা বা ছায়া নেমে আসে?", "চকুৰ আগত পৰ্দা বা ছাঁ নামি আহেনে?"],
  field_loss: ["Is part of your vision missing?", "क्या नज़र का कोई हिस्सा गायब है?", "দেখার কোনো অংশ কি নেই?", "দৃষ্টিৰ কোনো অংশ নোহোৱা হৈছেনে?"],
  reduced_vision: ["Has your eyesight gone down?", "क्या आपकी नज़र कम हुई है?", "চোখে কি কম দেখছেন?", "চকুৰে কম দেখিছেনে?"],
  distance_blur: ["Is far vision blurred, like the TV or a bus number?", "क्या दूर का धुंधला दिखता है, जैसे टीवी या बस का नंबर?", "দূরের জিনিস, যেমন টিভি বা বাসের নম্বর, ঝাপসা লাগে?", "দূৰৰ বস্তু, যেনে টিভি বা বাছৰ নম্বৰ, ধূসৰ দেখেনে?"],
  near_blur: ["Is reading or the mobile blurred?", "क्या पढ़ने में या मोबाइल पर धुंधला दिखता है?", "পড়তে বা মোবাইলে ঝাপসা লাগে?", "পঢ়োঁতে বা মোবাইলত ধূসৰ দেখেনে?"],
  distortion: ["Do straight lines look bent or wavy?", "क्या सीधी लाइनें टेढ़ी दिखती हैं?", "সোজা লাইন কি বাঁকা দেখায়?", "পোন ৰেখা বেঁকা দেখেনে?"],
  halos: ["Do you see rings around lights?", "क्या बल्ब के चारों ओर घेरे दिखते हैं?", "আলোর চারপাশে রঙিন বলয় দেখেন?", "লাইটৰ চাৰিওফালে ৰঙীন বৃত্ত দেখেনে?"],
  photophobia: ["Does light hurt your eyes?", "क्या रोशनी से आँखों में चुभन होती है?", "আলোতে কি চোখে কষ্ট হয়?", "পোহৰত চকুত কষ্ট হয়নে?"],
  diplopia: ["Do you see two of things?", "क्या एक चीज़ दो दिखती है?", "একটা জিনিস কি দুটো দেখেন?", "এটা বস্তু দুটা দেখেনে?"],
  dark_spots: ["Is there a dark spot that stays in your vision?", "क्या नज़र में कोई काला धब्बा रहता है?", "দেখার মধ্যে কি কোনো কালো দাগ থেকে যায়?", "দৃষ্টিত কোনো ক'লা দাগ থাকি যায়নে?"],
  pain: ["Is there pain in the eye?", "क्या आँख में दर्द है?", "চোখে ব্যথা আছে?", "চকুত বিষ আছেনে?"],
  redness: ["Is the eye red?", "क्या आँख लाल है?", "চোখ কি লাল?", "চকু ৰঙা হৈছেনে?"],
  watering: ["Is the eye watering?", "क्या आँख से पानी आता है?", "চোখ দিয়ে জল পড়ে?", "চকুৰ পৰা পানী ওলায়নে?"],
  itching_dominant: ["Is the eye itchy?", "क्या आँख में खुजली है?", "চোখ চুলকায়?", "চকু খজুৱায়নে?"],
  discharge: ["Any gum or sticky discharge?", "क्या आँख से कीचड़ आता है?", "চোখে পিঁচুটি জমে?", "চকুত পিচলা বা মল জমেনে?"],
  headache: ["Any headache?", "क्या सिर दर्द है?", "মাথা ব্যথা আছে?", "মূৰ বিষ আছেনে?"],
  night_blindness: ["Is it hard to see at night?", "क्या रात को कम दिखता है?", "রাতে কি কম দেখেন?", "ৰাতি কম দেখেনে?"],
  sudden_vision_loss: ["Did your vision go suddenly?", "क्या नज़र अचानक चली गई?", "হঠাৎ কি চোখে দেখা বন্ধ হয়ে গেছে?", "হঠাতে দৃষ্টি গুচি গৈছেনে?"]
};
function speechAskPlain(token) {
  var q = SPEECH_ASK_PLAIN[token];
  if (!q) return null;
  var lang = typeof speechLang === "function" ? speechLang("ccTA") : "en", k = { "hi-IN": 1, "bn-IN": 2, "as-IN": 3 }[lang];
  return { en: q[0], local: k ? q[k] : "" };
}


/* ═══════════════════════════════════════════════════════════════ */
/* WHOSE DICTATION (after v1.19.111)                                */
/* A dictation, its status line, its Undo and its AI sorting belong */
/* to the visit open when it began. They were page-wide, so after   */
/* the voice demo a new patient's step 2 showed the last patient's  */
/* words, and Undo wrote them into the new record. Each now carries */
/* its visit (record id and the visit itself); a mismatch does      */
/* nothing, and every change of patient or visit clears them.       */
/* ═══════════════════════════════════════════════════════════════ */
var _sttVisit = null;
function speechVisitNow() { return { cv: typeof CV !== "undefined" ? CV : null, v: typeof V !== "undefined" ? V : null }; }
function speechSameVisit(k) { var n = speechVisitNow(); return !!k && !!n.v && k.cv === n.cv && k.v === n.v; }
/* The status line for a box, only when it belongs to the open visit. */
function speechStatusFor(id) {
  var st = typeof _sttStatus !== "undefined" ? _sttStatus[id] : null;
  if (st && !speechSameVisit(st.visit)) { delete _sttStatus[id]; return null; }
  return st || null;
}
/* Called whenever the patient or visit changes: a dictation still running
   is dropped, not finished into the next record. */
function speechForgetVisit() {
  var rec = typeof _sttRecognizer !== "undefined" ? _sttRecognizer : null, t = typeof _sttTarget !== "undefined" ? _sttTarget : null;
  if (rec) { _sttRecognizer = null; rec.onresult = rec.onend = rec.onerror = null; try { rec.abort(); } catch (e) {} }
  if (typeof SREC !== "undefined" && SREC) {
    var r = SREC.rec; SREC.gen = (SREC.gen || 0) + 1;
    if (SREC.active || SREC.stopping || r) { SREC.active = false; SREC.stopping = false; SREC.rec = null; SREC.target = null; SREC.texts = {}; try { if (r) { r.onstop = null; r.stop(); } } catch (e) {} if (typeof srecRelease === "function") srecRelease(); }
  }
  if (typeof _sttStopTimer !== "undefined" && _sttStopTimer) { clearTimeout(_sttStopTimer); _sttStopTimer = null; }
  if (typeof _sttActive !== "undefined") { _sttActive = false; _sttStopping = false; _sttTarget = null; _sttRawBuffer = ""; _sttSession = ""; _sttInterim = ""; _sttBase = ""; _sttStatus = {}; _sttLastFill = null; }
  if (typeof _sttLive !== "undefined") { _sttLive = null; _sttLiveText = ""; _sttLiveWords = ""; _sttLiveAI.seq++; _sttLiveAI.last = null; _sttLiveAI.busy = false; }
  if (typeof _sttAISeq !== "undefined") _sttAISeq++;
  _sttVisit = null;
  if (typeof EXAM_NOTE_PREVIEW !== "undefined") { EXAM_NOTE_PREVIEW = null; EXAM_NOTE_RESULT = null; }   /* the exam-notes box's reading too */
  if (t && typeof updateVoiceBtn === "function") { try { updateVoiceBtn(t, false); } catch (e) {} }
}

/* ═══════════════════════════════════════════════════════════════ */
/* PHONE MICROPHONE HELPERS, used by js/speech.js                  */
/* ═══════════════════════════════════════════════════════════════ */
/* An app's own browser (WhatsApp, Instagram, Facebook, Gmail and other
   Android WebViews) has the recogniser but cannot use it: it fails with
   "network" or "not-allowed" however good the connection. */
function speechInAppBrowser() {
  try { var u = String(navigator.userAgent || ""); return /Android/i.test(u) && (/; wv\)|\bwv\b.*Chrome|FBAN|FBAV|Instagram|Line\/|GSA\//.test(u)); } catch (e) { return false; }
}
function speechOpenInChromeHref() {
  try { return "intent://" + String(location.host + location.pathname + location.search).replace(/^\/+/, "") + "#Intent;scheme=https;package=com.android.chrome;end"; } catch (e) { return ""; }
}
/* Phrases from one run, merged: Android repeats a phrase, or sends it again
   with more words, so a phrase that starts with the last one replaces it and
   one already said is skipped. Words overlapping the end are joined once. */
function _sttNorm(t) { return String(t || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(); }
function speechMergeFinal(acc, t) {
  acc = String(acc || "").trim(); t = String(t || "").trim();
  if (!t) return acc;
  if (!acc) return t;
  var na = _sttNorm(acc), nt = _sttNorm(t);
  if (!nt || na === nt || (nt.indexOf(" ") > 0 && (" " + na).slice(-nt.length - 1) === " " + nt)) return acc;
  if (nt.indexOf(na) === 0) return t;
  var aw = acc.split(/\s+/), tw = t.split(/\s+/), naw = na.split(" "), ntw = nt.split(" ");
  for (var k = Math.min(naw.length, ntw.length); k >= 2; k--) {
    if (naw.slice(-k).join(" ") === ntw.slice(0, k).join(" ")) return aw.join(" ") + " " + tw.slice(tw.length - (ntw.length - k)).join(" ");
  }
  return acc + " " + t;
}
/* Chrome's own on-device recogniser (desktop Chrome 139+ and later phones):
   checked ahead, because the tap must start recognition at once. */
/* Asked only on Android, and only when a dictation starts (v1.14.2): on
   desktop Chromium (Linux, measured on GitHub's runner 2026-12-21) the call
   itself crashed the page, and it used to run every time the complaint step
   was drawn, so the step could not be opened at all. */
function speechCheckLocal(lang) {
  var C = speechRecognitionCtor();
  if (!C || typeof C.available !== "function" || !lang || _sttLocal[lang]) return;
  var ua = ""; try { ua = String(navigator.userAgent || ""); } catch (e) {}
  if (!/Android/i.test(ua)) { _sttLocal[lang] = "unavailable"; return; }
  _sttLocal[lang] = "checking";
  try {
    C.available({ langs: [lang], processLocally: true }).then(function (r) { _sttLocal[lang] = String(r || "unavailable"); }, function () { _sttLocal[lang] = "unavailable"; });
  } catch (e) { _sttLocal[lang] = "unavailable"; }
}
