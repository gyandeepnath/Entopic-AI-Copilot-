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
    source: "Marmor 2016 (AAO), Ophthalmology 123(6):1386-94, doi 10.1016/j.ophtha.2016.01.058; Yusuf 2021 (RCOphth 2020), Eye 35(6):1532-1537, doi 10.1038/s41433-020-01380-2",
    aliases: ["hydroxychloroquine", "plaquenil", "HCQ"],
    effects: [
      { condition: "Macular toxicity (Bull's eye)", risk: "moderate", onset: "years (>5 years use)", action: "Dose ≤5 mg/kg/day real weight. AAO 2016: baseline fundus exam, then yearly SD-OCT and automated fields from 5 years (sooner with major risk factors); in Asian patients test beyond the central macula (24-2 / 30-2). RCOphth 2020: no baseline test; yearly from 5 years, sooner with risk factors." },
      { condition: "Corneal deposits", risk: "low", onset: "months", action: "Usually asymptomatic — monitor" }
    ]
  },

  {
    drug: "Chloroquine",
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
    source: "UNSOURCED — awaiting founder review",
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
    source: "UNSOURCED — awaiting founder review",
    aliases: ["alendronate", "fosamax", "risedronate", "bisphosphonate"],
    effects: [
      { condition: "Anterior uveitis / scleritis", risk: "low", onset: "days-weeks", action: "Rare — consider if new onset uveitis in bisphosphonate user" }
    ]
  },

  /* ── ISOTRETINOIN ── */
  {
    drug: "Isotretinoin",
    source: "UNSOURCED — awaiting founder review",
    aliases: ["isotretinoin", "accutane", "roaccutane"],
    effects: [
      { condition: "Dry eye / MGD", risk: "high", onset: "weeks", action: "Meibomian gland dysfunction — may be permanent. Lubricants." },
      { condition: "Contact lens intolerance", risk: "high", onset: "weeks", action: "Advise against CL wear during treatment" },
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
    source: "UNSOURCED — awaiting founder review",
    aliases: ["rifabutin"],
    effects: [
      { condition: "Anterior uveitis", risk: "moderate", onset: "weeks-months", action: "Hypopyon uveitis reported — monitor for AC cells" }
    ]
  },

  /* ── SILDENAFIL ── */
  {
    drug: "Sildenafil",
    source: "UNSOURCED — awaiting founder review",
    aliases: ["sildenafil", "viagra", "tadalafil", "cialis", "PDE5 inhibitor"],
    effects: [
      { condition: "Blue tinge / chromatopsia", risk: "moderate", onset: "hours", action: "Transient — resolves. PDE6 cross-reactivity." },
      { condition: "NAION", risk: "low", onset: "hours", action: "Rare but reported — ask about sudden vision loss" }
    ]
  },

  /* ── TETRACYCLINES ── */
  {
    drug: "Doxycycline",
    source: "UNSOURCED — awaiting founder review",
    aliases: ["doxycycline", "tetracycline", "minocycline"],
    effects: [
      { condition: "Intracranial hypertension (pseudotumor)", risk: "low", onset: "weeks", action: "Check for papilledema if headaches develop" }
    ]
  },

  /* ── VIGABATRIN ── */
  {
    drug: "Vigabatrin",
    use_token: "vigabatrin_use",
    source: "UNSOURCED — awaiting founder review",
    aliases: ["vigabatrin", "sabril"],
    effects: [
      { condition: "Peripheral visual field constriction", risk: "high", onset: "months-years", action: "Irreversible — baseline VF and 6-monthly monitoring mandatory" }
    ]
  },

  /* ── ANTICOAGULANTS ── */
  {
    drug: "Warfarin",
    use_token: "anticoagulant_use",
    source: "UNSOURCED — awaiting founder review",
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
    source: "UNSOURCED — awaiting founder review",
    aliases: ["anticoagulant", "blood thinner", "apixaban", "rivaroxaban", "dabigatran", "edoxaban", "xarelto"],
    effects: [
      { condition: "Subconjunctival hemorrhage", risk: "moderate", onset: "any time", action: "Usually benign — if recurrent, review the anticoagulant with the prescriber" },
      { condition: "Retinal/vitreous hemorrhage risk", risk: "low", onset: "any time", action: "Higher bleed risk — relevant for surgical planning" }
    ]
  },

  /* ── ANTIDEPRESSANTS ── */
  {
    drug: "SSRIs",
    source: "UNSOURCED — awaiting founder review",
    aliases: ["sertraline", "fluoxetine", "paroxetine", "citalopram", "escitalopram", "SSRI", "antidepressant"],
    effects: [
      { condition: "Dry eye", risk: "moderate", onset: "weeks-months", action: "Anticholinergic effect — assess tear film" },
      { condition: "Mydriasis risk", risk: "low", onset: "variable", action: "Caution in narrow angles" }
    ]
  },

  /* ── ANTICHOLINERGICS ── */
  {
    drug: "Anticholinergics",
    use_token: "anticholinergic_use",
    source: "UNSOURCED — awaiting founder review",
    aliases: ["oxybutynin", "tolterodine", "solifenacin", "anticholinergic", "benztropine", "atropine systemic"],
    effects: [
      { condition: "Dry eye", risk: "high", onset: "weeks", action: "Reduced tear secretion — lubricants" },
      { condition: "Angle closure risk", risk: "moderate", onset: "variable", action: "Mydriasis — check AC depth in hyperopes" },
      { condition: "Accommodation impairment", risk: "moderate", onset: "days", action: "Cycloplegic effect — near blur" }
    ]
  }
];
