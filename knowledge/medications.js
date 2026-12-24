/* ═══════════════════════════════════════════════════════════════ */
/* MEDICATION — OCULAR SIDE EFFECTS DATABASE                       */
/* Maps systemic medications to known ocular complications         */
/* Used by: medication checker, alert system                       */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var MEDICATION_OCULAR_EFFECTS = [

  /* ── CORTICOSTEROIDS ── */
  {
    drug: "Prednisolone",
    source: "Roberti 2020, Surv Ophthalmol 65(4):458-472, doi 10.1016/j.survophthal.2020.01.002",
    aliases: ["prednisone", "prednisolone", "steroid", "corticosteroid", "methylprednisolone", "dexamethasone"],
    effects: [
      { condition: "PSC Cataract", risk: "high", onset: "months-years", action: "Monitor lens — annual slit lamp" },
      { condition: "IOP elevation", risk: "high", onset: "weeks", action: "Check IOP every visit — steroid responder risk" },
      { condition: "Central Serous Chorioretinopathy", risk: "moderate", onset: "weeks-months", action: "Ask about distortion/metamorphopsia" }
    ]
  },

  /* ── ANTIMALARIALS ── */
  {
    drug: "Hydroxychloroquine",
    use_token: "hcq_use",
    source: "Marmor 2016 (AAO), Ophthalmology 123(6):1386-94, doi 10.1016/j.ophtha.2016.01.058; Yusuf 2021 (RCOphth 2020), Eye 35(6):1532-1537, doi 10.1038/s41433-020-01380-2",
    /* Decision 37: Indian brands from 1mg's hydroxychloroquine page (2026-12-24). */
    aliases: ["hydroxychloroquine", "plaquenil", "HCQ", "hcqs", "zy-q", "zy q", "zyq", "oxcq", "hqtor", "qdmrd", "hyq", "cartiquin", "winflam", "hq-star"],
    effects: [
      { condition: "Macular toxicity (Bull's eye)", risk: "moderate", onset: "years (>5 years use)", action: "Dose ≤5 mg/kg/day real weight. AAO 2016: baseline fundus exam, then yearly SD-OCT and automated fields from 5 years (sooner with major risk factors); in Asian patients test beyond the central macula (24-2 / 30-2). RCOphth 2020: no baseline test; yearly from 5 years, sooner with risk factors." },
      { condition: "Corneal deposits", risk: "low", onset: "months", action: "Usually asymptomatic — monitor" }
    ]
  },

  {
    drug: "Chloroquine",
    use_token: "hcq_use",
    source: "Yusuf 2021 (RCOphth 2020), Eye 35(6):1532-1537, doi 10.1038/s41433-020-01380-2; Marmor 2016 (AAO), Ophthalmology 123(6):1386-94",
    aliases: ["chloroquine"],
    effects: [
      { condition: "Macular toxicity", risk: "high", onset: "years", action: "Higher risk than HCQ — yearly monitoring from 1 year of use (RCOphth 2020). Dose ≤2.3 mg/kg/day real weight (AAO 2016)." }
    ]
  },

  /* ── ALPHA BLOCKERS ── */
  {
    drug: "Tamsulosin",
    source: "Christou 2020, Clin Ophthalmol 14:463-471, doi 10.2147/OPTH.S221094",
    aliases: ["tamsulosin", "flomax", "alpha blocker", "urimax"],
    effects: [
      { condition: "Intraoperative Floppy Iris Syndrome (IFIS)", risk: "high", onset: "during surgery", action: "CRITICAL: Document in records. Inform surgeon before ANY cataract surgery." }
    ]
  },

  /* ── TOPIRAMATE ── */
  {
    drug: "Topiramate",
    use_token: "topiramate_use",
    source: "Mechrgui 2022, Cureus 14(8):e28513, doi 10.7759/cureus.28513; withdrawal and stopping: US prescribing information",
    aliases: ["topiramate", "topamax"],
    effects: [
      { condition: "Acute angle closure", risk: "moderate", onset: "weeks", action: "With sudden blur, eye pain, a myopic shift, a shallow chamber or raised IOP: urgent referral, and same-day contact with the prescriber about stopping topiramate (withdrawal can bring on seizures). Ciliochoroidal effusion, not pupil block: iridotomy does not help." },
      { condition: "Acute myopia", risk: "moderate", onset: "days-weeks", action: "Transient — resolves on stopping drug" }
    ]
  },

  /* ── AMIODARONE ── */
  {
    drug: "Amiodarone",
    use_token: "amiodarone_use",
    source: "Sahyoun 2022, BMJ Open Ophthalmol 7(1):e000943, doi 10.1136/bmjophth-2021-000943 (vortex keratopathy); Wasinska-Borowiec 2017, Curr Pharm Des 23(4):586-595, doi 10.2174/1381612823666170124113826 (optic neuropathy). Not yet covered by a source: how often the deposits occur",
    aliases: ["amiodarone", "cordarone"],
    effects: [
      { condition: "Corneal verticillata (whorl deposits)", risk: "high", onset: "months", action: "Almost universal — usually asymptomatic. Monitor." },
      { condition: "Optic neuropathy", risk: "low", onset: "months-years", action: "Rare but serious — check VA and color vision" }
    ]
  },

  /* ── BISPHOSPHONATES ── */
  {
    drug: "Alendronate",
    use_token: "bisphosphonate_use",
    source: "Chartrand 2023, J Ocul Pharmacol Ther 39(1):3-16, doi 10.1089/jop.2022.0094",
    aliases: ["alendronate", "fosamax", "risedronate", "bisphosphonate"],
    effects: [
      { condition: "Anterior uveitis / scleritis", risk: "low", onset: "days-weeks", action: "Rare — consider if new onset uveitis in bisphosphonate user" }
    ]
  },

  /* ── ISOTRETINOIN ── */
  {
    drug: "Isotretinoin",
    source: "Ruiz-Lozano 2020, Dermatol Ther 33(6):e14029, doi 10.1111/dth.14029. Not yet covered by a source: reduced night vision",
    aliases: ["isotretinoin", "accutane", "roaccutane"],
    effects: [
      { condition: "Dry eye / MGD", risk: "high", onset: "weeks", action: "Evaporative dry eye from meibomian gland dysfunction — lubricants and lid care." },
      { condition: "Contact lens intolerance", risk: "high", onset: "weeks", action: "Lenses may become uncomfortable — review contact lens wear during treatment" },
      { condition: "Night vision decrease", risk: "moderate", onset: "weeks", action: "May affect dark adaptation" }
    ]
  },

  /* ── ETHAMBUTOL ── */
  {
    drug: "Ethambutol",
    use_token: "ethambutol_use",
    source: "Chamberlain 2017, Curr Opin Ophthalmol 28(6):545-551, doi 10.1097/ICU.0000000000000416",
    aliases: ["ethambutol", "akt-4", "akt 4", "akt4", "akt-3", "akt 3", "akt3", "forecox", "combunex", "hrze", "hre"],
    effects: [
      { condition: "Optic neuritis (toxic)", risk: "moderate", onset: "months", action: "Baseline VA + color vision. Monthly monitoring. Stop if color vision drops." }
    ]
  },

  /* ── RIFABUTIN ── */
  {
    drug: "Rifabutin",
    use_token: "rifabutin_use",
    source: "Testi 2020, Ocul Immunol Inflamm 28(7):1069-1075, doi 10.1080/09273948.2019.1691240. Not yet covered by a source: hypopyon",
    aliases: ["rifabutin"],
    effects: [
      { condition: "Anterior uveitis", risk: "moderate", onset: "weeks-months", action: "Hypopyon uveitis reported — monitor for AC cells" }
    ]
  },

  /* ── SILDENAFIL ── */
  {
    drug: "Sildenafil",
    source: "Barroso 2021, J Ophthalmic Vis Res 16(2):248-259, doi 10.18502/jovr.v16i2.9088 (NAION); da Cruz 2020, Int J Retina Vitreous 6:38, doi 10.1186/s40942-020-00241-0 (transient colour change)",
    aliases: ["sildenafil", "viagra", "tadalafil", "cialis", "PDE5 inhibitor"],
    effects: [
      { condition: "Blue tinge / chromatopsia", risk: "moderate", onset: "hours", action: "Transient — resolves. PDE6 cross-reactivity." },
      { condition: "NAION", risk: "low", onset: "hours", action: "Rare but reported — ask about sudden vision loss" }
    ]
  },

  /* ── TETRACYCLINES ── */
  {
    drug: "Doxycycline",
    source: "Tan 2020, Am J Clin Dermatol 21(2):163-172, doi 10.1007/s40257-019-00485-z",
    aliases: ["doxycycline", "tetracycline", "minocycline"],
    effects: [
      { condition: "Intracranial hypertension (pseudotumor)", risk: "low", onset: "weeks", action: "Check for papilledema if headaches develop" }
    ]
  },

  /* ── VIGABATRIN ── */
  {
    drug: "Vigabatrin",
    use_token: "vigabatrin_use",
    source: "US Sabril prescribing information (boxed warning); UK SmPC section 4.4 (medicines.org.uk); background: Foroozan 2018, J Neuroophthalmol 38(4):442-450, doi 10.1097/WNO.0000000000000609",
    aliases: ["vigabatrin", "sabril"],
    effects: [
      { condition: "Peripheral visual field constriction", risk: "high", onset: "months-years", action: "Irreversible — test the visual field within 4 weeks of starting, then every 3 months (never more than 6 months apart), and 3–6 months after stopping" }
    ]
  },

  /* ── ANTICOAGULANTS ── */
  {
    drug: "Warfarin",
    use_token: "anticoagulant_use",
    source: "Sun 2017, JAMA Ophthalmol 135(8):864-870, doi 10.1001/jamaophthalmol.2017.2199 (intraocular bleeding). Not yet covered by a source: subconjunctival haemorrhage and the INR check",
    aliases: ["warfarin", "coumadin"],
    effects: [
      { condition: "Subconjunctival hemorrhage", risk: "moderate", onset: "any time", action: "Usually benign — check INR if recurrent" },
      { condition: "Retinal/vitreous hemorrhage risk", risk: "low", onset: "any time", action: "Higher bleed risk — relevant for surgical planning" }
    ]
  },
  {
    /* Decision 24: the INR is not used to monitor these drugs. */
    drug: "Anticoagulant (DOAC or unnamed)",
    use_token: "anticoagulant_use",
    source: "Sun 2017, JAMA Ophthalmol 135(8):864-870, doi 10.1001/jamaophthalmol.2017.2199 (intraocular bleeding; lower than warfarin, not settled: Caldeira 2015, doi 10.1001/jamaophthalmol.2015.0985). Not yet covered by a source: subconjunctival haemorrhage",
    aliases: ["anticoagulant", "blood thinner", "apixaban", "rivaroxaban", "dabigatran", "edoxaban", "xarelto"],
    effects: [
      { condition: "Subconjunctival hemorrhage", risk: "moderate", onset: "any time", action: "Usually benign — if recurrent, review the anticoagulant with the prescriber" },
      { condition: "Retinal/vitreous hemorrhage risk", risk: "low", onset: "any time", action: "Higher bleed risk — relevant for surgical planning" }
    ]
  },

  /* ── ANTIDEPRESSANTS ── */
  {
    drug: "SSRIs",
    source: "Acan 2017, Clin Exp Optom 100(1):83-86, doi 10.1111/cxo.12415 (tear film); Yang 2019, J Curr Glaucoma Pract 13(3):104-109, doi 10.5005/jp-journals-10078-1261 (angle closure)",
    aliases: ["sertraline", "fluoxetine", "paroxetine", "citalopram", "escitalopram", "SSRI", "antidepressant"],
    effects: [
      { condition: "Dry eye", risk: "moderate", onset: "weeks-months", action: "Tear film may be less stable — assess tear film" },
      { condition: "Mydriasis risk", risk: "low", onset: "variable", action: "Caution in narrow angles" }
    ]
  },

  /* ── ANTICHOLINERGICS ── */
  {
    drug: "Anticholinergics",
    use_token: "anticholinergic_use",
    source: "Katipoglu 2023, Eye 37(14):2921-2925, doi 10.1038/s41433-023-02442-x and Prado-Mel 2022, BMC Pharmacol Toxicol 23:94, doi 10.1186/s40360-022-00637-8 (dry eye; link less conclusive); Yang 2019, J Curr Glaucoma Pract 13(3):104-109, doi 10.5005/jp-journals-10078-1261 (angle closure); Erginturk Acar 2016, Cutan Ocul Toxicol 35(3):181-4, doi 10.3109/15569527.2015.1072547 (accommodation)",
    aliases: ["oxybutynin", "tolterodine", "solifenacin", "anticholinergic", "benztropine", "atropine systemic"],
    effects: [
      { condition: "Dry eye", risk: "moderate", onset: "weeks", action: "Reduced tear secretion — lubricants" },
      { condition: "Angle closure risk", risk: "moderate", onset: "variable", action: "Mydriasis — check AC depth in hyperopes" },
      { condition: "Accommodation impairment", risk: "moderate", onset: "days", action: "Cycloplegic effect — near blur" }
    ]
  }
];
