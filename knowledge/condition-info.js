/* ═══════════════════════════════════════════════════════════════ */
/* CONDITION INFO — plain-language reference summaries              */
/*                                                                  */
/* Powers the "ⓘ About this condition" toggle in the advisory panel. */
/* This is REFERENCE PROSE for the clinician's convenience — it is    */
/* deliberately kept OUT of the diagnostic knowledge base so it can   */
/* never influence the deterministic engine (scoring/routing/alerts   */
/* read only the structured req/sup/con tokens, never this text).     */
/*                                                                    */
/* ⚠ NEEDS_CLINICAL_REVIEW — every entry here is AI-authored and       */
/*   PROVISIONAL until the founder verifies it. To honour the hard     */
/*   no-fabrication guardrail this content is intentionally            */
/*   QUALITATIVE: no invented statistics, likelihood ratios,           */
/*   sensitivity/specificity, numeric thresholds, drug names/doses,    */
/*   citations, or guideline claims. It describes, in general terms,   */
/*   what the condition is, how it typically presents, and why it      */
/*   matters — the kind of orientation a clinician already knows and   */
/*   can confirm at a glance. Anything requiring a specific figure is  */
/*   left to the clinician's own references.                          */
/*                                                                    */
/* Each entry: { summary, facts[], review }. `review:true` renders a   */
/* visible "provisional — pending clinician verification" badge. Once  */
/* the founder verifies an entry, set review:false.                   */
/*                                                                    */
/* Keys MUST match the condition `name` exactly. Conditions without an */
/* entry show a neutral "no verified summary yet" state (never         */
/* fabricated on the fly).                                            */
/* ═══════════════════════════════════════════════════════════════ */
"use strict";

var CONDITION_INFO = {

  /* ── 2026-12-15 clinic expansion (AI-authored, NEEDS_CLINICAL_REVIEW) ── */
  "Eyelid Squamous Cell Carcinoma": {
    summary: "A malignant skin cancer of the eyelid, most often on the lower lid margin of older, sun-exposed or immunosuppressed people. It usually appears as a scaly, crusted or ulcerated plaque or nodule that slowly enlarges and may bleed.",
    facts: [
      "Keratin scale, crusting or ulceration with loss of lashes is typical.",
      "Can spread along nerves and to nearby lymph nodes, unlike most basal cell carcinomas.",
      "Any non-healing lid lesion needs prompt referral for biopsy."
    ],
    review: true
  },

  "Merkel Cell Carcinoma of the Eyelid": {
    summary: "A rare, aggressive neuroendocrine skin cancer that appears as a painless, firm, red to violet nodule, usually on the upper lid of an older person. It grows over weeks and is often mistaken for a chalazion.",
    facts: [
      "The overlying skin is usually smooth and shiny with fine surface vessels.",
      "Immunosuppression is a recognised risk factor.",
      "A fast-growing lid nodule that is not tender needs urgent oculoplastic referral and biopsy."
    ],
    review: true
  },

  "Keratoacanthoma (Eyelid)": {
    summary: "A fast-growing, dome-shaped skin tumour with a central keratin-filled crater, seen on sun-exposed skin of older adults. It can regress on its own but is hard to tell apart from squamous cell carcinoma.",
    facts: [
      "Grows rapidly over a few weeks, then may stabilise or shrink.",
      "Clinically and even on biopsy it can mimic squamous cell carcinoma.",
      "Lid lesions are usually excised rather than watched because of the risk to lid tissue."
    ],
    review: true
  },

  "Seborrhoeic Keratosis of the Eyelid": {
    summary: "A very common benign skin growth of older adults that looks waxy, warty and stuck on, ranging from tan to dark brown. On the lids it may sit on the margin and catch on the lashes.",
    facts: [
      "Surface is greasy or warty, often with small keratin plugs.",
      "Lashes are preserved and the lid margin is not destroyed.",
      "Rapid change, bleeding or lash loss calls for biopsy to exclude cancer."
    ],
    review: true
  },

  "Actinic Keratosis of the Eyelid": {
    summary: "A rough, scaly, pink or skin-coloured patch on sun-damaged lid or brow skin in older, fair-skinned people. It is a precancerous lesion that can progress to squamous cell carcinoma.",
    facts: [
      "Often easier to feel as roughness than to see.",
      "Usually several lesions on other sun-exposed areas such as the face and scalp.",
      "Thickening, ulceration or bleeding suggests change to cancer and needs biopsy."
    ],
    review: true
  },

  "Kaposi Sarcoma of the Eyelid": {
    summary: "A vascular tumour linked to human herpesvirus 8 that appears as a purple, red or bluish lid nodule or a flat red patch on the conjunctiva. It is seen mainly in people with HIV or other immunosuppression.",
    facts: [
      "Conjunctival lesions can be mistaken for a subconjunctival haemorrhage that does not clear.",
      "Lid lesions are often mistaken for a chalazion.",
      "A new purple lid or conjunctival lesion should prompt testing for HIV and referral."
    ],
    review: true
  },

  "Eyelid Dermal Naevus": {
    summary: "A common benign mole of the eyelid skin or margin, usually a soft dome-shaped lump that may be skin-coloured or pigmented. Lashes often grow through it and may be misdirected.",
    facts: [
      "Smooth, regular surface with lashes preserved.",
      "Margin lesions can rub the eye and cause irritation.",
      "Change in size, colour or bleeding warrants removal and histology."
    ],
    review: true
  },

  "Eyelid Hidrocystoma (Apocrine / Eccrine)": {
    summary: "A benign sweat gland cyst of the eyelid that looks like a smooth, translucent, sometimes bluish bead near the lid margin or canthus. It is painless and grows slowly.",
    facts: [
      "Transilluminates and may look blue because of the fluid it contains.",
      "Eccrine types may be multiple and swell in hot weather.",
      "Excision is usually for comfort or appearance."
    ],
    review: true
  },

  "Syringoma (Periorbital)": {
    summary: "Benign sweat duct growths that appear as many small, firm, skin-coloured or yellowish bumps on the lower lids of both sides. They usually start in adolescence or early adult life and are more common in women.",
    facts: [
      "Symmetrical clusters of tiny papules on the lower lids and cheeks.",
      "No symptoms other than appearance.",
      "Treatment is cosmetic and recurrence is common."
    ],
    review: true
  },

  "Eyelid Milia": {
    summary: "Tiny, firm, pearly white keratin cysts in the lid skin, common in newborns and adults. They may also follow skin injury, burns or blistering skin disease.",
    facts: [
      "Pinhead-sized white bumps that do not squeeze out easily.",
      "Painless and harmless.",
      "Can be lifted out with a fine needle if bothersome."
    ],
    review: true
  },

  "Eyelid Laceration (Margin-Involving)": {
    summary: "A cut through the eyelid that crosses the lid margin, usually from sharp objects, falls, assaults or dog bites. It needs careful layered repair to avoid a notched lid.",
    facts: [
      "Always examine the globe because an open globe injury can accompany lid trauma.",
      "Check whether the cut lies medial to the punctum, which suggests canalicular injury.",
      "Needs same-day assessment and repair by an eye or oculoplastic surgeon."
    ],
    review: true
  },

  "Canalicular Laceration": {
    summary: "A tear of the tear drainage channel in the inner part of the eyelid, most often the lower lid, from dog bites, hooks, falls or blunt trauma. It is often missed when the lid wound looks small.",
    facts: [
      "Any laceration medial to the punctum should be assumed to involve the canaliculus.",
      "Repair with a stent is best done early to prevent lasting watering.",
      "Needs same-day referral, with examination of the globe."
    ],
    review: true
  },

  "Eyelid Myokymia": {
    summary: "A harmless, fine, rippling twitch of one eyelid, usually the lower lid, that comes and goes over days or weeks. It is linked to fatigue, stress, caffeine and eye strain.",
    facts: [
      "The lid does not close and vision is not affected.",
      "Usually settles on its own with rest and less caffeine.",
      "Spread to other facial muscles or persistence for months needs review for hemifacial spasm."
    ],
    review: true
  },

  "Hemifacial Spasm": {
    summary: "Involuntary twitching of the muscles on one side of the face, usually starting around the eye and spreading to the cheek and mouth. It is most often caused by a blood vessel pressing on the facial nerve.",
    facts: [
      "Always one-sided and continues during sleep, unlike blepharospasm.",
      "Brain imaging is advised to look for nerve compression or other causes.",
      "Botulinum toxin injections are the usual treatment, with surgery for some."
    ],
    review: true
  },

  "Apraxia of Eyelid Opening": {
    summary: "Difficulty opening the eyes at will after closing them, without visible muscle spasm or true lid weakness. It is usually seen with Parkinson's disease, other movement disorders or after stroke.",
    facts: [
      "Patients often push the brow up or use tricks such as touching the lid to open the eyes.",
      "Often coexists with blepharospasm.",
      "Refer for neurological assessment; botulinum toxin can help some patients."
    ],
    review: true
  },

  "Mechanical Ptosis": {
    summary: "A drooping upper lid caused by the weight or bulk of a lid mass, swelling or scar rather than weak muscle. Causes include chalazion, tumours, neurofibroma, haemangioma and lid oedema.",
    facts: [
      "Lifting muscle action is usually normal once the mass is allowed for.",
      "A lid mass can press on the cornea and cause astigmatism and blur.",
      "Treatment is aimed at the cause, and any growing mass needs biopsy."
    ],
    review: true
  },

  "Marcus Gunn Jaw-Winking Ptosis": {
    summary: "A congenital one-sided ptosis in which the drooping lid jerks upward when the child chews, sucks or moves the jaw. It results from miswiring between the nerves to the jaw and the lid lifting muscle.",
    facts: [
      "Often first noticed by parents during feeding.",
      "Can be associated with amblyopia, anisometropia and vertical squint.",
      "Needs paediatric eye assessment for amblyopia before any lid surgery."
    ],
    review: true
  },

  "Brow Ptosis": {
    summary: "Sagging of the eyebrow below its normal position, usually from ageing, and sometimes from facial nerve palsy. The low brow pushes skin onto the upper lid and can hide the upper field of vision.",
    facts: [
      "Often mistaken for or combined with excess upper lid skin.",
      "Patients may lift the brows constantly, causing forehead ache.",
      "Correcting the lid alone without the brow can worsen the problem."
    ],
    review: true
  },

  "Blepharophimosis-Ptosis-Epicanthus Inversus Syndrome (BPES)": {
    summary: "An inherited condition with short narrow eyelid openings, droopy lids, a fold of skin rising from the lower inner lid and widely spaced inner corners. It is caused by changes in the FOXL2 gene.",
    facts: [
      "Usually both eyes, and often other family members are affected.",
      "Children are at risk of amblyopia from ptosis and need monitoring.",
      "One type is linked with early loss of ovarian function in girls, so genetic counselling is advised."
    ],
    review: true
  },

  "Epiblepharon": {
    summary: "A horizontal fold of lower lid skin and muscle that pushes the lashes upward against the cornea, while the lid margin itself is in a normal position. It is common in East Asian children and in children who are overweight.",
    facts: [
      "Lashes touch the cornea mainly on looking down.",
      "Can cause rubbing, watering, corneal staining and astigmatism.",
      "Many improve as the face grows; surgery is for persistent corneal damage."
    ],
    review: true
  },

  "Congenital Eyelid Coloboma": {
    summary: "A notch or gap in the eyelid present from birth, most often in the upper lid. It can leave the cornea exposed and may be part of a wider syndrome affecting the face.",
    facts: [
      "Upper lid gaps carry the greatest risk to the cornea.",
      "Look for associated facial clefts, ear tags and other eye anomalies.",
      "Corneal protection is needed early, with surgical repair when appropriate."
    ],
    review: true
  },

  "Epicanthus": {
    summary: "A vertical skin fold over the inner corner of the eye, common in infants and in many East Asian people. A broad fold hides the white of the eye on the nose side and makes the eyes look crossed.",
    facts: [
      "Corneal light reflexes and cover test are normal in simple epicanthus.",
      "Usually becomes less obvious as the nasal bridge develops.",
      "A true squint must be excluded before reassuring parents."
    ],
    review: true
  },

  "Herpes Simplex Blepharoconjunctivitis (Primary Vesicular)": {
    summary: "A first herpes simplex infection of the eyelid, usually in a child or young adult, with clusters of small blisters on the lid skin or margin and a red, watery eye. The blisters crust and heal over about a week or two.",
    facts: [
      "Usually one eye, with follicles and a tender node in front of the ear.",
      "The rash does not respect the midline pattern of shingles.",
      "Check the cornea for dendritic ulcers; antiviral treatment is usually given."
    ],
    review: true
  },

  "Herpes Zoster Ophthalmicus (Periocular Skin, No Keratitis)": {
    summary: "Shingles of the ophthalmic nerve affecting the skin of the forehead, brow and lids on one side, before or without any eye involvement. Pain or tingling often comes before a blistering rash that stops at the midline.",
    facts: [
      "Lids may be very swollen, but the cornea and inside of the eye are clear at this stage.",
      "Early oral antiviral treatment is advised, ideally within days of the rash.",
      "Needs review for later keratitis or uveitis, especially if the tip of the nose is involved."
    ],
    review: true
  },

  "Periocular Necrotising Fasciitis": {
    summary: "A rapidly spreading, life-threatening bacterial infection of the lid and facial soft tissues, often after minor trauma. Severe pain and swelling are followed by dusky, purple or black skin as tissue dies.",
    facts: [
      "Pain is often out of proportion to the skin changes at first.",
      "Patients can become systemically unwell very quickly.",
      "Needs emergency hospital admission for intravenous antibiotics and surgical debridement."
    ],
    review: true
  },

  "Eyelid Abscess": {
    summary: "A collection of pus within the eyelid, usually from preseptal cellulitis, an infected stye or chalazion, a bite or a wound. The lid is hot, tender and swollen with a soft, fluctuant area that may point to the skin.",
    facts: [
      "Eye movements and vision remain normal if the infection is in front of the septum.",
      "Usually needs drainage as well as antibiotics.",
      "Proptosis or painful eye movements suggest orbital spread and need urgent referral."
    ],
    review: true
  },

  "Eyelid Angioedema (Allergic)": {
    summary: "Sudden, soft, puffy swelling of the eyelids from an allergic reaction to food, medicines, insect stings or other triggers. It usually comes on within minutes to hours and settles within a day or two.",
    facts: [
      "Swelling is pale or pink and not tender, often with itch.",
      "Ask about new medicines, including blood pressure tablets that can cause non-allergic angioedema.",
      "Any tongue, throat or breathing involvement needs emergency care."
    ],
    review: true
  },

  "Atopic Eyelid Dermatitis": {
    summary: "Chronic itchy eczema of the eyelid skin in people with atopy, giving dry, red, thickened and scaly lids. Rubbing worsens it and can thin the outer brow and lashes.",
    facts: [
      "Often coexists with atopic keratoconjunctivitis and keratoconus.",
      "Look for eczema elsewhere, asthma or hay fever.",
      "Treated with emollients and short courses of mild anti-inflammatory creams, with care around the eye."
    ],
    review: true
  },

  "Trichotillomania (Lashes / Brows)": {
    summary: "Lash or brow loss caused by repeated, often unconscious pulling, seen in children and young adults. The lid margin is healthy, and remaining lashes are broken at different lengths.",
    facts: [
      "Patches of loss with short regrowing stubs and no scarring or crusting.",
      "Patients may not admit to pulling, especially children.",
      "Management is supportive and behavioural, with mental health input where needed."
    ],
    review: true
  },

  "Plexiform Neurofibroma of the Eyelid (NF1)": {
    summary: "A benign nerve sheath tumour of the upper lid in neurofibromatosis type 1, giving a soft, thickened lid with an S-shaped margin that feels like a bag of worms. It usually appears in early childhood and slowly enlarges.",
    facts: [
      "Look for coffee-coloured skin patches, freckling in the armpits and iris nodules.",
      "Ptosis and induced astigmatism put young children at risk of amblyopia.",
      "Associated with glaucoma and orbital bone defects on the same side."
    ],
    review: true
  },

  "Steatoblepharon (Orbital Fat Prolapse)": {
    summary: "Bulging of orbital fat through a weakened orbital septum, producing soft bags in the lower or upper lids. It is common with ageing and is usually a cosmetic concern.",
    facts: [
      "Bulges get bigger on looking up and with gentle pressure on the globe.",
      "Usually both sides and painless.",
      "New or one-sided fullness should prompt thought of thyroid eye disease or an orbital mass."
    ],
    review: true
  },

  "Lacrimal Gland Prolapse": {
    summary: "Forward sagging of the lacrimal gland under the outer upper lid, giving a soft fullness above the outer corner of the eye. It is usually age-related and painless.",
    facts: [
      "The gland can often be seen by lifting the lid and looking down and in.",
      "Differs from inflammation of the gland, which is tender and red.",
      "Can be repositioned during lid surgery."
    ],
    review: true
  },

  "Malar Festoons": {
    summary: "Soft swellings of skin and fluid that hang over the cheekbone below the lower lids, often worse in the morning. They are linked with ageing, sun damage, smoking and thyroid or fluid problems.",
    facts: [
      "Lie below the lower lid fat bags and do not change with eye movement.",
      "Swelling may fluctuate through the day.",
      "Check for thyroid disease or fluid retention when they appear quickly."
    ],
    review: true
  },

  "Drug-Induced Trichomegaly": {
    summary: "Abnormal lengthening and thickening of the eyelashes caused by medicines, most often prostaglandin glaucoma drops and some targeted cancer treatments. With drops, it usually affects only the treated eye.",
    facts: [
      "Often accompanied by darker lid skin and darker iris colour with prostaglandin drops.",
      "Long or curly lashes can rub the cornea or interfere with glasses.",
      "Usually reverses slowly if the medicine is stopped."
    ],
    review: true
  },

  "Primary Acquired Nasolacrimal Duct Obstruction (Adult)": {
    summary: "Gradual blockage of the tear duct below the lacrimal sac, without a known cause, typically in older women. It causes persistent watering, often with sticky discharge, from one or both eyes.",
    facts: [
      "Syringing shows fluid coming back through the other punctum instead of reaching the nose.",
      "Recurrent sticky discharge or a swelling at the inner corner suggests the sac is infected.",
      "Definitive treatment is dacryocystorhinostomy when symptoms warrant it."
    ],
    review: true
  },

  "Chronic Dacryocystitis with Mucocele": {
    summary: "Long-standing low-grade infection of a lacrimal sac distended behind a blocked tear duct, giving a painless swelling at the inner corner below the tendon. Pressing on it pushes mucus or pus back out of the puncta.",
    facts: [
      "Usually follows nasolacrimal duct obstruction.",
      "Can flare into acute dacryocystitis with a red, tender swelling.",
      "A swelling above the medial canthal tendon or blood-stained tears suggests a tumour instead."
    ],
    review: true
  },

  "Congenital Dacryocele": {
    summary: "A bluish, firm swelling at the inner corner of the eye in a newborn, caused by a lacrimal sac distended with fluid because both ends of the tear duct are blocked. It is present at or soon after birth.",
    facts: [
      "Lies below the medial canthal tendon and is usually one-sided.",
      "Can become infected or be linked to a cyst in the nose that affects breathing or feeding.",
      "Needs prompt paediatric eye assessment."
    ],
    review: true
  },

  "Lacrimal Sac Tumour": {
    summary: "A rare tumour of the lacrimal sac, often malignant, presenting with watering and a firm swelling at the inner corner that may extend above the medial canthal tendon. Blood-stained tears are a key warning sign.",
    facts: [
      "Early on the tear duct may still flush through, unlike simple duct obstruction.",
      "Swelling that is firm, not reducible and extends above the tendon is suspicious.",
      "Needs urgent oculoplastic referral and imaging."
    ],
    review: true
  },

  "Canalicular Obstruction": {
    summary: "Blockage or narrowing of the small tear channels between the puncta and the lacrimal sac, causing watering without a sac swelling. Causes include past trauma, herpes infection, some cancer medicines and long-term drops.",
    facts: [
      "Syringing fluid comes back through the same punctum and the probe meets a soft stop.",
      "There is no mucus reflux from the sac.",
      "Treatment ranges from intubation to bypass surgery depending on the site and length of the block."
    ],
    review: true
  },

  "Lacrimal Pump Failure (Functional Epiphora)": {
    summary: "Watering caused by poor pumping of tears through an open drainage system, usually from lid laxity, ectropion or weak blinking after facial palsy. The tear duct flushes freely but tears are not drawn away.",
    facts: [
      "Syringing is patent while the dye disappearance test is slow.",
      "Look for a lax or turned-out lower lid and a weak blink.",
      "Treatment targets the lid position or blink rather than the tear duct."
    ],
    review: true
  },

  "Gustatory Lacrimation (Crocodile Tears)": {
    summary: "Tearing from one eye while eating or drinking, caused by misdirected regrowth of facial nerve fibres after facial palsy. Nerve fibres meant for the salivary glands end up supplying the lacrimal gland.",
    facts: [
      "Usually appears months after a facial nerve palsy on the same side.",
      "Watering is clearly linked to meals rather than wind or reading.",
      "Botulinum toxin into the lacrimal gland can reduce it."
    ],
    review: true
  },

  "Subperiosteal Orbital Abscess": {
    summary: "A collection of pus between the bone of the orbital wall and its lining, almost always spreading from an infected sinus next door. It presents as a red swollen painful eye that is pushed away from the affected wall, often in a child with a recent cold or sinusitis.",
    facts: [
      "The globe is typically pushed down and out by a medial abscess from the ethmoid sinus.",
      "Fever, pain on eye movement and limited movement are common.",
      "Falling vision or a relative afferent pupil defect means the optic nerve is at risk.",
      "Needs same-day imaging, intravenous antibiotics and ENT input; some need drainage."
    ],
    review: true
  },

  "Rhino-Orbital-Cerebral Mucormycosis": {
    summary: "An aggressive fungal infection that spreads from the nose and sinuses into the orbit and brain by invading blood vessels and killing tissue. It mainly affects people with poorly controlled diabetes, steroid use or a weak immune system.",
    facts: [
      "A black crust on the nasal lining, palate or eyelid skin is a warning sign of dead tissue.",
      "Facial numbness, facial pain, blocked nose, proptosis and a frozen eye are typical.",
      "Sudden loss of vision can follow spread to the orbital apex.",
      "Life-threatening: needs emergency admission, urgent surgery and antifungal treatment."
    ],
    review: true
  },

  "Orbital Compartment Syndrome (Retrobulbar Haemorrhage)": {
    summary: "Bleeding or swelling behind the eye in the closed space of the orbit, raising pressure until the optic nerve and retina lose their blood supply. It follows facial trauma, eyelid or orbital surgery, or local anaesthetic injections, and is worse with blood thinners.",
    facts: [
      "The eye is painful, bulging and rock hard, and the lids are tight.",
      "Raised eye pressure, a relative afferent pupil defect and falling vision are the danger signs.",
      "Movements are limited in all directions.",
      "A sight-threatening emergency: lateral canthotomy and cantholysis must not wait for imaging."
    ],
    review: true
  },

  "Orbital Cavernous Venous Malformation (Cavernous Haemangioma)": {
    summary: "The commonest benign orbital mass in adults, a slow-growing encapsulated cluster of low-flow vascular channels, usually inside the muscle cone behind the eye. It causes painless, gradually increasing forward protrusion of one eye in middle age.",
    facts: [
      "Proptosis is usually straight forward and painless.",
      "Pressure on the back of the globe can cause choroidal folds and a hyperopic shift.",
      "Large or apical lesions can compress the optic nerve.",
      "Small stable lesions are often observed; growing or symptomatic ones are removed."
    ],
    review: true
  },

  "Orbital Lymphatic Malformation (Lymphangioma)": {
    summary: "A congenital malformation of lymphatic channels in the orbit, often with clear cysts visible in the conjunctiva or lid. It usually shows in childhood, and a sudden bleed inside the lesion can make the eye bulge painfully overnight.",
    facts: [
      "Proptosis often worsens during colds or after minor knocks.",
      "Clear or blood-stained cysts may be seen under the conjunctiva.",
      "A sudden bleed can compress the optic nerve and needs same-day assessment.",
      "Children are at risk of amblyopia from ptosis, astigmatism or squint."
    ],
    review: true
  },

  "Orbital Varix": {
    summary: "A distensible low-flow venous malformation in the orbit that fills up when venous pressure rises. The eye bulges when the person bends forward, strains, coughs or cries, and settles back when upright.",
    facts: [
      "Proptosis that comes and goes with head position or straining is the hallmark.",
      "The eye may look sunken at rest because of fat loss around the varix.",
      "A clot or bleed inside the varix causes sudden painful proptosis.",
      "Usually observed; treatment is reserved for pain, bleeding or threat to vision."
    ],
    review: true
  },

  "Orbital Dermoid Cyst": {
    summary: "A congenital cyst lined by skin and containing keratin, oil and sometimes hair, trapped along a bony suture during development. Most present in early childhood as a smooth, firm, painless lump at the outer end of the eyebrow.",
    facts: [
      "The lump is usually at the upper outer orbital rim and is fixed to bone.",
      "Deeper cysts in the orbit can push the eye forward or down in older children or adults.",
      "Leakage of contents can cause episodes of inflammation.",
      "Treated by complete surgical removal without rupturing the cyst."
    ],
    review: true
  },

  "Orbital Metastasis": {
    summary: "Spread of a cancer from elsewhere in the body to the orbit, most often from breast, prostate or lung, and sometimes the first sign of the cancer. It causes fairly rapid proptosis, double vision, pain or a droopy lid over weeks to months.",
    facts: [
      "Double vision may be out of proportion to the amount of proptosis.",
      "Scarring breast cancer can pull the eye backwards so it looks sunken.",
      "Pain and numbness suggest bone or nerve involvement.",
      "Needs prompt imaging, biopsy and oncology input."
    ],
    review: true
  },

  "Fronto-ethmoidal Mucocele": {
    summary: "A slowly expanding mucus-filled sac in a blocked frontal or ethmoid sinus that thins the bone and pushes into the orbit. It causes gradual painless displacement of the eye down and out, often with fullness at the inner upper corner of the orbit.",
    facts: [
      "A firm or rubbery mass may be felt at the upper inner orbital rim.",
      "Past sinus surgery, facial trauma or chronic sinusitis are common backgrounds.",
      "Double vision and watering can occur; infection turns it into a painful pyocele.",
      "Needs imaging and referral to ENT for endoscopic drainage."
    ],
    review: true
  },

  "IgG4-Related Orbital Disease": {
    summary: "A fibro-inflammatory condition in which IgG4-rich plasma cells infiltrate and enlarge orbital tissues, most often both lacrimal glands. It typically causes painless swelling of the outer upper lids and mild proptosis in middle-aged or older adults.",
    facts: [
      "Both lacrimal glands are often enlarged without much pain or redness.",
      "Allergy, asthma and sinus disease are common associations.",
      "Other organs such as the salivary glands or pancreas may be involved.",
      "Diagnosis needs biopsy; it responds to steroids but often relapses."
    ],
    review: true
  },

  "Orbital Myositis": {
    summary: "Non-infectious inflammation confined to one or more extraocular muscles. It causes sudden pain that is worse on moving the eye, double vision and redness over the inflamed muscle, usually in a young or middle-aged adult.",
    facts: [
      "Redness and swelling sit over the insertion of the affected rectus muscle.",
      "Pain is worst when looking in the direction of the affected muscle's action.",
      "Unlike thyroid eye disease, onset is quick and lid retraction is absent.",
      "Responds quickly to steroids but recurrence is common."
    ],
    review: true
  },

  "Orbital Granulomatosis with Polyangiitis": {
    summary: "A necrotising vasculitis that forms inflammatory masses in the nose, sinuses and orbit and can also affect the lungs and kidneys. Orbital disease causes painful proptosis and limited movement, often with nosebleeds, crusting or a collapsing nasal bridge.",
    facts: [
      "Chronic sinus and nasal symptoms usually come before or with the eye signs.",
      "Scleritis or peripheral corneal ulceration may appear alongside.",
      "Vision can be lost from optic nerve compression or ischaemia.",
      "Needs blood tests for ANCA, biopsy and specialist immunosuppression."
    ],
    review: true
  },

  "Lacrimal Gland Pleomorphic Adenoma": {
    summary: "The commonest benign tumour of the lacrimal gland, made of mixed epithelial and stromal tissue. It causes slow painless swelling in the outer upper lid and pushes the eye down and inwards over many months.",
    facts: [
      "A firm painless mass is felt under the upper outer orbital rim.",
      "Long history without pain favours this over a malignant tumour.",
      "Pressure on the globe can cause choroidal folds and hyperopia.",
      "Must be removed whole without biopsy, because a breached capsule can recur and turn malignant."
    ],
    review: true
  },

  "Lacrimal Gland Adenoid Cystic Carcinoma": {
    summary: "The commonest malignant tumour of the lacrimal gland, which spreads along nerves and into bone. It presents with a fairly short history of a mass in the outer upper orbit with pain and numbness, often in adults of working age.",
    facts: [
      "Pain and numbness of the forehead or lid point to nerve invasion.",
      "The eye is pushed down and in, and movements may be limited.",
      "A short history and pain separate it from benign lacrimal tumours.",
      "Needs urgent orbital referral, biopsy and combined cancer treatment."
    ],
    review: true
  },

  "Sarcoid Dacryoadenitis": {
    summary: "Granulomatous inflammation of the lacrimal glands caused by sarcoidosis, a multisystem disease that also affects the lungs, skin and eye. It causes painless fullness of the outer upper lids, often on both sides, with dry eye.",
    facts: [
      "Both lacrimal glands are often enlarged and firm but not very tender.",
      "Dry eye and reduced tearing are common.",
      "Granulomatous uveitis, skin lesions or chest disease support the diagnosis.",
      "Confirmed by biopsy and chest imaging; treated with steroids or other immunosuppression."
    ],
    review: true
  },

  "Orbital Apex Syndrome": {
    summary: "Damage at the back of the orbit where the optic nerve and the nerves to the eye muscles pass together. It causes loss of vision with paralysis of eye movements and numbness of the forehead, from inflammation, infection, tumour or trauma.",
    facts: [
      "Vision loss with a relative afferent pupil defect separates it from superior orbital fissure syndrome.",
      "Ptosis, double vision and a frozen eye reflect third, fourth and sixth nerve involvement.",
      "Fungal infection in a diabetic or immunosuppressed patient must be excluded early.",
      "Needs same-day imaging and specialist care."
    ],
    review: true
  },

  "Superior Orbital Fissure Syndrome": {
    summary: "Damage to the nerves passing through the superior orbital fissure, just in front of the orbital apex, while the optic nerve is spared. It causes ptosis, a frozen eye, a fixed dilated pupil and numbness of the forehead, often after facial trauma.",
    facts: [
      "Vision is preserved, which separates it from orbital apex syndrome.",
      "Third, fourth and sixth nerve palsies combine with upper lid and forehead numbness.",
      "Causes include fractures, tumours, inflammation and infection.",
      "Needs same-day imaging to find and treat the cause."
    ],
    review: true
  },

  "Silent Sinus Syndrome": {
    summary: "A slow collapse of a chronically blocked maxillary sinus that pulls the orbital floor down. The eye gradually sinks back and drops on one side without pain, often noticed in photographs or by others.",
    facts: [
      "The eye looks sunken and lower than the other, with a deep upper lid sulcus.",
      "There is usually no pain and often no sinus symptoms.",
      "Vertical double vision can develop as the globe drops.",
      "Treated by ENT sinus surgery, sometimes followed by orbital floor repair."
    ],
    review: true
  },

  "Medial Orbital Wall Fracture": {
    summary: "A break in the thin bone between the orbit and the ethmoid sinus after a blow to the eye or nose. It can trap the medial rectus muscle and causes horizontal double vision, bruising and sometimes air under the lid skin after nose blowing.",
    facts: [
      "Limited outward or inward movement and horizontal double vision are typical.",
      "Swelling or crackling of the lids after nose blowing suggests a sinus fracture.",
      "A large fracture can leave the eye sunken.",
      "Needs same-day assessment to exclude globe injury and to plan imaging; avoid nose blowing."
    ],
    review: true
  },

  "Orbital Emphysema (Post-traumatic)": {
    summary: "Air forced into the orbit and lids through a fracture of a sinus wall, typically when the person blows the nose after a blow to the face. The lids swell suddenly and crackle under the fingers.",
    facts: [
      "Crackling of the lid skin on gentle pressure is the key sign.",
      "It points to an underlying orbital wall fracture.",
      "Usually settles by itself, but tense air can rarely compress the optic nerve.",
      "Check vision and pupils, advise against nose blowing and arrange imaging."
    ],
    review: true
  },

  "Orbital Foreign Body": {
    summary: "Material such as wood, glass or metal driven into the orbit through the lid or conjunctiva, sometimes from a small wound that looks trivial. Organic material like wood is easily missed on scans and causes infection or a discharging track later.",
    facts: [
      "A small lid or conjunctival wound may hide a deep foreign body.",
      "Wood and plant matter carry a high risk of orbital infection and abscess.",
      "Limited movement or falling vision suggests deep injury.",
      "Needs same-day imaging, assessment for globe or brain injury, and often removal."
    ],
    review: true
  },

  "Sphenoid Wing Meningioma": {
    summary: "A slow-growing tumour of the meninges at the sphenoid wing that thickens the bone and spreads into the orbit. It typically causes gradual painless proptosis and fullness of the temple in a middle-aged woman.",
    facts: [
      "Swelling over the temple with slowly increasing proptosis is typical.",
      "Compression of the optic canal causes gradual loss of vision and colour.",
      "Headache and double vision may occur.",
      "Needs imaging and neurosurgical referral."
    ],
    review: true
  },

  "Optic Nerve Sheath Meningioma": {
    summary: "A benign tumour of the sheath surrounding the optic nerve inside the orbit that slowly strangles the nerve. It causes painless, gradually worsening vision in one eye, usually in a middle-aged woman.",
    facts: [
      "Painless slow visual loss with a relative afferent pupil defect is typical.",
      "The disc may be swollen and later pale, sometimes with optociliary shunt vessels.",
      "Mild proptosis can occur.",
      "Needs MRI; radiotherapy is the usual treatment to preserve vision."
    ],
    review: true
  },

  "Orbital Plexiform Neurofibroma": {
    summary: "A diffuse benign nerve sheath tumour of the eyelid, orbit and temple that occurs in neurofibromatosis type 1. It thickens the upper lid into an S-shape and slowly enlarges through childhood.",
    facts: [
      "The upper lid droops with a characteristic S-shaped curve and feels like a bag of worms.",
      "Ipsilateral glaucoma, proptosis and bony orbital defects can occur.",
      "Ptosis and astigmatism put young children at risk of amblyopia.",
      "Needs paediatric eye and neurofibromatosis team care."
    ],
    review: true
  },

  "Dacryops (Lacrimal Ductule Cyst)": {
    summary: "A benign cyst of a lacrimal gland ductule, seen as a smooth translucent swelling in the upper outer fornix. It causes painless fullness of the outer upper lid that may enlarge when the person cries.",
    facts: [
      "A clear bluish cyst is seen when the upper lid is lifted.",
      "Swelling may vary in size and grow after crying.",
      "Usually harmless; removal is for symptoms or appearance.",
      "A solid or painful mass needs a different explanation."
    ],
    review: true
  },

  "Orbital Metastatic Neuroblastoma": {
    summary: "Spread of neuroblastoma, a childhood cancer of the sympathetic nervous system, to the bones of the orbit. It causes bruising around one or both eyes and proptosis in a young child without any injury.",
    facts: [
      "Bruised eyelids in a young child without trauma should raise this possibility.",
      "Proptosis may be on one or both sides and progresses over days to weeks.",
      "Horner syndrome or a droopy lid may also be present.",
      "Needs same-day paediatric referral; safeguarding concerns must not delay a medical cause being sought."
    ],
    review: true
  },

  "Subconjunctival Orbital Fat Prolapse": {
    summary: "Herniation of normal orbital fat forward under the conjunctiva through a weakness in the tissues around the globe. It appears as a soft yellow bulge in the outer corner of the eye, usually in older adults and often on both sides.",
    facts: [
      "A soft yellow mass in the upper outer fornix that can be pushed back is typical.",
      "It becomes more obvious when looking down and in.",
      "Usually painless and harmless; it can be mistaken for a tumour.",
      "Treated only if it causes irritation or cosmetic concern."
    ],
    review: true
  },

  "Herpes Simplex Stromal Keratitis (Immune / Necrotizing)": {
    summary: "A recurrent immune or necrotising inflammation of the corneal stroma caused by herpes simplex virus, usually in an eye with earlier herpes episodes. It presents as a red, light-sensitive eye with stromal haze or infiltrate, new vessels and blurred vision.",
    facts: [
      "Reduced corneal sensation and a history of earlier attacks point to herpes.",
      "The necrotising form can melt and perforate the cornea.",
      "Repeated episodes leave scarring, vessels and lasting loss of vision.",
      "Needs prompt corneal review for antiviral and carefully supervised steroid treatment."
    ],
    review: true
  },

  "Herpes Simplex Endotheliitis (Disciform Keratitis)": {
    summary: "An immune reaction to herpes simplex virus at the corneal endothelium that causes a round patch of stromal swelling with keratic precipitates underneath. Vision blurs and the eye is mildly red and light sensitive, often with earlier herpes episodes.",
    facts: [
      "The swelling is disc shaped with an intact epithelium and no infiltrate.",
      "Keratic precipitates sit right under the swollen area.",
      "Corneal sensation is often reduced and the eye pressure can rise.",
      "Responds to antiviral cover with topical steroid under specialist care."
    ],
    review: true
  },

  "Microsporidial Keratoconjunctivitis": {
    summary: "An infection of the corneal surface by microsporidia that causes many small raised coarse epithelial spots with a follicular conjunctivitis. It often follows exposure to muddy or dirty water and can look like a viral conjunctivitis.",
    facts: [
      "The lesions are raised, multifocal and stain coarsely, unlike the flat dots of viral keratitis.",
      "Exposure to soil, rain or muddy water is a common history.",
      "Scraping shows the spores and confirms the diagnosis.",
      "Often settles after debridement of the lesions."
    ],
    review: true
  },

  "Pythium Keratitis": {
    summary: "A severe corneal infection by the water mould Pythium that looks like fungal keratitis but spreads fast and responds poorly to antifungal drops. It shows a greyish reticular infiltrate with fine tentacle-like extensions and often follows injury or water exposure.",
    facts: [
      "Often mistaken for fungal keratitis and fails to respond to antifungal treatment.",
      "Spreads quickly toward the limbus and can perforate the cornea.",
      "Laboratory identification needs specific stains or culture.",
      "Needs same-day specialist care; early surgery is often required."
    ],
    review: true
  },

  "Nocardia Keratitis": {
    summary: "A slowly progressive bacterial keratitis caused by Nocardia, often after minor injury with soil or dust. It shows patchy superficial infiltrates in a wreath-like pattern and can be mistaken for fungal or herpetic disease.",
    facts: [
      "The infiltrates are patchy, superficial and arranged like a wreath.",
      "The course is slower than most bacterial ulcers.",
      "Steroid drops can worsen the outcome.",
      "Needs same-day corneal referral for scraping and targeted antibiotic drops."
    ],
    review: true
  },

  "Infectious Crystalline Keratopathy": {
    summary: "An indolent corneal infection in which bacteria grow in a branching, crystal-like pattern within the stroma with little inflammation. It usually affects a corneal graft or an eye using long-term steroid drops.",
    facts: [
      "The eye is often quiet despite the infection because of steroid use.",
      "Most often seen after corneal transplant surgery.",
      "Streptococci are the usual organisms.",
      "Needs prompt corneal referral for sampling and long courses of antibiotic drops."
    ],
    review: true
  },

  "Topical Anaesthetic Abuse Keratopathy": {
    summary: "A toxic keratopathy caused by repeated use of numbing eye drops, which leads to a non-healing epithelial defect and a ring-shaped stromal infiltrate. Pain is severe and out of keeping with the signs, and vision falls quickly.",
    facts: [
      "Often mistaken for an infection, especially Acanthamoeba keratitis.",
      "Patients may hide their use of anaesthetic drops.",
      "Stopping the drops is the key to recovery.",
      "Can melt and perforate the cornea; needs same-day referral."
    ],
    review: true
  },

  "Reis-Bücklers Corneal Dystrophy": {
    summary: "An inherited dystrophy of the Bowman layer that causes geographic grey-white opacities under the epithelium in both eyes. It starts in childhood with painful recurrent erosions and later reduces vision.",
    facts: [
      "Painful recurrent erosions in childhood are typical.",
      "Opacities are coarse and geographic at the level of Bowman layer.",
      "Inherited in a dominant pattern and linked to the TGFBI gene.",
      "Superficial laser keratectomy can restore vision but it often recurs."
    ],
    review: true
  },

  "Thiel-Behnke Corneal Dystrophy": {
    summary: "An inherited Bowman-layer dystrophy that forms honeycomb-shaped subepithelial opacities in both eyes. It causes recurrent painful erosions from childhood, with a slower and milder loss of vision than Reis-Bücklers dystrophy.",
    facts: [
      "The honeycomb pattern separates it from the geographic opacities of Reis-Bücklers dystrophy.",
      "Recurrent erosions are the main complaint early on.",
      "Inherited in a dominant pattern and linked to the TGFBI gene.",
      "Superficial laser keratectomy helps but the opacities can return."
    ],
    review: true
  },

  "Avellino Corneal Dystrophy (Granular Type 2)": {
    summary: "An inherited stromal dystrophy that combines granular deposits with lattice-like lines in both corneas. Many people have few symptoms until the deposits grow, and it can worsen sharply after laser refractive surgery.",
    facts: [
      "Shows a mix of discrete granular deposits and fine lattice lines.",
      "Laser refractive surgery can make the deposits much worse.",
      "Inherited in a dominant pattern and linked to the TGFBI gene.",
      "Genetic testing is worth considering before refractive surgery in affected families."
    ],
    review: true
  },

  "Fleck Corneal Dystrophy": {
    summary: "A rare inherited dystrophy with many tiny dandruff-like flecks scattered through the corneal stroma of both eyes. It is usually found by chance and rarely affects vision.",
    facts: [
      "The flecks are small, discrete and spread across the whole stroma.",
      "Vision is usually normal; some people notice mild light sensitivity.",
      "Inherited in a dominant pattern and linked to the PIKFYVE gene.",
      "No treatment is needed; reassurance is the main step."
    ],
    review: true
  },

  "Posterior Crocodile Shagreen (incl. Central Cloudy Dystrophy)": {
    summary: "A pattern of polygonal grey opacities separated by clear cracks in the deep central stroma, usually in both eyes. It is mostly an age-related finding, and a similar inherited form is called central cloudy dystrophy.",
    facts: [
      "Looks like crocodile skin, with grey polygons and clear lines between them.",
      "Vision is usually unaffected.",
      "Found by chance on slit-lamp examination, often in older adults.",
      "No treatment is needed."
    ],
    review: true
  },

  "Anterior Crocodile Shagreen": {
    summary: "A mosaic of polygonal grey opacities at the level of the Bowman layer in the central cornea. It is usually age related but can follow trauma or other corneal disease.",
    facts: [
      "The grey polygons sit just under the epithelium rather than deep in the stroma.",
      "A secondary form can follow injury or band keratopathy.",
      "Vision is usually not affected.",
      "No treatment is needed."
    ],
    review: true
  },

  "Cornea Farinata": {
    summary: "A harmless age-related change with many tiny flour-like grey dots in the deepest stroma just in front of Descemet membrane. It is seen best with retroillumination and does not affect vision.",
    facts: [
      "The dots are very fine and lie in the deep central stroma.",
      "Both eyes are usually affected.",
      "It is an incidental finding with no effect on vision.",
      "No treatment or follow-up is needed for this finding alone."
    ],
    review: true
  },

  "Polymorphic Amyloid Degeneration": {
    summary: "An age-related deposit of amyloid in the deep stroma that forms grey, refractile, branching filaments and dots in both corneas. It does not affect vision and is found by chance.",
    facts: [
      "The filaments can look like lattice lines but lie deeper and appear later in life.",
      "There is no family history or recurrent erosion, unlike lattice dystrophy.",
      "Vision is usually normal.",
      "No treatment is needed."
    ],
    review: true
  },

  "Lipid Keratopathy": {
    summary: "A yellow-white deposit of fat in the corneal stroma, usually next to new blood vessels after earlier inflammation, infection or injury. It can blur vision when it reaches the visual axis.",
    facts: [
      "The deposit is usually fed by nearby corneal vessels.",
      "Herpes keratitis and earlier injury are common causes.",
      "Treating the vessels can halt the deposit.",
      "A rare primary form appears without vessels or earlier disease."
    ],
    review: true
  },

  "Kayser-Fleischer Ring (Wilson Disease)": {
    summary: "A golden-brown ring of copper deposited in Descemet membrane at the edge of the cornea, seen in Wilson disease. It does not affect vision but signals a treatable disorder of copper metabolism affecting the liver and brain.",
    facts: [
      "The ring often starts at the top and bottom of the cornea.",
      "Gonioscopy may be needed to see an early ring.",
      "Most people with neurological Wilson disease have the ring.",
      "Needs prompt medical referral for liver and copper tests."
    ],
    review: true
  },

  "Cystinosis (Corneal Crystals)": {
    summary: "An inherited metabolic disease in which cystine crystals build up in the body, including fine glittering crystals throughout the cornea of both eyes. Children usually have kidney disease and marked light sensitivity.",
    facts: [
      "The crystals are fine, needle-like and fill the whole stroma.",
      "Light sensitivity is often severe.",
      "Usually found alongside kidney disease in childhood.",
      "Specific eye drops can dissolve the corneal crystals."
    ],
    review: true
  },

  "Fabry Disease (Cornea Verticillata)": {
    summary: "A whorl-like pattern of fine opacities in the corneal epithelium of both eyes caused by Fabry disease, an inherited lipid storage disorder. It does not affect vision but can be the first clue to a disease of the kidneys, heart and nerves.",
    facts: [
      "The same whorl pattern can be caused by drugs such as amiodarone, so check the medicine list.",
      "Female carriers often show the corneal whorls too.",
      "Vision is usually normal.",
      "Needs referral for systemic testing because enzyme treatment exists."
    ],
    review: true
  },

  "Mucopolysaccharidosis (Corneal Clouding)": {
    summary: "A diffuse ground-glass clouding of both corneas caused by storage of glycosaminoglycans in inherited mucopolysaccharidoses. It appears in childhood and slowly reduces vision, often alongside other body features of the disease.",
    facts: [
      "The clouding is diffuse and bilateral rather than a focal scar.",
      "Glaucoma and optic nerve or retinal problems can coexist.",
      "Clouding can hide raised pressure, so pressure readings need care.",
      "Needs paediatric and metabolic specialist care."
    ],
    review: true
  },

  "Corneal Haze after PRK": {
    summary: "A subepithelial scar-like haze that forms in the weeks to months after surface laser refractive surgery. It blurs vision, causes glare and halos, and can shift the refraction.",
    facts: [
      "Deeper ablations and ultraviolet exposure raise the risk.",
      "Mild haze often fades with time.",
      "Dense late haze may need further laser treatment with an antiscarring drug.",
      "Refer back to the refractive surgeon for assessment."
    ],
    review: true
  },

  "Diffuse Lamellar Keratitis (after LASIK)": {
    summary: "A sterile inflammation in the interface under a LASIK flap that appears as fine white granular cells spread like sand dunes. It usually starts within days of surgery and can blur vision if it progresses.",
    facts: [
      "The infiltrate stays in the interface and the anterior chamber is quiet.",
      "Severe pain or a focal dense spot suggests infection instead.",
      "Early cases settle with frequent topical steroid.",
      "Needs prompt review by the refractive surgeon; advanced stages need a flap lift."
    ],
    review: true
  },

  "Epithelial Ingrowth after LASIK": {
    summary: "Growth of surface epithelial cells under a LASIK flap, seen as grey-white pearly nests in the interface. Small peripheral nests are harmless, but growth toward the centre blurs vision and can melt the flap.",
    facts: [
      "More common after flap lifts and enhancements.",
      "Peripheral nests that do not grow can be watched.",
      "Growth toward the visual axis or flap melting needs a flap lift and removal.",
      "Refer to the refractive surgeon for monitoring."
    ],
    review: true
  },

  "LASIK Flap Striae / Dislocation": {
    summary: "Wrinkles in a LASIK flap or a flap that has slipped out of place, either soon after surgery or after later eye injury. It causes distorted or blurred vision and discomfort.",
    facts: [
      "Even years after LASIK, an eye injury can displace the flap.",
      "Fine striae in the visual axis cause distortion and ghosting.",
      "A displaced flap needs same-day repositioning to prevent ingrowth and scarring.",
      "Refer to the refractive surgeon."
    ],
    review: true
  },

  "Pressure-Induced Stromal Keratitis (after LASIK)": {
    summary: "A steroid-related rise in eye pressure after LASIK that pushes fluid into the flap interface, creating haze or a fluid cleft. It mimics diffuse lamellar keratitis but worsens with more steroid.",
    facts: [
      "Central pressure readings can be falsely low because of the interface fluid.",
      "Measure pressure away from the flap or with a device less affected by it.",
      "Stopping steroid and lowering the pressure clears the interface.",
      "Needs prompt review to avoid glaucomatous damage."
    ],
    review: true
  },

  "Corneal Neuropathic Pain": {
    summary: "Ongoing eye pain caused by damaged or overactive corneal nerves, where the pain is much worse than the signs on examination. It often follows refractive surgery, dry eye disease or nerve injury.",
    facts: [
      "Pain, burning and light sensitivity persist despite a nearly normal surface.",
      "A numbing drop that does not relieve the pain suggests a central cause.",
      "Standard dry eye treatment often helps little.",
      "Care is shared with pain and neurology specialists."
    ],
    review: true
  },

  "Endothelial Keratoplasty Graft Detachment (DMEK / DSEK)": {
    summary: "Separation of a thin endothelial transplant from the back of the cornea after DMEK or DSEK surgery. The cornea over the detached area stays or becomes swollen and vision does not clear.",
    facts: [
      "Most detachments are seen in the first weeks after surgery.",
      "Larger detachments are treated with a fresh air or gas bubble.",
      "Rubbing the eye or poor positioning can contribute.",
      "Refer back to the corneal surgeon promptly."
    ],
    review: true
  },

  "Corneal Graft Failure (Non-Rejection Endothelial Failure)": {
    summary: "Gradual clouding of a corneal transplant because its endothelial cells wear out, without the inflammation of rejection. Vision slowly worsens over months to years as the graft swells.",
    facts: [
      "The eye is quiet, with no keratic precipitates or rejection line.",
      "Endothelial cell loss continues over the life of a graft.",
      "Raised eye pressure and earlier rejection speed up failure.",
      "Regrafting is the usual treatment; refer to the corneal surgeon."
    ],
    review: true
  },

  "Megalocornea": {
    summary: "An inherited condition in which both corneas are abnormally large but clear, with a deep anterior chamber and normal eye pressure. It is mostly X-linked and seen in boys.",
    facts: [
      "It must be told apart from congenital glaucoma, which has raised pressure, watering and a cloudy cornea.",
      "The lens can become loose and cataract may develop early.",
      "Refractive errors are common.",
      "Needs pressure measurement and periodic review."
    ],
    review: true
  },

  "Microcornea": {
    summary: "A congenital condition in which the cornea is unusually small in an otherwise normally formed eye. It is often associated with hyperopia, cataract and a crowded anterior segment.",
    facts: [
      "The narrow angle raises the risk of angle-closure glaucoma.",
      "Congenital cataract often occurs alongside it.",
      "It can be inherited or part of a wider syndrome.",
      "Needs glaucoma monitoring and refraction."
    ],
    review: true
  },

  "Sclerocornea": {
    summary: "A congenital condition in which white scleral-like tissue extends into the cornea, blurring the limbus. It ranges from a peripheral band to a completely white cornea and is present from birth.",
    facts: [
      "The cornea is often flat, with a hyperopic refraction.",
      "Often affects both eyes and may come with other eye or body anomalies.",
      "Total forms need early corneal surgery to protect visual development.",
      "Needs paediatric corneal referral."
    ],
    review: true
  },

  "Posterior Keratoconus": {
    summary: "A rare congenital, non-progressive hollowing of the back surface of the cornea, often with haze over the area. It can cause irregular astigmatism and amblyopia in childhood.",
    facts: [
      "The front surface of the cornea is usually normal.",
      "Unlike keratoconus, it does not progress.",
      "Amblyopia treatment is the main step in children.",
      "Usually affects one eye."
    ],
    review: true
  },

  "Brittle Cornea Syndrome": {
    summary: "A rare inherited connective tissue disorder with very thin corneas and blue sclerae, where minor injury can rupture the eye. It is often found in childhood with high myopia and may come with hearing loss and loose joints.",
    facts: [
      "The cornea is thin across its whole width, often with keratoglobus.",
      "Minor knocks can cause corneal rupture.",
      "Protective glasses are strongly advised.",
      "Needs genetic and corneal specialist review."
    ],
    review: true
  },

  "Corneal Perforation (Non-traumatic)": {
    summary: "A full-thickness hole in the cornea caused by infection, melting or severe thinning rather than injury. It causes a sudden gush of fluid, a shallow anterior chamber and a fall in vision.",
    facts: [
      "A positive Seidel test confirms the leak.",
      "Causes include infected ulcers, autoimmune melts and neurotrophic disease.",
      "Do not press on the eye; protect it with a shield.",
      "Needs same-day corneal referral."
    ],
    review: true
  },

  "White Limbal Girdle of Vogt": {
    summary: "A harmless age-related chalky white arc at the nasal and temporal limbus of both eyes. It does not affect vision.",
    facts: [
      "The arc lies in the line of the open lids at three and nine o'clock.",
      "It can be separated from the limbus by a clear zone or touch it.",
      "Not linked to any systemic disease.",
      "No treatment is needed."
    ],
    review: true
  },

  "Brown-McLean Syndrome": {
    summary: "Swelling of the peripheral cornea with a clear central area, usually years after cataract surgery, especially when the lens was removed without an implant. It rarely affects central vision.",
    facts: [
      "The swelling spares the central cornea.",
      "Orange-brown spots may lie on the endothelium beneath the swelling.",
      "Most patients need no treatment.",
      "Monitor for spread toward the centre."
    ],
    review: true
  },

  "Furrow Degeneration": {
    summary: "A harmless age-related thinning of the peripheral cornea in the clear zone between the limbus and an arcus. It does not perforate and rarely affects vision.",
    facts: [
      "The epithelium is intact and the eye is quiet.",
      "There are no vessels or lipid edge, unlike Terrien degeneration.",
      "Inflammatory melts must be excluded if the eye is red or painful.",
      "No treatment is needed."
    ],
    review: true
  },

  "Adenoviral Subepithelial Infiltrates (EKC)": {
    summary: "Round immune infiltrates just beneath the corneal epithelium that appear as epidemic keratoconjunctivitis settles. They cause glare, light sensitivity and blur that can linger for weeks or months.",
    facts: [
      "Usually follows a recent red watery eye with follicles and a tender preauricular node.",
      "The infiltrates are an immune reaction rather than active infection and can recur when treatment is tapered.",
      "Topical steroid shortens symptoms but prolongs the course, so treatment is reserved for significant visual disturbance."
    ],
    review: true
  },

  "Pharyngoconjunctival Fever": {
    summary: "An adenoviral illness, mostly in children, combining fever, sore throat and a follicular conjunctivitis. It spreads easily in schools, households and poorly chlorinated swimming pools.",
    facts: [
      "Watery discharge, follicles and a preauricular node with a systemic upper respiratory illness are the pattern.",
      "Keratitis is usually milder than in epidemic keratoconjunctivitis.",
      "Management is supportive with strict hand hygiene and time off school while the eye is discharging."
    ],
    review: true
  },

  "Acute Haemorrhagic Conjunctivitis (Enteroviral)": {
    summary: "A highly contagious enterovirus or coxsackievirus conjunctivitis that begins abruptly with pain, watering and patches of bleeding under the conjunctiva. It occurs in epidemics, especially in warm crowded settings.",
    facts: [
      "Subconjunctival haemorrhages with follicles and lid swelling in a rapidly spreading outbreak suggest the diagnosis.",
      "It usually settles on its own within about a week or two.",
      "Rare neurological complications have been reported with some enterovirus strains."
    ],
    review: true
  },

  "Hyperacute Gonococcal Conjunctivitis": {
    summary: "A rapidly progressive conjunctivitis caused by Neisseria gonorrhoeae, with copious pus that reforms quickly after wiping, marked chemosis and lid swelling. The organism can penetrate intact corneal epithelium and perforate the cornea within days.",
    facts: [
      "Needs same-day assessment, conjunctival swabs for Gram stain and culture, and systemic antibiotics.",
      "Usually sexually acquired in adults; sexual health referral and partner treatment are part of care.",
      "Frequent irrigation of the discharge and close review of the cornea are important."
    ],
    review: true
  },

  "Membranous / Pseudomembranous Conjunctivitis": {
    summary: "A severe conjunctivitis in which a layer of fibrin and inflammatory cells coats the tarsal conjunctiva. Adenovirus is the commonest cause, with streptococcal, diphtheritic and other bacterial infections and severe mucosal disease less often responsible.",
    facts: [
      "A pseudomembrane peels away cleanly; a true membrane bleeds when removed.",
      "Removing the membrane eases discomfort and reduces the risk of scarring.",
      "Untreated membranes can lead to symblepharon and lasting conjunctival scarring."
    ],
    review: true
  },

  "Parinaud Oculoglandular Syndrome": {
    summary: "A one-sided granulomatous conjunctivitis with a prominent swollen preauricular or submandibular lymph node. Cat scratch disease from Bartonella is the commonest cause, with tularaemia, tuberculosis and other infections less often.",
    facts: [
      "A history of cat contact, especially a kitten, is a strong clue.",
      "Serology for Bartonella helps confirm the cause.",
      "Check the fundus, as Bartonella can also cause neuroretinitis."
    ],
    review: true
  },

  "Conjunctival Papilloma": {
    summary: "A benign fleshy growth of the conjunctiva with a strawberry-like surface of fine vascular loops, often linked to human papillomavirus. It commonly sits in the fornix, caruncle or near the limbus.",
    facts: [
      "Lesions in younger people tend to be multiple and stalked; limbal lesions in older adults need care to exclude squamous neoplasia.",
      "Recurrence after excision is common, so specialist removal with adjuvant treatment is preferred.",
      "Large lesions near the cornea can disturb vision or cause a foreign body feeling."
    ],
    review: true
  },

  "Primary Acquired Melanosis (Conjunctiva)": {
    summary: "Flat, patchy brown pigmentation of the conjunctiva that appears in middle or later life, usually in one eye of a fair-skinned person. Some lesions contain atypical melanocytes and can progress to conjunctival melanoma.",
    facts: [
      "Unlike a naevus it has no cysts, appears in adulthood and may wax, wane or spread.",
      "Larger extent and atypia on biopsy carry a higher risk of melanoma.",
      "Needs specialist review with photographs, and biopsy of extensive or changing areas."
    ],
    review: true
  },

  "Complexion-Associated (Racial) Melanosis": {
    summary: "Benign flat brown pigmentation around the limbus in both eyes, common in people with darker skin. It is present from early life and does not need treatment.",
    facts: [
      "Symmetry, a perilimbal pattern and stability over time distinguish it from acquired melanosis.",
      "A new raised, enlarging or one-sided area within it still needs assessment.",
      "Its main value is in avoiding unnecessary alarm and biopsy."
    ],
    review: true
  },

  "Conjunctival Kaposi Sarcoma": {
    summary: "A vascular tumour linked to human herpesvirus 8 that appears as a red to purple mass on the conjunctiva or eyelid, most often in people with HIV or other immune suppression. It is easily mistaken for a subconjunctival haemorrhage or pyogenic granuloma.",
    facts: [
      "A persistent or enlarging red patch that does not clear like a haemorrhage should raise suspicion.",
      "It can be the first sign of HIV infection, so HIV testing is part of the work-up.",
      "Treatment combines control of the immune state with local excision, radiotherapy or chemotherapy."
    ],
    review: true
  },

  "Conjunctival Amyloidosis": {
    summary: "A slowly growing waxy yellow-pink deposit of amyloid protein in the conjunctiva, often in the fornix or tarsal conjunctiva. It may cause recurrent bleeding under the conjunctiva, a droopy lid or irritation.",
    facts: [
      "Most cases are localised, but biopsy and screening for systemic amyloidosis or lymphoproliferative disease are advised.",
      "Recurrent spontaneous subconjunctival haemorrhage in a young or middle-aged adult is a clue.",
      "Treatment is usually surgical debulking, and recurrence is possible."
    ],
    review: true
  },

  "Conjunctival Lymphangiectasia": {
    summary: "Dilated lymphatic channels in the bulbar conjunctiva that look like a string of clear beads or a localised bubbly swelling. Blood can fill the channels, giving a haemorrhagic form.",
    facts: [
      "Often follows inflammation, surgery or radiotherapy, though many cases have no clear cause.",
      "Symptoms include irritation, watering and a feeling of a lump on the eye.",
      "Persistent symptomatic cases can be treated with excision or other local procedures."
    ],
    review: true
  },

  "Pseudopterygium": {
    summary: "A fold of conjunctiva stuck to the cornea after injury, burns, ulcers, surgery or inflammation, rather than a true degenerative pterygium. It can lie anywhere around the limbus and may limit eye movement or blur vision.",
    facts: [
      "A probe passes underneath the neck of a pseudopterygium, unlike a true pterygium.",
      "It does not follow the usual nasal, sun-related pattern of pterygium.",
      "Treatment depends on the cause and the extent of corneal involvement."
    ],
    review: true
  },

  "Lid Wiper Epitheliopathy": {
    summary: "Staining of the strip of lid margin that wipes across the eye during blinking, caused by friction from a poor tear film or a contact lens. It is a common hidden cause of dry eye and contact lens discomfort.",
    facts: [
      "Seen by everting the lid after fluorescein or lissamine green dye.",
      "Symptoms can be out of proportion to the corneal findings.",
      "Lubrication, lens material changes and treating lid disease help."
    ],
    review: true
  },

  "Sjogren Syndrome Dry Eye": {
    summary: "Severe aqueous tear deficiency caused by autoimmune damage to the lacrimal and salivary glands, giving dry, gritty eyes together with a dry mouth. It mostly affects middle-aged women and may be primary or linked to rheumatoid arthritis, lupus and similar diseases.",
    facts: [
      "Markedly reduced tear production with corneal staining and filaments is typical.",
      "Antibody tests and specialist rheumatology input confirm the diagnosis.",
      "Patients carry a higher risk of lymphoma, so new gland swelling needs review."
    ],
    review: true
  },

  "Ocular Graft-versus-Host Disease": {
    summary: "Immune attack on the lacrimal glands and ocular surface after allogeneic bone marrow or stem cell transplant. It causes severe dry eye, conjunctival inflammation and scarring, and can lead to corneal ulceration.",
    facts: [
      "Dry eye after a transplant should prompt early ophthalmic review.",
      "Diagnosis combines symptom scores, tear testing, corneal staining and conjunctival redness.",
      "Care is shared with the transplant team and often needs intensive lubrication and anti-inflammatory treatment."
    ],
    review: true
  },

  "Mucus Fishing Syndrome": {
    summary: "A cycle in which repeatedly pulling mucus out of the eye injures the conjunctiva, which then makes more mucus. It usually starts with an underlying surface problem such as dry eye or allergy.",
    facts: [
      "Ask directly about removing strands with a finger or tissue, as patients rarely mention it.",
      "Rose bengal or lissamine staining often shows the injured area of conjunctiva.",
      "Stopping the habit and treating the underlying condition breaks the cycle."
    ],
    review: true
  },

  "Pingueculitis": {
    summary: "Inflammation of a pinguecula, the yellowish degenerative patch beside the cornea, giving a localised red irritated area. It is often triggered by sun, wind, dust or dry conditions.",
    facts: [
      "The redness centres on the pinguecula itself, usually on the nasal side.",
      "Lubricants and a short course of anti-inflammatory drops usually settle it.",
      "Episcleritis and nodular scleritis are the main alternatives to consider."
    ],
    review: true
  },

  "Contact Lens Peripheral Ulcer (CLPU)": {
    summary: "A small round sterile infiltrate in the peripheral cornea with an overlying epithelial defect, linked to bacterial toxins on soft contact lenses. It is usually single, small and accompanied by localised redness and moderate discomfort.",
    facts: [
      "It must be told apart from early microbial keratitis, which is larger, more central and more painful.",
      "It leaves a small round scar and usually resolves once lens wear stops.",
      "Extended or overnight wear increases the risk."
    ],
    review: true
  },

  "Contact Lens Sterile Infiltrative Keratitis": {
    summary: "Small, often multiple, inflammatory infiltrates in the cornea of a contact lens wearer, with the overlying epithelium intact or only lightly stained. Discomfort and redness are usually milder than in infection.",
    facts: [
      "Linked to lens care solutions, bacterial bioburden and extended wear.",
      "Any infiltrate with an epithelial defect, marked pain or central position is treated as infective until proven otherwise.",
      "Stopping lens wear usually allows recovery."
    ],
    review: true
  },

  "Solution-Induced Corneal Staining": {
    summary: "Diffuse punctate corneal staining, often in a ring over the mid-periphery, caused by an interaction between a soft lens material and its care solution. It is usually found within hours of lens insertion.",
    facts: [
      "Often symptom-free but can cause burning and reduced comfort.",
      "Switching to a compatible solution or a peroxide system usually resolves it.",
      "It may be associated with a higher rate of inflammatory events."
    ],
    review: true
  },

  "Tight Lens Syndrome": {
    summary: "An acute red, painful eye in a contact lens wearer whose lens has tightened and stopped moving, often after overnight wear. The lens leaves an indented ring on the conjunctiva and can cause corneal swelling and anterior chamber reaction.",
    facts: [
      "The lens shows no movement on blinking and may be hard to remove.",
      "Removing the lens and refitting with a looser design prevents recurrence.",
      "Microbial keratitis must be excluded if there is an infiltrate or defect."
    ],
    review: true
  },

  "Contact Lens Deposits (Spoilation)": {
    summary: "Build-up of protein, lipid and other material on a contact lens that blurs vision and reduces comfort. It is more likely with older lenses, poor cleaning and some lens materials or tear films.",
    facts: [
      "Deposits are a common trigger for giant papillary conjunctivitis.",
      "More frequent lens replacement and proper cleaning usually solve it.",
      "Meibomian gland dysfunction can add lipid to the lens surface."
    ],
    review: true
  },

  "Superior Epithelial Arcuate Lesion (SEAL)": {
    summary: "A thin curved split in the superior corneal epithelium under the upper lid, caused by mechanical pressure from a stiff or poorly fitting soft lens. Many patients have few symptoms, others notice mild irritation.",
    facts: [
      "Typically seen with higher-modulus silicone hydrogel lenses.",
      "Stopping lens wear for a few days lets it heal, and a lens change helps prevent return.",
      "Unlike infection there is no infiltrate or marked pain."
    ],
    review: true
  },

  "Three and Nine O'Clock Staining (RGP)": {
    summary: "Drying of the peripheral cornea next to the edges of a rigid gas permeable lens, seen as staining in the horizontal meridian. It is linked to lens edge design, incomplete blinking and poor tear film.",
    facts: [
      "Often accompanied by redness of the nearby conjunctiva.",
      "Severe cases can lead to vascularised limbal keratitis or dellen.",
      "Changing lens fit and edge design and improving blinking help."
    ],
    review: true
  },

  "Contact Lens-Induced Ptosis": {
    summary: "A slowly developing droop of the upper lid in long-term contact lens wearers, especially of rigid lenses. Repeated lid stretching on lens removal and chronic papillary inflammation weaken the levator attachment.",
    facts: [
      "Usually seen in younger adults who would not otherwise be expected to have age-related ptosis.",
      "A retained lens in the upper fornix should be excluded.",
      "Pupil changes, double vision or fatigable droop point to a neurological cause instead."
    ],
    review: true
  },

  "Retained Contact Lens (Lost in Fornix)": {
    summary: "A contact lens that has slipped into the upper fornix and stayed there, sometimes for years. It can cause chronic discharge, redness, lid swelling, ptosis or a lump under the lid.",
    facts: [
      "Double eversion of the upper lid or sweeping the fornix usually finds the lens.",
      "Rigid lenses can become embedded and mimic a tumour or cyst.",
      "Ask about lost lenses in anyone with one-sided chronic discharge or ptosis who wears or wore lenses."
    ],
    review: true
  },

  "Primary Angle Closure Suspect (PACS)": {
    summary: "An eye whose drainage angle is narrow enough for the iris to touch the trabecular meshwork, but with normal pressure, no adhesions in the angle and a healthy optic nerve. It is usually found on routine examination in a symptom-free, often long-sighted, older adult.",
    facts: [
      "Diagnosed on gonioscopy, where the meshwork is hidden over much of the angle.",
      "Pressure, optic disc and visual field are normal and there are no peripheral anterior synechiae.",
      "Dilating drops, some cold, allergy and mood medicines, and dim light can trigger an acute attack in a predisposed eye.",
      "Needs glaucoma review; laser iridotomy is weighed case by case."
    ],
    review: true
  },

  "Primary Angle Closure (PAC)": {
    summary: "A narrow drainage angle that has already caused peripheral anterior synechiae or raised pressure, but without glaucomatous damage to the optic nerve yet. It sits between the angle closure suspect and established angle closure glaucoma.",
    facts: [
      "Gonioscopy shows iridotrabecular contact with peripheral anterior synechiae.",
      "Optic disc and visual field are still normal, which separates it from angle closure glaucoma.",
      "May give episodes of blurred vision with coloured haloes, often in dim light.",
      "Needs glaucoma referral; laser iridotomy and lens surgery are the usual options."
    ],
    review: true
  },

  "Drug-induced Bilateral Angle Closure (Topiramate / Sulfa)": {
    summary: "Swelling of the ciliary body and choroid, caused by topiramate or another sulfa-type medicine, pushes the lens and iris forward and closes the angle in both eyes. It typically starts within days of starting or increasing the drug, with sudden blurring of distance vision, pain and raised pressure.",
    facts: [
      "Both eyes are affected together, with a sudden shift towards short sight.",
      "The anterior chamber is uniformly shallow and ciliochoroidal effusion may be seen on ultrasound.",
      "Laser iridotomy does not help, because the mechanism is not pupillary block.",
      "Needs same-day care: stop the drug with the prescriber and lower the pressure."
    ],
    review: true
  },

  "Pseudophakic Pupillary Block": {
    summary: "After cataract surgery, the pupil becomes blocked by the lens implant, vitreous or inflammatory adhesions, so aqueous builds up behind the iris and bows it forward. Pressure rises, with pain, redness and blurred vision.",
    facts: [
      "The iris bows forward with a shallow peripheral chamber while the centre may stay deeper.",
      "More likely with anterior chamber or sulcus lenses, or with post-operative inflammation.",
      "Separated from aqueous misdirection by the iris bombe and a response to a patent iridotomy.",
      "Needs same-day review to lower pressure and open a peripheral iridotomy."
    ],
    review: true
  },

  "Secondary Angle Closure from Posterior Segment Causes": {
    summary: "The lens and iris are pushed forward from behind, by ciliary body congestion after a scleral buckle, a central retinal vein occlusion or a choroidal effusion, and the angle closes. It usually affects one eye and the chamber is shallow both centrally and peripherally.",
    facts: [
      "Look for recent retinal surgery, a swollen fundus with venous haemorrhages, or choroidal elevation.",
      "Iridotomy alone often fails because the cause lies behind the iris.",
      "The other eye usually has an open angle, which helps separate it from primary angle closure.",
      "Needs same-day review when the pressure is high."
    ],
    review: true
  },

  "Nanophthalmos": {
    summary: "A small eye with a short axial length, thick sclera and a relatively large lens, giving very high long-sightedness in both eyes. It predisposes to angle closure and to uveal effusion, especially around eye surgery.",
    facts: [
      "Both eyes are usually affected and it may run in families.",
      "The anterior chamber is crowded and angle closure often presents in middle age.",
      "Choroidal folds and uveal effusion may be seen in the fundus.",
      "Intraocular surgery carries a high risk of complications and is best done by an experienced surgeon."
    ],
    review: true
  },

  "Pigment Dispersion Syndrome": {
    summary: "Pigment rubs off the back of the iris onto the lens zonules and drains into the trabecular meshwork, but the pressure and optic nerve are still normal. It is typically seen in young, short-sighted adults.",
    facts: [
      "Signs include a vertical pigment line on the corneal endothelium, radial slit-like iris transillumination defects and a heavily pigmented angle.",
      "The iris often bows backwards in a concave shape.",
      "Exercise or pupil dilation can release pigment and briefly raise pressure, with blurred vision or haloes.",
      "Needs periodic pressure and optic nerve checks because some patients develop pigmentary glaucoma."
    ],
    review: true
  },

  "Axenfeld-Rieger Syndrome": {
    summary: "An inherited developmental anomaly of the front of the eye with a prominent, forward Schwalbe line, iris strands to the angle, a thin iris and a displaced or extra pupil. Glaucoma develops in many of those affected, in childhood or adult life.",
    facts: [
      "Usually both eyes, often with a family history.",
      "Body features may include small or missing teeth, a flat mid-face and extra skin around the navel.",
      "Corneal endothelium is normal, which helps separate it from ICE syndrome.",
      "Needs lifelong glaucoma monitoring and genetic counselling."
    ],
    review: true
  },

  "Sturge-Weber Syndrome Glaucoma": {
    summary: "Glaucoma on the side of a facial port-wine birthmark, caused by an abnormal angle and raised episcleral venous pressure. It may be present from birth, with a large cloudy cornea, or appear later in childhood or adult life.",
    facts: [
      "Risk is highest when the birthmark involves the upper eyelid or forehead.",
      "Dilated episcleral vessels and a diffuse choroidal haemangioma may be seen in the same eye.",
      "Seizures and brain involvement are part of the syndrome, so neurology input is needed.",
      "Needs regular pressure checks from infancy; surgery carries a risk of choroidal effusion."
    ],
    review: true
  },

  "Glaucoma from Raised Episcleral Venous Pressure (Idiopathic)": {
    summary: "Raised pressure in the veins on the surface of the eye slows aqueous drainage through an open angle and raises eye pressure. In the idiopathic form no orbital or vascular cause is found.",
    facts: [
      "The eye looks chronically red from dilated, tortuous episcleral veins.",
      "Gonioscopy may show blood filling Schlemm canal in an open angle.",
      "A carotid-cavernous fistula, orbital disease and Sturge-Weber syndrome must be excluded first.",
      "Filtering surgery carries a raised risk of choroidal effusion."
    ],
    review: true
  },

  "Iridoschisis": {
    summary: "The front layer of the iris splits away from the back layer and breaks into loose fibres that float in the anterior chamber, usually in the lower iris of older adults. It is strongly associated with angle closure glaucoma.",
    facts: [
      "Often affects both eyes, most often the inferior iris.",
      "Floating fibres can touch the cornea and cause local corneal swelling.",
      "A finding of iridoschisis should prompt gonioscopy and a glaucoma assessment.",
      "Cataract surgery needs care because the loose iris fibres can be drawn into instruments."
    ],
    review: true
  },

  "Lens Particle Glaucoma": {
    summary: "Fragments of lens cortex released by cataract surgery, laser capsulotomy or a penetrating injury block the trabecular meshwork and raise the pressure. It appears days to weeks after the event, with a red, painful eye.",
    facts: [
      "White fluffy lens material is seen floating in the anterior chamber with cells and flare.",
      "The lens capsule has been breached, unlike phacolytic glaucoma.",
      "The pressure rise is related to the amount of free lens material.",
      "Needs prompt pressure control and often removal of the lens material."
    ],
    review: true
  },

  "Silicone Oil-Induced Raised IOP": {
    summary: "Raised pressure in an eye filled with silicone oil after retinal detachment surgery, from oil or emulsified droplets entering the anterior chamber and angle, pupillary block or inflammation. It can appear early or many months after surgery.",
    facts: [
      "Oil bubbles collect at the top of the anterior chamber, giving an upside-down layer.",
      "Aphakic eyes are at higher risk of pupillary block by oil.",
      "Gonioscopy may show oil droplets in the upper angle.",
      "Pressure control may require removal of the oil, planned with the retinal surgeon."
    ],
    review: true
  },

  "Raised IOP after Vitrectomy with Gas Tamponade": {
    summary: "An expanding gas bubble placed during retinal surgery raises eye pressure, especially in the first days, or suddenly if the patient flies, travels to altitude or receives nitrous oxide anaesthesia. The eye becomes painful and vision may fall sharply.",
    facts: [
      "A gas bubble is visible in the vitreous cavity, sometimes pushing the lens and iris forward.",
      "Very high pressure can block the central retinal artery and cause permanent loss of vision.",
      "Patients with gas in the eye must not fly or have nitrous oxide anaesthesia until it has gone.",
      "Needs same-day pressure check and treatment, with the retinal team."
    ],
    review: true
  },

  "Blebitis": {
    summary: "Infection of a trabeculectomy bleb without spread into the vitreous. The bleb looks milky or infiltrated with intense redness around it, and the eye is sore, sticky and light sensitive.",
    facts: [
      "Can occur years after filtering surgery, more often with thin cystic or leaking blebs.",
      "Anterior chamber cells may be present but the vitreous is clear.",
      "Any vitreous haze or a hypopyon suggests progression to bleb-related endophthalmitis.",
      "Needs same-day ophthalmic review and intensive antibiotic treatment."
    ],
    review: true
  },

  "Bleb-related Endophthalmitis": {
    summary: "Infection that spreads from a filtering bleb into the inside of the eye, often months or years after glaucoma surgery. It causes rapid loss of vision, severe pain, a hypopyon and vitreous inflammation.",
    facts: [
      "The bleb is milky and infiltrated, with marked redness and discharge.",
      "Streptococcal and other virulent organisms are common, so visual outcomes are often poor.",
      "Separated from blebitis by vitreous involvement.",
      "Emergency: needs same-day vitreous sampling and intravitreal antibiotics."
    ],
    review: true
  },

  "Bleb Leak": {
    summary: "Aqueous escapes through a hole or thin area in the conjunctiva over a trabeculectomy bleb, shown by a positive Seidel test. It may cause low pressure, a shallow chamber, watering and blurred vision.",
    facts: [
      "Early leaks come from wound edges; late leaks come from thin, avascular cystic blebs.",
      "A leaking bleb is a gateway for infection.",
      "Low pressure can lead to choroidal effusion and hypotony maculopathy.",
      "Needs prompt glaucoma review; treatment ranges from a bandage lens to surgical revision."
    ],
    review: true
  },

  "Encapsulated Bleb (Tenon Cyst)": {
    summary: "A tense, dome-shaped, thick-walled bleb forms weeks after trabeculectomy because a fibrous capsule walls off the aqueous. Pressure rises again even though the bleb looks prominent.",
    facts: [
      "The bleb is localised, elevated and has engorged vessels over it.",
      "Usually appears in the first months after surgery.",
      "Massage, needling or revision may restore filtration.",
      "Needs glaucoma follow-up because pressure control is lost."
    ],
    review: true
  },

  "Overfiltration after Trabeculectomy": {
    summary: "Too much aqueous drains through a trabeculectomy without a leak, so the eye pressure falls very low. The chamber shallows and choroidal effusion or hypotony maculopathy can blur vision.",
    facts: [
      "The bleb is often large, diffuse or avascular, and the Seidel test is negative.",
      "Choroidal effusions and folds in the macula may be seen.",
      "A lens touching the cornea in a flat chamber needs urgent attention.",
      "Treatment ranges from observation to resuturing the scleral flap."
    ],
    review: true
  },

  "Glaucoma Drainage Device Tube Exposure": {
    summary: "The tube or plate of a glaucoma drainage implant erodes through its patch graft and conjunctiva and becomes exposed on the eye surface. It may cause irritation and discharge, or be found at routine review.",
    facts: [
      "Visible tube or plate material lies on the ocular surface, often with surrounding redness.",
      "Exposure opens a route for infection into the eye.",
      "More likely with thin grafts, previous surgeries, inflammation and surface disease.",
      "Needs prompt surgical review for graft repair; any pain or reduced vision needs same-day assessment."
    ],
    review: true
  },

  "Prostaglandin-associated Periorbitopathy": {
    summary: "Long-term prostaglandin glaucoma drops shrink the fat around the eye, giving a hollow upper lid, loss of lid fullness and a sunken look, often with longer lashes and darker skin. It usually affects the treated eye more.",
    facts: [
      "A deepened upper lid sulcus, involution of dermatochalasis and lash growth are typical.",
      "Iris darkening and periocular skin pigmentation may accompany it.",
      "Changes often improve after the drop is stopped or switched.",
      "Can make eye pressure readings and future glaucoma surgery more difficult."
    ],
    review: true
  },

  "Brimonidine Allergic Conjunctivitis": {
    summary: "An allergic reaction to brimonidine glaucoma drops, giving a red, itchy, follicular conjunctivitis and often eczema of the eyelids. It usually begins months after starting the drop.",
    facts: [
      "Follicles in the lower fornix with itching and red eyelid skin are typical.",
      "Affects the eyes being treated and settles after the drop is stopped.",
      "No enlarged lymph node or purulent discharge, which helps separate it from infection.",
      "Pressure control must be reviewed when the drop is withdrawn."
    ],
    review: true
  },

  "Epithelial Downgrowth": {
    summary: "Surface epithelium grows into the eye through a surgical or traumatic wound and spreads as a sheet over the back of the cornea, the angle and the iris. It causes a slowly advancing membrane, corneal swelling and hard-to-control glaucoma.",
    facts: [
      "A grey translucent membrane with a scalloped edge advances on the back of the cornea.",
      "Often linked to a leaking or poorly healed wound.",
      "Glaucoma results from the membrane covering the angle.",
      "Needs specialist referral; treatment is difficult and often surgical."
    ],
    review: true
  },

  "Cyclodialysis Cleft": {
    summary: "The ciliary body is torn away from the scleral spur by blunt trauma or surgery, opening a direct drainage path to the suprachoroidal space. The eye pressure becomes very low and vision blurs from hypotony maculopathy.",
    facts: [
      "Gonioscopy shows a deep gap between the scleral spur and the ciliary body.",
      "Low pressure with a shallow chamber, choroidal folds and swollen disc may be seen.",
      "Closure of the cleft can cause a sudden pressure spike.",
      "Needs glaucoma referral; treatment ranges from drops to laser or surgical repair."
    ],
    review: true
  },

  "Uveitic Pupillary Block (Iris Bombe)": {
    summary: "In uveitis, adhesions between the iris and lens all round the pupil stop aqueous flowing forward, so the iris balloons forward and closes the angle. Pressure rises with pain, redness and blurred vision.",
    facts: [
      "The iris bows forward like a sail with a deep centre and shallow periphery.",
      "Signs of past or active uveitis are present, such as posterior synechiae and keratic precipitates.",
      "Iridotomies in inflamed eyes can close, so more than one may be needed.",
      "Needs same-day review to lower the pressure and relieve the block."
    ],
    review: true
  },

  "Iridociliary Cysts (Pseudoplateau Iris)": {
    summary: "Fluid-filled cysts behind the iris push its periphery forward and narrow the angle, mimicking plateau iris. They are often multiple and found in both eyes of younger adults.",
    facts: [
      "The peripheral iris looks bumpy or bulging in one or more sectors.",
      "Ultrasound biomicroscopy confirms thin-walled cysts and separates them from solid tumours.",
      "Most need only observation, but some cause angle closure.",
      "Refer for imaging when a bulge of the iris is seen."
    ],
    review: true
  },

  "Congenital Ectropion Uveae": {
    summary: "A congenital, usually one-sided, anomaly in which the dark pigment layer of the iris extends onto its front surface around the pupil, with an abnormal angle. Glaucoma often appears in childhood or adolescence and can be severe.",
    facts: [
      "Smooth, glassy iris surface with a ring of pigment epithelium at the pupil margin.",
      "May occur with ptosis or with neurofibromatosis.",
      "Acquired ectropion uveae from new iris vessels must be excluded.",
      "Needs regular pressure and optic nerve checks; surgery is often required."
    ],
    review: true
  },

  "Overhanging Bleb (Bleb Dysesthesia)": {
    summary: "A large filtering bleb extends over the cornea or along the limbus and causes discomfort, a foreign-body feeling, tear film disturbance and sometimes blurred vision. Pressure is usually still controlled.",
    facts: [
      "The bleb spreads onto the clear cornea and may disturb the tear film and corneal shape.",
      "Symptoms are worse with blinking and dryness.",
      "Lubricants help; persistent symptoms may need laser or surgical reshaping.",
      "Any redness, discharge or pain suggests infection and needs same-day review."
    ],
    review: true
  },

  "Cerulean (Blue-dot) Cataract": {
    summary: "An inherited developmental cataract made of many small blue-white dots scattered through the lens cortex. It is usually bilateral, often found by chance, and many people keep good vision for years.",
    facts: [
      "Look for fine bluish dots on retroillumination in both eyes",
      "Often runs in families, so examine relatives",
      "Usually stationary or slowly progressive",
      "Surgery only when the dots start to limit vision"
    ],
    review: true
  },

  "Lamellar (Zonular) Cataract": {
    summary: "The most common childhood cataract: one layer of the lens around a clear nucleus turns cloudy, often with small spoke-like riders at its edge. It is usually bilateral and may thicken through childhood.",
    facts: [
      "Clear centre ringed by a hazy shell, best seen with the pupil dilated",
      "Can be inherited or linked to an insult during lens development",
      "Watch vision closely in young children because of amblyopia risk",
      "Needs paediatric ophthalmology review when vision or reading suffers"
    ],
    review: true
  },

  "Sutural Cataract": {
    summary: "Opacities that follow the Y-shaped sutures of the fetal lens nucleus. They are congenital, usually bilateral and very often do not affect vision.",
    facts: [
      "Upright Y in front and inverted Y behind on slit lamp",
      "Usually an incidental, stable finding",
      "May sit alongside other congenital lens opacities",
      "Reassure when vision is normal; review if it reduces acuity"
    ],
    review: true
  },

  "Electrical Injury Cataract": {
    summary: "A cataract that follows an electric shock or lightning strike, most often when the current passed near the head. It typically starts as anterior subcapsular vacuoles and haze and can appear months after the injury.",
    facts: [
      "Ask about high-voltage contact or lightning, especially near the head",
      "Often bilateral when the current passed through the head",
      "Check the retina and optic nerve too, as they can also be injured",
      "Surgery when visually significant; results are usually good"
    ],
    review: true
  },

  "Radiation Cataract": {
    summary: "Lens opacity caused by ionising radiation, from radiotherapy near the eye or long occupational exposure. It usually begins as a posterior subcapsular cataract that appears months to years after exposure.",
    facts: [
      "Typical in survivors of head and neck or eye radiotherapy and in interventional staff",
      "Posterior subcapsular haze causes glare and poor near vision early",
      "Look for other radiation effects such as dry eye and retinopathy",
      "Eye protection reduces risk in exposed workers"
    ],
    review: true
  },

  "Galactosaemia Oil-droplet Cataract": {
    summary: "A central lens opacity that looks like a drop of oil in the red reflex, seen in infants with galactosaemia. It comes with feeding problems, vomiting, jaundice or poor growth and can clear if galactose is removed from the diet early.",
    facts: [
      "Oil-droplet shape is best seen against the red reflex",
      "Infant with vomiting, jaundice or failure to thrive needs urgent paediatric assessment",
      "Early dietary treatment can reverse the lens change",
      "Poor dietary control in known patients is linked to new opacity"
    ],
    review: true
  },

  "Wilson Disease Sunflower Cataract": {
    summary: "A greenish-brown copper deposit under the anterior lens capsule with a central disc and radiating petals, seen in Wilson disease. It is rare, rarely affects vision and can fade with copper-lowering treatment.",
    facts: [
      "Look for a Kayser-Fleischer ring at the corneal limbus",
      "Suspect it in a young person with liver disease, tremor or behaviour change",
      "Not a true opacity of lens fibres, so acuity is usually normal",
      "Needs referral for copper studies if Wilson disease is not yet known"
    ],
    review: true
  },

  "Ectopia Lentis (Homocystinuria)": {
    summary: "Lens displacement caused by homocystinuria, in which the zonules break down and the lens usually drops downward or inferonasally. It tends to progress and can cause pupil block or a lens in the anterior chamber.",
    facts: [
      "Downward displacement contrasts with the upward shift typical of Marfan syndrome",
      "Look for learning difficulty, tall build or a history of blood clots",
      "General anaesthesia carries a clotting risk, so the diagnosis matters before surgery",
      "Needs metabolic referral and eye follow-up for rising myopia and pupil block"
    ],
    review: true
  },

  "Lens Coloboma": {
    summary: "A notch in the lens edge where zonules are missing, usually inferiorly and often with an iris or chorioretinal coloboma. It can cause lenticular astigmatism and blur.",
    facts: [
      "Flattened or notched lens equator seen with the pupil dilated",
      "Check the iris and fundus for associated colobomas",
      "Refract carefully in children to prevent amblyopia",
      "Zonular weakness makes later cataract surgery harder"
    ],
    review: true
  },

  "Posterior Lenticonus": {
    summary: "A localised backward bulge of a thin posterior lens capsule, usually in one eye of an otherwise healthy child. It gives an oil-droplet reflex and distorted retinoscopy and often develops a cataract over time.",
    facts: [
      "Usually unilateral and not linked to systemic disease",
      "Retinoscopy shows a central oil-droplet or scissoring reflex",
      "Anterior lenticonus with hearing loss points to Alport syndrome instead",
      "Monitor for amblyopia and for opacity needing surgery"
    ],
    review: true
  },

  "Atopic Cataract": {
    summary: "A cataract seen in young people with severe atopic dermatitis, classically a shield-shaped anterior subcapsular plaque, sometimes with posterior subcapsular change. It can progress quickly and is often bilateral.",
    facts: [
      "Typical patient has long-standing facial eczema and eye rubbing",
      "Ask about steroid use, which also causes cataract",
      "Check the retina, as these eyes are prone to retinal detachment",
      "Control of eczema and rubbing matters before and after surgery"
    ],
    review: true
  },

  "Capsular Block Syndrome": {
    summary: "Fluid or milky material trapped in the capsular bag behind the implant after cataract surgery, because the capsulorhexis edge seals onto the IOL. The lens is pushed forward, causing an unexpected myopic shift or hazy vision.",
    facts: [
      "Look for a clear or milky space between the IOL and the posterior capsule",
      "Can occur during surgery, early after it or years later",
      "Early forms can shallow the chamber and raise pressure",
      "Usually treated with a laser opening of the capsule"
    ],
    review: true
  },

  "Anterior Capsule Contraction (Phimosis)": {
    summary: "Fibrotic shrinking of the anterior capsule opening after cataract surgery, which narrows the clear aperture and can tilt or decentre the implant. It typically develops in the first months and is more likely with weak zonules.",
    facts: [
      "Look for a small, fibrotic, puckered capsulorhexis edge",
      "Risk is higher with pseudoexfoliation, uveitis, retinitis pigmentosa and diabetes",
      "Can cause dimming, glare, IOL shift and refractive change",
      "Treated with radial laser cuts or surgical capsulotomy"
    ],
    review: true
  },

  "IOL Opacification (Calcification)": {
    summary: "Clouding of the implant itself, most often calcium deposits on hydrophilic acrylic lenses, appearing months to years after cataract surgery. Vision slowly dims despite a clear capsule.",
    facts: [
      "Opacity lies within or on the IOL optic, not on the capsule",
      "Linked to later surgery using air or gas in the eye, such as endothelial grafts",
      "Laser capsulotomy does not help",
      "Significant cases need IOL exchange"
    ],
    review: true
  },

  "Negative Dysphotopsia": {
    summary: "A dark crescent or shadow in the temporal side of vision after otherwise successful cataract surgery with a well-placed in-the-bag lens. Acuity is usually good and many cases fade over time.",
    facts: [
      "Shadow is temporal, often arc-shaped, and may change with gaze or pupil size",
      "Rule out a field defect or retinal detachment before reassuring",
      "Often improves with time and neuroadaptation",
      "Persistent cases may be helped by secondary IOL procedures"
    ],
    review: true
  },

  "Positive Dysphotopsia": {
    summary: "Unwanted bright arcs, streaks, starbursts or reflections from light sources after cataract surgery, caused by light reflecting off the square edge or surface of the implant. Acuity is usually good.",
    facts: [
      "Worse at night with oncoming headlights or point lights",
      "Linked to square-edged, high refractive index lens designs",
      "Ask about new floaters or a shadow to exclude a retinal tear",
      "Often eases with time; persistent cases may need IOL exchange"
    ],
    review: true
  },

  "Multifocal IOL Intolerance": {
    summary: "Persistent haloes, glare, waxy or low-contrast vision after a multifocal or extended depth of focus implant. Common treatable causes are residual refractive error, dry eye, capsule haze and lens decentration.",
    facts: [
      "Correct residual refractive error and treat dry eye first",
      "Check for capsule opacification and IOL centration",
      "Many patients adapt over the first months",
      "A small number need IOL exchange, so delay laser capsulotomy until that is decided"
    ],
    review: true
  },

  "Pseudophakic Cystoid Macular Oedema (Irvine-Gass)": {
    summary: "Swelling of the macula with fluid cysts in the weeks after cataract surgery, causing blurred or distorted central vision after an initial good result. It is driven by post-operative inflammation.",
    facts: [
      "Vision is good early then drops a few weeks after surgery",
      "Higher risk with diabetes, uveitis, capsule rupture or vitreous to the wound",
      "Confirm with macular OCT",
      "Usually responds to topical anti-inflammatory drops"
    ],
    review: true
  },

  "Retained Lens Fragment after Cataract Surgery": {
    summary: "A piece of nucleus or cortex left in the anterior chamber angle or dropped into the vitreous after cataract surgery. It provokes persistent inflammation, raised pressure and corneal swelling.",
    facts: [
      "Check the inferior angle with gonioscopy when oedema or inflammation persists",
      "Often localised inferior corneal oedema near the fragment",
      "Fragments in the vitreous cause vitritis, raised pressure and macular oedema",
      "Needs prompt surgical removal"
    ],
    review: true
  },

  "Wound Leak after Cataract Surgery": {
    summary: "Aqueous leaking from the cataract incision, shown by a positive Seidel test, usually in the first days after surgery. The eye may be soft with a shallow chamber and is at higher risk of infection.",
    facts: [
      "Positive Seidel test at the main or side-port incision",
      "Low pressure and a shallow chamber support the diagnosis",
      "Raises the risk of endophthalmitis",
      "Needs same-day review with the operating team"
    ],
    review: true
  },

  "Iris Prolapse after Cataract Surgery": {
    summary: "Iris tissue pushed out through or trapped in the cataract wound, usually in the first days after surgery. The pupil is peaked toward the incision and the wound may leak.",
    facts: [
      "Dark tissue in the wound with the pupil drawn toward it",
      "Often follows eye rubbing, coughing or a poorly sealed incision",
      "Raises the risk of infection and chronic inflammation",
      "Needs same-day surgical review"
    ],
    review: true
  },

  "Descemet Membrane Detachment": {
    summary: "Separation of Descemet membrane from the back of the cornea, usually at a surgical incision, causing localised or diffuse corneal swelling. Small detachments may settle; large ones keep the cornea cloudy.",
    facts: [
      "Look for a membrane scroll or flap on slit lamp or anterior segment OCT",
      "Suspect it when oedema after surgery does not clear as expected",
      "Large or central detachments need prompt repair with air or gas",
      "Refer early to the operating surgeon"
    ],
    review: true
  },

  "Early Post-operative Corneal Oedema (Striate Keratopathy)": {
    summary: "Corneal swelling with folds in Descemet membrane in the first days after cataract surgery, from surgical stress to the endothelium. Vision is hazy but the eye is otherwise quiet and it usually clears over days to weeks.",
    facts: [
      "Striae and stromal haze near the incision or centrally, with mild cells only",
      "More likely with dense cataracts, long surgery or Fuchs dystrophy",
      "Heavy inflammation, fibrin or hypopyon point to TASS or infection instead",
      "Review until clear; persistent oedema needs specialist assessment"
    ],
    review: true
  },

  "Early Post-operative IOP Rise (Retained Viscoelastic)": {
    summary: "A pressure spike in the hours or first day after cataract surgery, most often from viscoelastic left in the eye or inflammatory debris in the angle. The chamber is deep and the eye may ache with hazy vision.",
    facts: [
      "Deep chamber with a well-placed IOL separates it from aqueous misdirection",
      "Eyes with glaucoma or a vulnerable optic nerve are at most risk",
      "Usually settles in a day or two with pressure-lowering treatment",
      "Markedly raised pressure needs same-day treatment"
    ],
    review: true
  },

  "Vitreous in Anterior Chamber after Capsule Rupture": {
    summary: "Vitreous gel in the anterior chamber or reaching the wound after a posterior capsule tear during cataract surgery. A vitreous strand pulls the pupil into a peak and raises the risk of macular oedema, retinal detachment and infection.",
    facts: [
      "Look for a peaked pupil and fine strands running toward the incision",
      "Often the IOL sits in the sulcus or the capsule is torn",
      "Watch for macular oedema, raised pressure and retinal tears",
      "May need anterior vitrectomy or laser to cut the strand"
    ],
    review: true
  },

  "Silicone Oil in Anterior Chamber": {
    summary: "Silicone oil used as a retinal tamponade that has moved forward into the anterior chamber, seen as bubbles or an upper inverse hypopyon. It can damage the corneal endothelium and block the angle.",
    facts: [
      "Oil rises, so the level sits at the top of the chamber",
      "More likely in aphakic eyes or when the capsule is open",
      "Watch for corneal oedema, band keratopathy and raised pressure",
      "Refer to the retinal surgeon for oil removal planning"
    ],
    review: true
  },

  "Intraocular Lens Decentration / Tilt": {
    summary: "An implant that is still supported but sits off-centre or tilted, so its edge or a haptic may show in the pupil. It causes glare, ghosting and induced astigmatism, worse with multifocal designs.",
    facts: [
      "Look for the optic edge in the undilated pupil or asymmetric haptic position",
      "Caused by asymmetric haptic placement, capsule contraction or weak zonules",
      "Distinct from a dislocated lens that has fallen out of the visual axis",
      "Mild cases are watched; symptomatic ones may need IOL repositioning"
    ],
    review: true
  },

  "Tubercular Serpiginous-like Choroiditis": {
    summary: "A tuberculosis-linked choroiditis in which multifocal yellow-white choroidal patches spread and join in a creeping, serpiginous pattern. It is common in countries where tuberculosis is endemic and usually affects young to middle-aged adults with blurred vision, floaters or a spot in the vision.",
    facts: [
      "Lesions are multifocal and often start away from the optic disc, unlike classic serpiginous choroiditis.",
      "Mild vitreous inflammation is usual and both eyes may be involved.",
      "Needs uveitis referral and tuberculosis testing before any steroid is started alone.",
      "Recurrence is common without antituberculous treatment."
    ],
    review: true
  },

  "Choroidal Tuberculoma": {
    summary: "A solitary, raised, yellowish choroidal granuloma caused by tuberculosis. It can lift the retina with fluid and may be mistaken for a tumour.",
    facts: [
      "Usually a single elevated yellow mass, often with overlying fluid and mild vitritis.",
      "Non-pigmented, which helps separate it from melanoma.",
      "Often seen with active tuberculosis elsewhere or in immune-suppressed patients.",
      "Needs prompt uveitis referral and systemic tuberculosis work-up."
    ],
    review: true
  },

  "Choroidal Tubercles (Disseminated Tuberculosis)": {
    summary: "Several small, pale yellow choroidal nodules that appear when tuberculosis spreads through the bloodstream, as in miliary tuberculosis or tuberculous meningitis. The eye may have few symptoms, but the finding signals a seriously ill patient.",
    facts: [
      "Multiple small round deep lesions, often in both eyes, in a feverish or unwell patient.",
      "Vision can be normal when the macula is spared.",
      "A fundus finding that can support the diagnosis of disseminated tuberculosis.",
      "Needs same-day medical referral because the systemic illness is life-threatening."
    ],
    review: true
  },

  "Tubercular Anterior Uveitis (Granulomatous)": {
    summary: "Anterior uveitis linked to tuberculosis, typically chronic and granulomatous with large greasy keratic precipitates and iris nodules. It is an important cause of recurrent anterior uveitis where tuberculosis is common.",
    facts: [
      "Mutton-fat keratic precipitates, iris nodules and broad posterior synechiae are typical.",
      "Often chronic or recurrent and may involve both eyes.",
      "Sarcoidosis and syphilis are the main mimics and need excluding.",
      "Refer for uveitis care; tuberculosis testing guides whether antituberculous treatment is added."
    ],
    review: true
  },

  "Ocular Cysticercosis (Intraocular)": {
    summary: "Infection of the eye by the larval cyst of the pork tapeworm, seen as a translucent cyst with a white scolex in the vitreous or under the retina. It causes floaters and falling vision and is common in parts of India.",
    facts: [
      "A mobile translucent cyst with a dense white scolex that may undulate under light.",
      "Usually one eye and one cyst; the cyst dying releases toxins and causes marked inflammation.",
      "May coexist with brain cysts, so neuroimaging is advised.",
      "Needs vitreoretinal referral for surgical removal; drugs that kill the cyst inside the eye can worsen inflammation."
    ],
    review: true
  },

  "Diffuse Unilateral Subacute Neuroretinitis (DUSN)": {
    summary: "A one-eyed retinal disease caused by a single nematode worm wandering under the retina. Early on there are grey-white outer retinal spots and disc swelling; later the optic disc becomes pale and vision is lost.",
    facts: [
      "Usually affects children and young adults in one eye.",
      "A motile worm under the retina is diagnostic when it can be seen.",
      "Late stage shows optic atrophy, narrowed vessels and diffuse pigment changes.",
      "Needs prompt retina referral so the worm can be lasered."
    ],
    review: true
  },

  "Intraocular Gnathostomiasis (Live Worm in the Eye)": {
    summary: "A food-borne parasitic infection in which a live Gnathostoma larva enters the eye, most often seen swimming in the anterior chamber. It causes a painful red eye with uveitis and is reported from India and South-East Asia.",
    facts: [
      "A motile worm visible in the anterior chamber or vitreous is diagnostic.",
      "Linked to eating raw or undercooked fish, frogs or poultry.",
      "Causes anterior uveitis, raised pressure or vitreous inflammation in one eye.",
      "Needs prompt referral for surgical removal of the worm."
    ],
    review: true
  },

  "Ophthalmomyiasis Interna": {
    summary: "Invasion of the eye by a fly larva, which leaves criss-crossing pale tracks under the retina. Patients notice floaters or flashes, and contact with sheep, cattle or other livestock is common.",
    facts: [
      "Crossing subretinal tracks are characteristic and the larva itself may be seen.",
      "Usually one eye in a patient exposed to farm animals.",
      "Inflammation and vision loss follow if the larva dies or reaches the macula.",
      "Refer to retina for laser or vitrectomy to kill or remove the larva."
    ],
    review: true
  },

  "Endogenous Bacterial Endophthalmitis": {
    summary: "Bacterial infection inside the eye that arrives through the bloodstream from a distant source such as a liver abscess, endocarditis, urinary infection or an infected line. It presents with a red, painful eye and rapidly falling vision in an unwell patient.",
    facts: [
      "No recent eye surgery or injury, unlike most endophthalmitis.",
      "Diabetes, liver abscess, dialysis and intravenous lines are common risk factors.",
      "May be bilateral and may be the first sign of a hidden systemic infection.",
      "Needs same-day referral for vitreous sampling, intravitreal antibiotics and a search for the source."
    ],
    review: true
  },

  "Endogenous Fungal (Candida) Endophthalmitis": {
    summary: "Fungal infection reaching the eye through the blood, usually Candida, seen as creamy white chorioretinal lesions that extend into the vitreous as fluffy balls. It occurs in hospitalised, immune-suppressed patients or those with intravenous lines or drug use.",
    facts: [
      "Fluffy white chorioretinal lesions with vitreous puff-balls strung like pearls.",
      "Often less painful and slower than bacterial endophthalmitis.",
      "Patients with candidaemia should have a dilated fundus examination.",
      "Needs same-day referral for antifungal treatment and possible vitrectomy."
    ],
    review: true
  },

  "Exogenous Fungal Endophthalmitis (After Plant or Soil Injury)": {
    summary: "Fungal infection inside the eye introduced from outside, typically after a penetrating injury with plant matter or soil or by spread from a fungal corneal ulcer. It smoulders over days to weeks with pain, hypopyon and fluffy vitreous opacities.",
    facts: [
      "Follows agricultural or vegetative injury or fungal keratitis.",
      "Slower onset than bacterial endophthalmitis but often severe.",
      "Fluffy white vitreous opacities and a firm hypopyon are typical.",
      "Needs same-day referral for vitreous sampling, antifungal treatment and often vitrectomy."
    ],
    review: true
  },

  "Chronic Postoperative Endophthalmitis (Cutibacterium)": {
    summary: "A slow, low-grade infection after cataract surgery, usually by Cutibacterium acnes, that hides in the lens capsule. It causes inflammation that settles with steroid drops and keeps coming back weeks to months after surgery.",
    facts: [
      "A white plaque on the lens capsule is the classic sign.",
      "Inflammation is mild to moderate, with keratic precipitates and sometimes a small hypopyon.",
      "Recurrence each time steroid drops are tapered is a warning sign.",
      "Refer to a vitreoretinal or cataract surgeon; cure often needs capsule and lens implant removal."
    ],
    review: true
  },

  "Progressive Outer Retinal Necrosis (PORN)": {
    summary: "A rapidly destructive herpes virus retinitis, usually varicella zoster, in severely immune-suppressed patients such as those with advanced HIV. Multifocal deep retinal whitening spreads and joins quickly with little inflammation, and the eye can go blind within days.",
    facts: [
      "Deep retinal lesions with little vitreous or anterior chamber inflammation, unlike acute retinal necrosis.",
      "Often bilateral and may start at the macula.",
      "Painless and quiet, so it is easily missed.",
      "Needs same-day referral for intensive antiviral treatment; retinal detachment is common."
    ],
    review: true
  },

  "Cytomegalovirus Anterior Uveitis / Endotheliitis": {
    summary: "A cytomegalovirus infection of the front of the eye in people with normal immunity, causing recurrent mild anterior uveitis with high eye pressure or inflammation of the corneal endothelium. It often affects middle-aged and older men in one eye.",
    facts: [
      "Coin-shaped or small keratic precipitates with little redness and mild pain.",
      "Recurrent pressure spikes, so it can mimic Posner-Schlossman syndrome.",
      "Diffuse iris atrophy may develop; posterior synechiae are uncommon.",
      "Refer for aqueous testing and antiviral treatment; steroids alone tend to prolong it."
    ],
    review: true
  },

  "Post-fever Retinitis (Rickettsial, Typhoid, Chikungunya)": {
    summary: "Patches of inner retinal whitening that appear a few weeks after a febrile illness such as rickettsial fever, typhoid, chikungunya or dengue. It is seen mainly in tropical countries including India and often affects both eyes.",
    facts: [
      "White retinitis patches near the disc or arcades, sometimes with a macular star or haemorrhages.",
      "History of fever, rash or joint pain shortly before the visual symptoms.",
      "Usually settles over weeks; serology helps identify the infection.",
      "Needs retina or uveitis referral; bacterial causes need antibiotics."
    ],
    review: true
  },

  "Dengue Maculopathy": {
    summary: "Macular damage that follows dengue fever, often around the time the platelet count is lowest or as it recovers. Patients notice a sudden central blind spot or blur, often in both eyes.",
    facts: [
      "Central scotoma shortly after a dengue illness is the typical story.",
      "Signs include foveolitis, macular swelling, haemorrhages and cotton wool spots.",
      "Many cases improve, but some leave a permanent central defect.",
      "Refer to retina for imaging and review."
    ],
    review: true
  },

  "Leptospiral Uveitis": {
    summary: "Uveitis that follows leptospirosis, an infection caught from water or soil contaminated by animal urine, common after floods in South India. It typically causes a non-granulomatous panuveitis in both eyes, with vitreous veils and sometimes a hypopyon.",
    facts: [
      "Onset weeks to months after a fever, often with a history of wading in flood water or farm work.",
      "Vitreous membranes or veils and retinal vasculitis are characteristic.",
      "Usually bilateral and non-granulomatous.",
      "Refer for uveitis care and serology; most cases respond to steroids."
    ],
    review: true
  },

  "Malarial Retinopathy": {
    summary: "Retinal changes seen in severe and cerebral malaria, with patchy retinal whitening, orange or white vessels and white-centred haemorrhages. It is a marker of severe disease, most often in children.",
    facts: [
      "Patchy whitening around the fovea and periphery with vessel colour change.",
      "White-centred haemorrhages are common.",
      "Helps confirm that coma in a malaria patient is due to cerebral malaria.",
      "Needs same-day medical care because severe malaria is life-threatening."
    ],
    review: true
  },

  "Ocular Onchocerciasis (River Blindness)": {
    summary: "Eye disease caused by the filarial worm Onchocerca volvulus, spread by blackflies near rivers in Africa and parts of Latin America. Microfilariae in the cornea and anterior chamber cause keratitis, uveitis, chorioretinal scarring and optic atrophy.",
    facts: [
      "Live microfilariae may be seen in the anterior chamber, especially after the patient sits head down.",
      "Snowflake corneal opacities and sclerosing keratitis occur with long exposure.",
      "Itchy skin disease and skin nodules are common.",
      "Consider in travellers or migrants from endemic areas; refer for antiparasitic treatment."
    ],
    review: true
  },

  "Ocular Leprosy (Hansen Disease)": {
    summary: "Eye involvement in leprosy, which damages the nerves to the face and cornea and causes chronic low-grade iritis. It remains an important cause of preventable blindness in India.",
    facts: [
      "Loss of eyebrows and lashes, weak lid closure and a numb cornea expose the eye to injury.",
      "Small chalky iris pearls are a specific sign; chronic iritis leads to a small pupil and iris atrophy.",
      "Exposure keratitis and corneal ulcers are common complications.",
      "Refer for eye protection, uveitis care and leprosy treatment."
    ],
    review: true
  },

  "West Nile Virus Chorioretinitis": {
    summary: "A mosquito-borne viral infection that can cause multifocal chorioretinitis, with small round lesions arranged in lines following the nerve fibre pattern. It mostly affects older or diabetic adults after a febrile illness, sometimes with encephalitis.",
    facts: [
      "Linear clusters of small chorioretinal spots are characteristic.",
      "Usually bilateral, with mild vitreous inflammation.",
      "Often follows fever and headache; severe cases have neurological illness.",
      "Usually self-limiting; refer to retina and check for systemic or neurological disease."
    ],
    review: true
  },

  "Immune Recovery Uveitis": {
    summary: "Inflammation that appears in eyes with previous cytomegalovirus retinitis once the immune system recovers on antiretroviral treatment. Patients notice floaters and blurred vision even though the retinitis itself is inactive.",
    facts: [
      "Vitritis in an eye with a healed retinitis scar after immune recovery.",
      "Macular oedema and epiretinal membrane are the main causes of vision loss.",
      "Reactivated retinitis must be excluded before treating inflammation.",
      "Refer to uveitis or retina care."
    ],
    review: true
  },

  "Bisphosphonate-associated Uveitis / Scleritis": {
    summary: "Inflammation of the eye triggered by bisphosphonate bone medicines, most often after an intravenous dose. It may present as anterior uveitis, scleritis, episcleritis or orbital inflammation in one or both eyes.",
    facts: [
      "Onset usually within days to weeks of starting or receiving the medicine.",
      "Scleritis can be painful and needs the medicine to be stopped.",
      "Uveitis usually settles with topical steroids.",
      "Refer, and report the reaction to the prescriber."
    ],
    review: true
  },

  "Rifabutin-associated Uveitis": {
    summary: "Anterior uveitis, often with a hypopyon, caused by the antibiotic rifabutin used for tuberculosis and mycobacterial infections in people with HIV. It can look like endophthalmitis.",
    facts: [
      "Hypopyon uveitis in a patient taking rifabutin.",
      "Risk rises with higher doses and with drugs that raise rifabutin levels, such as some antifungal and antiretroviral medicines.",
      "Often bilateral and recurrent while the drug continues.",
      "Refer; infection must be excluded, then steroids and dose review."
    ],
    review: true
  },

  "Immune Checkpoint Inhibitor-associated Uveitis": {
    summary: "Uveitis caused by cancer immunotherapy drugs that release the brakes on the immune system. It is usually bilateral anterior uveitis but can be a Vogt-Koyanagi-Harada-like panuveitis with retinal detachment.",
    facts: [
      "Usually starts within weeks to months of immunotherapy.",
      "Bilateral anterior uveitis is most common; serous retinal detachment suggests a VKH-like form.",
      "Often controlled with local steroids so cancer treatment can continue.",
      "Refer and inform the oncology team."
    ],
    review: true
  },

  "Inflammatory Bowel Disease-associated Uveitis": {
    summary: "Uveitis occurring in Crohn disease or ulcerative colitis, sometimes before the bowel disease is diagnosed. It is often bilateral and insidious, and episcleritis or scleritis may occur alongside.",
    facts: [
      "Episcleritis tends to follow bowel flares, while uveitis may not.",
      "Uveitis is often bilateral and longer-lasting than the acute anterior uveitis of ankylosing spondylitis.",
      "Associated joint disease is common.",
      "Refer for uveitis care and liaise with the gastroenterology team."
    ],
    review: true
  },

  "Psoriatic Arthritis-associated Uveitis": {
    summary: "Uveitis in people with psoriasis and psoriatic arthritis. Compared with ankylosing spondylitis it is more often bilateral, chronic and may involve the back of the eye.",
    facts: [
      "Psoriasis with joint disease and recurrent anterior uveitis.",
      "Bilateral, insidious and posterior involvement are more common than in other spondyloarthritis.",
      "Macular oedema can occur.",
      "Refer for uveitis care; systemic treatment is often shared with rheumatology."
    ],
    review: true
  },

  "Reactive Arthritis (Conjunctivitis and Uveitis)": {
    summary: "Eye inflammation that follows a genital or gut infection as part of reactive arthritis, together with joint pain and sometimes urethritis. Conjunctivitis is the commonest eye sign, and acute anterior uveitis may follow.",
    facts: [
      "Sterile conjunctivitis with acute anterior uveitis after a recent infection.",
      "Usually young adults, often with the genetic marker shared with ankylosing spondylitis.",
      "Joint, tendon or heel pain and urinary symptoms support the diagnosis.",
      "Refer uveitis to the eye clinic; screen and treat any sexually transmitted infection."
    ],
    review: true
  },

  "Vitreoretinal Lymphoma (Masquerade)": {
    summary: "A lymphoma of the eye that masquerades as chronic uveitis in older adults, with vitreous cells and creamy patches under the retinal pigment layer. It is often linked to lymphoma of the brain.",
    facts: [
      "Vitritis in an older patient that responds poorly or briefly to steroids.",
      "Creamy sub-retinal pigment epithelium infiltrates are a key clue; macular oedema is uncommon.",
      "Often bilateral and may come with or before brain lymphoma.",
      "Needs prompt referral for vitreous biopsy and brain imaging."
    ],
    review: true
  },

  "Leukaemic Anterior Segment Infiltration (Pseudohypopyon)": {
    summary: "Infiltration of the iris and anterior chamber by leukaemic cells, producing a pseudohypopyon that looks like uveitis. It is often the first sign of a leukaemia relapse, especially in children with acute lymphoblastic leukaemia.",
    facts: [
      "A pseudohypopyon that may be tinged with blood, with iris thickening or colour change.",
      "Raised eye pressure and spontaneous hyphema are common.",
      "Responds poorly to steroid drops.",
      "Needs urgent referral; anterior chamber sampling and oncology review confirm relapse."
    ],
    review: true
  },

  "Uveitic Macular Oedema": {
    summary: "Swelling of the macula caused by intraocular inflammation and the commonest cause of vision loss in uveitis. It can occur with anterior, intermediate, posterior or panuveitis and may persist after the inflammation is controlled.",
    facts: [
      "Blurred or distorted central vision in an eye with active or past uveitis.",
      "Most frequent with intermediate uveitis and panuveitis.",
      "Confirmed and monitored with OCT.",
      "Refer to uveitis care; treatment includes local or systemic steroids and steroid-sparing drugs."
    ],
    review: true
  },

  "Relentless Placoid Chorioretinitis": {
    summary: "A rare inflammatory chorioretinopathy with dozens of small creamy placoid lesions scattered from the posterior pole to beyond the equator. It behaves like a mix of placoid pigment epitheliopathy and serpiginous choroiditis, with new lesions appearing over months.",
    facts: [
      "Many small placoid lesions in both posterior pole and periphery.",
      "Young adults, often bilateral, with a prolonged relapsing course.",
      "Infections such as tuberculosis and syphilis must be excluded first.",
      "Refer to uveitis care; long-term immunosuppression is often needed."
    ],
    review: true
  },

  "Blau Syndrome (Early-onset Granulomatous Uveitis)": {
    summary: "An inherited autoinflammatory disease of young children that causes granulomatous arthritis, a scaly skin rash and chronic panuveitis. The uveitis is often bilateral and difficult to control.",
    facts: [
      "Onset in early childhood with rash, swollen joints and later eye inflammation.",
      "Granulomatous anterior uveitis progressing to multifocal choroiditis.",
      "Often a family history of the same triad.",
      "Refer to paediatric uveitis and rheumatology; it can look like JIA or sarcoidosis."
    ],
    review: true
  },

  "Acute Syphilitic Posterior Placoid Chorioretinitis (ASPPC)": {
    summary: "A distinctive form of ocular syphilis with one or more large, yellowish, placoid lesions at the macula. It causes sudden blurred central vision and is often seen with HIV co-infection.",
    facts: [
      "A large yellow placoid outer retinal lesion at or near the macula.",
      "Often bilateral with some vitreous inflammation.",
      "Should prompt syphilis serology, HIV testing and assessment for neurosyphilis.",
      "Needs prompt referral; vision usually recovers with appropriate antibiotics."
    ],
    review: true
  },

  "Necrotising Anterior Scleritis (with Inflammation)": {
    summary: "The most destructive form of scleritis, in which inflamed sclera develops avascular white patches that can melt and thin. It presents with severe, deep, boring pain, intense redness and often reduced vision, usually in someone with rheumatoid arthritis or a systemic vasculitis.",
    facts: [
      "Avascular white patches surrounded by intensely inflamed, non-blanching vessels are the hallmark.",
      "Often the first sign of a life-threatening systemic vasculitis such as granulomatosis with polyangiitis.",
      "Infection must be excluded, especially after eye surgery or trauma.",
      "Needs same-day ophthalmology review and urgent systemic work-up."
    ],
    review: true
  },

  "Scleromalacia Perforans": {
    summary: "A painless form of necrotising scleritis in which the sclera slowly thins and melts with little or no inflammation. It is classically seen in older people with long-standing rheumatoid arthritis and is often found by chance.",
    facts: [
      "White or yellow areas of scleral loss through which the dark uvea shows, in a quiet, comfortable eye.",
      "Pain and redness are characteristically absent, unlike other necrotising scleritis.",
      "Perforation is uncommon but can follow minor trauma.",
      "Needs ophthalmology review and liaison with the rheumatologist."
    ],
    review: true
  },

  "Nodular Anterior Scleritis": {
    summary: "Scleritis that forms a firm, deep-red, tender nodule in the sclera that cannot be moved over the globe. It causes deep aching pain and may recur, sometimes in a patient with systemic inflammatory disease.",
    facts: [
      "The nodule is immovable and tender, unlike the mobile nodule of nodular episcleritis.",
      "Deep vessels do not blanch with a topical vasoconstrictor.",
      "A minority progress to necrotising scleritis, so the nodule must be watched for an avascular centre.",
      "Needs prompt ophthalmology review and a systemic work-up."
    ],
    review: true
  },

  "Nodular Episcleritis": {
    summary: "A benign inflammation of the episclera that forms a small, mobile, mildly tender red nodule over the white of the eye. Vision is normal and discomfort is mild, but it tends to last longer than simple episcleritis and can recur.",
    facts: [
      "The nodule moves over the underlying sclera with a cotton bud.",
      "Redness blanches with a topical vasoconstrictor, unlike scleritis.",
      "Vision is normal and pain is mild.",
      "Usually settles with lubricants or topical anti-inflammatory treatment; recurrent cases may warrant a systemic history."
    ],
    review: true
  },

  "Infectious Scleritis": {
    summary: "Infection of the sclera, most often by bacteria such as Pseudomonas or by fungi, usually after eye surgery, trauma or a spreading corneal ulcer. It causes severe pain, a suppurative or necrotic scleral lesion and often discharge.",
    facts: [
      "Typical history is previous pterygium, retinal or cataract surgery, or injury with plant matter.",
      "Yellow suppurative nodules or abscesses with necrosis distinguish it from immune scleritis.",
      "Steroids alone make it worse, so infection must be excluded before immune treatment.",
      "Needs same-day ophthalmology review for scraping, culture and intensive antimicrobial treatment."
    ],
    review: true
  },

  "Surgically Induced Necrotising Scleritis": {
    summary: "Necrotising scleritis that starts at or next to a surgical wound, sometimes weeks to years after cataract, pterygium, strabismus, retinal or glaucoma surgery. It presents with pain, redness and an avascular area of scleral melting at the operation site.",
    facts: [
      "The necrosis begins at the surgical site, often after more than one operation.",
      "Many patients have an underlying autoimmune disease that was not known before surgery.",
      "Infection must be excluded before immune treatment is started.",
      "Needs same-day ophthalmology review."
    ],
    review: true
  },

  "Blue Sclera (Osteogenesis Imperfecta)": {
    summary: "A blue or grey tint of the whole sclera caused by thin, translucent collagen through which the dark uvea shows. It is a key sign of osteogenesis imperfecta and can also occur in some other connective tissue disorders.",
    facts: [
      "The blue tint is even across the sclera, unlike the patchy grey of scleral thinning after scleritis.",
      "Ask about brittle bones, fractures after minor injury, hearing loss and family history.",
      "Thin corneas and thin sclera make the eye more vulnerable to rupture after trauma.",
      "A faint blue tint can be normal in infants."
    ],
    review: true
  },

  "Anterior Scleral Staphyloma": {
    summary: "A localised outward bulge of thinned sclera in front of the equator, lined by dark uveal tissue. It follows scleral weakening from previous scleritis, trauma, surgery or long-standing raised eye pressure.",
    facts: [
      "Appears as a dark bluish bulge that does not blanch and is not inflamed.",
      "Can cause marked astigmatism and blurred vision.",
      "The thinned wall is at risk of rupture with minor trauma, so eye protection is advised.",
      "Look for the underlying cause, including past scleritis and glaucoma."
    ],
    review: true
  },

  "Senile Scleral Plaque": {
    summary: "A harmless grey or slate-coloured patch of degenerate, calcified sclera seen just in front of the horizontal rectus muscle insertions in older adults. It causes no symptoms and is usually noticed by chance.",
    facts: [
      "Sits in front of the medial or lateral rectus insertion and is often seen in both eyes.",
      "The eye is white and comfortable, with normal vision.",
      "Can mimic scleral thinning, a pigmented tumour or a foreign body on scans.",
      "Needs no treatment; reassurance is enough."
    ],
    review: true
  },

  "Iris Naevus": {
    summary: "A benign, flat or slightly raised pigmented spot on the iris made of naevus cells. It causes no symptoms and is usually found on routine examination.",
    facts: [
      "Usually flat, well defined and stable, without feeder vessels or distortion of the pupil.",
      "Features that suggest growth into melanoma include young age, hyphema, an inferior position, diffuse spread, ectropion of the pupil margin and feathery edges.",
      "Photograph and measure it so that any change can be detected.",
      "Refer if it grows, bleeds or raises eye pressure."
    ],
    review: true
  },

  "Iris Pigment Epithelial Cyst": {
    summary: "A benign, fluid-filled cyst of the dark pigment layer on the back of the iris, most often at the iris root. It pushes the iris forward into a localised bump and is usually found by chance.",
    facts: [
      "Seen as a smooth, dome-shaped forward bulge of the iris; ultrasound biomicroscopy shows a thin-walled hollow cyst.",
      "Can mimic a ciliary body or iris melanoma, which imaging helps to exclude.",
      "Several cysts can narrow the angle and resemble plateau iris.",
      "Most stay stable and need only observation."
    ],
    review: true
  },

  "Iris Stromal Cyst": {
    summary: "A translucent, fluid-filled cyst within the front layer of the iris, either present from infancy or arising after surgery or penetrating injury. Unlike pigment epithelial cysts it tends to enlarge and can block the pupil or touch the cornea.",
    facts: [
      "Appears as a clear or translucent bubble within the iris stroma.",
      "Childhood stromal cysts are often progressive and need treatment.",
      "Can cause raised eye pressure, corneal damage or amblyopia in a child.",
      "Needs referral to an anterior segment or ocular oncology service."
    ],
    review: true
  },

  "Lisch Nodules (Neurofibromatosis Type 1)": {
    summary: "Small, smooth, tan or brown dome-shaped iris nodules in both eyes that are a hallmark of neurofibromatosis type 1. They cause no symptoms themselves but point to a systemic condition with eye and brain tumours.",
    facts: [
      "Multiple nodules in both eyes sit on the iris surface and become more numerous with age.",
      "Ask about café-au-lait skin patches, skin neurofibromas and family history.",
      "Children with this condition need regular checks of vision, fields and optic discs for optic pathway glioma.",
      "The nodules themselves need no treatment."
    ],
    review: true
  },

  "Juvenile Xanthogranuloma (Iris)": {
    summary: "A benign histiocytic lesion of infancy and early childhood that can involve the iris as a yellow-orange or tan vascular nodule or diffuse thickening. It is a classic cause of spontaneous hyphema and glaucoma in a young child.",
    facts: [
      "Spontaneous hyphema in an infant with no injury should raise this diagnosis.",
      "Look for yellow-orange skin papules, which often accompany it.",
      "Raised eye pressure from bleeding can damage the eye quickly.",
      "Needs same-day paediatric ophthalmology review when there is hyphema."
    ],
    review: true
  },

  "Iris Neovascularisation (Early, Normal Pressure)": {
    summary: "Fine new blood vessels on the iris surface, usually first at the pupil margin, before the angle has closed and while the eye pressure is still normal. It signals severe retinal ischaemia, most often from diabetes or a retinal vein occlusion.",
    facts: [
      "Best seen on undilated slit-lamp examination at the pupil margin, with gonioscopy to check the angle.",
      "The cause is usually proliferative diabetic retinopathy, central retinal vein occlusion or ocular ischaemic syndrome.",
      "Without prompt treatment of the retinal ischaemia it can progress to neovascular glaucoma.",
      "Needs prompt referral to a retina service."
    ],
    review: true
  },

  "Traumatic Iridodialysis": {
    summary: "A tear of the iris root away from the ciliary body after blunt or penetrating injury, leaving a dark crescent at the iris edge and a D-shaped pupil. A large dialysis can cause glare and double vision in the affected eye.",
    facts: [
      "Usually accompanied by hyphema, angle recession or other blunt trauma signs.",
      "A large dialysis can act as a second pupil, causing glare and monocular double vision.",
      "Check the angle and eye pressure, as angle recession glaucoma may follow later.",
      "Symptomatic cases can be repaired surgically."
    ],
    review: true
  },

  "Iris Coloboma": {
    summary: "A congenital gap in the iris, usually inferonasal, that gives a keyhole-shaped pupil because the optic fissure failed to close during development. It may be isolated or part of a wider coloboma involving the retina, choroid and optic nerve.",
    facts: [
      "Always dilate to look for chorioretinal and optic disc coloboma.",
      "Can occur with systemic syndromes, so ask about other congenital problems.",
      "Glare and light sensitivity are common; tinted or iris-print contact lenses can help.",
      "Check for amblyopia and refractive error in children."
    ],
    review: true
  },

  "Persistent Pupillary Membrane": {
    summary: "Fine strands or a sheet of embryonic tissue that cross the pupil, arising from the iris collarette and sometimes attaching to the lens. Most are small and harmless, but a dense membrane can block the visual axis in a child.",
    facts: [
      "Strands arise from the collarette, not the pupil margin, which separates them from synechiae.",
      "May attach to the front of the lens with a small capsular opacity.",
      "Dense membranes can cause amblyopia and may need surgery or laser.",
      "Small strands need no treatment."
    ],
    review: true
  },

  "Iris Metastasis": {
    summary: "Spread of a cancer from elsewhere, most often breast or lung, to the iris as a yellow-white or pink fluffy mass. It can present with pain, blurred vision, a distorted pupil, cells or pseudohypopyon in the anterior chamber and raised eye pressure.",
    facts: [
      "Usually amelanotic and fluffy, unlike the pigmented iris melanoma.",
      "Can mimic anterior uveitis, with cells and a pseudohypopyon.",
      "Ask about known cancer; it may be the first sign of an undiagnosed primary.",
      "Needs prompt ocular oncology referral and liaison with the oncology team."
    ],
    review: true
  },

  "Granulomatosis with Polyangiitis (Ocular)": {
    summary: "A small-vessel vasculitis that affects the nose, sinuses, lungs and kidneys and commonly involves the eye. Eye disease ranges from scleritis and peripheral ulcerative keratitis to an inflammatory orbital mass with bulging of the eye.",
    facts: [
      "Scleritis with sinus symptoms, nosebleeds or nasal crusting should raise this diagnosis.",
      "Necrotising scleritis and peripheral corneal melting are the sight-threatening forms.",
      "Kidney and lung involvement can be life-threatening, so a systemic work-up is needed.",
      "Needs same-day ophthalmology review and urgent liaison with a rheumatologist."
    ],
    review: true
  },

  "Lupus Retinopathy (Systemic Lupus Erythematosus)": {
    summary: "Retinal involvement in systemic lupus erythematosus, ranging from scattered cotton wool spots and haemorrhages to severe vaso-occlusive disease with widespread capillary closure. It often reflects active systemic disease and can be the first clue to it.",
    facts: [
      "Cotton wool spots without diabetes or high blood pressure in a lupus patient point to active disease.",
      "Severe vaso-occlusive retinopathy is linked with antiphospholipid antibodies and central nervous system lupus.",
      "Separate this from hydroxychloroquine toxicity, which causes a different, bull's-eye pattern.",
      "Needs prompt retina review and communication with the treating rheumatologist."
    ],
    review: true
  },

  "Relapsing Polychondritis (Ocular)": {
    summary: "A rare autoimmune disease with recurrent inflammation of cartilage in the ears, nose and airways that frequently affects the eyes. Episcleritis and scleritis are the most common eye problems, with uveitis and keratitis seen less often.",
    facts: [
      "A red, swollen, painful outer ear that spares the earlobe is the classic clue.",
      "Eye inflammation often flares together with the ear or nose.",
      "Airway cartilage involvement can be life-threatening, so a systemic work-up is needed.",
      "Needs ophthalmology review and rheumatology referral."
    ],
    review: true
  },

  "Cogan Syndrome": {
    summary: "A rare autoimmune disease of young adults combining non-syphilitic interstitial keratitis with sudden hearing loss, tinnitus and vertigo. It can also cause a systemic vasculitis, including inflammation of the aorta.",
    facts: [
      "Patchy stromal keratitis with red, painful, light-sensitive eyes alongside new hearing loss or vertigo is typical.",
      "Syphilis must be excluded, as it also causes interstitial keratitis and deafness.",
      "Hearing loss can become permanent without prompt treatment.",
      "Needs prompt ophthalmology and ear, nose and throat review, and rheumatology liaison."
    ],
    review: true
  },

  "Kawasaki Disease (Ocular)": {
    summary: "An acute vasculitis of young children with prolonged fever, in which both eyes become red without discharge, typically sparing the ring of conjunctiva at the limbus. A mild anterior uveitis is also common.",
    facts: [
      "Non-purulent bulbar redness in both eyes with a high fever in a young child is the classic eye sign.",
      "Look for red cracked lips, strawberry tongue, rash, swollen hands or feet and neck lymph nodes.",
      "Coronary artery aneurysms can develop, so the eye signs matter for the whole child.",
      "Needs same-day paediatric assessment."
    ],
    review: true
  },

  "Ocular Melanocytosis (Naevus of Ota)": {
    summary: "A congenital increase of melanocytes in the episclera, uvea and sometimes the skin around the eye, giving flat slate-grey patches on the white of the eye and a darker iris. It is usually one-sided and lifelong.",
    facts: [
      "The grey patches lie in the episclera and do not move with the conjunctiva.",
      "The affected eye often has a darker iris and fundus.",
      "It raises the risk of uveal melanoma and of glaucoma, so regular dilated checks are advised.",
      "Skin involvement around the eye is called naevus of Ota."
    ],
    review: true
  },

  "Ocular Ochronosis (Alkaptonuria)": {
    summary: "Brown-black pigment deposits in the sclera and peripheral cornea caused by alkaptonuria, an inherited metabolic disease. The patches appear in the exposed sclera near the horizontal rectus muscle insertions in middle age, usually in both eyes.",
    facts: [
      "Pigment sits near the medial and lateral rectus insertions, often with fine brown dots at the limbus.",
      "Ask about dark urine and early arthritis of the spine and large joints.",
      "Vision is usually unaffected.",
      "Diagnosis is confirmed with a urine test and managed by a metabolic team."
    ],
    review: true
  },

  "Polypoidal Choroidal Vasculopathy": {
    summary: "A form of choroidal neovascularisation in which aneurysmal polyp-like vessels sit beneath the retinal pigment epithelium. It typically presents in middle-aged or older adults, often of Asian or African heritage, with sudden blurring from subretinal blood or fluid.",
    facts: [
      "Orange-red subretinal nodules near the disc or macula are the clinical clue; ICG angiography confirms the polyps.",
      "Large serosanguineous pigment epithelial detachments and massive submacular haemorrhage are typical.",
      "Soft drusen are usually sparse, unlike typical neovascular age-related macular degeneration.",
      "Needs prompt retinal referral; fresh submacular haemorrhage is time-sensitive."
    ],
    review: true
  },

  "Retinal Angiomatous Proliferation (Type 3 MNV)": {
    summary: "A form of neovascular age-related macular degeneration in which new vessels start within the deep retina and grow down towards the choroid. It affects elderly people, often in both eyes, and causes distortion and falling vision from intraretinal oedema.",
    facts: [
      "Small intraretinal haemorrhages over the macula with intraretinal cysts are characteristic.",
      "Strongly associated with reticular pseudodrusen and a thin choroid.",
      "A serous pigment epithelial detachment often develops beneath the lesion.",
      "Needs prompt retinal referral for anti-VEGF treatment; the fellow eye is at high risk."
    ],
    review: true
  },

  "Myopic Choroidal Neovascularisation": {
    summary: "New vessels growing through breaks in Bruch's membrane at the macula of a highly myopic eye. It usually presents in working-age adults with sudden distortion and a central blur or dark spot.",
    facts: [
      "The membrane is small, flat and grey, often with a little haemorrhage, and may arise at a lacquer crack.",
      "It is the commonest cause of choroidal neovascularisation in people under fifty.",
      "Distinct from slowly progressive myopic macular atrophy, though both occur in the same eyes.",
      "Needs prompt retinal referral; anti-VEGF treatment works best when started early."
    ],
    review: true
  },

  "Adult-Onset Foveomacular Vitelliform Dystrophy": {
    summary: "A macular disorder of middle and later life in which a small round yellow deposit collects under the fovea. Vision is mildly reduced and distorted and usually changes slowly over years.",
    facts: [
      "The deposit is smaller than in Best disease and the electrooculogram is usually normal.",
      "It is often bilateral and may be mistaken for drusen or neovascular age-related macular degeneration.",
      "The deposit can fade to leave atrophy, and choroidal neovascularisation occasionally develops.",
      "Report new sudden distortion promptly, since a secondary membrane needs treatment."
    ],
    review: true
  },

  "Pattern Dystrophy of the RPE": {
    summary: "A group of inherited disorders in which yellow or pigmented material is laid down at the macula in a butterfly, reticular or other pattern. It usually appears in mid-adult life with mild blur or distortion, often in both eyes.",
    facts: [
      "The pigment figure is striking on autofluorescence while vision is often surprisingly good.",
      "Often dominantly inherited, so relatives may share the same pattern.",
      "Choroidal neovascularisation and atrophy are the main threats to vision later.",
      "Monitor with an Amsler grid and refer promptly if new distortion appears."
    ],
    review: true
  },

  "Sorsby Fundus Dystrophy": {
    summary: "A rare dominantly inherited macular dystrophy that mimics age-related macular degeneration at a younger age. Night blindness often comes first, followed in mid-adult life by choroidal neovascularisation or atrophy in both eyes.",
    facts: [
      "Yellow drusen-like deposits gather along the arcades and nasal to the disc.",
      "Choroidal neovascularisation at a relatively young age with a family history is the key pattern.",
      "Peripheral atrophy can follow, so side vision may also be lost late.",
      "Needs retinal and genetic referral; new distortion needs prompt assessment."
    ],
    review: true
  },

  "North Carolina Macular Dystrophy": {
    summary: "A dominantly inherited developmental macular disorder present from birth. The appearance ranges from fine drusen-like deposits to a deep coloboma-like macular lesion, and it barely changes over life.",
    facts: [
      "Vision is often better than the macular appearance suggests.",
      "Both eyes are affected fairly symmetrically and relatives often have the same picture.",
      "Choroidal neovascularisation can occur, even in childhood, and causes new distortion.",
      "Distinguish from toxoplasma scars and macular coloboma; genetic testing confirms it."
    ],
    review: true
  },

  "Doyne Honeycomb Retinal Dystrophy": {
    summary: "A dominantly inherited drusen disorder, also called malattia leventinese, in which drusen appear early in adult life. They spread from the macula and around the disc in a radial or honeycomb pattern and slowly reduce central vision.",
    facts: [
      "Radial drusen fanning out from the fovea, with drusen nasal to the disc, are typical.",
      "It resembles age-related macular degeneration but starts decades earlier and runs in families.",
      "Atrophy or choroidal neovascularisation causes the later loss of vision.",
      "Needs retinal and genetic referral; check relatives."
    ],
    review: true
  },

  "X-Linked Retinoschisis": {
    summary: "An inherited splitting of the inner retinal layers that affects boys. It usually shows up at school age with poor reading vision that glasses do not fully correct.",
    facts: [
      "Cysts radiating from the fovea in a spoke-wheel pattern are the hallmark, best seen on OCT.",
      "About half also have peripheral schisis, which can bleed into the vitreous or lead to detachment.",
      "Female carriers usually have normal vision; the family history follows the mother's side.",
      "Refer to a paediatric retinal service; avoid contact sports and report sudden floaters."
    ],
    review: true
  },

  "Usher Syndrome": {
    summary: "An inherited condition that combines retinitis pigmentosa with hearing loss, and sometimes poor balance. Night blindness and shrinking side vision begin in childhood or the teens in someone already deaf or hard of hearing.",
    facts: [
      "It is the commonest cause of combined deafness and blindness.",
      "The retina shows bone-spicule pigment, narrowed vessels and a waxy disc, as in other retinitis pigmentosa.",
      "Cystoid macular oedema and cataract are treatable causes of falling central vision.",
      "Needs joint eye, hearing and genetic care; low-vision support helps early."
    ],
    review: true
  },

  "Congenital Stationary Night Blindness": {
    summary: "A group of inherited disorders of signal transmission from the rods in which night vision is poor from birth and does not get worse. The fundus usually looks normal and the child may have myopia, nystagmus or reduced acuity.",
    facts: [
      "The defining features are lifelong, non-progressive night blindness with a normal-looking retina.",
      "The commonest forms are X-linked and often come with high myopia and nystagmus in boys.",
      "The electroretinogram shows a characteristic negative pattern and confirms the diagnosis.",
      "Correct refractive error and give advice on night driving; the condition does not progress."
    ],
    review: true
  },

  "Fundus Albipunctatus": {
    summary: "An inherited disorder of the visual cycle that causes night blindness from childhood. Many small uniform white dots are scattered from the posterior pole to the mid-periphery, sparing the fovea.",
    facts: [
      "Dark adaptation is very slow but can recover with prolonged time in the dark.",
      "Unlike retinitis punctata albescens there is no bone-spicule pigment and the field stays full in most people.",
      "Some older patients develop macular or cone involvement with reduced acuity.",
      "Refer for electrodiagnostic and genetic testing; advise on night driving."
    ],
    review: true
  },

  "Oguchi Disease": {
    summary: "A rare recessive form of stationary night blindness. The fundus has an unusual golden or grey metallic sheen in the light that fades after a long period in the dark.",
    facts: [
      "The disappearance of the sheen after dark adaptation is called the Mizuo-Nakamura phenomenon.",
      "Daytime acuity, colour vision and fields are usually normal.",
      "It is reported most often in people of Japanese descent but occurs worldwide.",
      "Electrodiagnostic and genetic testing confirm it; the condition does not progress."
    ],
    review: true
  },

  "Bardet-Biedl Syndrome Retinopathy": {
    summary: "A rod-cone dystrophy that is part of an inherited ciliopathy with obesity, extra fingers or toes, kidney problems and learning difficulty. Night blindness starts in early childhood and central vision is usually affected early too.",
    facts: [
      "The retinal dystrophy is the most consistent feature and often leads to the diagnosis.",
      "The macula is involved earlier than in typical retinitis pigmentosa, so acuity falls sooner.",
      "Polydactyly may have been removed in infancy, so ask about it directly.",
      "Needs joint paediatric, renal, genetic and low-vision care."
    ],
    review: true
  },

  "Cone-Rod Dystrophy": {
    summary: "An inherited retinal dystrophy in which cones fail first and rods later. Central vision, colour vision and comfort in bright light are lost first, followed by night blindness and loss of side vision.",
    facts: [
      "Early symptoms are falling acuity, colour confusion and dislike of bright light.",
      "The macula may show a bull's-eye pattern or atrophy, with pigment in the periphery later.",
      "Unlike pure cone dystrophy, rod function is also reduced on the electroretinogram.",
      "Refer for electrodiagnostic and genetic testing; tinted lenses and low-vision aids help."
    ],
    review: true
  },

  "Occult Macular Dystrophy": {
    summary: "An inherited macular dystrophy in which central vision slowly falls while the fundus and angiogram look normal. OCT shows subtle loss of the photoreceptor layers at the fovea.",
    facts: [
      "It is easily mistaken for amblyopia, optic neuropathy or a functional problem.",
      "The full-field electroretinogram is normal while the multifocal electroretinogram is reduced centrally.",
      "Both eyes are usually affected and it is often dominantly inherited.",
      "Consider it in unexplained central vision loss with a normal-looking macula; refer for OCT and electrophysiology."
    ],
    review: true
  },

  "Enhanced S-Cone Syndrome": {
    summary: "A recessive retinal dystrophy in which the retina has too many blue-sensitive cones and too few rods. Night blindness starts in early childhood, and the macula may show schisis-like cysts.",
    facts: [
      "Round clumped pigment along and outside the vascular arcades is typical.",
      "Macular cystic change does not leak on angiography, unlike inflammatory oedema.",
      "The electroretinogram has a pathognomonic pattern that confirms the diagnosis.",
      "Refer for electrodiagnostic and genetic testing; the condition is usually slowly changing."
    ],
    review: true
  },

  "Cuticular Drusen": {
    summary: "A subtype of age-related macular degeneration with numerous small uniform drusen that appear earlier in adult life than usual. Vision is often normal until a vitelliform detachment, atrophy or neovascularisation develops.",
    facts: [
      "On fluorescein angiography the drusen light up as a starry-sky pattern.",
      "It has a strong family and genetic component and is more common in women.",
      "A yellow vitelliform lesion at the fovea can form and mimic other macular diseases.",
      "Monitor with an Amsler grid; a kidney association exists in some families."
    ],
    review: true
  },

  "Reticular Pseudodrusen (Subretinal Drusenoid Deposits)": {
    summary: "Deposits that lie above the retinal pigment epithelium rather than beneath it, forming a lacy interlacing network in the upper macula. They occur in older people with age-related macular degeneration and mark a higher risk of late disease.",
    facts: [
      "They are faint on colour photographs and clearest on infrared imaging and OCT.",
      "Patients often report poor vision in dim light and slow dark adaptation.",
      "They are linked with geographic atrophy and with type 3 neovascularisation.",
      "Monitor closely with an Amsler grid and regular macular imaging."
    ],
    review: true
  },

  "Pachychoroid Pigment Epitheliopathy": {
    summary: "Changes in the retinal pigment epithelium overlying an abnormally thick choroid, without subretinal fluid. It is regarded as an early or incomplete form of central serous chorioretinopathy and is often found by chance.",
    facts: [
      "RPE mottling and small pachydrusen sit over dilated deep choroidal vessels on OCT.",
      "Vision is usually good or only mildly blurred.",
      "Some eyes later develop central serous chorioretinopathy or neovascularisation.",
      "Avoid unnecessary steroids and review if new distortion appears."
    ],
    review: true
  },

  "Focal Choroidal Excavation": {
    summary: "A localised hollow in the choroid under the macula, seen on OCT without a staphyloma. Many people have no symptoms, while others notice mild blur or distortion.",
    facts: [
      "The diagnosis is made on OCT; the fundus may show only subtle pigment change.",
      "It is linked with central serous chorioretinopathy, polypoidal vasculopathy and choroidal neovascularisation.",
      "Most lesions stay stable over years.",
      "Review if vision changes, since an associated membrane needs treatment."
    ],
    review: true
  },

  "Dome-Shaped Macula": {
    summary: "An inward bulge of the macula within a posterior staphyloma, seen on OCT in highly myopic eyes. It is often found by chance, but can cause blur when serous fluid collects under the fovea.",
    facts: [
      "The bulge is best seen on vertical OCT scans.",
      "Serous macular detachment over the dome is the commonest complication and often fluctuates.",
      "Choroidal neovascularisation and atrophy can also occur.",
      "Refer for retinal review if vision falls; treatment of the fluid is often difficult."
    ],
    review: true
  },

  "Myopic Traction Maculopathy (Foveoschisis)": {
    summary: "Splitting and stretching of the macula in a highly myopic eye with a posterior staphyloma. Vision falls slowly with distortion and can drop further if a macular hole or detachment forms.",
    facts: [
      "OCT shows layers of the macula pulled apart, sometimes with a foveal detachment or lamellar hole.",
      "Epiretinal membrane and vitreous traction often add to the stretch.",
      "Progression to a full-thickness hole and detachment is the main risk.",
      "Refer to a vitreoretinal surgeon when vision falls or the fovea detaches."
    ],
    review: true
  },

  "Lamellar Macular Hole": {
    summary: "A partial-thickness defect of the fovea in which the inner retina is lost or split but the outer layers remain. Vision is usually only mildly reduced and often stays stable for years.",
    facts: [
      "OCT shows an irregular foveal contour with a split between retinal layers and intact photoreceptors.",
      "Epiretinal proliferation around the edge is common.",
      "Unlike a full-thickness hole there is no absolute central scotoma.",
      "Monitor with OCT; surgery is considered only when vision falls."
    ],
    review: true
  },

  "Macular Pseudohole": {
    summary: "An epiretinal membrane that contracts around the fovea and makes it look like a hole on examination. No retinal tissue is lost and vision is often near normal.",
    facts: [
      "OCT shows steep foveal edges under a membrane with full retinal thickness at the base.",
      "Distortion comes from the membrane rather than from a true hole.",
      "Distinguishing it from a full-thickness hole avoids unnecessary urgent surgery.",
      "Treat as an epiretinal membrane and review if distortion increases."
    ],
    review: true
  },

  "Paracentral Acute Middle Maculopathy": {
    summary: "Ischaemia of the deep retinal capillary plexus that leaves a band of damage in the middle retina. It causes a sudden small dark patch next to fixation, often with good acuity.",
    facts: [
      "OCT shows a hyperreflective band at the inner nuclear layer that later thins.",
      "It may occur alone or with retinal vein or artery occlusion.",
      "Vascular risk factors are common, so it can be a marker of systemic vascular disease.",
      "Needs prompt retinal review and a vascular risk work-up, as for retinal artery occlusion."
    ],
    review: true
  },

  "Acute Macular Neuroretinopathy": {
    summary: "Damage to the outer retina at the macula that causes sudden small paracentral dark patches. It mainly affects young women, often after a flu-like illness, the contraceptive pill or a sympathomimetic drug.",
    facts: [
      "Red-brown wedge or petal-shaped lesions point towards the fovea and are clearest on infrared imaging.",
      "Patients can often draw the exact shape of their scotoma on an Amsler grid.",
      "Vision usually improves slowly, but scotomas may persist.",
      "Refer for retinal imaging; no specific treatment is proven."
    ],
    review: true
  },

  "Tamoxifen Maculopathy": {
    summary: "Retinal toxicity from long-term tamoxifen treatment for breast cancer. It causes refractile white crystals around the fovea, sometimes with macular oedema or a small foveal cavity, and blurred central vision.",
    facts: [
      "Many patients with crystals have no symptoms.",
      "OCT may show a foveal cavitation that mimics a macular hole.",
      "Changes may partly improve when the drug is stopped, but crystals usually remain.",
      "Discuss findings with the oncology team; never stop the drug without them."
    ],
    review: true
  },

  "Pentosan Polysulfate Maculopathy": {
    summary: "A pigmentary maculopathy caused by long-term pentosan polysulfate taken for interstitial cystitis. Patients notice difficulty reading and slow adjustment to dim light, and the changes affect both eyes.",
    facts: [
      "Paracentral pigment spots with yellow-orange deposits show strongly on autofluorescence.",
      "It can mimic pattern dystrophy or age-related macular degeneration.",
      "Changes may continue to progress after the drug is stopped.",
      "Ask about bladder medicines; advise the prescriber and screen long-term users."
    ],
    review: true
  },

  "Thioridazine Retinopathy": {
    summary: "A pigmentary retinopathy caused by the antipsychotic thioridazine. Early on vision dims with night blindness and brownish tinting, and later coin-shaped patches of chorioretinal atrophy develop.",
    facts: [
      "The appearance moves from salt-and-pepper pigment to nummular atrophy in the posterior pole and mid-periphery.",
      "Atrophy can keep enlarging after the drug is stopped.",
      "Chlorpromazine causes pigment on the lens and cornea more than in the retina.",
      "Liaise with the prescriber about alternatives and document the fundus."
    ],
    review: true
  },

  "Quinine Retinal Toxicity": {
    summary: "Sudden severe loss of vision in both eyes after a quinine overdose, with dilated pupils that react poorly. Vision may partly recover over days to weeks, leaving narrowed fields.",
    facts: [
      "Early on the fundus can look nearly normal; arterioles narrow and the discs become pale later.",
      "It usually follows deliberate or accidental overdose and is a medical emergency.",
      "Tinnitus, nausea and cardiac rhythm problems may accompany it.",
      "Arrange same-day emergency medical care; the eye findings guide prognosis."
    ],
    review: true
  },

  "Desferrioxamine Retinopathy": {
    summary: "Retinal toxicity from desferrioxamine used to remove excess iron, for example in thalassaemia. It causes mottled pigment change at the macula or periphery with blurred vision, poor colour vision and night blindness.",
    facts: [
      "Fundus changes range from speckled pigment to a vitelliform or bull's-eye pattern.",
      "Hearing loss may occur at the same time from the same drug.",
      "Some changes improve when the dose is reduced or the drug is stopped.",
      "Tell the haematology team; regular eye screening is advised for long-term users."
    ],
    review: true
  },

  "MEK-Inhibitor Serous Retinopathy": {
    summary: "Small shallow serous detachments of the retina in both eyes caused by MEK inhibitors and related targeted cancer drugs. They appear soon after starting treatment and cause mild blur or distortion, or none at all.",
    facts: [
      "Multiple small fluid blisters under the fovea and along the arcades are seen best on OCT.",
      "Symptoms are usually mild and the fluid often settles while treatment continues.",
      "Retinal vein occlusion and uveitis are less common effects of the same drugs.",
      "Inform the oncology team; stopping treatment is rarely needed for this alone."
    ],
    review: true
  },

  "Interferon Retinopathy": {
    summary: "A microvascular retinopathy caused by interferon treatment for hepatitis, multiple sclerosis or some cancers. Cotton wool spots and small haemorrhages appear around the disc, usually without symptoms.",
    facts: [
      "Changes usually appear within the first months of treatment.",
      "Diabetes and high blood pressure increase the risk.",
      "Most changes resolve, but vein or artery occlusion can occasionally occur.",
      "Inform the prescriber; review if vision drops."
    ],
    review: true
  },

  "Vigabatrin Retinal Toxicity": {
    summary: "Loss of peripheral vision caused by the anti-epileptic drug vigabatrin. A bilateral concentric field defect, often worse nasally, develops while central acuity is usually preserved.",
    facts: [
      "Most patients do not notice the field loss, so it is found only on testing.",
      "The field loss is usually permanent, so screening at the start and during treatment is advised.",
      "The disc may show nasal nerve fibre loss in established cases.",
      "Liaise with the neurologist about the balance of seizure control and field loss."
    ],
    review: true
  },

  "Laser Pointer Maculopathy": {
    summary: "A burn of the fovea caused by looking into a high-powered handheld laser, most often in children and teenagers. It causes a sudden central blind spot and reduced vision in one or both eyes.",
    facts: [
      "A yellow foveal spot or vertical streaks of pigment are seen at the macula.",
      "OCT shows a hyperreflective band through the outer retina at the fovea.",
      "Vision often improves partly over months, but scars may remain and membranes can form.",
      "Ask directly about laser toys, since children may not volunteer it."
    ],
    review: true
  },

  "Pre-eclampsia / HELLP Choroidopathy": {
    summary: "Ischaemia of the choroid during severe pre-eclampsia or HELLP syndrome that causes serous retinal detachments in both eyes. The woman is late in pregnancy or just after delivery and has blurred vision, headache and high blood pressure.",
    facts: [
      "Yellow choroidal patches and bullous serous detachments are typical; the eye is quiet.",
      "Vision usually recovers once blood pressure is controlled and the baby is delivered.",
      "Visual symptoms are a sign of severe pre-eclampsia, which threatens mother and baby.",
      "Needs same-day obstetric and medical assessment."
    ],
    review: true
  },

  "Fingolimod-Associated Macular Oedema": {
    summary: "Macular oedema caused by fingolimod and related sphingosine receptor drugs used in multiple sclerosis. It usually appears within the first months of treatment with blurred or distorted central vision.",
    facts: [
      "Diabetes and previous uveitis increase the risk.",
      "Intermediate uveitis from multiple sclerosis itself is the main differential, so look for vitreous cells.",
      "The oedema usually resolves after the drug is stopped.",
      "Baseline and early follow-up OCT are advised; liaise with the neurologist."
    ],
    review: true
  },

  "Retinal Pigment Epithelial Tear": {
    summary: "A rip in the retinal pigment epithelium at the edge of a pigment epithelial detachment, usually in neovascular age-related macular degeneration. It can happen spontaneously or soon after anti-VEGF injections and causes a sudden drop in vision.",
    facts: [
      "A dark scrolled edge of pigment lies next to a paler bare area of choroid.",
      "Large or tall vascularised pigment epithelial detachments carry the highest risk.",
      "Vision outcome depends on whether the fovea is involved.",
      "Needs prompt retinal review; anti-VEGF treatment usually continues."
    ],
    review: true
  },

  "Cilioretinal Artery Occlusion": {
    summary: "Blockage of a cilioretinal artery, a branch of the choroidal circulation that supplies part of the retina between the disc and the fovea. It causes sudden painless loss of central or paracentral vision with a tongue of retinal whitening running from the disc edge.",
    facts: [
      "Whitening follows the cilioretinal territory next to the disc; there is no full cherry-red spot.",
      "It occurs alone, together with a central retinal vein occlusion, or with giant cell arteritis and ischaemic optic neuropathy.",
      "In an older patient ask about headache, scalp tenderness and jaw pain and check inflammatory markers the same day.",
      "Treat as an eye stroke: same-day vascular and stroke work-up."
    ],
    review: true
  },

  "Ophthalmic Artery Occlusion": {
    summary: "Blockage of the ophthalmic artery cuts off both the retinal and the choroidal blood supply. Vision is lost suddenly and profoundly, often to no light perception, and the whole retina turns white without the contrast of a cherry-red spot.",
    facts: [
      "The cherry-red spot is absent or faint because the choroid behind the fovea is also ischaemic.",
      "Causes include carotid and cardiac emboli, giant cell arteritis, cosmetic facial filler injection and orbital procedures.",
      "Filler-related cases may also show ptosis, limited eye movement and skin blanching.",
      "Needs immediate referral and a same-day stroke and vascular work-up."
    ],
    review: true
  },

  "Combined Central Retinal Artery and Vein Occlusion": {
    summary: "Simultaneous blockage of the central retinal artery and vein in one eye. Vision falls suddenly and severely, and the fundus shows the white retina and cherry-red spot of an artery occlusion together with the swollen veins and haemorrhages of a vein occlusion.",
    facts: [
      "Look for a systemic cause such as vasculitis, a clotting disorder, orbital inflammation or a recent procedure.",
      "Neovascular glaucoma develops early and often, so close follow-up for iris new vessels is needed.",
      "Visual prognosis is poor.",
      "Needs same-day referral and systemic work-up."
    ],
    review: true
  },

  "Idiopathic Retinal Vasculitis, Aneurysms and Neuroretinitis (IRVAN)": {
    summary: "A rare idiopathic syndrome, usually in healthy young adults, of retinal arteritis with multiple aneurysmal dilations along the arterioles and on the disc, neuroretinitis and peripheral capillary non-perfusion. Vision may be normal early and then fall from exudation or neovascular complications.",
    facts: [
      "Aneurysms sit at arteriolar bifurcations and on or near the optic disc.",
      "Wide peripheral non-perfusion leads to neovascularisation and vitreous haemorrhage.",
      "Early laser to the ischaemic retina helps prevent the late complications.",
      "Exclude systemic vasculitis, infection and hypertension before calling it idiopathic."
    ],
    review: true
  },

  "Leukaemic Retinopathy": {
    summary: "Retinal changes of acute or chronic leukaemia caused by anaemia, a low platelet count, raised blood viscosity and direct infiltration. The fundus shows dilated tortuous veins, haemorrhages in several layers including white-centred ones, and cotton-wool spots, usually in both eyes.",
    facts: [
      "It may be the first sign of undiagnosed leukaemia, so an unexplained picture like this needs a same-day full blood count.",
      "Perivascular sheathing, infiltrates and a swollen disc suggest direct leukaemic infiltration.",
      "Vision falls when haemorrhage involves the macula or the vitreous.",
      "In known leukaemia, new disc swelling or infiltrates can mean relapse in the eye or nervous system."
    ],
    review: true
  },

  "Anaemic Retinopathy": {
    summary: "Retinal haemorrhages and cotton-wool spots caused by severe anaemia, especially when anaemia is combined with a low platelet count. It is usually bilateral and often found by chance, with vision affected only if bleeding reaches the macula.",
    facts: [
      "The fundus and vessels can look pale, with flame and white-centred haemorrhages.",
      "Changes resolve once the anaemia is corrected.",
      "Look for the cause: nutritional deficiency, blood loss, kidney disease or a marrow disorder.",
      "Refer the patient for blood tests and medical care."
    ],
    review: true
  },

  "Hyperviscosity Retinopathy": {
    summary: "Retinal venous congestion from thick blood, as in Waldenstrom macroglobulinaemia, myeloma or very high white cell counts. Both eyes show markedly dilated, segmented sausage-like veins with haemorrhages, looking like bilateral vein occlusions.",
    facts: [
      "Bilateral vein-occlusion-like changes in a patient without a local cause should prompt blood tests for paraproteins and cell counts.",
      "Headache, bleeding gums and confusion point to a systemic hyperviscosity syndrome.",
      "Hyperviscosity syndrome is a medical emergency treated by lowering blood viscosity.",
      "Retinal changes improve once the viscosity is reduced."
    ],
    review: true
  },

  "Hypertensive Choroidopathy (Elschnig Spots)": {
    summary: "Choroidal ischaemia from an abrupt, severe rise in blood pressure, most often in younger patients with pre-eclampsia, kidney disease or a phaeochromocytoma. Acute yellow patches in the choroid fade to pigmented Elschnig spots and may be accompanied by serous retinal detachment.",
    facts: [
      "Linear pigment along choroidal vessels (Siegrist streaks) and bilateral serous detachment can occur.",
      "Vision usually recovers once blood pressure is controlled.",
      "Check the blood pressure at once; in pregnancy think of pre-eclampsia.",
      "Needs same-day medical assessment for the hypertensive emergency."
    ],
    review: true
  },

  "HIV Microvasculopathy (Non-infectious HIV Retinopathy)": {
    summary: "A non-infectious retinal microvascular disorder in people with HIV, especially when immunity is severely reduced. It shows scattered cotton-wool spots with a few haemorrhages and microaneurysms, and is usually symptom-free.",
    facts: [
      "Cotton-wool spots fade over weeks and new ones may appear.",
      "There is no vitritis and no spreading retinitis; either of those points to an opportunistic infection such as CMV.",
      "It signals advanced immune suppression, so the patient needs regular retinal screening.",
      "No eye treatment is needed for the microvasculopathy itself."
    ],
    review: true
  },

  "Radiation Retinopathy": {
    summary: "A slowly progressive occlusive retinal vasculopathy that develops months to years after radiotherapy to the eye, orbit, sinuses or brain. It looks like diabetic retinopathy, with microaneurysms, haemorrhages, cotton-wool spots, exudates and later non-perfusion and new vessels.",
    facts: [
      "It follows plaque therapy for eye tumours and external beam treatment of head and neck cancers.",
      "Diabetes and chemotherapy make it more likely and more severe.",
      "Macular oedema is treated with intravitreal therapy and ischaemic retina with laser.",
      "Radiation optic neuropathy can accompany it and causes severe vision loss."
    ],
    review: true
  },

  "Lipaemia Retinalis": {
    summary: "A creamy white or salmon colour of the retinal arteries and veins caused by very high blood triglycerides. Vision is usually normal and the sign is often found by chance.",
    facts: [
      "Both arteries and veins look pale and milky, at first in the periphery and then towards the disc.",
      "Causes include familial lipid disorders, poorly controlled diabetes and alcohol excess.",
      "Very high triglycerides risk acute pancreatitis, so arrange urgent blood lipid testing.",
      "The fundus returns to normal once triglycerides fall."
    ],
    review: true
  },

  "Retinal Racemose Haemangioma (Wyburn-Mason)": {
    summary: "A congenital arteriovenous malformation of the retina in which grossly dilated, tortuous arteries connect directly to veins without a capillary bed. It is usually unilateral and may be part of Wyburn-Mason syndrome with similar malformations in the brain and orbit.",
    facts: [
      "There is no exudation or subretinal fluid, which separates it from capillary haemangioblastoma.",
      "Vision depends on how much of the macula and optic nerve is involved.",
      "Brain imaging is needed to look for an intracranial malformation.",
      "Avoid laser or surgery on the lesion; complications such as vein occlusion and haemorrhage are watched for."
    ],
    review: true
  },

  "Giant Retinal Tear": {
    summary: "A retinal tear that extends around a large part of the circumference of the retina, with the vitreous still attached to its posterior edge. The free edge can fold over, and it leads quickly to a large retinal detachment.",
    facts: [
      "Risk factors include high myopia, Stickler and Marfan syndromes, blunt trauma and previous eye surgery.",
      "Look carefully at the fellow eye, which is at higher risk.",
      "Repair usually needs vitrectomy with a temporary heavy liquid and a long-acting tamponade.",
      "Needs same-day vitreoretinal referral."
    ],
    review: true
  },

  "Retinal Dialysis": {
    summary: "A separation of the retina from its insertion at the ora serrata, most often inferotemporally in young people or superonasally after blunt trauma. Because the vitreous stays attached, the resulting detachment spreads slowly and may be noticed late.",
    facts: [
      "Flashes are often absent because there is no posterior vitreous detachment.",
      "Chronic cases show demarcation lines and intraretinal cysts.",
      "Every eye after blunt trauma needs a dilated examination of the far periphery.",
      "Treat promptly with laser or cryotherapy, or buckling surgery if the retina has detached."
    ],
    review: true
  },

  "Vitreous Base Avulsion": {
    summary: "Tearing of the vitreous base away from the peripheral retina and pars plana after blunt injury. It shows as a hanging ribbon or bucket-handle of vitreous and basal tissue in the periphery and is a sign of significant contusion.",
    facts: [
      "It is considered a hallmark of blunt ocular trauma.",
      "It is often accompanied by a retinal dialysis or other peripheral breaks.",
      "Examine the whole periphery with indentation once it is safe to do so.",
      "Look for other contusion injuries such as hyphaema, angle recession and commotio retinae."
    ],
    review: true
  },

  "Tractional Retinal Detachment (Diabetic)": {
    summary: "Elevation of the retina by contracting fibrovascular membranes in advanced proliferative diabetic retinopathy. The detached retina is concave, immobile and tethered to the membranes, and vision falls when the macula is pulled or detached.",
    facts: [
      "Unlike a rhegmatogenous detachment, flashes are uncommon and the detachment does not shift.",
      "Membranes usually lie along the major arcades and the disc.",
      "A tear can form and turn it into a combined tractional and rhegmatogenous detachment, which progresses faster.",
      "Macula-threatening detachments need vitrectomy; peripheral ones may be watched after full laser."
    ],
    review: true
  },

  "Exudative (Serous) Retinal Detachment": {
    summary: "A retinal detachment caused by fluid leaking under the retina without any retinal break. The detached retina is smooth and convex and the fluid shifts with posture, collecting where the eye is lowest.",
    facts: [
      "Causes include choroidal tumours, uveitis such as Vogt-Koyanagi-Harada disease, severe hypertension, pre-eclampsia, kidney failure and Coats disease.",
      "No retinal break is found, and the treatment is that of the underlying cause, not retinal surgery.",
      "Bilateral cases point to a systemic or inflammatory cause.",
      "Look carefully for a mass under the detachment."
    ],
    review: true
  },

  "Proliferative Vitreoretinopathy": {
    summary: "Scar tissue that grows on both surfaces of a detached retina and contracts it, most often after retinal detachment surgery or penetrating trauma. It is the main reason retinal repairs fail.",
    facts: [
      "Signs range from vitreous haze and pigment clumps to rigid fixed folds and star-shaped folds.",
      "It usually appears in the weeks after surgery as a re-detachment.",
      "Large or old detachments, trauma and repeated surgery increase the risk.",
      "Repair needs further vitrectomy with membrane removal, sometimes retinectomy and silicone oil."
    ],
    review: true
  },

  "Atrophic Retinal Hole": {
    summary: "A small round full-thickness hole in thinned peripheral retina, formed by atrophy rather than vitreous traction. It is usually found by chance, often inside lattice degeneration in young myopic eyes.",
    facts: [
      "There is no flap and no vitreous tug, so the risk is lower than for a horseshoe tear.",
      "It can cause a slowly progressive shallow detachment, mainly in young myopes.",
      "Asymptomatic holes without fluid are usually observed.",
      "Teach the patient the warning symptoms of detachment."
    ],
    review: true
  },

  "Retinal Tufts": {
    summary: "Small developmental elevations of peripheral retina where vitreous or zonular fibres are firmly attached. They are common, usually seen by chance and cause no symptoms.",
    facts: [
      "Cystic and zonular traction tufts sit near the vitreous base.",
      "Traction on a tuft during a posterior vitreous detachment can tear the retina.",
      "No treatment is needed for an uncomplicated tuft.",
      "Re-examine the periphery if new flashes or floaters appear."
    ],
    review: true
  },

  "Pavingstone Degeneration": {
    summary: "Benign, well-defined round patches of chorioretinal atrophy in the far periphery, usually inferiorly, through which the white sclera and large choroidal vessels can be seen. It is common in older eyes and causes no symptoms.",
    facts: [
      "Patches have pigmented edges and may join together in rows.",
      "It does not predispose to retinal detachment.",
      "No treatment or special follow-up is needed.",
      "Distinguish it from inflammatory scars and from lattice degeneration."
    ],
    review: true
  },

  "White Without Pressure": {
    summary: "A grey-white translucent appearance of patches of peripheral retina seen without scleral indentation. It is common in young people, myopes and darkly pigmented fundi and causes no symptoms.",
    facts: [
      "The borders can shift between visits, and a dark island inside it may mimic a flat hole.",
      "It is a vitreoretinal interface finding, not a detachment.",
      "No treatment is needed.",
      "It is sometimes seen next to giant or other tears, so examine the area carefully."
    ],
    review: true
  },

  "Meridional Fold": {
    summary: "A small radial fold of thickened peripheral retina lined up with a dentate process or ciliary process at the ora serrata. It is a common developmental variant, often in both eyes, and causes no symptoms.",
    facts: [
      "When the fold lines up with a ciliary process it is called a meridional complex.",
      "A small retinal hole occasionally forms at its posterior tip.",
      "Examine the tip carefully; most folds need no treatment.",
      "It can be mistaken for a retinal tear or a tuft."
    ],
    review: true
  },

  "Synchysis Scintillans": {
    summary: "Golden refractile cholesterol crystals that float freely in a liquefied vitreous and settle to the bottom of the eye when it is still. It usually follows repeated vitreous haemorrhage, trauma or long-standing inflammation in a damaged eye.",
    facts: [
      "Crystals swirl up with eye movement and then sink, unlike asteroid bodies which move back to their place.",
      "It usually affects an eye that already sees poorly from the original disease.",
      "It needs no treatment itself.",
      "Look for the underlying cause and for complications such as anterior chamber crystals."
    ],
    review: true
  },

  "Active Retinopathy of Prematurity": {
    summary: "Abnormal retinal blood vessel growth in premature or low birth weight babies, at the border between vascularised and avascular peripheral retina. It ranges from a flat demarcation line to a raised ridge with new vessels and then to retinal detachment.",
    facts: [
      "Dilated tortuous posterior vessels (plus disease) mark disease that needs treatment.",
      "Infants at risk need scheduled screening examinations by a trained examiner.",
      "Treatment with laser or intravitreal anti-VEGF is time critical.",
      "An infant with suspected treatable disease needs review by the ROP team the same day or next day."
    ],
    review: true
  },

  "Persistent Fetal Vasculature": {
    summary: "Failure of the fetal hyaloid blood vessel system inside the eye to regress, usually in one eye of an otherwise healthy child. It ranges from a fibrovascular plaque behind the lens to a stalk running from the disc to the lens, often with a small eye and cataract.",
    facts: [
      "It is a common cause of a white pupil and must be told apart from retinoblastoma.",
      "The affected eye is often smaller and may develop angle closure.",
      "Ultrasound shows a stalk from the disc to the back of the lens.",
      "Early surgery and amblyopia treatment help some eyes."
    ],
    review: true
  },

  "Incontinentia Pigmenti Retinopathy": {
    summary: "Retinal vascular disease in incontinentia pigmenti, an X-linked condition seen almost only in girls with blistering then swirled skin pigmentation, dental and hair anomalies. The peripheral retina is avascular, and new vessels can lead to bleeding and detachment in early childhood.",
    facts: [
      "Ask about blistering rashes in infancy and swirled skin pigmentation.",
      "Retinal disease is often asymmetric.",
      "Affected infants need regular retinal screening, with laser to ischaemic retina when new vessels appear.",
      "Brain involvement can cause seizures and developmental delay."
    ],
    review: true
  },

  "Norrie Disease": {
    summary: "An X-linked inherited retinal vascular disorder in boys, with failure of retinal vessel development causing bilateral retinal detachment and a white retrolental mass from birth or early infancy. Many children later develop hearing loss and some have developmental delay.",
    facts: [
      "Both eyes are usually blind from birth or soon after.",
      "Retinoblastoma and other causes of a white pupil must be excluded.",
      "Female carriers may show mild peripheral retinal changes.",
      "Children need hearing checks and genetic counselling for the family."
    ],
    review: true
  },

  "Retinal Haemorrhages in Abusive Head Trauma": {
    summary: "Numerous retinal haemorrhages in several layers, extending to the far periphery, in an infant or young child with head injury from abuse such as shaking. They are often bilateral and may come with macular retinoschisis and folds.",
    facts: [
      "Widespread multilayered haemorrhages with traumatic retinoschisis strongly suggest abusive injury.",
      "Document the fundus carefully with photographs where possible.",
      "Follow local safeguarding procedures the same day and involve the paediatric team.",
      "Consider other causes such as birth-related haemorrhages, blood disorders and accidental major trauma."
    ],
    review: true
  },

  "Retinal Capillary Haemangioblastoma (von Hippel-Lindau)": {
    summary: "A benign vascular tumour of the retina seen as a round orange-red nodule supplied by a dilated artery and drained by a dilated vein. It is the most common early sign of von Hippel-Lindau disease, an inherited condition with tumours of the brain, spine, kidneys and adrenals.",
    facts: [
      "Exudates and fluid from the tumour can collect at the macula far from the lesion itself.",
      "Tumours can also sit on the optic disc.",
      "Small peripheral tumours are treated with laser or cryotherapy.",
      "Patients and relatives need genetic testing and lifelong systemic surveillance."
    ],
    review: true
  },

  "Combined Hamartoma of the Retina and RPE": {
    summary: "A benign, slightly raised grey-black lesion of retina, RPE and blood vessels, usually next to the disc or at the macula, with tortuous vessels and a wrinkled surface membrane. It is usually found in childhood because of reduced vision or a squint.",
    facts: [
      "Surface traction causes distortion and loss of vision.",
      "It is associated with neurofibromatosis type two, so ask about hearing loss.",
      "OCT shows inner retinal disorganisation with a surface membrane.",
      "Amblyopia treatment and occasionally membrane surgery are used."
    ],
    review: true
  },

  "Vasoproliferative Tumour of the Retina": {
    summary: "A benign yellow-pink vascular mass in the peripheral retina, usually inferotemporal, in middle-aged adults. It may arise on its own or after uveitis, retinitis pigmentosa, trauma or Coats disease, and threatens vision through exudation and macular involvement.",
    facts: [
      "Feeding vessels are only mildly dilated, unlike a von Hippel-Lindau haemangioblastoma.",
      "Exudates, macular oedema, surface membranes and serous detachment are common.",
      "Look for an underlying uveitis or retinal dystrophy.",
      "Treatment options include cryotherapy, laser or photodynamic therapy and plaque radiotherapy."
    ],
    review: true
  },

  "Ciliary Body Melanoma": {
    summary: "A malignant melanoma arising in the ciliary body, hidden behind the iris and often large at diagnosis. Clues include dilated episcleral sentinel vessels, a sectoral cataract, lens displacement or astigmatism, and a mass seen through a dilated pupil.",
    facts: [
      "Look for sentinel vessels over the site and examine the far periphery through a widely dilated pupil.",
      "It can extend through the angle or the sclera and spread to the liver.",
      "Ultrasound biomicroscopy defines the tumour.",
      "Needs prompt referral to an ocular oncology service."
    ],
    review: true
  },

  "Choroidal Lymphoma": {
    summary: "Usually a low-grade B-cell lymphoma of the choroid that causes multifocal creamy yellow choroidal infiltrates or diffuse thickening, often with serous retinal detachment. It may be primary to the eye or part of systemic lymphoma.",
    facts: [
      "A salmon-coloured patch under the conjunctiva can be the visible clue.",
      "The vitreous is usually clear, unlike vitreoretinal lymphoma.",
      "Ultrasound shows diffuse low-reflective choroidal thickening that may extend outside the eye.",
      "Biopsy and staging guide treatment, which is often radiotherapy."
    ],
    review: true
  },

  "Peripheral Exudative Haemorrhagic Chorioretinopathy": {
    summary: "A degenerative condition of older adults with subretinal or sub-RPE haemorrhage and exudation in the peripheral fundus, most often temporally. The raised dark blood can look like a choroidal melanoma.",
    facts: [
      "It is linked with age-related macular degeneration, high blood pressure and blood thinners.",
      "Lesions may be bilateral and usually regress over months.",
      "Imaging helps separate it from melanoma; refer to ocular oncology if unsure.",
      "Treatment is usually observation unless exudation or vitreous haemorrhage threatens vision."
    ],
    review: true
  },

  "Chorioretinitis Sclopetaria": {
    summary: "Simultaneous rupture of the choroid and retina caused by a high-speed projectile passing close to the globe without entering it. Bare sclera is exposed with claw-like edges, haemorrhage and later a large pigmented scar.",
    facts: [
      "The globe itself is intact; the projectile is usually in the orbit.",
      "Retinal detachment is uncommon because the scar forms a firm adhesion.",
      "Image the orbit and exclude an open globe or intraocular foreign body.",
      "Management is usually observation once other injuries are excluded."
    ],
    review: true
  },

  "Suprachoroidal Haemorrhage": {
    summary: "Bleeding into the space between the choroid and sclera, during or after eye surgery, after trauma, or rarely spontaneously in older patients on blood thinners. It causes sudden severe pain, a rise in eye pressure and dark dome-shaped choroidal detachments.",
    facts: [
      "Kissing choroidal detachments that touch in the middle of the eye carry a poor outlook.",
      "Risk factors include high myopia, glaucoma, hypertension, older age and anticoagulation.",
      "Control pain and pressure, and plan drainage when the clot liquefies.",
      "Needs same-day vitreoretinal assessment."
    ],
    review: true
  },

  "Talc Retinopathy": {
    summary: "Tiny glistening yellow-white crystals lodged in small retinal arterioles around the macula in people who inject crushed tablets. Heavy embolisation causes capillary closure, peripheral ischaemia and new vessels.",
    facts: [
      "Crystals sit inside the vessels, unlike drug crystal maculopathies where they lie in the retina.",
      "Ask about injecting drug use in a sensitive, non-judgemental way.",
      "Ischaemic retina may need laser if new vessels form.",
      "The same emboli may affect the lungs."
    ],
    review: true
  },

  "Bilateral Diffuse Uveal Melanocytic Proliferation (BDUMP)": {
    summary: "A rare paraneoplastic syndrome in which both uveal tracts thicken with benign melanocytic proliferation, causing multiple round orange-red patches at the RPE, serous retinal detachment and rapidly progressing cataract. It often appears before the hidden cancer, usually of the lung, ovary or uterus, is found.",
    facts: [
      "The orange patches show a giraffe-like pattern on imaging.",
      "Vision falls quickly in both eyes.",
      "Prompt systemic work-up for an underlying cancer is essential.",
      "Plasma exchange and treatment of the cancer may help vision."
    ],
    review: true
  },

  "Emulsified Silicone Oil": {
    summary: "Break-up of silicone oil used as a long-term tamponade after retinal detachment surgery into tiny droplets. Droplets float up in the anterior chamber as an inverse hypopyon and can block the drainage angle.",
    facts: [
      "An inverse level sits at the top of the anterior chamber, unlike a true hypopyon at the bottom.",
      "It can cause raised eye pressure, corneal damage and inflammation.",
      "It becomes more likely the longer the oil stays in the eye.",
      "Refer to the retina team; removal of the oil may be needed."
    ],
    review: true
  },

  "Neuromyelitis Optica Spectrum Disorder (Optic Neuritis)": {
    summary: "An antibody-driven inflammation of the optic nerve and spinal cord, usually linked to aquaporin-4 antibodies. Optic neuritis here tends to be severe, may affect both eyes together or in quick succession, and recovers less well than typical optic neuritis.",
    facts: [
      "Severe loss, both eyes, or poor recovery should raise suspicion over typical optic neuritis.",
      "Ask about limb numbness or weakness, bladder trouble and bouts of unstoppable hiccups or vomiting.",
      "Needs same-day referral for antibody testing, MRI and urgent treatment.",
      "Relapses cause stepwise permanent loss, so long-term immune suppression is usual."
    ],
    review: true
  },

  "MOG Antibody-Associated Optic Neuritis": {
    summary: "Optic neuritis caused by antibodies to myelin oligodendrocyte glycoprotein. It typically gives marked optic disc swelling, often in both eyes, with painful vision loss, and is common in children and young adults.",
    facts: [
      "Prominent disc swelling is usual, unlike typical optic neuritis where the disc often looks normal.",
      "Frequently bilateral and prone to relapse, especially when steroids are tapered.",
      "Vision usually recovers well with prompt steroid treatment.",
      "Refer promptly for MRI and MOG antibody testing."
    ],
    review: true
  },

  "Posterior Ischaemic Optic Neuropathy": {
    summary: "Loss of blood supply to the part of the optic nerve behind the eye, so the disc looks normal at first. It classically follows major surgery with blood loss or low blood pressure, and can also be caused by giant cell arteritis.",
    facts: [
      "Vision loss is often noticed on waking from surgery and may affect both eyes.",
      "The optic disc looks normal at onset and turns pale over the following weeks.",
      "Giant cell arteritis must be excluded urgently in older patients.",
      "Needs same-day assessment; recovery is often limited."
    ],
    review: true
  },

  "Ethambutol Optic Neuropathy": {
    summary: "A toxic optic neuropathy caused by the tuberculosis medicine ethambutol. It gives painless, gradual, symmetrical loss of central and colour vision in both eyes, usually after some months of treatment.",
    facts: [
      "Colour vision change is often the first sign, so test it at every review.",
      "Discs may look normal early and become pale temporally later.",
      "Kidney impairment raises the risk.",
      "Stop or change the drug with the prescriber promptly; early loss can partly recover."
    ],
    review: true
  },

  "Methanol Optic Neuropathy": {
    summary: "Poisoning from methanol in illicit or home-made alcohol damages the optic nerves. Within a day or so of drinking it causes blurred or snowy vision that can progress to blindness in both eyes, with vomiting, headache and breathlessness.",
    facts: [
      "Suspect it when several people fall ill after drinking the same illicit spirit.",
      "Discs may be swollen and hyperaemic early, then become pale.",
      "This is a medical emergency needing antidote and dialysis in hospital the same day.",
      "Pupils that react poorly to light suggest a worse outlook."
    ],
    review: true
  },

  "Dominant Optic Atrophy (Kjer)": {
    summary: "The commonest inherited optic neuropathy, usually caused by OPA1 gene changes and passed from parent to child. It causes slow, symmetrical, painless loss of central and colour vision starting in childhood.",
    facts: [
      "Temporal or wedge-shaped pallor of both discs is the typical sign.",
      "Vision loss is usually moderate and progresses very slowly.",
      "A blue-yellow colour defect is characteristic.",
      "Some patients also have hearing loss; genetic counselling is helpful."
    ],
    review: true
  },

  "Optic Pathway Glioma (Childhood / NF1)": {
    summary: "A slow-growing low-grade tumour of the optic nerve or chiasm, mostly in young children and strongly linked to neurofibromatosis type 1. It can cause reduced vision, a pale disc, squint, nystagmus or a bulging eye.",
    facts: [
      "Children with neurofibromatosis type 1 need regular eye checks because young children rarely complain.",
      "Lisch nodules on the iris and cafe-au-lait skin patches point to neurofibromatosis type 1.",
      "Many tumours stay stable; treatment is guided by falling vision.",
      "Refer for MRI and paediatric neuro-oncology review."
    ],
    review: true
  },

  "Radiation Optic Neuropathy": {
    summary: "Delayed damage to the optic nerve or chiasm months to years after radiotherapy near the visual pathway. It causes sudden, painless and often severe loss of vision in one or both eyes.",
    facts: [
      "Ask about any past radiotherapy to the head, sinuses or pituitary.",
      "The disc often looks normal at first and turns pale later.",
      "MRI shows enhancement of the affected nerve or chiasm.",
      "Refer the same day; the window for treatment is narrow."
    ],
    review: true
  },

  "Infiltrative Optic Neuropathy (Leukaemia / Lymphoma)": {
    summary: "Direct invasion of the optic nerve by leukaemia, lymphoma or other cancer cells. It causes vision loss with a swollen, fluffy-looking disc and may be the first sign of relapse in the brain.",
    facts: [
      "Suspect it in anyone with leukaemia or lymphoma, even in remission, who has disc swelling and visual loss.",
      "The disc may look grossly elevated with haemorrhages and whitish infiltrate.",
      "Infection in an immunosuppressed patient is the main alternative.",
      "Needs same-day oncology contact; urgent radiotherapy can save vision."
    ],
    review: true
  },

  "Optic Perineuritis": {
    summary: "Inflammation of the sheath around the optic nerve rather than the nerve itself. It causes painful eye movement with disc swelling but often spares central vision, and tends to affect older adults than optic neuritis does.",
    facts: [
      "Central acuity is often preserved while the peripheral or arcuate field is affected.",
      "MRI shows enhancement of the nerve sheath around the nerve.",
      "Syphilis, sarcoidosis and other inflammatory diseases should be looked for.",
      "Responds well to steroids but relapses if they are stopped too early."
    ],
    review: true
  },

  "Morning Glory Disc Anomaly": {
    summary: "A congenital funnel-shaped excavation of the optic disc with a central white tuft of tissue and vessels radiating out like spokes. It is usually one-sided and found in childhood because of poor vision or a squint.",
    facts: [
      "Vision in the affected eye is usually reduced from birth.",
      "It can be linked with a serous retinal detachment later in life.",
      "Brain and blood-vessel imaging is advised because of associations with midline and carotid abnormalities.",
      "Treat any amblyopia and monitor for retinal detachment."
    ],
    review: true
  },

  "Megalopapilla": {
    summary: "A congenitally large optic disc with a correspondingly large cup but a healthy rim. It is usually found by chance and is a common reason for a wrong glaucoma label.",
    facts: [
      "The cup is large because the disc is large, while the neuroretinal rim looks healthy.",
      "Vision is usually normal; the blind spot may be slightly enlarged.",
      "Measure disc size and compare optic nerve scans over time before calling it glaucoma.",
      "Pressure is normal and the appearance does not change with follow-up."
    ],
    review: true
  },

  "Superior Segmental Optic Nerve Hypoplasia": {
    summary: "A congenital underdevelopment of the upper part of the optic disc, classically in children of mothers with diabetes. It causes a stable inferior field defect and is often mistaken for glaucoma.",
    facts: [
      "Look for a superior entry of the central vessels, a pale upper rim and a halo around the top of the disc.",
      "The field defect is inferior and does not progress.",
      "Acuity is usually good.",
      "Stable optic nerve scans over time help separate it from glaucoma."
    ],
    review: true
  },

  "Peripapillary Staphyloma": {
    summary: "A rare congenital deep excavation of the eye wall around a relatively normal-looking optic disc. It is usually one-sided and found in childhood with reduced vision.",
    facts: [
      "Unlike morning glory anomaly there is no central glial tuft and vessels run a normal course.",
      "Vision in the affected eye is usually reduced.",
      "The disc may seem to move in and out of the hollow in some patients.",
      "Correct refraction and treat amblyopia where possible."
    ],
    review: true
  },

  "Pituitary Apoplexy": {
    summary: "Sudden bleeding into or loss of blood supply to a pituitary tumour, which swells and presses on the optic chiasm and nearby nerves. It causes a sudden severe headache with loss of vision, double vision or a droopy lid.",
    facts: [
      "Many patients did not know they had a pituitary tumour.",
      "Bitemporal field loss, third, fourth or sixth nerve palsy and vomiting are common.",
      "Hormone failure can be life-threatening, so this is a same-day emergency.",
      "Needs emergency imaging, steroids and neurosurgical review."
    ],
    review: true
  },

  "Craniopharyngioma": {
    summary: "A slow-growing benign tumour near the pituitary that presses on the optic chiasm. It mainly affects children and also middle-aged adults, causing field loss, headache, hormone problems such as poor growth or excessive thirst.",
    facts: [
      "In children the field defect often begins in the lower temporal fields.",
      "Pale discs or disc swelling from blocked fluid flow may be seen.",
      "Poor growth, delayed puberty and excessive thirst point to pituitary involvement.",
      "Refer urgently for MRI and neurosurgical care."
    ],
    review: true
  },

  "Cerebral Venous Sinus Thrombosis (Papilloedema)": {
    summary: "A clot in the large veins that drain the brain, which raises pressure inside the skull and swells both optic discs. It causes worsening headache, sometimes with seizures, weakness or brief visual blackouts.",
    facts: [
      "The main condition to exclude before calling disc swelling idiopathic intracranial hypertension.",
      "Risk factors include pregnancy or recent childbirth, hormonal contraception, clotting disorders, infection and dehydration.",
      "Needs same-day brain venous imaging.",
      "Treated with blood thinners in hospital."
    ],
    review: true
  },

  "Charles Bonnet Syndrome": {
    summary: "Vivid, silent visual hallucinations in people with significant sight loss, with full awareness that what they see is not real. Images such as faces, people, patterns or buildings appear while the person is otherwise well.",
    facts: [
      "Common in macular degeneration, glaucoma and other causes of low vision.",
      "Insight is kept and there are no hallucinations in other senses.",
      "Reassurance that it is not mental illness is the most helpful treatment.",
      "New confusion, sound hallucinations or neurological signs need a medical review instead."
    ],
    review: true
  },

  "Visual Snow Syndrome": {
    summary: "A brain-based disorder in which people see constant tiny flickering dots across the whole visual field in both eyes. It is often accompanied by afterimages, light sensitivity, poor night vision and more noticeable floaters.",
    facts: [
      "The eye examination is normal.",
      "Migraine and tinnitus are common companions.",
      "Diagnosis rests on the typical history once eye and brain causes are excluded.",
      "Explanation and managing triggers help; some neurology treatments are tried."
    ],
    review: true
  },

  "Functional (Non-Organic) Visual Loss": {
    summary: "Real loss of vision that comes from how the brain processes sight rather than from damage to the eye or visual pathway. Test results do not fit together, for example a tunnel field that stays the same size at any distance.",
    facts: [
      "Pupils, discs and objective tests are normal.",
      "It is a positive diagnosis based on inconsistent findings, not simply the absence of disease.",
      "It can coexist with genuine eye disease, so examine carefully.",
      "A supportive explanation helps recovery; avoid accusing the patient of pretending."
    ],
    review: true
  },

  "Palinopsia": {
    summary: "Seeing an image persist, repeat or trail after the object has gone. It is a brain-based symptom linked to migraine, visual snow, certain medicines and occasionally lesions in the back of the brain.",
    facts: [
      "Trailing images behind moving objects and lingering afterimages are the usual complaints.",
      "Common with migraine and visual snow; some medicines can trigger it.",
      "If it is confined to one half of vision or comes with field loss, brain imaging is needed.",
      "The eye examination is normal."
    ],
    review: true
  },

  "Posterior Cortical Atrophy": {
    summary: "A form of dementia, often due to Alzheimer disease, that first damages the visual areas at the back of the brain. People struggle to read, find objects, judge distance or recognise things despite good acuity and healthy eyes.",
    facts: [
      "Patients often see several eye care practitioners before the cause is found.",
      "Memory may be relatively spared early on.",
      "Reading and locating objects are disproportionately hard compared with measured acuity.",
      "Refer to neurology or a memory clinic for brain imaging."
    ],
    review: true
  },

  "Cortical Blindness (Bilateral Occipital)": {
    summary: "Loss of sight in both eyes caused by damage to both visual cortices at the back of the brain, most often from stroke. The pupils still react normally and the eyes look healthy.",
    facts: [
      "Some patients deny or are unaware of their blindness.",
      "Sudden onset calls for stroke assessment the same day.",
      "Other causes include low oxygen, cardiac arrest, high blood pressure crises and some drugs.",
      "Some vision may return over weeks."
    ],
    review: true
  },

  "Posterior Reversible Encephalopathy Syndrome (PRES)": {
    summary: "Brain swelling at the back of the head triggered by very high blood pressure, eclampsia, kidney failure or certain immune-suppressing and cancer medicines. It causes headache, seizures, confusion and blurred vision or cortical blindness.",
    facts: [
      "Pupils and discs are usually normal despite poor vision.",
      "This is a medical emergency needing same-day hospital care.",
      "Controlling blood pressure and removing the trigger usually allows recovery.",
      "Check blood pressure in anyone with new visual loss, headache and confusion."
    ],
    review: true
  },

  "Vertebrobasilar Transient Visual Loss": {
    summary: "Brief dimming or loss of vision in both eyes at once from reduced blood flow to the back of the brain, a type of mini-stroke. It is often accompanied by dizziness, unsteadiness, double vision or slurred speech.",
    facts: [
      "Both eyes are affected together, unlike amaurosis fugax which affects one eye.",
      "There are usually no zig-zag lines or a slow march, which favour migraine aura.",
      "The eye examination is often normal by the time the patient is seen.",
      "Needs same-day stroke assessment because a major stroke may follow."
    ],
    review: true
  },

  "Wolfram Syndrome (Optic Atrophy)": {
    summary: "A rare inherited condition combining childhood-onset diabetes with progressive optic atrophy in both eyes. Diabetes insipidus, hearing loss and neurological problems often follow.",
    facts: [
      "Young people with diabetes and unexplained pale discs should be considered for it.",
      "Diabetic retinopathy is often mild or absent despite the diabetes.",
      "Ask about excessive thirst and hearing loss.",
      "Refer for genetic testing and multidisciplinary care."
    ],
    review: true
  },

  "Amiodarone Optic Neuropathy": {
    summary: "An uncommon optic neuropathy linked to the heart rhythm medicine amiodarone. It usually causes slow, mild vision loss with swollen discs in one or both eyes that stay swollen for months.",
    facts: [
      "Onset is more gradual and swelling lasts longer than in typical ischaemic optic neuropathy.",
      "Corneal whorl deposits from the same drug are common but are a separate effect.",
      "Discuss stopping or changing the drug with the cardiologist; never stop it without them.",
      "Monitor fields and disc appearance."
    ],
    review: true
  },

  "Optic Tract Syndrome": {
    summary: "Damage to the optic tract behind the chiasm, usually from a tumour, aneurysm, injury or stroke. It gives an uneven homonymous field loss on the opposite side with a pupil defect and a characteristic pattern of disc pallor.",
    facts: [
      "The pupil defect is in the eye that has lost its temporal field.",
      "Band or bow-tie pallor appears in that eye and upper and lower pallor in the other.",
      "The field defect is often incongruous between the two eyes.",
      "Needs MRI to find the cause."
    ],
    review: true
  },

  "Uhthoff Phenomenon": {
    summary: "A temporary worsening of vision with heat or exercise in people with previous optic neuritis or multiple sclerosis. Vision dims during a hot shower, exercise or fever and recovers once the body cools.",
    facts: [
      "It reflects slowed signals in previously damaged nerve fibres, not a new attack.",
      "Episodes are brief and fully reversible.",
      "Persistent new loss lasting more than a day needs assessment for relapse.",
      "Cooling strategies and pacing activity help."
    ],
    review: true
  },

  "Alice in Wonderland Syndrome": {
    summary: "Brief episodes in which objects or the body seem to change size, distance or shape, while the eyes are healthy. It is most common in children and is linked to migraine and to viral infections such as glandular fever.",
    facts: [
      "Episodes last minutes and the child is otherwise well between them.",
      "The eye examination and Amsler grid are normal, unlike macular disease.",
      "Ask about migraine and recent viral illness.",
      "Usually settles on its own; persistent or unusual features need neurology review."
    ],
    review: true
  },

  "Occipital Lobe Epilepsy (Visual Seizures)": {
    summary: "Seizures arising in the visual cortex that produce brief, stereotyped bright coloured circles or blobs, usually on one side of vision. They can be mistaken for migraine aura.",
    facts: [
      "Attacks are brief and coloured and round, unlike the slowly spreading black and white zig-zags of migraine.",
      "Headache may follow, which adds to confusion with migraine.",
      "They may spread into a full seizure.",
      "Needs prompt neurology assessment with EEG and MRI."
    ],
    review: true
  },

  "Argyll Robertson Pupil": {
    summary: "Small, often irregular pupils in both eyes that react poorly to light but constrict well when the patient looks at a near target. It is the classic pupil sign of neurosyphilis and is usually found on examination rather than reported by the patient.",
    facts: [
      "Light-near dissociation with small, irregular pupils that dilate poorly in the dark is the key pattern.",
      "Both eyes are usually affected, often a little unequally.",
      "Needs syphilis serology and referral to look for neurosyphilis, which is treatable.",
      "Adie pupils and dorsal midbrain lesions also show light-near dissociation but the pupils are larger."
    ],
    review: true
  },

  "Pharmacological Mydriasis": {
    summary: "A large pupil in one eye caused by a drug or plant that blocks the pupil muscle, such as a travel-sickness patch, a nebuliser leaking into the eye, dilating drops or garden plants. The patient is otherwise well, with no droopy lid or double vision.",
    facts: [
      "The dilated pupil does not constrict with pilocarpine drops, unlike a third nerve palsy or an Adie pupil.",
      "Ask carefully about patches, inhalers, nebulisers, eye drops, cosmetics and plants before ordering scans.",
      "A normal lid and full eye movements argue strongly against a third nerve palsy.",
      "It wears off by itself as the drug clears."
    ],
    review: true
  },

  "Physiological (Simple) Anisocoria": {
    summary: "A small, harmless difference in pupil size that is common in healthy people. The difference stays about the same in dim and bright light and both pupils react normally.",
    facts: [
      "The size difference is similar in light and dark, which separates it from Horner syndrome and a third nerve palsy.",
      "Both pupils react briskly to light and near, with a normal lid and normal eye movements.",
      "The difference can vary from day to day and may even switch sides.",
      "Old photographs showing the same difference are reassuring; no tests are needed when everything else is normal."
    ],
    review: true
  },

  "Tadpole Pupil": {
    summary: "Brief episodes in which one pupil is pulled into a teardrop or tadpole shape by a segmental spasm of the iris dilator muscle. Episodes last minutes, recur in clusters and mostly affect young women.",
    facts: [
      "The patient often notices the odd pupil shape in a mirror or a friend sees it; it is rarely seen in clinic.",
      "Some patients also have a Horner pupil on the same side, which should be looked for.",
      "A phone photograph taken during an episode helps confirm it.",
      "It is benign and usually settles over time."
    ],
    review: true
  },

  "Painful Horner Syndrome (Carotid Artery Dissection)": {
    summary: "A new Horner syndrome (a smaller pupil and mild droop of the upper lid) with pain in the neck, face or head on the same side, caused by a tear in the wall of the internal carotid artery. It can lead to stroke and needs emergency assessment.",
    facts: [
      "A new painful Horner syndrome is a carotid dissection until proven otherwise and needs same-day vascular imaging.",
      "The small pupil is more obvious in dim light and the lid droop is mild.",
      "There may be brief episodes of vision loss in that eye or a change in taste.",
      "Often follows neck strain or minor trauma and can occur in young, otherwise healthy adults."
    ],
    review: true
  },

  "Miller Fisher Syndrome": {
    summary: "An immune-mediated nerve disorder, related to Guillain-Barré syndrome, that causes double vision from weakness of the eye muscles, unsteady walking and loss of reflexes. It usually follows a diarrhoeal or respiratory infection and develops over days.",
    facts: [
      "Both eyes are affected, often with a droopy lid and sometimes large, poorly reacting pupils.",
      "Needs same-day neurology review because it can merge into Guillain-Barré syndrome with breathing or swallowing weakness.",
      "Antibodies to the nerve ganglioside GQ1b support the diagnosis.",
      "Most patients recover well over weeks to months."
    ],
    review: true
  },

  "Wernicke Encephalopathy": {
    summary: "A brain emergency caused by lack of thiamine (vitamin B1), seen with heavy alcohol use, prolonged vomiting, poor diet or after weight-loss surgery. It causes confusion, unsteady walking and eye movement problems such as nystagmus and weak outward gaze.",
    facts: [
      "The full triad of confusion, ataxia and eye signs is often incomplete, so any part of it in an at-risk person should raise the alarm.",
      "Eye signs include nystagmus, sixth nerve weakness and gaze palsies, and they improve quickly with treatment.",
      "Needs emergency thiamine given straight away, before glucose, without waiting for tests.",
      "Untreated it can lead to permanent memory loss (Korsakoff syndrome)."
    ],
    review: true
  },

  "Progressive Supranuclear Palsy": {
    summary: "A degenerative brain disease of later life that slows and then limits vertical eye movements, especially looking down, with early falls, stiffness and slowness that can look like Parkinson's disease. Patients struggle to read or see the stairs below them.",
    facts: [
      "Slow vertical saccades and limited downgaze, with eye movements improving when the head is moved by the examiner, are the key signs.",
      "Early falls backwards and a staring face with reduced blinking are common, so dry eye is frequent.",
      "Reading glasses and prisms help less than expected because the eyes cannot look down well.",
      "Needs neurology referral; there is no cure but support and safety advice matter."
    ],
    review: true
  },

  "One-and-a-Half Syndrome": {
    summary: "A brainstem eye movement disorder in which neither eye can look to one side and the eye on that side also cannot turn inward when looking the other way, so only one eye moves outward. It comes from a single lesion in the pons, usually a stroke or multiple sclerosis.",
    facts: [
      "The only horizontal movement left is outward movement of one eye, often with nystagmus in that eye.",
      "Vertical eye movements and convergence are usually spared.",
      "A sudden onset needs same-day assessment for brainstem stroke.",
      "In younger patients multiple sclerosis is a common cause."
    ],
    review: true
  },

  "Horizontal Gaze Palsy": {
    summary: "Both eyes are unable to look together towards one side, while they stay aligned with each other. When acquired it is usually caused by a stroke or other lesion in the pons or the frontal lobe.",
    facts: [
      "Because both eyes move together and stay aligned, there is usually no double vision.",
      "A pontine lesion gives a palsy towards the side of the lesion; a frontal lesion drives the eyes towards the side of the lesion.",
      "A new gaze palsy needs same-day stroke assessment.",
      "Rare congenital forms exist, such as horizontal gaze palsy with scoliosis in children."
    ],
    review: true
  },

  "Botulism": {
    summary: "Poisoning by a bacterial toxin, usually from badly preserved food, wounds or injected drugs, that blocks nerve signals to muscles. Eye symptoms come early: blurred near vision from loss of focusing, double vision, droopy lids and large pupils, followed by trouble swallowing and spreading weakness.",
    facts: [
      "Blurred near vision from paralysed focusing, with large poorly reacting pupils, is a strong early clue.",
      "Weakness spreads downward from the eyes and throat to the arms, chest and legs, with a clear mind and no fever.",
      "It is life-threatening because breathing can fail; needs emergency admission and antitoxin.",
      "Ask about home-preserved food, others eating the same meal, and wounds or injecting drug use."
    ],
    review: true
  },

  "Lambert-Eaton Myasthenic Syndrome": {
    summary: "An autoimmune disorder of the nerve endings that causes weakness of the hip and thigh muscles, a dry mouth and other autonomic symptoms, with mild droopy lids or double vision. About half of cases are linked to a lung cancer, usually in smokers.",
    facts: [
      "Leg weakness comes first, with trouble rising from a chair or climbing stairs, unlike myasthenia gravis where eye signs usually lead.",
      "Strength may briefly improve after a short burst of exercise, and reflexes are reduced.",
      "Eye involvement is usually mild, with slight ptosis or double vision.",
      "Needs neurology referral and a search for an underlying cancer, often repeated over time."
    ],
    review: true
  },

  "Ocular Neuromyotonia": {
    summary: "Brief, repeated episodes of double vision caused by an eye muscle that goes into sustained spasm, often triggered by holding the eyes in one direction. It usually follows radiotherapy near the skull base or another long-standing injury to an eye movement nerve.",
    facts: [
      "Ask the patient to hold gaze in one direction and then look back; the eye may lock in spasm for a short while.",
      "Between episodes alignment may be normal or show a mild nerve palsy.",
      "A history of radiotherapy for a pituitary or skull base tumour is a strong clue.",
      "Membrane-stabilising medicines such as carbamazepine usually control it; needs neuro-ophthalmology review."
    ],
    review: true
  },

  "Mobius Syndrome": {
    summary: "A rare condition present from birth in which the facial nerves and the nerves that turn the eyes outward do not develop properly. Children have a mask-like face that cannot smile or close the eyes fully, and cannot look to either side.",
    facts: [
      "The combination of facial weakness from birth and limited outward gaze in both eyes is the key pattern.",
      "Incomplete lid closure puts the cornea at risk of exposure, so lubrication matters.",
      "Some children have esotropia, feeding or speech difficulties and limb differences.",
      "Double vision is rare because the problem is present from birth."
    ],
    review: true
  },

  "Congenital Fibrosis of the Extraocular Muscles (CFEOM)": {
    summary: "An inherited condition present from birth in which the nerves to some eye muscles develop abnormally, leaving the eyes fixed looking down with droopy lids. Children tilt the chin up to see and have very limited eye movements.",
    facts: [
      "Both eyes are typically held down and cannot be raised above the midline, with ptosis and a chin-up head posture.",
      "It does not get worse and does not vary through the day, unlike myasthenia or progressive ophthalmoplegia.",
      "Amblyopia and astigmatism are common and need early treatment.",
      "Often runs in families; genetic testing and paediatric strabismus care are helpful."
    ],
    review: true
  },

  "Gaze-Evoked Nystagmus": {
    summary: "A jerk nystagmus that appears only when looking away from straight ahead, because the brain cannot hold the eyes in an off-centre position. It is most often caused by medicines such as anticonvulsants or sedatives, alcohol, or disease of the cerebellum.",
    facts: [
      "The eyes drift back towards the centre and flick out again, beating in the direction of gaze.",
      "A few beats at the extreme of gaze can be normal; sustained beating that starts before the extreme is not.",
      "Check medicine levels and alcohol use before looking for cerebellar disease.",
      "If it is new with unsteady walking or other brain signs, it needs neurology assessment."
    ],
    review: true
  },

  "Upbeat Nystagmus": {
    summary: "A nystagmus in which the eyes slowly drift down and then jerk upward while looking straight ahead. It points to a lesion in the brainstem or cerebellum, such as a stroke, multiple sclerosis, a tumour or Wernicke encephalopathy.",
    facts: [
      "Present in the straight-ahead position, which separates it from the brief upbeating seen in positional vertigo.",
      "Patients often describe the world bouncing up and down and blurred vision.",
      "A new upbeat nystagmus needs prompt brain imaging.",
      "Think of thiamine deficiency in anyone with poor nutrition or heavy alcohol use."
    ],
    review: true
  },

  "Periodic Alternating Nystagmus": {
    summary: "A horizontal jerk nystagmus that beats one way for a few minutes, settles briefly, then beats the other way, repeating in a cycle. It may be congenital or acquired from disease of the lower cerebellum.",
    facts: [
      "Watch the eyes for several minutes; a quick glance can miss the reversal.",
      "Patients with the congenital form may change their head turn back and forth as the cycle shifts.",
      "The acquired form causes oscillopsia and often responds well to baclofen.",
      "It matters before strabismus or nystagmus surgery for a head turn, which can fail if the cycle is missed."
    ],
    review: true
  },

  "See-Saw Nystagmus": {
    summary: "A nystagmus in which one eye rises and twists inward while the other falls and twists outward, then they swap. It is linked to large tumours near the pituitary and optic chiasm, brainstem lesions, and some congenital visual disorders.",
    facts: [
      "Often accompanied by a bitemporal field defect from chiasmal compression.",
      "Needs visual fields and brain imaging to look for a mass near the chiasm.",
      "Patients may describe vertical bouncing of the world and blurred vision.",
      "A congenital form can occur with poor vision from birth, such as in septo-optic dysplasia."
    ],
    review: true
  },

  "Opsoclonus / Ocular Flutter": {
    summary: "Bursts of rapid back-to-back eye movements with no pause between them: in all directions (opsoclonus) or only side to side (ocular flutter). They are often part of an opsoclonus-myoclonus syndrome with jerking and unsteadiness, triggered by infection, a hidden tumour or an autoimmune process.",
    facts: [
      "The movements are fast, chaotic and continue even with the eyes closed or during sleep.",
      "In a young child, look for neuroblastoma; in adults, consider a paraneoplastic cause such as lung or breast cancer.",
      "Needs urgent neurology assessment, imaging and a search for a tumour.",
      "Immune treatment and removing the tumour can improve it."
    ],
    review: true
  },

  "Benign Paroxysmal Positional Vertigo (BPPV)": {
    summary: "The commonest cause of vertigo: loose crystals in the inner ear make the room spin for a short time when the head moves into certain positions, such as lying down, rolling over or looking up. Between spells the person feels well apart from mild unsteadiness.",
    facts: [
      "The Dix-Hallpike test brings on a brief upbeating, twisting nystagmus with vertigo after a short delay.",
      "Spells are brief and triggered only by head position, not constant.",
      "A repositioning manoeuvre such as the Epley manoeuvre usually cures it in the clinic.",
      "Double vision, slurred speech, numbness or a non-fatiguing positional nystagmus point to a brain cause instead."
    ],
    review: true
  },

  "Vestibular Neuritis": {
    summary: "Inflammation of the balance nerve on one side, often after a viral illness, causing sudden, continuous spinning vertigo with nausea and vomiting that lasts for days. Hearing is normal.",
    facts: [
      "The nystagmus is horizontal and beats away from the affected ear, and it is reduced by looking at a target.",
      "A head impulse test shows a catch-up saccade towards the affected side, which supports a peripheral cause.",
      "Vertical or direction-changing nystagmus, skew deviation, double vision or other brain signs suggest a stroke instead and need emergency referral.",
      "Most recover over weeks; early vestibular rehabilitation helps."
    ],
    review: true
  },

  "Bilateral Vestibulopathy": {
    summary: "Loss of balance-organ function in both ears, so the eyes can no longer stay steady when the head moves. Patients see the world bounce while walking or riding in a car and are unsteady, especially in the dark or on uneven ground.",
    facts: [
      "Vision is clear when the head is still but blurs and jumps with head movement, so dynamic visual acuity drops.",
      "Head impulse testing shows catch-up saccades in both directions.",
      "Common causes include gentamicin and other aminoglycosides, meningitis, inner ear disease and cerebellar ataxia syndromes.",
      "Needs balance specialist referral; vestibular rehabilitation helps people cope."
    ],
    review: true
  },

  "Spasm of the Near Reflex": {
    summary: "Episodes in which the eyes over-converge, focus too strongly and the pupils become small, giving double vision, blurred distance vision and an apparent failure of the eyes to turn outward. It is usually functional, often linked to stress, and rarely due to brain disease.",
    facts: [
      "The pupils constrict when the eye seems unable to look outward, which a true sixth nerve palsy does not do.",
      "Outward movement is full when each eye is tested on its own or with the other covered.",
      "Cycloplegic refraction reveals that the apparent short sight is not real.",
      "Reassurance, cycloplegic drops or plus lenses usually help; brain imaging is only needed if other signs are present."
    ],
    review: true
  },

  "Cluster Headache with Ocular Features": {
    summary: "Attacks of excruciating one-sided pain around or behind the eye, lasting under a few hours and recurring daily for weeks, with a red, watering eye, a runny nose and sometimes a droopy lid and small pupil on that side. Patients are typically restless during attacks.",
    facts: [
      "The eye pain with tearing, redness and a partial Horner syndrome on the same side is characteristic.",
      "Attacks often come at the same time of day or night and in seasonal bouts, and alcohol can trigger them.",
      "Normal eye pressure and a clear cornea between attacks help exclude acute angle closure.",
      "Needs neurology referral; high-flow oxygen and specific migraine-type medicines treat attacks."
    ],
    review: true
  },

  "Trigeminal Neuralgia (Ocular Pain)": {
    summary: "Sudden, very brief stabs of electric-shock pain in one side of the face, sometimes around the eye or forehead, set off by light touch, chewing, talking or a breeze. The eye itself looks normal.",
    facts: [
      "Pain lasts seconds, comes in volleys and is triggered by touching the face, which separates it from eye disease.",
      "The first division around the eye is less often involved than the cheek or jaw.",
      "A younger patient, numbness or other nerve signs suggest a secondary cause such as multiple sclerosis or a tumour, needing imaging.",
      "Needs medical referral; carbamazepine-type medicines are usually first-line."
    ],
    review: true
  },

  "Aberrant Regeneration of the Third Nerve": {
    summary: "Miswiring of a damaged third cranial nerve as it heals, so signals reach the wrong muscles. The upper lid lifts when the eye looks in or down, and the pupil may constrict when the eye turns inward.",
    facts: [
      "Usually follows a third nerve palsy from trauma, an aneurysm or a tumour; it is not expected after a diabetic or microvascular palsy.",
      "Appearing without a preceding palsy suggests a slowly growing compressive lesion in the cavernous sinus and needs imaging.",
      "Lid retraction on downgaze and pupil constriction on adduction are the classic signs.",
      "Residual misalignment can be managed with prisms or surgery once stable."
    ],
    review: true
  },

  "Congenital Ocular Motor Apraxia": {
    summary: "A condition from infancy in which a child cannot start quick sideways eye movements on demand, so they thrust or turn the head to shift gaze. Babies may at first seem not to see because they do not look at objects.",
    facts: [
      "Head thrusts, often with a blink, are used to move the eyes to a new target; vertical movements are usually normal.",
      "Visual acuity is normal once tested appropriately.",
      "It may occur alone or with brain malformations such as Joubert syndrome, so neurological and imaging review is advised.",
      "It usually improves as the child grows."
    ],
    review: true
  },

  "Lateral Medullary (Wallenberg) Syndrome": {
    summary: "A brainstem stroke on one side of the medulla, usually from a vertebral artery blockage or dissection. It causes sudden vertigo, vomiting, unsteadiness, hoarseness or trouble swallowing, facial numbness on one side and a Horner syndrome on the same side.",
    facts: [
      "Pain and temperature sensation are lost on the same side of the face but the opposite side of the body.",
      "Eye signs include a Horner syndrome, nystagmus, skew deviation and a sensation that the world is tilted.",
      "It can mimic vestibular neuritis, so sudden vertigo with any brainstem sign needs emergency stroke referral.",
      "Neck pain beforehand suggests a vertebral artery dissection."
    ],
    review: true
  },

  "Oculogyric Crisis (Drug-Induced)": {
    summary: "A sudden, sustained spasm that forces both eyes upward, often with the head thrown back, as an acute dystonic reaction to medicines such as antipsychotics or anti-sickness drugs like metoclopramide. It is distressing and the patient cannot look down.",
    facts: [
      "Both eyes deviate upward together and stay there for minutes to hours.",
      "Ask about recent antipsychotic, anti-sickness or other dopamine-blocking medicines.",
      "Needs prompt medical treatment, usually with an anticholinergic injection, which works quickly.",
      "Rarely it is part of a neurological or metabolic disorder, especially in children without a drug cause."
    ],
    review: true
  },

  "Voluntary Nystagmus": {
    summary: "A harmless ability some people have to make their eyes oscillate very quickly side to side for a few seconds, usually with convergence and effort. It can run in families and is sometimes used unconsciously.",
    facts: [
      "Bursts are very fast, small, side to side and brief, and cannot be kept up for long.",
      "Often accompanied by convergence, eyelid flutter or a strained expression.",
      "There are no other neurological signs and vision is normal between bursts.",
      "Recognising it avoids unnecessary scans; reassurance is the treatment."
    ],
    review: true
  },

  "Microtropia (Monofixation Syndrome)": {
    summary: "A very small, stable eye turn that is easy to miss without a careful cover test, with a central blind spot in the turned eye and reduced depth perception. It often goes with unequal glasses prescriptions and mild amblyopia, while peripheral fusion keeps the eyes looking straight.",
    facts: [
      "Often found during amblyopia or anisometropia work-up rather than noticed by the family.",
      "Peripheral fusion is kept, so double vision is unusual.",
      "Fine stereo tests and a base-out prism test help show the central suppression.",
      "Treat the amblyopia and refractive error; the small deviation itself rarely needs surgery."
    ],
    review: true
  },

  "Acute Acquired Comitant Esotropia": {
    summary: "A new inward eye turn in an older child or adult that comes on quickly and measures the same in every direction of gaze, causing horizontal double vision. Prolonged close screen use and uncorrected myopia are common triggers, but a neurological cause must be ruled out.",
    facts: [
      "Eye movements are full, which separates it from a sixth nerve palsy.",
      "Neurological assessment and imaging are advised when the history is atypical or there are other signs.",
      "Reducing near screen time, correcting myopia, prisms, botulinum toxin or surgery may be used."
    ],
    review: true
  },

  "Sagging Eye Syndrome": {
    summary: "Age-related loosening of the connective tissue that holds the eye muscles in place, causing double vision for distance in older adults. Typical outward signs are a deep upper lid hollow, a droopy lid and baggy lids, with a small distance inward turn or a small vertical misalignment.",
    facts: [
      "A common cause of new distance double vision in older adults.",
      "Eye movements look full and there is no other neurological sign.",
      "Orbital imaging shows sagging of the lateral rectus pulley.",
      "Prisms help many people; surgery is an option for larger deviations."
    ],
    review: true
  },

  "Heavy Eye Syndrome (Myopic Strabismus Fixus)": {
    summary: "A slowly worsening inward and downward turn of a very long, highly myopic eye, as the enlarged globe slips out of its muscle cone. Outward and upward movement become restricted and double vision develops.",
    facts: [
      "Seen in adults with high axial myopia.",
      "Orbital imaging shows the globe pushing between the lateral and superior rectus muscles.",
      "Surgery that joins the lateral and superior rectus muscles can re-centre the globe."
    ],
    review: true
  },

  "A-Pattern Strabismus": {
    summary: "A horizontal squint that changes with vertical gaze, with the eyes more turned in on upgaze or more turned out on downgaze. It is often linked with overacting superior oblique muscles and may cause a chin-down or chin-up head posture.",
    facts: [
      "Measure the deviation in upgaze and downgaze as well as straight ahead.",
      "Downgaze matters most for reading, so an exotropia in downgaze is the more troublesome form.",
      "Look for associated superior oblique overaction.",
      "Management is usually surgical when the pattern is significant."
    ],
    review: true
  },

  "V-Pattern Strabismus": {
    summary: "A horizontal squint that changes with vertical gaze, with the eyes more turned in on downgaze or more turned out on upgaze. It is the commonest pattern strabismus and is often linked with overacting inferior oblique muscles.",
    facts: [
      "Common with infantile esotropia and with superior oblique weakness.",
      "Measure the deviation in upgaze and downgaze as well as straight ahead.",
      "Inferior oblique weakening surgery is often combined with the horizontal surgery."
    ],
    review: true
  },

  "Primary Inferior Oblique Overaction": {
    summary: "An upshoot of the eye when it looks in toward the nose, without a weak superior oblique to explain it. It usually affects both eyes in children with esotropia and produces a V pattern.",
    facts: [
      "Head tilt testing is usually negative, which helps separate it from a fourth nerve palsy.",
      "Often appears in early childhood after infantile esotropia.",
      "Inferior oblique weakening surgery is used when it is significant."
    ],
    review: true
  },

  "Superior Oblique Overaction": {
    summary: "A downshoot of the eye when it looks in toward the nose, often on both sides. It typically produces an A pattern and is commonly seen with exotropia.",
    facts: [
      "Look for an A pattern and measure the deviation in downgaze.",
      "Can be primary or follow a weak inferior oblique.",
      "Superior oblique weakening surgery is used for significant cases."
    ],
    review: true
  },

  "Congenital Superior Oblique Palsy (Decompensated)": {
    summary: "A weak superior oblique muscle present from early life that was compensated by a head tilt and large vertical fusion ranges, then breaks down in adulthood to cause vertical double vision. Old photographs often show the long-standing head tilt.",
    facts: [
      "Large vertical fusional amplitudes suggest a long-standing palsy.",
      "Facial asymmetry and old photos with a head tilt support a congenital origin.",
      "Prisms or surgery are used depending on the size and comitance of the deviation.",
      "A new acquired fourth nerve palsy needs a different work-up."
    ],
    review: true
  },

  "Cyclic Esotropia": {
    summary: "A rare inward eye turn that follows a regular rhythm, typically present on one day and absent the next, with straight eyes and normal binocular vision on the off days. Over time it can become constant.",
    facts: [
      "Diagnosis rests on observing or recording the regular on and off rhythm.",
      "Can follow surgery, optic nerve or brain problems, so a neurological cause should be considered.",
      "Surgery for the full deviation measured on a squint day is usually effective."
    ],
    review: true
  },

  "Nystagmus Blockage Syndrome": {
    summary: "An early childhood inward turn in a child with infantile nystagmus, where turning the eyes in damps the nystagmus and improves vision. The child often fixes with the turned-in eye and adopts a face turn.",
    facts: [
      "The nystagmus increases as the fixing eye moves outward.",
      "Can mimic a sixth nerve palsy or infantile esotropia.",
      "Usually managed by a paediatric ophthalmologist; surgery aims at both the turn and the head posture."
    ],
    review: true
  },

  "Partially Accommodative Esotropia": {
    summary: "An inward eye turn in a long-sighted child that becomes smaller with full hyperopic glasses but does not fully straighten. The remaining turn is non-accommodative and often goes with amblyopia and poor binocular vision.",
    facts: [
      "Confirm the full cycloplegic prescription is being worn before calling the turn residual.",
      "Amblyopia is common and should be treated first.",
      "Surgery for the residual deviation is often needed."
    ],
    review: true
  },

  "Dissociated Horizontal Deviation": {
    summary: "A slow outward drift of one eye when it is covered or when attention lapses, without a matching movement of the other eye. It usually occurs in children with a history of infantile esotropia and often appears together with dissociated vertical deviation.",
    facts: [
      "The drift does not follow the usual rules of eye movement, so the fellow eye does not move on cover testing.",
      "Often noticed after surgery for infantile esotropia.",
      "Can be confused with a consecutive or intermittent exotropia."
    ],
    review: true
  },

  "Monocular Elevation Deficiency": {
    summary: "A congenital inability of one eye to look up in any direction, often with a droopy lid or an apparent droop. It can be due to a tight inferior rectus or weak elevator muscles.",
    facts: [
      "Check whether the lid droop is real or only apparent from the low eye.",
      "Forced duction testing helps separate restriction from weakness.",
      "Children may adopt a chin-up head posture to keep both eyes working together."
    ],
    review: true
  },

  "Deprivation Amblyopia": {
    summary: "Reduced vision in an eye whose image was blocked early in life, for example by a congenital cataract, a droopy lid covering the pupil or a corneal opacity. It is the most severe and hardest to reverse form of amblyopia.",
    facts: [
      "The underlying obstruction needs urgent removal in infancy.",
      "Treatment combines optical correction, often after cataract surgery, with patching.",
      "Nystagmus or a squint can develop when both eyes or one eye are deprived early."
    ],
    review: true
  },

  "Bilateral Refractive (Isoametropic) Amblyopia": {
    summary: "Reduced vision in both eyes of a child caused by a large, similar uncorrected refractive error in each eye, most often high long-sightedness. The eyes look straight, so it is usually found at school screening.",
    facts: [
      "Full glasses alone often bring good improvement over the following months.",
      "Both eyes are affected similarly, so patching is rarely needed.",
      "Cycloplegic refraction is essential to find the full prescription."
    ],
    review: true
  },

  "Meridional Amblyopia": {
    summary: "Reduced vision caused by high astigmatism left uncorrected in early childhood, so that lines in one orientation were never seen clearly. Vision for that orientation stays reduced even with glasses unless treated early.",
    facts: [
      "Early full-time astigmatic correction gives the best result.",
      "Vision often keeps improving for some time after glasses are first worn.",
      "Common in populations with high rates of astigmatism."
    ],
    review: true
  },

  "Post-Concussion Vision Syndrome": {
    summary: "Visual symptoms after a concussion or other head injury, such as trouble focusing, eye strain with reading, light sensitivity and dizziness in busy visual scenes. Convergence and accommodation problems are common findings.",
    facts: [
      "Check near point of convergence, accommodation and eye tracking.",
      "Vision therapy can help convergence and accommodative problems after concussion.",
      "Rule out optic nerve or neurological damage when vision or fields are reduced."
    ],
    review: true
  },

  "Restrictive Strabismus after Scleral Buckle or Drainage Device": {
    summary: "Double vision after retinal detachment surgery with a scleral buckle, or after a glaucoma drainage implant, because the hardware and scarring restrict the eye muscles. The turn is usually vertical or mixed and varies with gaze.",
    facts: [
      "Forced duction testing shows restriction.",
      "Prisms help small deviations; larger ones may need strabismus surgery or explant removal.",
      "Poor vision in the operated eye can also contribute to loss of fusion."
    ],
    review: true
  },

  "Delayed Visual Maturation": {
    summary: "An infant who appears not to see in the first months of life despite normal eyes, with visual behaviour that then improves. It can be isolated or occur with prematurity or developmental conditions.",
    facts: [
      "A full eye examination must first exclude a structural or retinal cause.",
      "Pupils, fundus and eye movements are normal in the isolated form.",
      "Most infants improve over the following months, but follow-up is needed."
    ],
    review: true
  },

  "Basic Esophoria": {
    summary: "A latent inward deviation of similar size at distance and near, with a normal relationship between focusing and convergence. It can cause eye strain, headaches and intermittent double vision when divergence reserves are low.",
    facts: [
      "Correct any hyperopia first.",
      "Base-out prism or divergence training can help symptoms.",
      "Separate it from convergence excess and divergence insufficiency by comparing distance and near measurements."
    ],
    review: true
  },

  "Consecutive Esotropia": {
    summary: "An inward eye turn that appears after surgery for an outward turn, usually from overcorrection. A small early overcorrection can be intended, but a persistent one causes double vision in adults and threatens binocular vision in children.",
    facts: [
      "Check for limited outward movement that would suggest a slipped or restricted muscle.",
      "Prisms, base-out glasses or occlusion are often tried first.",
      "Persistent turns may need further surgery."
    ],
    review: true
  },

  "Central Fusion Disruption (Horror Fusionis)": {
    summary: "Persistent double vision in which the person can neither fuse nor suppress the two images, even when they are lined up with prisms. It can follow head injury or a long period of poor vision in one eye, such as a dense cataract.",
    facts: [
      "Prisms and surgery do not restore single vision.",
      "Occlusive options such as a frosted lens or occlusive contact lens are often needed.",
      "Explain the condition clearly, since repeated prism trials can frustrate the patient."
    ],
    review: true
  },

  "Visual Stress (Pattern-Related)": {
    summary: "Discomfort and perceptual distortions such as shimmer, blur or movement of text when viewing striped patterns or lines of print. It is more often reported with migraine and some neurological conditions, and the evidence base remains debated.",
    facts: [
      "Rule out refractive, accommodative and binocular problems first.",
      "Some people report benefit from coloured overlays or tinted lenses.",
      "Pattern glare testing can support the diagnosis."
    ],
    review: true
  },

  "Near-Work-Induced Transient Myopia": {
    summary: "A short-lived blur of distance vision straight after sustained close work, as focusing is slow to relax. It is more marked in people who already have or are developing myopia.",
    facts: [
      "Usually clears within minutes of looking into the distance.",
      "Regular breaks from near work reduce the symptom.",
      "Separate it from true accommodative spasm, which persists."
    ],
    review: true
  },

  "Latent Hyperopia": {
    summary: "Long-sightedness that is hidden by constant focusing effort, so routine testing finds little or no prescription. It shows up with cycloplegic drops and commonly causes near strain and headaches in children and young adults.",
    facts: [
      "Cycloplegic refraction is needed to reveal it.",
      "A partial prescription is often accepted more easily at first.",
      "It tends to become manifest with age as focusing reserve falls."
    ],
    review: true
  },

  "Index Myopia (Lens-Induced Myopic Shift)": {
    summary: "A drift toward short-sightedness in older adults as the lens nucleus becomes denser, so distance blurs while near vision may improve without reading glasses. It is an early sign of nuclear cataract.",
    facts: [
      "The shift can differ between eyes and cause new anisometropia.",
      "Frequent prescription changes are common.",
      "Cataract surgery corrects it when vision or anisometropia becomes troublesome."
    ],
    review: true
  },

  "Diabetic Refractive Shift": {
    summary: "Temporary changes in the glasses prescription caused by shifts in blood sugar that alter the lens. Vision may blur when diabetes is first found or when treatment rapidly lowers sugar levels.",
    facts: [
      "Avoid prescribing new glasses until blood sugar has been stable for some weeks.",
      "Both short and long-sighted shifts occur.",
      "Always examine the retina in a person with diabetes and blurred vision."
    ],
    review: true
  },

  "Night Myopia": {
    summary: "A shift toward short-sightedness in dim light, caused by larger pupils and the eye's focusing resting at a closer distance in the dark. It can make night driving blurrier than daytime vision.",
    facts: [
      "Separate it from night blindness due to retinal disease and from cataract glare.",
      "Benefit from a separate night prescription is uncertain.",
      "Make sure any existing distance prescription is up to date first."
    ],
    review: true
  },

  "Drug-Induced Accommodative Paresis": {
    summary: "Loss of near focusing with large pupils on both sides caused by medicines or plants with anticholinergic effects, including some antihistamines, antidepressants, travel sickness patches and accidental eye contact with drops. Near blur and glare are the main symptoms.",
    facts: [
      "Both pupils are affected, unlike a third nerve palsy.",
      "Ask about medicines, patches and plant or drop exposure.",
      "Symptoms settle once the drug wears off; reading glasses help in the meantime."
    ],
    review: true
  },

  "Spectacle Non-Tolerance": {
    summary: "Difficulty adapting to a new pair of glasses, with blur, strain, headache, distortion or a sense of imbalance. Common causes are prescription errors, changes in cylinder axis, lens centration problems and changes in lens form or material.",
    facts: [
      "Recheck the refraction and the glasses themselves, including centration and fitting.",
      "Large changes in astigmatism or anisometropia are common culprits.",
      "Most problems are solved by a remake rather than waiting for adaptation."
    ],
    review: true
  },

  "Progressive Addition Lens Adaptation Difficulty": {
    summary: "Trouble getting used to varifocal lenses, with swimming or distortion in peripheral vision, narrow reading areas and the need to change head movement habits. Most people adapt, but some need refitting or a different lens design.",
    facts: [
      "Check fitting height, centration and frame fit first.",
      "Explain that head movement rather than eye movement is needed to use the lens.",
      "Occupational or separate reading lenses may suit some people better."
    ],
    review: true
  },

  "Monovision Intolerance": {
    summary: "Difficulty with one eye set for distance and the other for near, by contact lenses or surgery, causing blur, poor depth perception, eye strain or trouble with night driving. Some people never adapt.",
    facts: [
      "A contact lens trial before surgery helps predict tolerance.",
      "Check the binocular status, since monovision can break down a latent squint.",
      "Options include reducing the difference between eyes or switching to multifocal correction."
    ],
    review: true
  },

  "Chalazion-Induced Astigmatism": {
    summary: "New astigmatism caused by a chalazion, especially a large one in the middle of the upper lid, pressing on the cornea. Vision blurs on the side of the lump, and the change usually reverses once the lump is treated.",
    facts: [
      "Compare corneal topography or keratometry before and after treatment.",
      "Large central upper lid lesions are the most likely to affect the cornea.",
      "In children, induced astigmatism can risk amblyopia if left."
    ],
    review: true
  },

  "Progressive Childhood Myopia": {
    summary: "Short-sightedness that starts in childhood and increases quickly year on year, linked with parental myopia, long hours of close work and little time outdoors. Faster progression raises the long-term risk of high myopia.",
    facts: [
      "Measure axial length where possible to track progression.",
      "Myopia control options include low-dose atropine, special spectacle lenses and contact lenses.",
      "Encourage time outdoors and regular breaks from near work."
    ],
    review: true
  },

  "Refractive Surprise after Cataract Surgery": {
    summary: "An unexpected glasses prescription after cataract or lens surgery, leaving the eye more short-sighted, long-sighted or astigmatic than planned. Causes include measurement errors, previous laser eye surgery and an unexpected lens position.",
    facts: [
      "Confirm the refraction is stable before deciding on a fix.",
      "Rule out other causes of poor vision such as macular swelling.",
      "Options range from glasses or contact lenses to laser surgery or lens exchange."
    ],
    review: true
  },

  "Anterior Uveitis (Acute)": {
    summary: "Inflammation of the anterior chamber (iris and ciliary body), seen as white cells and protein (flare) in the aqueous. It typically presents with a painful, photophobic, red eye and often a small or sluggish pupil.",
    facts: [
      "Graded clinically by the number of anterior-chamber cells and the density of flare.",
      "May be idiopathic or linked to systemic inflammatory disease; recurrent or bilateral cases warrant a systemic work-up.",
      "Look for keratic precipitates, posterior synechiae, and any raised intraocular pressure."
    ],
    review: true
  },

  "Nuclear Sclerotic Cataract": {
    summary: "Age-related hardening and yellowing of the central (nuclear) part of the lens, causing a gradual, painless blur that is usually worse for distance. It can transiently improve near vision (a 'second sight' myopic shift) before overall vision declines.",
    facts: [
      "Progression is slow and symmetric between eyes is common but not required.",
      "Glare and reduced contrast often bother the patient before acuity falls markedly.",
      "Graded at the slit lamp; management is spectacle update early and cataract surgery when vision limits function."
    ],
    review: true
  },

  "Cortical Cataract": {
    summary: "Opacification of the outer (cortical) lens fibres, classically in radial spoke-like wedges from the periphery inward. Glare — especially against oncoming headlights — is often the dominant complaint.",
    facts: [
      "Symptoms depend heavily on whether the opacities reach the visual axis.",
      "Glare and light scatter can be prominent even when Snellen acuity is preserved.",
      "Often coexists with nuclear change in the ageing lens."
    ],
    review: true
  },

  "Posterior Subcapsular Cataract (PSC)": {
    summary: "Opacity just in front of the posterior lens capsule, sitting right in the visual axis. Because it lies at the nodal point, it disproportionately affects near vision and vision in bright light when the pupil constricts.",
    facts: [
      "Tends to progress faster than nuclear cataract and can appear in younger patients.",
      "Associated with steroid exposure, diabetes, and prior intraocular inflammation.",
      "Near-vision and reading complaints out of proportion to distance acuity are characteristic."
    ],
    review: true
  },

  "Primary Open Angle Glaucoma (POAG)": {
    summary: "A chronic, progressive optic neuropathy with an open drainage angle, causing gradual loss of retinal nerve fibres and corresponding visual-field defects. It is typically painless and asymptomatic until advanced, which is why screening matters.",
    facts: [
      "Diagnosis rests on the optic nerve (cupping, rim thinning, notching) and matching field loss, not on pressure alone.",
      "Raised intraocular pressure is the main modifiable risk factor but is not required for the diagnosis.",
      "Usually bilateral though often asymmetric; peripheral field is affected before central vision."
    ],
    review: true
  },

  "Acute Angle Closure Crisis": {
    summary: "A sudden, large rise in intraocular pressure when the drainage angle closes acutely. It presents with a severely painful red eye, blurred vision with coloured haloes around lights, a mid-dilated non-reactive pupil, and often nausea or vomiting.",
    facts: [
      "A sight-threatening emergency — prompt pressure-lowering and referral are required.",
      "The cornea often looks hazy from oedema; the eye feels hard.",
      "The fellow eye is usually anatomically narrow and at risk."
    ],
    review: true
  },

  "Primary Angle Closure Glaucoma (PACG)": {
    summary: "Glaucomatous optic-nerve damage arising in an eye with an anatomically narrow or closed drainage angle. It may develop insidiously with intermittent or chronic angle closure rather than a single dramatic attack.",
    facts: [
      "Gonioscopy is central to identifying the closed or appositional angle.",
      "Hyperopic and shorter eyes are anatomically predisposed.",
      "Intermittent haloes or brow-ache in dim light can be early clues."
    ],
    review: true
  },

  "Dry Eye Disease - Evaporative (MGD)": {
    summary: "Tear-film instability driven by meibomian gland dysfunction, where a poor lipid layer lets the tears evaporate too quickly. Patients report grittiness, burning, fluctuating vision and, paradoxically, reflex watering.",
    facts: [
      "Lid margins often show capping, telangiectasia or thickened, turbid gland secretions.",
      "Symptoms frequently exceed signs and worsen with screens, wind and low humidity.",
      "Commonly overlaps with anterior blepharitis and ocular rosacea."
    ],
    review: true
  },

  "Dry Eye Disease - Aqueous Deficient": {
    summary: "Insufficient aqueous tear production by the lacrimal glands, reducing tear volume and stability. It causes grittiness, foreign-body sensation and blur that clears momentarily on blinking.",
    facts: [
      "Can be age-related or associated with autoimmune (e.g. Sjögren-type) disease.",
      "Look for reduced tear meniscus and reduced wetting on tear-volume testing.",
      "Surface staining reflects the degree of ocular-surface damage."
    ],
    review: true
  },

  "Blepharitis - Anterior": {
    summary: "Chronic inflammation of the anterior lid margin around the lash bases, often with crusting or collarettes. It causes burning, itching and morning gluey lids and tends to relapse.",
    facts: [
      "Staphylococcal and seborrhoeic patterns are common and may coexist.",
      "Lid hygiene is the mainstay; it is a control-not-cure condition.",
      "Can drive secondary dry eye and marginal corneal changes."
    ],
    review: true
  },

  "Bacterial Conjunctivitis": {
    summary: "Bacterial infection of the conjunctiva producing a red eye with mucopurulent discharge that makes the lids stick together, usually starting in one eye. Vision is typically preserved.",
    facts: [
      "Discharge is characteristically thick and purulent rather than watery.",
      "Usually self-limiting in otherwise healthy adults but contagious.",
      "Contact-lens wearers with a red eye need keratitis excluded before assuming conjunctivitis."
    ],
    review: true
  },

  "Viral Conjunctivitis": {
    summary: "Usually adenoviral infection of the conjunctiva with a red eye, watery discharge, a gritty foreign-body sensation and often a tender pre-auricular node. It frequently follows a recent cold and spreads readily.",
    facts: [
      "Commonly starts in one eye then involves the fellow eye a few days later.",
      "Highly contagious — hand and towel hygiene is central advice.",
      "Follicles on the tarsal conjunctiva are typical; corneal infiltrates can follow."
    ],
    review: true
  },

  "Allergic Conjunctivitis": {
    summary: "A hypersensitivity response of the conjunctiva, with itching as the hallmark symptom, along with redness, watering and lid swelling. It is often seasonal and bilateral.",
    facts: [
      "Itch is the discriminating symptom — its absence argues against allergy.",
      "Papillae on the upper tarsal conjunctiva and stringy mucus are characteristic.",
      "Frequently accompanies rhinitis and other atopic disease."
    ],
    review: true
  },

  "Diabetic Retinopathy": {
    summary: "Microvascular damage to the retina from chronic hyperglycaemia, producing microaneurysms, haemorrhages, exudates and, in advanced disease, new vessels. It is often asymptomatic until vision is threatened by macular oedema or complications of neovascularisation.",
    facts: [
      "Systemic glycaemic and blood-pressure control drives long-term risk.",
      "Macular oedema is the commonest cause of vision loss and can occur at any stage.",
      "New vessels, vitreous haemorrhage or tractional detachment mark sight-threatening disease."
    ],
    review: true
  },

  "Age-related Macular Degeneration (Dry)": {
    summary: "Age-related degeneration of the macula with drusen and changes in the retinal pigment epithelium, causing slowly progressive central blur and difficulty reading. Advanced (geographic) atrophy can cause dense central scotomas.",
    facts: [
      "The most common form of AMD; progression is usually gradual.",
      "Any new distortion or sudden change should prompt assessment for conversion to the wet form.",
      "Home monitoring of central vision helps flag progression."
    ],
    review: true
  },

  "Age-related Macular Degeneration (Wet)": {
    summary: "AMD complicated by choroidal neovascularisation, where abnormal new vessels leak or bleed under the macula. It typically causes fairly sudden central distortion, a central blur or a dark central patch.",
    facts: [
      "Sudden metamorphopsia or central vision change is a red flag needing prompt referral.",
      "Timely treatment aims to preserve remaining central vision.",
      "OCT and retinal imaging confirm fluid or new-vessel activity."
    ],
    review: true
  },

  "Posterior Vitreous Detachment (PVD)": {
    summary: "Age-related separation of the vitreous gel from the retina, commonly experienced as new floaters and brief flashes of light. It is usually benign but shares its early symptoms with a retinal tear.",
    facts: [
      "A sudden shower of floaters, new flashes, or a shadow/curtain warrants urgent dilated examination to exclude a tear or detachment.",
      "A Weiss ring may be visible where the vitreous separated from the disc.",
      "Symptoms typically settle over weeks as the brain adapts."
    ],
    review: true
  },

  "Retinal Tear": {
    summary: "A full-thickness break in the peripheral retina, often at the edge of vitreous traction. It can present with new flashes and floaters and, if fluid passes through the break, can progress to retinal detachment.",
    facts: [
      "Flashes and floaters with a tear are a warning of possible detachment.",
      "Prompt sealing of the break aims to prevent progression to detachment.",
      "Horseshoe (flap) tears carry ongoing traction and higher risk."
    ],
    review: true
  },

  "Retinal Detachment": {
    summary: "Separation of the neurosensory retina from the underlying pigment epithelium. The classic story is flashes and floaters followed by a progressing curtain or shadow across the field, with central vision lost once the macula is involved.",
    facts: [
      "A sight-threatening emergency — urgent referral, especially before the macula detaches.",
      "The visual-field defect corresponds to the opposite quadrant of retina involved.",
      "Rhegmatogenous detachment follows a retinal break; other mechanisms include traction and exudation."
    ],
    review: true
  },

  "Central Retinal Artery Occlusion (CRAO)": {
    summary: "Blockage of the central retinal artery causing sudden, profound, painless loss of vision in one eye. The retina looks pale from ischaemia, often with a cherry-red spot at the fovea.",
    facts: [
      "A retinal-stroke emergency — treat as an acute vascular event and refer immediately.",
      "Investigate the source (carotid, cardiac, and in older patients giant cell arteritis).",
      "An afferent pupillary defect is usually present."
    ],
    review: true
  },

  "Central Retinal Vein Occlusion (CRVO)": {
    summary: "Blockage of the central retinal vein causing variable, usually painless vision loss with widespread retinal haemorrhages, dilated tortuous veins and often disc swelling — the 'blood and thunder' fundus.",
    facts: [
      "Vision loss ranges from mild to severe depending on ischaemia and macular oedema.",
      "Assess for systemic vascular risk factors and raised intraocular pressure.",
      "Watch for later neovascular complications, including neovascular glaucoma."
    ],
    review: true
  },

  "Optic Neuritis": {
    summary: "Inflammation of the optic nerve causing subacute vision loss over hours to days, usually with pain on eye movement, reduced colour vision and an afferent pupillary defect. The disc may look normal (retrobulbar) or swollen.",
    facts: [
      "Colour desaturation and pain on movement are characteristic early features.",
      "Often associated with demyelinating disease and warrants neurological assessment.",
      "Vision commonly recovers substantially over subsequent weeks."
    ],
    review: true
  },

  "Corneal Abrasion": {
    summary: "A defect in the corneal epithelium, usually from trauma, that causes sharp pain, watering, light sensitivity and a foreign-body sensation. It stains with fluorescein.",
    facts: [
      "Always ask about the mechanism, including high-speed particles and contact-lens wear.",
      "Evert the lid to exclude a retained foreign body.",
      "Contact-lens-related defects need infection excluded before patching."
    ],
    review: true
  },

  "Microbial Keratitis": {
    summary: "Infection of the cornea, seen as a painful red eye with a focal white infiltrate or ulcer, often with an epithelial defect and sometimes an anterior-chamber reaction or hypopyon. Contact-lens wear is a major risk factor.",
    facts: [
      "A sight-threatening emergency requiring urgent assessment, often with corneal scraping.",
      "A central or enlarging infiltrate with an overlying epithelial defect is high risk.",
      "Never treat a contact-lens-related red eye as simple conjunctivitis without excluding this."
    ],
    review: true
  },

  "Subconjunctival Hemorrhage": {
    summary: "Blood beneath the conjunctiva from a small ruptured vessel, appearing as a flat, bright-red patch with an otherwise white, comfortable eye and normal vision. It is usually benign and self-limiting.",
    facts: [
      "Vision, pupil and cornea are normal — the eye does not hurt beyond mild awareness.",
      "Ask about anticoagulants, valsalva, and recurrent episodes.",
      "Clears over one to two weeks as the blood reabsorbs, often changing colour."
    ],
    review: true
  },

  "Pterygium": {
    summary: "A wing-shaped fibrovascular growth of conjunctival tissue encroaching onto the cornea, usually nasally, linked to sun and dust exposure. It can cause irritation, redness and, if it reaches the visual axis, induced astigmatism.",
    facts: [
      "Growth across the cornea can distort the surface and blur vision.",
      "UV protection is central to slowing progression.",
      "Distinguish from a pinguecula, which does not cross onto the cornea."
    ],
    review: true
  },

  "Chalazion": {
    summary: "A firm, usually painless lid lump from a blocked and inflamed meibomian gland. It develops over weeks and is a sterile granulomatous reaction rather than an acute infection.",
    facts: [
      "Warm compresses and lid massage help many resolve over weeks.",
      "A recurrent or atypical lid lesion in one spot should raise suspicion of other lid pathology.",
      "Often occurs on a background of meibomian gland dysfunction."
    ],
    review: true
  },

  "Hordeolum (Stye)": {
    summary: "An acute, tender, localised infection of a lid gland or lash follicle producing a red, painful swelling that may point to a head. Unlike a chalazion it is acutely inflamed and sore.",
    facts: [
      "Warm compresses encourage drainage; most settle without antibiotics.",
      "An external stye points at the lash line; an internal one points on the inner lid.",
      "Spreading lid or orbital signs would change the picture and need urgent review."
    ],
    review: true
  },

  "Keratoconus": {
    summary: "Progressive thinning and cone-shaped bulging of the cornea, usually starting in adolescence, causing increasing irregular astigmatism and blur that spectacles correct poorly. Frequent, unstable refractive change is a clue.",
    facts: [
      "Suspect it with steep or asymmetric corneal shape and scissoring on retinoscopy.",
      "Eye rubbing and atopy are associated; corneal topography confirms and monitors it.",
      "Early recognition matters because cross-linking can slow progression."
    ],
    review: true
  },

  "Scleritis": {
    summary: "Inflammation of the sclera causing a deep, boring, often severe ache that can wake the patient, with a bluish-red congestion that does not blanch with topical vasoconstrictors. It is frequently linked to systemic inflammatory disease.",
    facts: [
      "Pain is typically severe and deep, unlike the milder discomfort of episcleritis.",
      "Warrants a systemic work-up and can threaten vision.",
      "Distinguished from episcleritis by depth of vessels and response to vasoconstrictors."
    ],
    review: true
  },

  "Episcleritis": {
    summary: "Inflammation of the superficial episcleral tissue producing a localised or diffuse redness with mild discomfort and a white, comfortable-enough eye overall. It is usually benign and self-limiting.",
    facts: [
      "Discomfort is mild and vision is normal, unlike scleritis.",
      "The redness typically blanches with topical vasoconstrictor.",
      "Often recurrent but not sight-threatening."
    ],
    review: true
  },

  /* ═══ Retina — batch A (Session 10e) ═══ */

  "Diabetic Macular Edema": {
    summary: "Fluid accumulation and thickening at the macula from leaky retinal capillaries in diabetes. It is the commonest cause of vision loss in diabetic eye disease and can occur at any stage of retinopathy, causing gradual central blur or distortion.",
    facts: [
      "Systemic glycaemic and blood-pressure control underpin long-term risk.",
      "OCT is central to detecting and monitoring the fluid.",
      "Can be present with only mild background retinopathy — screening matters even when the fundus looks quiet."
    ],
    review: true
  },

  "Proliferative Diabetic Retinopathy": {
    summary: "Advanced diabetic eye disease in which retinal ischaemia drives new, fragile vessels on the disc or retina. These can bleed into the vitreous or contract to cause tractional detachment — the sight-threatening end of the spectrum.",
    facts: [
      "New vessels, vitreous haemorrhage or tractional detachment mark high-risk disease needing prompt referral.",
      "Often asymptomatic until a bleed or detachment occurs.",
      "Neovascularisation can also involve the iris/angle and lead to neovascular glaucoma."
    ],
    review: true
  },

  "Retinal Artery Macroaneurysm": {
    summary: "A focal, balloon-like dilation of a retinal arteriole, usually in older hypertensive patients. It may be silent, or cause sudden vision loss if it leaks or bleeds at the macula (which can bleed at multiple retinal levels).",
    facts: [
      "Strongly associated with systemic hypertension.",
      "Many are self-limiting once the aneurysm involutes.",
      "Macular haemorrhage or exudate is what threatens central vision."
    ],
    review: true
  },

  "Valsalva Retinopathy": {
    summary: "A pre-retinal (sub-hyaloid or sub-ILM) haemorrhage caused by a sudden rise in intrathoracic/intra-abdominal pressure — coughing, straining, lifting — that ruptures superficial retinal capillaries. It typically causes an abrupt central or paracentral blur or a floater.",
    facts: [
      "Classically a well-demarcated dome of blood at the macula in an otherwise healthy eye.",
      "Usually clears spontaneously over weeks to months with good prognosis.",
      "Ask about a recent Valsalva-type event."
    ],
    review: true
  },

  "Central Serous Chorioretinopathy (Chronic)": {
    summary: "Persistent or recurrent serous detachment of the neurosensory retina at the macula from leakage at the retinal pigment epithelium. The chronic form causes lasting central blur, micropsia, and reduced contrast, often in middle-aged patients.",
    facts: [
      "Associated with corticosteroid exposure and a 'type A' stress pattern — ask about steroids in any form.",
      "Chronic disease can leave RPE atrophy and lasting visual deficit, unlike the usually self-limiting acute form.",
      "OCT shows the subretinal fluid; imaging identifies the leak."
    ],
    review: true
  },

  "Myopic Macular Degeneration": {
    summary: "Degenerative changes at the macula in high (pathological) myopia, from progressive stretching of a long eye — lacquer cracks, chorioretinal atrophy, and the risk of myopic choroidal neovascularisation. It causes gradual central blur, and sudden distortion if CNV develops.",
    facts: [
      "New distortion or a sudden central change suggests myopic CNV and needs prompt referral.",
      "Occurs in highly myopic eyes and can affect relatively young patients.",
      "Also predisposes to macular hole, retinal detachment, and glaucoma."
    ],
    review: true
  },

  "Stargardt Disease": {
    summary: "The commonest inherited macular dystrophy, usually presenting in childhood or young adulthood with progressive central vision loss and difficulty reading. The fundus may show yellow flecks and a macula that looks less affected than the vision suggests.",
    facts: [
      "Colour vision and central acuity decline while peripheral vision is typically preserved.",
      "Vision loss can precede obvious fundus changes early on.",
      "A hereditary condition — family history and genetic counselling are relevant."
    ],
    review: true
  },

  "Best Vitelliform Dystrophy": {
    summary: "An inherited macular dystrophy in which a round, egg-yolk-like (vitelliform) lesion sits at the fovea, later breaking up and potentially reducing central vision. It often has surprisingly good acuity in the early ('previtelliform'/vitelliform) stages.",
    facts: [
      "Autosomal dominant with variable expression; both eyes are usually involved.",
      "Vision may stay good for years, then decline as the lesion degenerates or CNV develops.",
      "The electro-oculogram is characteristically abnormal even when the fundus looks near-normal."
    ],
    review: true
  },

  "Cone Dystrophy": {
    summary: "An inherited degeneration predominantly of the cone photoreceptors, causing reduced central acuity, marked light sensitivity (photophobia/day blindness) and colour-vision loss, usually with a relatively preserved peripheral field.",
    facts: [
      "Photophobia and colour-vision disturbance are prominent, unlike rod-predominant dystrophies.",
      "May be stationary or progressive; some progress to cone-rod dystrophy.",
      "A bull's-eye maculopathy is a classic (but non-specific) sign."
    ],
    review: true
  },

  "Choroideremia": {
    summary: "An X-linked degeneration of the choroid, retinal pigment epithelium and photoreceptors, affecting males and causing childhood night blindness followed by progressive peripheral field loss and, later, central vision decline.",
    facts: [
      "Night blindness is typically the earliest symptom.",
      "The fundus shows progressive scalloped choroidal/RPE atrophy exposing the underlying sclera.",
      "Carrier females may show patchy pigmentary changes but are usually asymptomatic."
    ],
    review: true
  },

  "Degenerative Retinoschisis": {
    summary: "An age-related splitting of the peripheral retina into layers, usually inferotemporal and often bilateral. It is typically asymptomatic and found incidentally, producing a smooth, dome-shaped elevation that does not move like a detachment.",
    facts: [
      "Usually benign and non-progressive — distinguished from retinal detachment, which it can mimic.",
      "An absolute field defect corresponds to the schisis, unlike the relative defect of early detachment.",
      "Occasionally complicated by outer-layer breaks and a secondary detachment."
    ],
    review: true
  },

  "Ocular Ischemic Syndrome": {
    summary: "Chronic ocular hypoperfusion from severe carotid occlusive disease, causing dull ocular or peri-ocular ache and gradual or episodic vision loss. Signs include mid-peripheral retinal haemorrhages, dilated (but not tortuous) veins, and sometimes neovascularisation.",
    facts: [
      "A marker of significant carotid disease — carries systemic stroke/cardiac risk and warrants vascular work-up.",
      "Can be mistaken for a vein occlusion, but the haemorrhages are typically mid-peripheral and the veins dilated without marked tortuosity.",
      "Neovascular glaucoma is a feared complication."
    ],
    review: true
  },

  "Commotio Retinae": {
    summary: "Transient retinal opacification (whitening) after blunt ocular trauma, from disruption of the photoreceptor outer segments — 'Berlin's oedema' when it involves the macula. Vision may be reduced acutely and often recovers as the whitening fades.",
    facts: [
      "Follows blunt trauma — always look for coexisting injury (hyphema, angle recession, retinal breaks, globe rupture).",
      "Macular involvement carries a more guarded visual prognosis than peripheral commotio.",
      "The retinal whitening is not a true haemorrhage and usually resolves over days to weeks."
    ],
    review: true
  },

  /* ═══ Retina — batch B (Session 10e) ═══ */

  "Vitreomacular Traction": {
    summary: "Persistent adhesion of the vitreous to the macula that exerts tractional pull on the fovea, distorting its architecture. It causes central distortion, blurred or reduced vision and sometimes micropsia.",
    facts: [
      "OCT is the key test — it shows the attached, tenting vitreous and any resulting foveal distortion or cyst.",
      "Some cases release spontaneously; others progress to macular hole or persistent oedema.",
      "Distinguished from an epiretinal membrane, though the two can coexist."
    ],
    review: true
  },

  "Solar (Photic) Retinopathy": {
    summary: "Photochemical injury to the foveal photoreceptors from staring at the sun (e.g. an eclipse) or other intense light. It causes a small central scotoma, blurred vision or distortion, usually in both eyes, hours after exposure.",
    facts: [
      "History of sun-gazing or intense light exposure is the diagnostic clue.",
      "OCT may show a focal outer-retinal/foveal defect.",
      "Vision often partially recovers, but a small central deficit can persist."
    ],
    review: true
  },

  "Hemiretinal Vein Occlusion": {
    summary: "Occlusion of a vein draining one half (superior or inferior) of the retina, intermediate between a branch and a central vein occlusion. It causes painless loss of the corresponding half-field with haemorrhages confined to that hemiretina.",
    facts: [
      "Assess for systemic vascular risk factors as with other vein occlusions.",
      "Macular oedema is the main driver of central vision loss.",
      "Watch for later neovascular complications if the occlusion is ischaemic."
    ],
    review: true
  },

  "Retinal Vasculitis": {
    summary: "Inflammation of the retinal vessels — arteriolar, venular (periphlebitis) or both — with sheathing, leakage and sometimes occlusion. It may cause floaters, blurred vision or field loss, and can be isolated or part of systemic/infective disease.",
    facts: [
      "Warrants a work-up for systemic inflammatory and infective causes.",
      "Fluorescein angiography demonstrates the leakage/occlusion and its extent.",
      "Ischaemia can drive neovascularisation and vitreous haemorrhage."
    ],
    review: true
  },

  "Retinopathy of Prematurity (Cicatricial)": {
    summary: "The late, scarring phase of retinopathy of prematurity, where abnormal vascular proliferation has regressed leaving fibrous traction, dragging of the macula/disc, and in severe cases tractional retinal detachment. It affects children born prematurely.",
    facts: [
      "A consequence of prior active ROP — birth history (prematurity, low birth weight, oxygen) is central.",
      "Traction can drag the macula and distort vision or cause strabismus/amblyopia.",
      "Lifelong retinal-detachment risk warrants ongoing surveillance."
    ],
    review: true
  },

  "Choroidal Hemangioma": {
    summary: "A benign vascular tumour of the choroid. The circumscribed form is a solitary orange-red mound that can leak and cause overlying serous fluid and blurred/distorted vision; the diffuse form is associated with Sturge-Weber syndrome.",
    facts: [
      "Vision loss comes from secondary serous subretinal fluid at the macula, not the mass itself.",
      "Imaging (ultrasound, OCT, angiography) helps distinguish it from a choroidal melanoma.",
      "Diffuse ('tomato-ketchup' fundus) hemangioma should prompt evaluation for Sturge-Weber."
    ],
    review: true
  },

  "Gyrate Atrophy": {
    summary: "A rare inherited metabolic retinal-choroidal degeneration caused by a deficiency of the enzyme ornithine aminotransferase, with high blood ornithine. It causes progressive night blindness and constricting peripheral field from characteristic scalloped areas of chorioretinal atrophy.",
    facts: [
      "Associated with elevated plasma ornithine — a biochemical clue.",
      "Sharply demarcated, coalescing patches of chorioretinal atrophy are typical.",
      "Dietary arginine restriction is used in management — a metabolic condition, so systemic input matters."
    ],
    review: true
  },

  "Birdshot Chorioretinopathy": {
    summary: "A chronic bilateral posterior uveitis with scattered cream-coloured 'birdshot' choroidal lesions radiating from the disc. It causes floaters, nyctalopia, and difficulty with contrast and colour, often out of proportion to a relatively preserved Snellen acuity.",
    facts: [
      "Strongly associated with HLA-A29 — a useful supportive test.",
      "Vision and field loss can be significant despite good central acuity; monitoring includes fields and ERG.",
      "A chronic condition needing long-term immunomodulatory control."
    ],
    review: true
  },

  "Choroidal Rupture": {
    summary: "A break in the choroid, Bruch's membrane and RPE after blunt ocular trauma, classically a crescent-shaped streak concentric to the disc. Vision depends on whether the rupture or its haemorrhage involves the fovea.",
    facts: [
      "Follows blunt trauma — assess the whole eye for associated injury.",
      "Late choroidal neovascularisation at the rupture site can threaten vision months to years later.",
      "A sub-macular rupture or haemorrhage carries a guarded visual prognosis."
    ],
    review: true
  },

  "Ocular Siderosis (Retained IOFB)": {
    summary: "Progressive iron toxicity to ocular tissues from a retained iron-containing intraocular foreign body. It develops insidiously with iris heterochromia, pupil changes, cataract, and pigmentary retinopathy causing night blindness and field loss.",
    facts: [
      "Always suspect a retained foreign body after a high-velocity injury (hammering metal on metal).",
      "The electroretinogram characteristically declines over time and helps monitor toxicity.",
      "Early foreign-body removal can prevent or limit the retinopathy."
    ],
    review: true
  },

  "Malignant Hypertensive Retinopathy": {
    summary: "The severe end of hypertensive retinopathy from acutely and markedly raised blood pressure, with flame haemorrhages, cotton-wool spots, macular exudate (a 'macular star') and optic-disc swelling. It signals a hypertensive emergency.",
    facts: [
      "Disc swelling with severe hypertension is a medical emergency needing urgent blood-pressure management.",
      "The ocular findings reflect systemic end-organ damage — coordinate with medical care.",
      "Vision can recover as blood pressure is controlled, though some deficit may remain."
    ],
    review: true
  },

  "Purtscher Retinopathy": {
    summary: "A rare occlusive microvasculopathy causing sudden vision loss after severe trauma (classically chest compression), or in Purtscher-like form with pancreatitis, childbirth or renal failure. The fundus shows cotton-wool spots and polygonal retinal whitening (Purtscher flecken) around the disc.",
    facts: [
      "Look for the precipitating systemic event — trauma, pancreatitis, embolic states.",
      "Often bilateral; vision loss can be marked.",
      "Largely a supportive-care diagnosis; recovery is variable."
    ],
    review: true
  },

  "Optic Pit Maculopathy": {
    summary: "A congenital excavation (pit) of the optic disc that can allow fluid to track under the macula, producing a serous maculopathy with central blur and distortion — typically in a young adult with no other cause.",
    facts: [
      "The disc pit itself is congenital and often asymptomatic until maculopathy develops.",
      "OCT shows the schisis-like and subretinal fluid tracking from the pit.",
      "Vision declines when the macula detaches; the fluid source is the pit, not a retinal break."
    ],
    review: true
  },

  /* ═══ Retina — batch C (Session 10f) ═══ */

  "Coats Disease": {
    summary: "A sporadic, usually unilateral retinal vascular anomaly with telangiectatic vessels that leak, producing heavy yellowish (lipid) exudation and, in advanced cases, exudative retinal detachment. It typically presents in young males, sometimes with leukocoria or strabismus.",
    facts: [
      "Leukocoria in a child is a red flag — it must be distinguished from retinoblastoma.",
      "Massive intra- and subretinal lipid exudation is the hallmark.",
      "Early treatment of the leaking vessels aims to prevent exudative detachment."
    ],
    review: true
  },

  "Sickle Cell Retinopathy": {
    summary: "Retinal vascular damage from sickling of red cells causing peripheral capillary occlusion and, in proliferative disease, sea-fan neovascularisation that can bleed or cause tractional detachment. It is often asymptomatic until a vitreous haemorrhage occurs.",
    facts: [
      "Proliferative change is commoner in HbSC and sickle-thalassaemia than in homozygous SS disease.",
      "Peripheral, so central vision is often preserved until a bleed or detachment.",
      "A systemic haemoglobinopathy — coordinate with haematology."
    ],
    review: true
  },

  "Angioid Streaks": {
    summary: "Irregular, reddish-brown crack-like lines radiating from the optic disc, caused by breaks in a brittle, calcified Bruch's membrane. They are often symptomless but predispose to choroidal neovascularisation and to macular bleeding after minor trauma.",
    facts: [
      "Frequently associated with systemic disease — pseudoxanthoma elasticum, Paget's, sickle-cell — so look beyond the eye.",
      "New distortion suggests choroidal neovascularisation needing prompt referral.",
      "The fragile Bruch's membrane means even mild ocular trauma can cause a sight-threatening bleed."
    ],
    review: true
  },

  "Ocular Histoplasmosis Syndrome (POHS)": {
    summary: "A presumed sequela of prior histoplasma exposure, with the triad of punched-out chorioretinal 'histo' scars, peripapillary atrophy, and a quiet vitreous. Vision is threatened when choroidal neovascularisation develops at a macular scar.",
    facts: [
      "The vitreous is characteristically clear — inflammation is not seen, distinguishing it from active uveitis.",
      "Central vision loss comes from macular CNV, which needs prompt treatment.",
      "Associated with residence in histoplasma-endemic regions."
    ],
    review: true
  },

  "Multiple Evanescent White Dot Syndrome (MEWDS)": {
    summary: "An acute, usually unilateral white-dot syndrome in young (often female) patients, with transient grey-white outer-retinal dots and foveal granularity. It causes acute blur, photopsia and an enlarged blind spot, frequently after a viral prodrome.",
    facts: [
      "Typically self-limiting with good visual recovery over weeks.",
      "The dots are evanescent — they fade, so timing of examination matters.",
      "A diagnosis of exclusion among the white-dot syndromes."
    ],
    review: true
  },

  "APMPPE (Acute Posterior Multifocal Placoid Pigment Epitheliopathy)": {
    summary: "An acute, usually bilateral inflammatory condition with multiple flat, cream-coloured placoid lesions at the level of the RPE/outer retina, often after a viral illness. It causes rapid central or paracentral vision loss that commonly recovers.",
    facts: [
      "Usually bilateral (though eyes may be involved sequentially) with a fairly good prognosis.",
      "Rarely associated with cerebral vasculitis — ask about headache/neurological symptoms.",
      "The placoid lesions fade to leave RPE pigmentary changes."
    ],
    review: true
  },

  "Punctate Inner Choroidopathy (PIC)": {
    summary: "A white-dot syndrome of young myopic women, with small punched-out yellow-white inner-choroidal/outer-retinal spots at the posterior pole and a quiet vitreous. It causes blur, scotomata and photopsia, and can be complicated by choroidal neovascularisation.",
    facts: [
      "Occurs typically in young, myopic women with a quiet anterior chamber and vitreous.",
      "CNV is the main threat to central vision and warrants monitoring.",
      "Distinguished from other white-dot syndromes by lesion size, distribution and course."
    ],
    review: true
  },

  "Asteroid Hyalosis": {
    summary: "A benign degenerative change in which calcium-lipid 'asteroid bodies' are suspended throughout the vitreous, seen as numerous bright, spherical opacities that move with eye movement. It is usually unilateral and rarely affects vision.",
    facts: [
      "Often an incidental finding; patients are frequently asymptomatic despite a striking view.",
      "The opacities can obscure the clinician's view of the retina more than they trouble the patient.",
      "Associated with older age and, in some series, diabetes."
    ],
    review: true
  },

  "Vitreous Amyloidosis": {
    summary: "Deposition of amyloid fibrils in the vitreous, classically in hereditary transthyretin amyloidosis, producing 'glass-wool' or veil-like opacities and progressive painless blur that spectacles do not correct.",
    facts: [
      "Can be the presenting feature of systemic hereditary amyloidosis — prompts systemic evaluation.",
      "The opacities are bilateral and progressive, unlike simple floaters.",
      "Vitrectomy can clear vision, though deposits may recur."
    ],
    review: true
  },

  "Familial Exudative Vitreoretinopathy (FEVR)": {
    summary: "An inherited disorder of retinal vascular development in which the peripheral retina fails to vascularise, leading to a spectrum from asymptomatic avascular periphery to traction, exudation and retinal detachment — resembling ROP but without prematurity.",
    facts: [
      "Unlike ROP, it occurs in full-term infants — birth history is normal.",
      "Highly variable within families; examining relatives can reveal mild avascular periphery.",
      "Peripheral traction and detachment are the main threats and may present at any age."
    ],
    review: true
  },

  "Retinoblastoma": {
    summary: "The commonest primary intraocular malignancy of childhood, arising from the developing retina. It most often presents with leukocoria (a white pupillary reflex) or a new squint in a young child, and is life-threatening if not treated.",
    facts: [
      "Leukocoria or new strabismus in a child demands urgent referral — this is a sight- and life-threatening cancer.",
      "Can be unilateral (usually sporadic) or bilateral/hereditary (germline RB1), which carries second-cancer risk.",
      "Management is by a specialist ocular-oncology team; early diagnosis is critical to survival."
    ],
    review: true
  },

  "Acute Retinal Necrosis (ARN)": {
    summary: "A fulminant, usually herpesvirus-driven necrotising retinitis, with peripheral confluent retinal whitening, occlusive arteritis and vitritis. It causes rapidly progressive vision loss and carries a high risk of retinal detachment.",
    facts: [
      "A sight-threatening emergency needing urgent antiviral therapy and specialist care.",
      "Usually caused by VZV or HSV; can occur in immunocompetent patients.",
      "The fellow eye is at risk, so prompt treatment protects both eyes."
    ],
    review: true
  },

  "Cytomegalovirus (CMV) Retinitis": {
    summary: "An opportunistic necrotising retinitis caused by cytomegalovirus, occurring in immunocompromised patients (notably advanced HIV or transplant immunosuppression). It shows granular retinal whitening with haemorrhage ('pizza-pie' fundus) and threatens vision as it spreads.",
    facts: [
      "Its presence signals significant immunosuppression — coordinate systemic evaluation and treatment.",
      "Often painless with few early symptoms until the macula or optic nerve is threatened.",
      "Immune recovery (e.g. starting antiretrovirals) can trigger a secondary uveitis."
    ],
    review: true
  },

  /* ═══ Retina — batch D, completes the domain (Session 10f) ═══ */

  "Chorioretinal Coloboma": {
    summary: "A congenital gap in the retina and choroid from incomplete closure of the embryonic fissure, typically inferonasal, exposing bare sclera. It causes a corresponding field defect and, depending on macular involvement, variable central vision.",
    facts: [
      "Often part of a wider spectrum (iris/lens/disc coloboma) and can be associated with syndromes (e.g. CHARGE).",
      "Retinal detachment can arise from breaks within the coloboma — a lifelong risk.",
      "Vision depends on whether the macula and disc are involved."
    ],
    review: true
  },

  "Ocular Albinism": {
    summary: "A predominantly X-linked disorder of ocular melanin with iris transillumination, foveal hypoplasia and fundus hypopigmentation. It causes reduced acuity, nystagmus and photophobia, with relatively normal skin and hair pigment.",
    facts: [
      "Foveal hypoplasia and nystagmus limit best-corrected acuity from infancy.",
      "Iris transillumination and a blond fundus are characteristic signs.",
      "Distinguished from oculocutaneous albinism, which also affects skin and hair."
    ],
    review: true
  },

  "Achromatopsia": {
    summary: "A congenital, usually complete absence of cone function, causing markedly reduced acuity, absent colour vision, pronounced photophobia (day blindness) and nystagmus from early life. The fundus often looks near-normal.",
    facts: [
      "Colour vision is absent and light sensitivity is severe — tinted lenses often help symptomatically.",
      "A stationary (non-progressive) cone disorder, unlike progressive cone dystrophy.",
      "The ERG shows absent cone responses with preserved rod responses."
    ],
    review: true
  },

  "Terson Syndrome": {
    summary: "Intraocular (vitreous, sub-hyaloid or intraretinal) haemorrhage occurring in association with acute intracranial haemorrhage or a sudden rise in intracranial pressure. It presents with sudden reduced vision or floaters in a patient with a severe headache or reduced consciousness.",
    facts: [
      "A marker of serious intracranial pathology — the systemic emergency takes priority.",
      "Often bilateral; vision usually recovers as the blood clears, sometimes needing vitrectomy.",
      "May be discovered on eye examination of an obtunded patient after subarachnoid haemorrhage."
    ],
    review: true
  },

  "Serpiginous Choroiditis": {
    summary: "A chronic, recurrent inflammation of the choroid and RPE that spreads in a geographic, snake-like pattern outward from the disc. It causes scotomata and central vision loss when the macula is involved, with active grey-white edges and atrophic older areas.",
    facts: [
      "Recurrences extend from the edges of old scars — a characteristic serpiginous progression.",
      "Macular involvement and secondary CNV are the main threats to central vision.",
      "An infective mimic (e.g. tuberculous serpiginous-like choroiditis) should be considered before immunosuppression."
    ],
    review: true
  },

  "Leber Congenital Amaurosis": {
    summary: "A group of severe inherited retinal dystrophies presenting in infancy with profound vision loss, nystagmus, sluggish pupils and the eye-poking (oculodigital) sign. The fundus can look near-normal early despite a severely abnormal ERG.",
    facts: [
      "One of the most severe inherited retinal dystrophies, presenting in the first months of life.",
      "The ERG is severely reduced or extinguished even when the fundus looks unremarkable.",
      "Genetic subtype matters — some forms are now gene-therapy targets, so genetic testing is important."
    ],
    review: true
  },

  "Uveal Effusion Syndrome": {
    summary: "An idiopathic condition, typically in middle-aged hyperopic (nanophthalmic) men, with serous detachment of the choroid, ciliary body and retina from impaired scleral fluid outflow. It causes gradual, sometimes shifting, painless vision loss.",
    facts: [
      "Shifting subretinal fluid and 'leopard-spot' RPE changes are characteristic.",
      "Associated with short, thick-sclera (nanophthalmic) eyes.",
      "A diagnosis of exclusion — rule out inflammatory, hydrostatic and neoplastic causes of effusion first."
    ],
    review: true
  },

  "Choroidal Effusion (Post-operative)": {
    summary: "Serous (or haemorrhagic) accumulation in the suprachoroidal space after intraocular surgery, often related to ocular hypotony. It presents as reduced vision and a smooth, dome-shaped peripheral elevation in the early post-operative period.",
    facts: [
      "Commonly follows a period of low intraocular pressure (over-filtration or a wound leak).",
      "Serous effusions frequently settle as the pressure normalises; large or 'kissing' effusions may need drainage.",
      "A sudden painful haemorrhagic choroidal detachment is a different, more urgent entity."
    ],
    review: true
  },

  "Multifocal Choroiditis & Panuveitis": {
    summary: "A chronic inflammatory white-dot syndrome with multiple choroidal lesions plus anterior-chamber and vitreous inflammation (panuveitis), typically in myopic women. It causes blurred vision, floaters and scotomata, and can be complicated by CNV.",
    facts: [
      "Distinguished from PIC by the presence of anterior-chamber/vitreous inflammation.",
      "Recurrent and often needs long-term immunomodulatory control.",
      "Choroidal neovascularisation is the main threat to central vision."
    ],
    review: true
  },

  "Acute Zonal Occult Outer Retinopathy (AZOOR)": {
    summary: "An uncommon condition, often in young myopic women, in which zones of outer-retinal dysfunction cause acute photopsia and scotomata with a normal-looking fundus early on. The field loss corresponds to the affected outer-retinal zones.",
    facts: [
      "Photopsia with field loss but a near-normal fundus is the classic mismatch — imaging and ERG reveal the outer-retinal loss.",
      "Often begins near the blind spot and enlarges.",
      "Course is variable; some stabilise while others progress."
    ],
    review: true
  },

  "Cancer-Associated Retinopathy (CAR)": {
    summary: "A paraneoplastic retinopathy in which anti-retinal autoantibodies (classically anti-recoverin) cause progressive, usually bilateral photoreceptor loss. It presents with subacute vision loss, photopsia, night blindness and a ring scotoma, sometimes before the cancer is known.",
    facts: [
      "Can be the presenting sign of an occult malignancy (often small-cell lung) — prompts systemic work-up.",
      "The ERG is markedly reduced, reflecting widespread photoreceptor dysfunction.",
      "Distinguished from melanoma-associated retinopathy (MAR), which has a different antibody and ERG pattern."
    ],
    review: true
  },

  "Eales Disease": {
    summary: "An idiopathic occlusive peripheral retinal periphlebitis, typically in young adult men, causing peripheral non-perfusion and neovascularisation. It often presents with sudden floaters or vision loss from a vitreous haemorrhage.",
    facts: [
      "A diagnosis of exclusion — rule out other causes of retinal vasculitis (including tuberculosis, with which it is associated in endemic areas).",
      "Peripheral, so it is often silent until neovascular bleeding occurs.",
      "Management targets the ischaemia and neovascularisation to prevent recurrent haemorrhage."
    ],
    review: true
  },

  "Hypotony Maculopathy": {
    summary: "Macular dysfunction from chronically low intraocular pressure, in which the eye wall and choroid fold and the macula develops chorioretinal striae. It causes blurred, distorted vision and is usually reversible if the pressure is restored.",
    facts: [
      "Common causes are over-filtration after glaucoma surgery, a wound leak, or ciliary-body shutdown.",
      "Chorioretinal folds radiating through the macula are the characteristic sign.",
      "Vision typically improves once the intraocular pressure is normalised, especially if treated early."
    ],
    review: true
  },

  /* ═══ Cornea — batch A (Session 10g) ═══ */

  "Acanthamoeba Keratitis": {
    summary: "A severe, often contact-lens-associated corneal infection by the free-living Acanthamoeba protozoon. It causes disproportionately severe pain, redness and photophobia, sometimes with a ring-shaped stromal infiltrate and perineural inflammation.",
    facts: [
      "Pain out of proportion to signs in a contact-lens wearer is a classic warning.",
      "Strongly linked to water exposure in lenses (showering, swimming, tap-water rinsing).",
      "A sight-threatening emergency — often misdiagnosed early as herpetic keratitis, delaying treatment."
    ],
    review: true
  },

  "Fungal Keratitis": {
    summary: "A corneal infection by filamentary fungi or yeasts, classically after vegetative/organic trauma or in contact-lens wearers. It causes a grey-white infiltrate with feathery margins, satellite lesions and sometimes a hypopyon, often with a more indolent course than bacterial keratitis.",
    facts: [
      "Ask about organic trauma (a branch, plant matter) or agricultural work.",
      "Feathery-edged infiltrate and satellite lesions are suggestive; corneal scraping/culture guides treatment.",
      "A sight-threatening infection that can be slow to respond and may need prolonged therapy."
    ],
    review: true
  },

  "Filamentary Keratitis": {
    summary: "A surface disorder in which strands of mucus and degenerated epithelium (filaments) adhere to the cornea, causing a sharp foreign-body sensation, pain on blinking and photophobia. It is a sign of an underlying problem, most often severe dry eye.",
    facts: [
      "Nearly always secondary — look for the driver (dry eye, superior limbic keratoconjunctivitis, prolonged patching).",
      "The filaments stain and tug painfully with each blink.",
      "Removing filaments relieves symptoms, but treating the underlying cause prevents recurrence."
    ],
    review: true
  },

  "Map-Dot-Fingerprint Dystrophy": {
    summary: "The commonest anterior corneal dystrophy (epithelial basement membrane dystrophy), with map-like, dot and fingerprint patterns in the epithelium. It is often asymptomatic but can cause recurrent corneal erosions and intermittent blur.",
    facts: [
      "A frequent cause of recurrent erosion syndrome — painful episodes, often on waking.",
      "Usually bilateral, though the patterns can be subtle and shift over time.",
      "Vision fluctuates when the irregular epithelium involves the visual axis."
    ],
    review: true
  },

  "Lattice Corneal Dystrophy": {
    summary: "An inherited stromal dystrophy in which amyloid deposits form branching, lattice-like refractile lines in the cornea. It progressively reduces vision and can cause recurrent erosions, typically becoming symptomatic in the first decades of life.",
    facts: [
      "Bilateral and progressive; the lattice lines are amyloid.",
      "Recurrent erosions are common and painful.",
      "Can recur in a corneal graft, which is relevant when planning surgery."
    ],
    review: true
  },

  "Granular Corneal Dystrophy": {
    summary: "An inherited stromal dystrophy with discrete white granular (hyaline) deposits in a clear intervening stroma. Vision declines slowly as deposits accumulate; recurrent erosions can occur but are less prominent than in lattice dystrophy.",
    facts: [
      "Bilateral, symmetric, and slowly progressive.",
      "Clear stroma between the deposits is characteristic early on.",
      "Like other stromal dystrophies, it can recur after corneal grafting."
    ],
    review: true
  },

  "Terrien Marginal Degeneration": {
    summary: "A slowly progressive, usually painless thinning of the peripheral cornea, often superior, with lipid deposition at the leading edge and intact overlying epithelium. It induces marked astigmatism and, rarely, perforation after minor trauma.",
    facts: [
      "Progressive against-the-rule or oblique astigmatism is the main visual effect.",
      "The epithelium stays intact, distinguishing it from an ulcerative marginal process.",
      "The thinned cornea is vulnerable to perforation from minor trauma."
    ],
    review: true
  },

  "Superior Limbic Keratoconjunctivitis": {
    summary: "A chronic, recurrent inflammation of the superior bulbar conjunctiva and upper limbus, with fine papillae, superior corneal filaments and injection. It causes foreign-body sensation, burning and photophobia, often bilaterally.",
    facts: [
      "Redness and staining are concentrated superiorly — lift the upper lid to see it.",
      "Associated with thyroid dysfunction and dry eye — worth screening.",
      "A relapsing course; treatment targets the mechanical/tear-film contribution."
    ],
    review: true
  },

  "Contact Lens Corneal Warpage": {
    summary: "Reversible distortion of corneal shape from long-term (often rigid) contact-lens wear, causing blurred or fluctuating vision and unstable refraction/keratometry. It can mimic early keratoconus on topography.",
    facts: [
      "Suspect it with unstable topography and spectacle blur in a long-term lens wearer.",
      "Ceasing lens wear allows the cornea to recover over weeks — a key distinction from keratoconus.",
      "Important to exclude before diagnosing ectasia or planning refractive surgery."
    ],
    review: true
  },

  "Corneal Foreign Body (Metallic)": {
    summary: "A metallic particle embedded in the cornea, typically from grinding or hammering, causing sharp pain, watering and photophobia. Iron-containing particles leave a rust ring in the surrounding stroma.",
    facts: [
      "Ask about high-velocity metal-on-metal work and always consider an intraocular foreign body.",
      "A rust ring often remains after removing the particle and may need separate removal.",
      "Evert the lid and check for additional particles; update tetanus status as appropriate."
    ],
    review: true
  },

  "Vortex Keratopathy (Drug-Induced)": {
    summary: "A whorl-like pattern of fine golden-brown deposits in the corneal epithelium (cornea verticillata), most often from certain systemic medications. It is usually asymptomatic and rarely affects vision.",
    facts: [
      "Commonly caused by drugs such as amiodarone and some antimalarials — review the medication list.",
      "The whorl pattern sweeps from a point below the pupil, a characteristic appearance.",
      "Usually reversible on stopping the drug and rarely a reason to change essential therapy by itself."
    ],
    review: true
  },

  "Iron Line (Corneal)": {
    summary: "A linear deposition of iron in the corneal epithelium at sites of surface irregularity or tear pooling (e.g. Hudson-Stähli line, Fleischer ring in keratoconus, Stocker line at a pterygium). It is usually an incidental, harmless finding.",
    facts: [
      "The location is a clue — a Fleischer ring around a cone suggests keratoconus.",
      "Typically asymptomatic and does not itself require treatment.",
      "Marks chronic surface topography changes rather than active disease."
    ],
    review: true
  },

  "Limbal Stem Cell Deficiency": {
    summary: "Loss or dysfunction of the limbal stem cells that renew the corneal epithelium, allowing conjunctival tissue to encroach onto the cornea. It causes chronic irritation, recurrent epithelial breakdown, vascularisation and progressive vision loss.",
    facts: [
      "Suspect it with a persistent epithelial defect, conjunctivalisation and superficial vascularisation.",
      "Causes include chemical burns, aniridia, contact-lens overwear and Stevens-Johnson syndrome.",
      "Management is complex and may require limbal stem-cell grafting — specialist referral is appropriate."
    ],
    review: true
  },

  /* ═══ Cornea — batch B (Session 10g) ═══ */

  "Chemical Eye Burn": {
    summary: "Ocular-surface injury from a chemical splash. Alkalis penetrate deeply and are the most dangerous; acids tend to be more superficial. Severity ranges from mild epithelial loss to limbal ischaemia and corneal opacification.",
    facts: [
      "A true emergency — copious immediate irrigation until the pH normalises takes priority over everything else, including detailed history.",
      "Limbal (perilimbal) blanching signals ischaemia and a worse prognosis.",
      "Alkali burns are typically worse than acid because they keep penetrating."
    ],
    review: true
  },

  "Open Globe Injury": {
    summary: "A full-thickness wound of the eye wall (cornea and/or sclera) from penetrating or blunt trauma. It presents with reduced vision, a peaked or irregular pupil, a shallow chamber, or extruded intraocular contents.",
    facts: [
      "A surgical emergency — shield the eye (do not pad or press), give nothing by mouth, and refer urgently.",
      "Avoid any pressure on the globe and defer tonometry and manipulation.",
      "Always consider a retained intraocular foreign body and update tetanus cover."
    ],
    review: true
  },

  "Intraocular Foreign Body": {
    summary: "A foreign body that has penetrated into the eye, most often a high-velocity metal fragment. It may cause surprisingly little pain, so a high index of suspicion after hammering or grinding is essential.",
    facts: [
      "A penetrating-injury emergency — imaging (CT; avoid MRI if metallic) localises the fragment.",
      "Retained iron or copper causes long-term toxicity (siderosis/chalcosis) if not removed.",
      "Entry wounds can be tiny and self-sealing, so the history drives the suspicion."
    ],
    review: true
  },

  "Corneal Laceration": {
    summary: "A cut in the cornea, which may be partial-thickness (the globe stays sealed) or full-thickness (an open globe). It causes pain, watering and reduced vision, sometimes with a distorted pupil or shallow chamber if full-thickness.",
    facts: [
      "Assess whether the globe is open — a positive Seidel test (aqueous leak) means an open globe and surgical emergency.",
      "Shield rather than pad, and avoid pressure, until an open globe is excluded.",
      "Look for an associated foreign body and check tetanus status."
    ],
    review: true
  },

  "Mooren Ulcer": {
    summary: "A painful, idiopathic, progressive peripheral ulcerative keratitis that spreads circumferentially and centrally with an overhanging leading edge. It is a diagnosis of exclusion once systemic and infective causes are ruled out.",
    facts: [
      "Severe pain and relentless peripheral thinning are characteristic; it can perforate.",
      "By definition there is no associated systemic disease — that must be excluded first.",
      "Often needs aggressive immunosuppression; a sight-threatening condition."
    ],
    review: true
  },

  "Peripheral Ulcerative Keratitis": {
    summary: "Inflammatory thinning and ulceration of the peripheral cornea, frequently a marker of systemic autoimmune disease (e.g. rheumatoid arthritis, granulomatosis with polyangiitis). It causes a painful red eye with a crescentic peripheral infiltrate and thinning.",
    facts: [
      "Often the eye's warning of active, potentially life-threatening systemic vasculitis — prompt systemic work-up matters.",
      "The thinned cornea can perforate, so it is sight-threatening.",
      "Management usually requires systemic immunosuppression alongside ocular care."
    ],
    review: true
  },

  "Vernal Shield Ulcer": {
    summary: "A sterile, sharply defined epithelial ulcer of the upper cornea that complicates vernal keratoconjunctivitis, caused by inflammatory mediators and mechanical trauma from giant tarsal papillae. It causes pain, photophobia and blurred vision in a young atopic patient.",
    facts: [
      "Occurs on a background of severe vernal keratoconjunctivitis with giant upper-tarsal papillae.",
      "The ulcer is sterile — but secondary infection must be excluded.",
      "A plaque of deposited mucus/fibrin can delay healing and may need removal."
    ],
    review: true
  },

  "Contact Lens Acute Red Eye (CLARE)": {
    summary: "An acute, sterile inflammatory reaction to contact-lens wear (often overnight wear), producing a sudden painful red eye with peripheral corneal infiltrates but an intact epithelium. It typically settles quickly once lenses are stopped.",
    facts: [
      "A diagnosis of exclusion — microbial keratitis must be ruled out before assuming it is sterile.",
      "Classically wakes the patient with a unilateral red, watering eye after sleeping in lenses.",
      "Infiltrates are usually peripheral with no overlying epithelial defect."
    ],
    review: true
  },

  "Corneal Graft Rejection": {
    summary: "An immune attack on a corneal transplant, presenting with the warning symptoms of redness, photophobia, reduced vision and discomfort in a previously clear graft. Signs include an endothelial rejection line, keratic precipitates and graft oedema.",
    facts: [
      "A graft emergency — prompt intensive steroid treatment can reverse rejection if caught early.",
      "Educate transplant patients on the 'RSVP' warning symptoms (Redness, Sensitivity, Vision, Pain) to present early.",
      "Untreated rejection can progress to irreversible graft failure."
    ],
    review: true
  },

  "Corneal Dermoid": {
    summary: "A congenital choristoma — normal tissue (skin, hair, fat) in an abnormal location — usually straddling the inferotemporal limbus. It appears as a rounded, sometimes hair-bearing white lesion and can induce astigmatism and amblyopia in childhood.",
    facts: [
      "Often part of the Goldenhar (oculo-auriculo-vertebral) spectrum — check for ear/facial anomalies.",
      "Induced astigmatism can cause amblyopia, so refraction and amblyopia management matter.",
      "Excision is considered for visual or cosmetic reasons, weighing the depth of the lesion."
    ],
    review: true
  },

  "Descemetocele": {
    summary: "A herniation of Descemet's membrane through a severely thinned or melting cornea, meaning perforation is imminent. It appears as a clear, blister-like protrusion at the base of a deep ulcer or thinned area.",
    facts: [
      "An emergency — the eye is one small step from perforating.",
      "Avoid any pressure on the globe and refer urgently for protective/surgical measures.",
      "Signals severe underlying corneal disease (infection, melt, exposure) that also needs treating."
    ],
    review: true
  },

  "Peters Anomaly": {
    summary: "A congenital anterior-segment dysgenesis with a central corneal opacity (leukoma) and a defect in the posterior cornea, sometimes with iris or lens adhesions. It presents at birth with a white central cornea and can be associated with glaucoma.",
    facts: [
      "A cause of congenital corneal opacity/leukocoria — needs prompt paediatric ophthalmology assessment.",
      "Frequently associated with glaucoma, which must be sought and managed.",
      "May be unilateral or bilateral and can be part of a systemic (Peters-plus) syndrome."
    ],
    review: true
  },

  "Corneal Hydrops (Acute)": {
    summary: "A sudden break in Descemet's membrane, usually in advanced keratoconus or another ectasia, allowing aqueous to flood the stroma and cause abrupt corneal oedema. It presents with sudden pain, marked blur and a white, swollen cornea.",
    facts: [
      "Typically occurs in known keratoconus/ectasia, sometimes after vigorous eye rubbing.",
      "Most cases resolve over weeks to months as the break heals, often leaving some scarring.",
      "Distinguished from infection by the abrupt onset of diffuse oedema without an infiltrate."
    ],
    review: true
  },

  /* ═══ Cornea — batch C, completes the domain (Session 10g) ═══ */

  "Posterior Polymorphous Corneal Dystrophy": {
    summary: "An inherited dystrophy of the corneal endothelium and Descemet's membrane, with vesicular, band or geographic lesions. It is often asymptomatic and found incidentally, but can occasionally cause corneal oedema or be associated with glaucoma.",
    facts: [
      "Usually bilateral and frequently symptomless — many cases never need treatment.",
      "Can be associated with iridocorneal adhesions and raised intraocular pressure — check for glaucoma.",
      "Distinguished from other endothelial dystrophies by its characteristic vesicular/band appearance."
    ],
    review: true
  },

  "Schnyder Corneal Dystrophy": {
    summary: "A rare inherited stromal dystrophy with abnormal deposition of cholesterol and lipids in the cornea, producing central crystalline haze, a dense arcus and stromal clouding. It causes glare and slowly progressive blur.",
    facts: [
      "Associated with systemic dyslipidaemia — a lipid profile and cardiovascular-risk review are worthwhile.",
      "Only about half of cases show the obvious corneal crystals; a dense arcus at a young age is a clue.",
      "Glare and reduced contrast often trouble the patient more than Snellen acuity."
    ],
    review: true
  },

  "Meesmann Corneal Dystrophy": {
    summary: "An inherited epithelial dystrophy presenting in early childhood with myriad tiny clear intraepithelial cysts. It is often mild, causing intermittent irritation, mild glare and occasional recurrent erosions.",
    facts: [
      "Bilateral and lifelong, but frequently only mildly symptomatic.",
      "The countless small epithelial microcysts are best seen in retroillumination.",
      "Vision is usually well preserved; management is largely of surface symptoms."
    ],
    review: true
  },

  "Macular Corneal Dystrophy": {
    summary: "The rarest but most severe of the classic stromal dystrophies, with cloudy grey-white deposits and diffuse haze extending between them right to the periphery. It causes progressive vision loss, often significant by early adulthood.",
    facts: [
      "Unlike granular/lattice dystrophy, the stroma between deposits is also cloudy — and the opacity reaches the periphery.",
      "Autosomal recessive and associated with abnormal keratan sulphate metabolism.",
      "Frequently progresses to needing corneal transplantation."
    ],
    review: true
  },

  "Congenital Hereditary Endothelial Dystrophy (CHED)": {
    summary: "An inherited failure of the corneal endothelium present from birth, causing a diffusely cloudy, oedematous cornea in both eyes. It presents in infancy with bilateral corneal haze and, depending on severity, reduced vision and nystagmus.",
    facts: [
      "A cause of bilateral congenital corneal opacity — needs paediatric ophthalmology assessment.",
      "The cornea can be markedly thickened and hazy without the pain of childhood glaucoma (which must be excluded).",
      "Severe cases may require corneal transplantation to allow visual development."
    ],
    review: true
  },

  "Corneal Dellen": {
    summary: "A shallow, saucer-like area of corneal thinning caused by localised drying next to an adjacent surface elevation (such as a swollen conjunctiva, filtering bleb or limbal mass) that disrupts the tear film. It causes mild irritation and stains faintly.",
    facts: [
      "A secondary, mechanical problem — find and address the adjacent elevation that is drying the cornea.",
      "The stroma is thinned but the epithelium is usually intact; it is not an infection.",
      "Rehydration and lubrication typically resolve it quickly once the cause is managed."
    ],
    review: true
  },

  "Gelatinous Drop-like Corneal Dystrophy": {
    summary: "A rare inherited dystrophy with subepithelial amyloid deposits that form mulberry-like gelatinous nodules on the cornea. It causes progressive photophobia, watering, foreign-body sensation and declining vision from a young age.",
    facts: [
      "Autosomal recessive and commoner in some East-Asian populations.",
      "The amyloid deposits recur readily, including on the surface of a corneal graft.",
      "Prominent surface symptoms (photophobia, watering) reflect the raised, irregular deposits."
    ],
    review: true
  },

  "Spheroidal Degeneration (Climatic Droplet Keratopathy)": {
    summary: "An age- and exposure-related degeneration in which golden-yellow spherules accumulate in the superficial peripheral cornea (and conjunctiva), linked to chronic ultraviolet and environmental exposure. It is often asymptomatic but can reduce vision if it reaches the visual axis.",
    facts: [
      "Associated with outdoor life and cumulative UV/wind/dust exposure — hence 'climatic droplet keratopathy'.",
      "Usually bilateral, starting peripherally in the interpalpebral zone.",
      "Only reduces vision when the deposits encroach centrally; UV protection is sensible advice."
    ],
    review: true
  },

  /* ═══ Neuro-Ophthalmic — batch A (Session 10h) ═══ */

  "Giant Cell Arteritis (Arteritic AION)": {
    summary: "Ischaemic damage to the optic nerve head from inflammation of the posterior ciliary arteries in giant cell (temporal) arteritis. It causes sudden, often severe, painless vision loss in an older patient, frequently with headache, scalp tenderness, jaw claudication and malaise.",
    facts: [
      "A sight- and life-threatening emergency — start high-dose corticosteroids immediately on suspicion, before temporal-artery biopsy.",
      "The fellow eye is at high risk within days if untreated.",
      "Inflammatory markers (ESR/CRP) are usually markedly raised and support urgent treatment."
    ],
    review: true
  },

  "Idiopathic Intracranial Hypertension": {
    summary: "Raised intracranial pressure without a mass or hydrocephalus, typically in young overweight women. It causes headache, transient visual obscurations, pulsatile tinnitus and bilateral disc swelling (papilloedema), with the threat of permanent field loss.",
    facts: [
      "Papilloedema with progressive field loss is the sight-threatening element — fields must be monitored.",
      "A diagnosis of exclusion — neuroimaging (with venography) and a lumbar puncture with high opening pressure are needed to rule out other causes.",
      "Weight loss and pressure-lowering treatment protect vision; a rapidly worsening field is an emergency."
    ],
    review: true
  },

  "Pituitary Adenoma (Chiasmal Compression)": {
    summary: "A benign pituitary tumour that, as it grows upward, compresses the optic chiasm and produces a classically bitemporal (peripheral) field defect. Central acuity is often preserved until late, so the field loss can be insidious.",
    facts: [
      "A bitemporal hemianopia respecting the vertical midline points to the chiasm — image the pituitary.",
      "May present with endocrine features (or apoplexy — a sudden, painful, sight-threatening event).",
      "Field loss often recovers after decompression, especially if treated early."
    ],
    review: true
  },

  "Ocular Myasthenia Gravis": {
    summary: "An autoimmune disorder of the neuromuscular junction, presenting in the eye with variable, fatigable ptosis and diplopia that worsen through the day and with sustained effort. Pupils are spared.",
    facts: [
      "Fatigability and diurnal variation are the hallmarks — symptoms worsen with use and improve with rest.",
      "Pupil involvement argues against myasthenia and points elsewhere.",
      "Can generalise to bulbar/respiratory muscles, so a positive diagnosis warrants neurology involvement."
    ],
    review: true
  },

  "Nutritional / Toxic Optic Neuropathy": {
    summary: "Bilateral, symmetric optic-nerve dysfunction from a nutritional deficiency (e.g. B12/folate) or a toxin (e.g. tobacco-alcohol, methanol, certain drugs). It causes gradual, painless, symmetric central vision loss with reduced colour vision and central/caecocentral scotomas.",
    facts: [
      "Symmetry and central colour-vision loss distinguish it from most compressive/inflammatory causes.",
      "Identifying and removing the toxin or replacing the deficiency can halt or reverse it — history is everything.",
      "Methanol poisoning is an emergency and a very different, acute picture."
    ],
    review: true
  },

  "Leber Hereditary Optic Neuropathy": {
    summary: "A mitochondrially-inherited optic neuropathy, typically in young men, causing subacute, painless, sequential loss of central vision in both eyes over weeks to months. The disc may look hyperaemic with peripapillary telangiectasia acutely, then pale.",
    facts: [
      "Maternal (mitochondrial) inheritance — family history on the mother's side is a key clue.",
      "The second eye is usually affected within weeks to months of the first.",
      "Genetic confirmation matters for counselling and emerging therapies."
    ],
    review: true
  },

  "Idiopathic Orbital Inflammation (Pseudotumor)": {
    summary: "A non-infective, non-neoplastic inflammatory process of the orbit that presents acutely with painful proptosis, lid swelling, redness and restricted, painful eye movements. It is a diagnosis of exclusion.",
    facts: [
      "Painful ophthalmoplegia with proptosis warrants urgent imaging and exclusion of infection and tumour.",
      "Often responds dramatically to corticosteroids, which supports the diagnosis.",
      "Can involve specific structures (myositis, dacryoadenitis) or the orbital apex, where vision is threatened."
    ],
    review: true
  },

  "Adie Tonic Pupil": {
    summary: "A benign disorder of the parasympathetic supply to the iris, giving a dilated pupil that reacts poorly to light but slowly (tonically) to near, with sector palsy and light-near dissociation. It is often noticed as anisocoria or difficulty focusing.",
    facts: [
      "Light-near dissociation with slow, tonic near response is characteristic.",
      "The pupil is hypersensitive to dilute pilocarpine, which constricts it — a useful confirmatory test.",
      "Usually benign; combined with absent deep-tendon reflexes it is called Holmes-Adie syndrome."
    ],
    review: true
  },

  "Downbeat Nystagmus": {
    summary: "A form of nystagmus with the fast phase beating downward, present in primary gaze and often worse on lateral and down gaze. It causes oscillopsia and blurred vision and usually localises to the cranio-cervical junction or cerebellum.",
    facts: [
      "Its presence points to structural pathology at the cranio-cervical junction (e.g. Chiari) or the cerebellum — image accordingly.",
      "Can also be caused by drugs (e.g. lithium, anticonvulsants) and some metabolic states.",
      "Oscillopsia (the world appearing to move) is often the main complaint."
    ],
    review: true
  },

  "Skew Deviation": {
    summary: "A vertical misalignment of the eyes from disturbed prenuclear (otolithic) input, typically due to a brainstem or cerebellar lesion. It causes vertical double vision and is part of the ocular tilt reaction (head tilt, eye torsion, skew).",
    facts: [
      "A vertical strabismus that does not fit a single cranial-nerve palsy should raise suspicion of a central cause.",
      "Often accompanies other posterior-fossa signs — image the brainstem/cerebellum.",
      "Distinguishing it from a fourth-nerve palsy can be subtle (upright-supine testing helps)."
    ],
    review: true
  },

  "Chronic Progressive External Ophthalmoplegia": {
    summary: "A mitochondrial disorder causing slowly progressive, symmetric limitation of eye movements with bilateral ptosis. Because it progresses symmetrically and slowly, patients often have little diplopia despite marked restriction.",
    facts: [
      "Symmetric, slowly progressive ophthalmoplegia with ptosis and little diplopia is characteristic.",
      "Part of a mitochondrial spectrum — consider Kearns-Sayre syndrome (retinopathy, cardiac conduction block) and screen the heart.",
      "Ptosis surgery is undertaken cautiously given reduced eye movement and Bell's phenomenon."
    ],
    review: true
  },

  "Convergence-Retraction Nystagmus (Dorsal Midbrain)": {
    summary: "A disorder of the dorsal midbrain (Parinaud syndrome) in which attempted upgaze triggers co-contraction of the extraocular muscles, producing convergence and globe-retraction movements, along with upgaze palsy and light-near dissociation.",
    facts: [
      "Localises to the dorsal midbrain — image the midbrain and pineal region (e.g. tumour, hydrocephalus).",
      "Best elicited with an upward-moving optokinetic target.",
      "Accompanied by the other Parinaud features: upgaze palsy, lid retraction and light-near dissociation."
    ],
    review: true
  },

  "Hemianopic Field Loss (Occipital Stroke)": {
    summary: "Loss of the same half of the visual field in both eyes (homonymous hemianopia) from damage to the retrochiasmal pathway, most often an occipital-lobe stroke. Central acuity is preserved, and macular sparing may occur.",
    facts: [
      "A congruous homonymous hemianopia respecting the vertical midline localises behind the chiasm.",
      "An isolated hemianopia from an occipital stroke can occur with otherwise normal examination — treat as an acute stroke.",
      "Patients often bump into things on the affected side; formal fields confirm and map it."
    ],
    review: true
  },

  /* ═══ Neuro-Ophthalmic — batch B (Session 10h) ═══ */

  "Orbital Blowout Fracture": {
    summary: "A fracture of the thin orbital floor (or medial wall) from blunt trauma, which can trap the inferior rectus and orbital tissue. It causes vertical double vision, restricted upgaze, cheek numbness (infraorbital) and later enophthalmos.",
    facts: [
      "Vertical diplopia with limited upgaze after a blunt injury suggests muscle entrapment.",
      "In children a 'trapdoor' fracture with entrapment can look deceptively normal but is a surgical urgency (with a marked oculo-cardiac reflex).",
      "Always examine the whole eye for associated globe injury and infraorbital numbness."
    ],
    review: true
  },

  "Traumatic Optic Neuropathy": {
    summary: "Damage to the optic nerve from head or orbital trauma, typically indirect force transmitted to the canalicular nerve. It causes sudden vision loss with a relative afferent pupillary defect, often with an initially normal-looking disc.",
    facts: [
      "A relative afferent pupillary defect after trauma is the crucial sign — the disc may look normal at first.",
      "Vision loss may be immediate or progressive; imaging assesses the canal and excludes a compressive haematoma.",
      "Occurs in the context of significant trauma, so manage the whole injured patient."
    ],
    review: true
  },

  "Traumatic Mydriasis": {
    summary: "A dilated, poorly reactive pupil after blunt ocular trauma from tearing of the iris sphincter. It causes glare and difficulty focusing, and the pupil may be irregular with visible sphincter tears.",
    facts: [
      "A history of blunt trauma and an irregular pupil margin distinguish it from a neurological cause.",
      "Often accompanies other blunt-injury findings (hyphema, angle recession, commotio) — examine thoroughly.",
      "The dilation may be permanent if the sphincter is significantly torn."
    ],
    review: true
  },

  "Giant Cell Arteritis (Occult / Systemic)": {
    summary: "Giant cell arteritis presenting with systemic features (headache, jaw claudication, scalp tenderness, polymyalgia, weight loss, fever) with or without overt visual loss. Even without current visual symptoms, the eye is at imminent risk.",
    facts: [
      "A medical emergency in the over-50s — raised ESR/CRP and typical symptoms justify starting steroids immediately.",
      "Vision can be lost suddenly and irreversibly, and the fellow eye follows quickly if untreated.",
      "Temporal-artery biopsy confirms but must not delay treatment."
    ],
    review: true
  },

  "Acquired Pendular Nystagmus": {
    summary: "A nystagmus with smooth, to-and-fro (pendular) oscillations of roughly equal speed in each direction, acquired later in life. It causes troublesome oscillopsia and blurred vision and usually reflects brainstem/cerebellar or demyelinating disease.",
    facts: [
      "Acquired (as opposed to congenital) pendular nystagmus warrants neuroimaging for a central cause.",
      "Commonly associated with demyelination and with the syndrome of oculopalatal tremor.",
      "Oscillopsia is the dominant, disabling symptom."
    ],
    review: true
  },

  "Spasmus Nutans": {
    summary: "A benign triad of infancy — fine, rapid, often asymmetric nystagmus, head nodding and a head turn/tilt — that typically appears in the first year and resolves in early childhood. It is usually harmless but can be mimicked by serious pathology.",
    facts: [
      "A monocular or very asymmetric infantile nystagmus must be imaged to exclude a chiasmal/optic-pathway glioma.",
      "The characteristic head nodding and turn accompany the nystagmus.",
      "Genuine spasmus nutans is self-limiting, resolving over months to a few years."
    ],
    review: true
  },

  "Superior Oblique Myokymia": {
    summary: "A benign disorder in which spontaneous, brief bursts of contraction of the superior oblique muscle cause monocular, torsional/vertical micro-oscillations. Patients describe intermittent shimmering, tremulous vision or transient double vision in one eye.",
    facts: [
      "The oscillopsia is monocular and torsional — a distinctive symptom.",
      "Episodes are brief and intermittent; the eye looks normal between them.",
      "Usually benign, though a subset are attributed to neurovascular contact of the fourth nerve."
    ],
    review: true
  },

  "Carotid-Cavernous Fistula": {
    summary: "An abnormal communication between the carotid arterial system and the cavernous sinus, raising venous pressure in the orbit. It causes a red eye with dilated, tortuous 'corkscrew' episcleral vessels, proptosis, a bruit, raised intraocular pressure and sometimes diplopia.",
    facts: [
      "Dilated corkscrew conjunctival/episcleral vessels with raised IOP and proptosis are the classic triad — think of it in an unexplained chronic red eye.",
      "High-flow (direct) fistulae often follow trauma; low-flow (dural) ones arise spontaneously in older patients.",
      "Vision can be threatened by raised pressure or venous congestion, so it needs neuro-vascular assessment."
    ],
    review: true
  },

  "Neuroretinitis": {
    summary: "Inflammation involving the optic disc and the peripapillary retina, producing disc swelling with a fan/star of hard exudate at the macula. It causes subacute painless central vision loss, often after a viral illness or an animal (cat) contact.",
    facts: [
      "The macular star may appear a week or two after the disc swelling — timing matters for recognition.",
      "Cat-scratch disease (Bartonella) is a classic cause worth asking about.",
      "Usually has a good visual prognosis and, unlike typical optic neuritis, is not itself a strong MS marker."
    ],
    review: true
  },

  "Papillophlebitis": {
    summary: "A benign optic-disc vasculitis of young, otherwise healthy adults — essentially a mild, non-ischaemic central retinal venous congestion. It causes mild blur or an enlarged blind spot with disc swelling and dilated veins, and usually resolves with good vision.",
    facts: [
      "A diagnosis of exclusion in a young patient — distinguish it from a true ischaemic vein occlusion and from papilloedema.",
      "Generally has a good prognosis with spontaneous recovery.",
      "Assess for the (uncommon) associated systemic hypercoagulable or inflammatory conditions."
    ],
    review: true
  },

  "Tolosa-Hunt Syndrome": {
    summary: "A granulomatous inflammation of the cavernous sinus/superior orbital fissure causing painful ophthalmoplegia — a severe peri-orbital ache with palsies of the nerves running through the sinus (III, IV, VI and V1). It is a diagnosis of exclusion that responds to steroids.",
    facts: [
      "Painful ophthalmoplegia warrants imaging to exclude a compressive, vascular or neoplastic cause first.",
      "A dramatic response to corticosteroids supports the diagnosis.",
      "It can recur and may involve either side over time."
    ],
    review: true
  },

  "Cavernous Sinus Thrombosis": {
    summary: "Thrombosis of the cavernous sinus, most often from spreading facial or paranasal-sinus infection. It causes a rapidly progressive painful red eye with proptosis, chemosis, ophthalmoplegia and reduced vision, often with fever and systemic upset.",
    facts: [
      "A life-threatening emergency — urgent imaging, systemic antibiotics/anticoagulation and admission are required.",
      "Signs can become bilateral as thrombus spreads across the sinus — a key warning feature.",
      "Look for the source (a facial 'danger triangle' infection, sinusitis, dental focus)."
    ],
    review: true
  },

  "Infantile (Congenital) Nystagmus": {
    summary: "A nystagmus that appears in the first months of life, typically horizontal, conjugate and worsening with fixation but damping at a 'null' point and on convergence. Oscillopsia is usually absent, and there may be an associated head turn.",
    facts: [
      "A null zone (a gaze position where the nystagmus quietens) often drives a compensatory head posture.",
      "May be idiopathic or a sign of an underlying sensory visual deficit (e.g. albinism, retinal dystrophy) — examine for one.",
      "Unlike acquired nystagmus, oscillopsia is characteristically absent."
    ],
    review: true
  },

  /* ═══ Neuro-Ophthalmic — batch C, completes the domain (Session 10h) ═══ */

  "Optic Nerve Hypoplasia": {
    summary: "A congenital underdevelopment of the optic nerve with a small, pale disc surrounded by a 'double-ring' sign. Vision ranges from near-normal to severe, and there may be nystagmus and field defects, often present from birth.",
    facts: [
      "Look for the small disc with a double-ring sign and reduced vision/nystagmus in a child.",
      "Can be part of septo-optic dysplasia — screen for midline brain malformations and pituitary/endocrine dysfunction.",
      "Vision is stable (non-progressive); amblyopia therapy helps unilateral cases."
    ],
    review: true
  },

  "Diabetic Papillopathy": {
    summary: "A usually benign disc swelling in diabetic patients, thought to be a mild microvascular optic-nerve disturbance. It causes little or mild vision loss with disc oedema, and typically resolves spontaneously over months.",
    facts: [
      "A diagnosis of exclusion — it must be distinguished from ischaemic optic neuropathy and from papilloedema.",
      "Can be unilateral or bilateral and often has surprisingly preserved vision for the degree of swelling.",
      "Occurs across both type 1 and type 2 diabetes; optimising glycaemic control is sensible."
    ],
    review: true
  },

  "Foster Kennedy Syndrome": {
    summary: "The combination of optic atrophy in one eye (from direct compression) and papilloedema in the other (from raised intracranial pressure), classically caused by a frontal-lobe or olfactory-groove mass. There may be anosmia and personality change.",
    facts: [
      "Asymmetric disc appearances — pale on one side, swollen on the other — should prompt urgent neuroimaging.",
      "The classic cause is a frontal/olfactory-groove tumour; a 'pseudo-Foster-Kennedy' from sequential ischaemic optic neuropathy is commoner.",
      "Associated anosmia is a useful localising clue."
    ],
    review: true
  },

  "Tilted Disc Syndrome": {
    summary: "A congenital anomaly in which the optic disc is obliquely inserted, giving a tilted appearance with an inferonasal crescent and situs inversus of the vessels. It can produce a superotemporal field defect and myopic astigmatism that mimic neurological disease.",
    facts: [
      "Its field defect (often superotemporal) does not respect the vertical midline the way a true chiasmal defect does — a key distinction.",
      "Usually an incidental, non-progressive finding needing reassurance rather than treatment.",
      "Associated with myopic astigmatism and, occasionally, secondary maculopathy."
    ],
    review: true
  },

  "Susac Syndrome": {
    summary: "A rare autoimmune microangiopathy affecting the retina, inner ear and brain, giving the triad of branch retinal artery occlusions, sensorineural hearing loss and encephalopathy. Ocular presentation is with painless field defects or blurred vision from the arterial occlusions.",
    facts: [
      "Suspect it when branch retinal artery occlusions occur with hearing loss and/or neurological/cognitive symptoms.",
      "Characteristic arterial-wall hyperfluorescence (away from occlusion sites) supports the diagnosis on angiography.",
      "A multidisciplinary (neurology, ENT) condition requiring immunosuppression."
    ],
    review: true
  },

  "Orbital Rhabdomyosarcoma": {
    summary: "The commonest primary orbital malignancy of childhood, arising from primitive mesenchyme. It presents with rapidly progressive, painless proptosis and globe displacement in a young child, sometimes with lid swelling.",
    facts: [
      "Rapidly progressive proptosis in a child is a red flag demanding urgent imaging and biopsy — this is a life-threatening cancer.",
      "Early diagnosis and treatment markedly improve survival.",
      "Managed by a specialist paediatric oncology and orbital team."
    ],
    review: true
  },

  "Orbital Lymphoma": {
    summary: "A lymphoid malignancy of the orbit/ocular adnexa, usually a low-grade B-cell (often MALT) lymphoma in older adults. It presents with a slowly progressive, painless mass, proptosis, or a characteristic salmon-pink conjunctival patch.",
    facts: [
      "A painless, slowly enlarging orbital mass or salmon-pink conjunctival lesion in an older patient should prompt biopsy.",
      "Ranges from indolent local disease to a manifestation of systemic lymphoma — staging is needed.",
      "Generally responds well to treatment, but requires oncological assessment."
    ],
    review: true
  },

  /* ═══ Surface & Lids — batch A (Session 10i) ═══ */

  "Floppy Eyelid Syndrome": {
    summary: "A condition in which the upper eyelids are unusually lax and rubbery, everting easily during sleep so the tarsal conjunctiva rubs on the pillow. It causes chronic irritation, redness, mucous discharge and a papillary conjunctivitis, typically worse on waking and often worse in one eye (the sleeping side).",
    facts: [
      "Strongly associated with obstructive sleep apnoea and obesity — screening for OSA is important and may be the main health gain.",
      "The upper lid everts with minimal upward traction — a simple bedside sign.",
      "Symptoms are often worst in the morning and on the side the patient sleeps on."
    ],
    review: true
  },

  "Blepharospasm": {
    summary: "An involuntary, bilateral, forceful closure of the eyelids from sustained contraction of the orbicularis muscle — a focal dystonia. It causes increasing, involuntary blinking and lid closure that can become functionally blinding, often aggravated by light and stress.",
    facts: [
      "Bilateral and involuntary — distinguish it from hemifacial spasm (unilateral) and from reflex blinking due to ocular surface disease.",
      "Rule out an ocular-surface trigger (dry eye, blepharitis) that can drive or worsen it.",
      "Botulinum toxin injections are the mainstay of symptomatic control."
    ],
    review: true
  },

  "Canaliculitis": {
    summary: "Infection of the lacrimal canaliculus, classically by Actinomyces, causing a red, tender, 'pouting' punctum with a chronically watering, discharging eye. Concretions (sulphur granules) are often expressible from the canaliculus.",
    facts: [
      "A pouting punctum with expressible concretions is characteristic and often missed as chronic conjunctivitis.",
      "Curettage/removal of the concretions is usually needed for cure, not antibiotics alone.",
      "Suspect it in unilateral chronic watering with recurrent discharge."
    ],
    review: true
  },

  "Sebaceous Gland Carcinoma": {
    summary: "An aggressive malignancy of the meibomian or other sebaceous glands of the eyelid, notorious for masquerading as a recurrent chalazion or a chronic unilateral blepharitis. It can present as a firm lid nodule or diffuse lid thickening with lash loss.",
    facts: [
      "A 'recurrent chalazion' or unilateral chronic blepharitis that does not settle must be biopsied — this cancer is frequently diagnosed late.",
      "It can spread within the epithelium (pagetoid spread), so mapping biopsies may be needed.",
      "Requires urgent oculoplastic/oncology referral; it can metastasise."
    ],
    review: true
  },

  "Conjunctival Melanoma": {
    summary: "A malignant melanocytic tumour of the conjunctiva, usually appearing as a raised, variably pigmented, vascularised lesion in an adult. It may arise from primary acquired melanosis, from a pre-existing nevus, or de novo.",
    facts: [
      "A new, growing or vascularised pigmented conjunctival lesion warrants urgent referral and biopsy.",
      "Primary acquired melanosis with atypia is a key precursor — document and monitor pigmented lesions.",
      "Has metastatic potential (regional nodes, distant), so it needs oncological staging."
    ],
    review: true
  },

  "Ocular Surface Squamous Neoplasia": {
    summary: "A spectrum of squamous epithelial dysplasia of the conjunctiva/cornea, from intraepithelial neoplasia to invasive squamous cell carcinoma. It typically appears as a fleshy, gelatinous or leukoplakic vascularised lesion near the limbus in older, sun-exposed or immunosuppressed patients.",
    facts: [
      "A persistent, vascularised limbal lesion should be referred for assessment and biopsy.",
      "Associated with UV exposure, HPV, and immunosuppression (including HIV) — consider the context.",
      "Ranges from surface intraepithelial disease to invasive carcinoma; early treatment is usually curative."
    ],
    review: true
  },

  "Conjunctival Nevus": {
    summary: "A common benign melanocytic lesion of the conjunctiva, usually a well-defined, slightly raised pigmented spot with characteristic clear cysts, present from childhood or adolescence. It is typically stable but can occasionally change.",
    facts: [
      "Intralesional clear cysts are a reassuring benign feature.",
      "Document size and photograph it — significant growth or new vascularity warrants review for malignant change.",
      "Pigmentation can fluctuate (e.g. at puberty) without meaning malignancy."
    ],
    review: true
  },

  "Giant Papillary Conjunctivitis": {
    summary: "A chronic immune/mechanical inflammation of the upper tarsal conjunctiva producing large (giant) papillae, most often from contact-lens wear, an ocular prosthesis or an exposed suture. It causes itching, mucous discharge, lens intolerance and blurred vision.",
    facts: [
      "Almost always has a mechanical trigger — find and remove or modify it (lens, prosthesis, suture).",
      "Evert the upper lid to see the giant papillae.",
      "Improving lens hygiene/material and reducing wear time are central to management."
    ],
    review: true
  },

  "Ligneous Conjunctivitis": {
    summary: "A rare chronic conjunctivitis in which firm, woody ('ligneous') fibrin-rich pseudomembranes form on the tarsal conjunctiva, usually in children. It causes a chronically red, discharging eye with characteristic hard, whitish-yellow membranes that recur after removal.",
    facts: [
      "Associated with systemic (type 1) plasminogen deficiency — it can affect other mucous membranes too.",
      "The membranes recur readily after excision, which is characteristic.",
      "A rare condition best managed with specialist input, sometimes including plasminogen replacement."
    ],
    review: true
  },

  "Punctal Stenosis": {
    summary: "Narrowing or closure of the lacrimal punctum, obstructing tear drainage at its entry point. It causes a chronically watering eye (epiphora), often with secondary skin irritation, in an otherwise comfortable eye.",
    facts: [
      "A common, easily overlooked cause of a watering eye — inspect the punctum directly.",
      "Causes include chronic blepharitis, prior infection, drugs and age-related change.",
      "Often treatable with simple punctal dilation or a minor procedure."
    ],
    review: true
  },

  "Nasolacrimal Duct Obstruction (Congenital)": {
    summary: "A blocked nasolacrimal duct present from birth, usually from a persistent membrane at its lower end, causing a watering, sticky eye in an infant from the early weeks of life. The eye itself is white and comfortable.",
    facts: [
      "The great majority resolve spontaneously in the first year — reassurance and lacrimal-sac massage are first-line.",
      "A white eye with watering/discharge distinguishes it from conjunctivitis and (importantly) from infantile glaucoma.",
      "Persistent cases beyond about a year may need probing."
    ],
    review: true
  },

  "Dacryoadenitis": {
    summary: "Inflammation of the lacrimal gland, presenting with pain, swelling and redness over the outer third of the upper lid, giving a characteristic S-shaped lid margin. It may be infective (acute) or part of a systemic inflammatory/infiltrative process (chronic).",
    facts: [
      "The tender swelling is in the outer upper lid, producing an S-shaped ptosis.",
      "Acute cases are often infective; chronic bilateral gland enlargement suggests systemic disease (e.g. sarcoid, IgG4, Sjögren, lymphoma).",
      "Imaging and work-up are guided by whether it is acute-infective or chronic-infiltrative."
    ],
    review: true
  },

  "Involutional Ptosis": {
    summary: "The commonest form of acquired drooping upper eyelid, from age-related stretching or dehiscence of the levator aponeurosis. It causes a gradually lowering lid with a high or absent lid crease and preserved levator function, sometimes obscuring the upper field.",
    facts: [
      "A high skin crease with good levator function points to an aponeurotic (involutional) mechanism.",
      "Exclude neurogenic (third-nerve, Horner) and myogenic (myasthenia) causes before attributing it to age.",
      "Surgical repair is effective when the droop is functionally or cosmetically significant."
    ],
    review: true
  },

  /* ═══ Surface & Lids — batch B, completes the domain (Session 10i) ═══ */

  "Eyelid Basal Cell Carcinoma": {
    summary: "The commonest eyelid malignancy, a slow-growing skin cancer that favours the lower lid and medial canthus. It typically appears as a pearly, rolled-edge nodule with fine surface vessels, often with central ulceration and loss of lashes.",
    facts: [
      "A pearly nodule with telangiectasia, ulceration or lash loss should be referred for biopsy — especially at the medial canthus, where spread is harder to manage.",
      "It rarely metastasises but is locally destructive and can invade the orbit if neglected.",
      "Sun exposure is the main risk factor; complete excision (often margin-controlled) is the goal."
    ],
    review: true
  },

  "Thermal Eyelid Burn": {
    summary: "A burn of the eyelid and periocular skin from heat or flame. Severity ranges from superficial redness to full-thickness skin loss, and the main ocular danger is corneal exposure if the lids cannot close.",
    facts: [
      "The priority is protecting the cornea — assess lid closure and treat exposure aggressively with lubrication.",
      "Full-thickness lid burns risk cicatricial retraction and lagophthalmos.",
      "Always check the ocular surface for an associated corneal or conjunctival burn."
    ],
    review: true
  },

  "Ocular Rosacea": {
    summary: "The ocular manifestation of rosacea, with meibomian gland dysfunction, lid-margin telangiectasia, recurrent chalazia and an unstable tear film. It causes chronic burning, grittiness and redness, and can cause peripheral corneal inflammation and scarring.",
    facts: [
      "Ocular symptoms can precede or outweigh the skin changes — ask about flushing and look at the cheeks/nose.",
      "Lid-margin telangiectasia and recurrent styes/chalazia are characteristic.",
      "Peripheral corneal involvement threatens vision, so it is more than a cosmetic problem."
    ],
    review: true
  },

  "Chlamydial (Adult Inclusion) Conjunctivitis": {
    summary: "A chronic follicular conjunctivitis caused by genital serotypes of Chlamydia trachomatis, usually in sexually active young adults. It causes a persistent red eye with a stringy discharge, large follicles and a tender pre-auricular node, often unresponsive to standard drops.",
    facts: [
      "Think of it in a 'conjunctivitis' that drags on for weeks with prominent follicles.",
      "It is a sexually transmitted infection — the patient (and partners) need systemic treatment and STI screening.",
      "Concurrent genital infection is common even when asymptomatic."
    ],
    review: true
  },

  "Ocular Cicatricial Pemphigoid": {
    summary: "An autoimmune, scarring (cicatrising) conjunctivitis — the ocular form of mucous membrane pemphigoid — causing progressive conjunctival shrinkage. It presents with chronic redness and irritation, then fornix shortening, symblepharon, trichiasis and, ultimately, a dry, keratinised, sight-threatening surface.",
    facts: [
      "Progressive fornix shortening and symblepharon signal a cicatrising process needing urgent systemic immunosuppression to halt it.",
      "It can be triggered or worsened by topical medications, so review the drop history.",
      "A systemic autoimmune disease — other mucous membranes may be involved, warranting multidisciplinary care."
    ],
    review: true
  },

  "Toxic Keratoconjunctivitis (Medicamentosa)": {
    summary: "A chronic irritation of the ocular surface caused by the very drops (or their preservatives) used to treat it. It causes persistent redness, a follicular reaction, and inferior corneal/conjunctival staining that paradoxically worsens the longer treatment continues.",
    facts: [
      "Suspect it when a 'red eye' fails to improve or worsens despite escalating topical treatment.",
      "Common culprits include aminoglycosides, antivirals, preserved glaucoma drops and chronic decongestant/anaesthetic misuse.",
      "The treatment is to stop the offending agent and simplify to preservative-free lubrication."
    ],
    review: true
  },

  "Molluscum Contagiosum (Lid)": {
    summary: "A viral (poxvirus) skin infection producing small, dome-shaped, umbilicated nodules on the eyelid margin. A lid-margin lesion can shed virus into the eye and cause a chronic follicular conjunctivitis and superficial keratitis.",
    facts: [
      "A chronic unilateral follicular conjunctivitis should prompt a careful search of the lid margin for the umbilicated nodule.",
      "Removing or treating the lid lesion resolves the secondary conjunctivitis.",
      "Numerous or widespread lesions raise the question of immunocompromise (e.g. HIV)."
    ],
    review: true
  },

  "Conjunctivochalasis": {
    summary: "Loose, redundant folds of bulbar conjunctiva — usually along the lower lid margin — that interfere with the tear film and tear drainage. It causes variable irritation, foreign-body sensation and either watering or dryness that changes with gaze and blinking.",
    facts: [
      "A very common, under-recognised cause of irritation and epiphora in older patients.",
      "The redundant fold can be seen draping over the lid margin and shifting with eye movement.",
      "Managed conservatively first; persistent symptomatic cases can be treated surgically."
    ],
    review: true
  },

  "Xerophthalmia (Vitamin A Deficiency)": {
    summary: "The spectrum of ocular disease from vitamin A deficiency, ranging from night blindness and conjunctival dryness with Bitot's spots to sight-destroying corneal melting (keratomalacia). It is a leading cause of preventable childhood blindness worldwide.",
    facts: [
      "Night blindness is the earliest symptom; keratomalacia is a blinding emergency needing urgent vitamin A.",
      "Bitot's spots (foamy conjunctival patches) are a classic sign of deficiency.",
      "A nutritional/systemic disease — treatment is vitamin A replacement and addressing the underlying cause (malnutrition, malabsorption)."
    ],
    review: true
  },

  "Giant Fornix Syndrome": {
    summary: "A cause of chronic, relapsing purulent conjunctivitis in elderly patients with a deep (capacious) superior fornix that harbours a coagulated protein/biofilm reservoir. It presents as a recurrent copious mucopurulent discharge that keeps returning after standard treatment.",
    facts: [
      "Suspect it in an older patient with a recurrent, treatment-resistant purulent conjunctivitis.",
      "A deep upper fornix (often with enophthalmos/levator dehiscence) hides the reservoir — evert and sweep the fornix.",
      "Clearing the reservoir, not just antibiotics, is what breaks the relapsing cycle."
    ],
    review: true
  },

  "Blepharochalasis": {
    summary: "A rare condition of recurrent, painless episodes of upper-eyelid swelling that, over time, leave the lid skin thin, lax, wrinkled and sometimes discoloured. It usually begins in adolescence or young adulthood, unlike age-related lid laxity.",
    facts: [
      "The history of recurrent self-limiting lid swelling in a young person distinguishes it from involutional dermatochalasis.",
      "Repeated episodes can stretch the levator and cause ptosis and lacrimal-gland prolapse.",
      "Surgery is best deferred until the episodes have quietened."
    ],
    review: true
  },

  "Eyelid Capillary Hemangioma": {
    summary: "The commonest orbital/periocular tumour of infancy — an infantile haemangioma — appearing in the first weeks as a red, raised ('strawberry') lid lesion that grows then slowly involutes over years. Its importance is the visual risk during the growth phase.",
    facts: [
      "A rapidly growing periocular haemangioma can cause amblyopia by inducing astigmatism, ptosis or occluding the pupil — refract and monitor closely.",
      "Deeper lesions may look bluish rather than red.",
      "Many involute spontaneously, but vision-threatening lesions are treated (e.g. with beta-blockers) during infancy."
    ],
    review: true
  },

  "Stevens-Johnson Syndrome (Ocular)": {
    summary: "The ocular involvement of Stevens-Johnson syndrome / toxic epidermal necrolysis — a severe, usually drug-induced mucocutaneous reaction. Acutely it causes a severe bilateral conjunctivitis with membranes and epithelial loss; late sequelae are cicatrisation, dry eye, trichiasis and corneal scarring.",
    facts: [
      "A systemic emergency — the acute ocular surface must be managed aggressively (and often with amniotic membrane) to limit blinding scarring.",
      "Usually triggered by a drug — identifying and stopping it is critical.",
      "Long-term follow-up is needed because cicatricial complications can progress for years."
    ],
    review: true
  },

  "Trachoma": {
    summary: "A chronic keratoconjunctivitis caused by ocular serotypes of Chlamydia trachomatis, spread in conditions of poverty and poor sanitation. Repeated infection scars the upper tarsal conjunctiva, turning the lashes inward (trichiasis) so they abrade the cornea and eventually blind.",
    facts: [
      "The world's leading infectious cause of blindness — a public-health as much as an individual diagnosis.",
      "Active disease shows follicles/inflammation of the upper tarsus; chronic disease shows scarring, entropion and trichiasis.",
      "Managed on the WHO 'SAFE' strategy (Surgery, Antibiotics, Facial cleanliness, Environmental improvement)."
    ],
    review: true
  },

  "Ophthalmia Neonatorum": {
    summary: "Conjunctivitis in the first month of life, acquired around birth. The cause and timing matter enormously: gonococcal infection is hyperacute and sight-threatening, chlamydial is subacute, and chemical/other causes are milder.",
    facts: [
      "A hyperacute, profusely purulent neonatal conjunctivitis is gonococcal until proven otherwise — a corneal-perforation emergency needing urgent systemic treatment.",
      "Chlamydial disease appears a little later and needs systemic (not just topical) therapy, plus maternal treatment.",
      "Timing of onset and discharge character guide the likely organism while cultures are awaited."
    ],
    review: true
  },

  "Conjunctival Lymphoma": {
    summary: "A lymphoid malignancy of the conjunctiva, usually a low-grade B-cell (MALT) lymphoma in older adults, appearing as a slowly growing, painless, salmon-pink patch in the fornix or bulbar conjunctiva. It is often surprisingly asymptomatic.",
    facts: [
      "A diffuse, mobile 'salmon-pink' conjunctival lesion should be biopsied.",
      "May be localised or a sign of systemic lymphoma, so systemic staging is required.",
      "Usually indolent and treatment-responsive, but needs oncological/haematological assessment."
    ],
    review: true
  },

  "Conjunctival Pyogenic Granuloma": {
    summary: "A benign, rapidly growing, fleshy red vascular nodule (a lobular capillary haemangioma) that arises on the conjunctiva in response to inflammation or injury — classically after a chalazion, surgery or trauma. It bleeds easily and can cause irritation.",
    facts: [
      "A history of a recent chalazion, operation or injury at the site is the usual clue.",
      "Despite the alarming name it is neither infective (pyogenic) nor a true granuloma.",
      "Often settles with topical steroids; a persistent lesion can be excised."
    ],
    review: true
  },

  "Dacryolithiasis": {
    summary: "The formation of a stone (dacryolith) within the lacrimal drainage system, usually the lacrimal sac. It causes intermittent watering and episodes of painful sac swelling that can come and go as the stone shifts, sometimes precipitating acute dacryocystitis.",
    facts: [
      "Suspect it in intermittent epiphora with recurrent, self-resolving sac swelling.",
      "A stone can act as a ball-valve, giving a distended but non-infected sac between episodes.",
      "Definitive treatment usually involves surgical drainage (dacryocystorhinostomy) to remove the stone and relieve obstruction."
    ],
    review: true
  },

  /* ═══ Lens (Session 10j — completing all conditions) ═══ */

  "Traumatic Cataract": {
    summary: "Lens opacity following blunt or penetrating ocular trauma, sometimes appearing immediately and sometimes months to years later. It can take a classic rosette (flower-shaped) form and may be accompanied by lens subluxation or capsule rupture.",
    facts: [
      "Always assess the whole eye — associated angle recession, retinal damage and raised pressure are common.",
      "A ruptured capsule can cause rapid lens swelling and lens-induced inflammation or glaucoma.",
      "Timing of surgery depends on the cataract, capsule integrity and coexisting injuries."
    ],
    review: true
  },

  "Congenital Cataract": {
    summary: "A lens opacity present at or shortly after birth, which may be unilateral or bilateral. Because it can prevent normal visual development, it is a leading treatable cause of childhood blindness and demands prompt recognition.",
    facts: [
      "Leukocoria or an absent red reflex in an infant needs urgent referral — retinoblastoma must also be excluded.",
      "Visually significant cataract needs early surgery to prevent deprivation amblyopia.",
      "Bilateral cases warrant a work-up for metabolic, infective (TORCH) and genetic causes."
    ],
    review: true
  },

  "Drug-induced Cataract (Steroid)": {
    summary: "A posterior subcapsular cataract caused by corticosteroid exposure — topical, inhaled, or systemic. It sits in the visual axis, so it disproportionately affects near vision and vision in bright light, and can develop relatively quickly.",
    facts: [
      "Ask specifically about steroids in every form, including inhalers and skin creams.",
      "The posterior subcapsular location explains near-vision and glare complaints out of proportion to distance acuity.",
      "Risk relates to dose and duration; the cataract does not reverse when the steroid stops."
    ],
    review: true
  },

  "Posterior Capsular Opacification (PCO)": {
    summary: "Clouding of the lens capsule left in place after cataract surgery, from residual lens cells proliferating across it. It causes a gradual return of glare and blur months to years after a successful operation — the commonest late 'complication' of cataract surgery.",
    facts: [
      "A patient whose vision was good after cataract surgery and has slowly deteriorated again is the classic story.",
      "Treated quickly and painlessly with a YAG laser capsulotomy.",
      "It is not a 'cataract coming back' — worth reassuring patients about."
    ],
    review: true
  },

  "Lens Subluxation / Dislocation": {
    summary: "Partial (subluxation) or complete (dislocation) displacement of the lens from its normal position, due to weak or broken zonules from trauma or a systemic connective-tissue disorder. It causes fluctuating vision, marked astigmatism, monocular double vision and sometimes a trembling iris (iridodonesis).",
    facts: [
      "Can precipitate acute glaucoma if the lens blocks the pupil or falls forward — potentially an emergency.",
      "Non-traumatic (especially superotemporal) subluxation should prompt a search for Marfan, homocystinuria or Weill-Marchesani syndrome.",
      "The edge of the displaced lens may be visible across the pupil."
    ],
    review: true
  },

  "Anterior Polar Cataract": {
    summary: "A small, usually congenital opacity at the front centre of the lens, often bilateral and visually insignificant. It is commonly an incidental finding that remains stable through life.",
    facts: [
      "Usually stationary and rarely affects vision, so it is often just monitored.",
      "In children even a small central opacity can occasionally cause amblyopia — check the refraction and vision.",
      "Can be associated with other developmental lens/anterior-segment changes."
    ],
    review: true
  },

  "Phacomorphic Angle Closure": {
    summary: "Acute angle closure caused by an intumescent (swollen) cataractous lens pushing the iris forward and blocking the drainage angle. It presents like acute angle-closure glaucoma — a painful red eye, haloes, blurred vision and a very high pressure — usually in an eye with an advanced cataract.",
    facts: [
      "A sight-threatening emergency — lower the pressure urgently, then definitive treatment is cataract removal.",
      "Suspect it when acute angle closure occurs in an eye with a large, mature lens.",
      "The mechanism is the swollen lens, so removing it addresses the cause."
    ],
    review: true
  },

  "Ectopia Lentis (Marfan)": {
    summary: "Displacement of the lens due to congenitally weak zonules, classically superotemporal in Marfan syndrome. It causes reduced and fluctuating vision, high astigmatism and monocular diplopia, often in a tall young patient with other Marfan features.",
    facts: [
      "Superotemporal lens displacement is characteristic of Marfan (inferonasal suggests homocystinuria).",
      "A systemic diagnosis with major implications — Marfan carries aortic-root risk needing cardiology.",
      "Refraction through the phakic or aphakic portion, and specialist lens surgery, are management options."
    ],
    review: true
  },

  "Posterior Polar Cataract": {
    summary: "A well-demarcated opacity at the back centre of the lens, often congenital and sometimes with a fragile or absent posterior capsule. Its central position affects vision more than its size suggests, and it carries a higher surgical risk of capsule rupture.",
    facts: [
      "Positioned in the visual axis, so it causes glare and blur relatively early.",
      "The posterior capsule is often weak or dehiscent — a key surgical caution.",
      "Frequently bilateral and may be inherited."
    ],
    review: true
  },

  "Microspherophakia": {
    summary: "A congenitally small, spherical lens with a steeper curvature, causing high (lenticular) myopia. The abnormal shape and lax zonules predispose to lens dislocation and to pupillary-block angle closure.",
    facts: [
      "Suspect it with unexplained high myopia and a visibly small, round lens with a wide zonular gap.",
      "Associated with Weill-Marchesani syndrome (and sometimes other systemic conditions).",
      "Pupillary-block glaucoma is a risk, and miotics can paradoxically worsen it."
    ],
    review: true
  },

  /* ═══ Refractive (Session 10j) ═══ */

  "Myopia": {
    summary: "Short-sightedness — the eye is too long (or too powerful) for its focal length, so distant objects focus in front of the retina and look blurred while near vision is clear. It usually begins in childhood/adolescence and can progress.",
    facts: [
      "Corrected with concave (minus) lenses, contact lenses or refractive surgery.",
      "High myopia carries increased lifetime risk of retinal detachment, myopic maculopathy and glaucoma — worth a dilated check.",
      "Childhood progression can sometimes be slowed with specific optical/pharmacological strategies."
    ],
    review: true
  },

  "Hyperopia": {
    summary: "Long-sightedness — the eye is too short (or too weak), so light focuses behind the retina. Younger patients can compensate by accommodating, but this causes eye strain and, with age, increasing blur for near and then distance.",
    facts: [
      "Corrected with convex (plus) lenses; symptoms often emerge as accommodation weakens with age.",
      "Uncorrected hyperopia in children can drive accommodative esotropia and amblyopia.",
      "Short, hyperopic eyes are anatomically predisposed to angle-closure glaucoma."
    ],
    review: true
  },

  "Astigmatism": {
    summary: "A refractive error in which the eye's optics are not perfectly spherical (usually the cornea), so light focuses at two different points and images are blurred or distorted at all distances. It commonly coexists with myopia or hyperopia.",
    facts: [
      "Corrected with cylindrical (toric) lenses aligned to the astigmatic axis.",
      "A sudden increase or irregular astigmatism should prompt assessment for keratoconus or other corneal disease.",
      "Regular astigmatism is optical; irregular astigmatism (from corneal disease/scarring) needs different management."
    ],
    review: true
  },

  "Presbyopia": {
    summary: "The age-related loss of the lens's ability to change shape and focus for near, becoming noticeable in the mid-forties. It causes gradually worsening difficulty with reading and close work, relieved by holding things further away or by reading correction.",
    facts: [
      "A universal, normal ageing change — not a disease.",
      "Managed with reading glasses, bifocals/varifocals, multifocal contact lenses or lens-based surgery.",
      "Its onset can unmask previously latent hyperopia."
    ],
    review: true
  },

  "Anisometropia": {
    summary: "A significant difference in refractive error between the two eyes. It can cause difficulty fusing the two images (from unequal image size), eye strain, and — importantly in children — amblyopia in the more blurred eye.",
    facts: [
      "In children it is a leading cause of amblyopia and must be corrected early.",
      "Large differences can cause troublesome image-size disparity (aniseikonia) with spectacles; contact lenses often help.",
      "Detected on a routine refraction comparing the two eyes."
    ],
    review: true
  },

  "Anisometropic Refractive Error": {
    summary: "A meaningful mismatch in the spectacle prescription between the eyes, producing unequal focus and often unequal image size. Symptoms include asthenopia, difficulty with binocular vision, and — in the young — amblyopia risk.",
    facts: [
      "Correct early in childhood to protect binocular development and prevent amblyopia.",
      "Contact lenses reduce the image-size disparity that spectacles can create.",
      "Adults may tolerate a partial correction better than a full one initially."
    ],
    review: true
  },

  "Pseudomyopia (Accommodative Spasm)": {
    summary: "A functional, reversible over-activity of accommodation that mimics myopia, causing intermittent distance blur, eye strain and headaches — often in young people doing prolonged near work. The 'myopia' fluctuates and relaxes with cycloplegia.",
    facts: [
      "A cycloplegic refraction reveals the true (usually much smaller) refractive error — the key diagnostic step.",
      "Associated with intense sustained near work and sometimes stress.",
      "Management addresses near-work habits and any genuine underlying error, not a full minus correction."
    ],
    review: true
  },

  "Post-Refractive-Surgery Ectasia": {
    summary: "Progressive corneal thinning and steepening (like keratoconus) that develops after laser refractive surgery, usually LASIK, from a biomechanically weakened cornea. It causes increasing, unstable myopic astigmatism and blur months to years after surgery.",
    facts: [
      "Suspect it with worsening, irregular astigmatism and topographic steepening after previous refractive surgery.",
      "Risk factors include thin residual stromal beds and unrecognised pre-operative forme-fruste keratoconus.",
      "Corneal cross-linking can stabilise it; specialist contact lenses restore vision."
    ],
    review: true
  },

  /* ═══ Glaucoma (Session 10j) ═══ */

  "Normal Tension Glaucoma (NTG)": {
    summary: "Glaucomatous optic-nerve damage and field loss occurring despite intraocular pressures that stay within the statistically 'normal' range. It is painless and progressive, and highlights that glaucoma is an optic neuropathy, not simply a pressure disease.",
    facts: [
      "Diagnosis rests on characteristic disc and field changes with pressures never measured as high — a diurnal pressure curve helps.",
      "Disc haemorrhages and vascular risk factors (low blood pressure, migraine, sleep apnoea) are relevant.",
      "Lowering pressure still slows progression, even from a 'normal' baseline."
    ],
    review: true
  },

  "Glaucoma Suspect / Ocular Hypertension": {
    summary: "A person with a risk factor for glaucoma — raised intraocular pressure, a suspicious optic disc, or a borderline field — but without definite glaucomatous damage yet. The task is to weigh risk and monitor rather than over-treat.",
    facts: [
      "Not everyone with raised pressure develops glaucoma; central corneal thickness affects both risk and pressure readings.",
      "Baseline disc imaging and fields allow progression to be detected over time.",
      "Treatment is offered based on overall risk, not the pressure number alone."
    ],
    review: true
  },

  "Pigmentary Glaucoma": {
    summary: "A secondary open-angle glaucoma in which pigment shed from the back of the iris clogs the drainage meshwork, raising pressure. It typically affects young myopic men and can cause pressure spikes after exercise or pupil dilation.",
    facts: [
      "Look for the triad: a mid-peripheral iris transillumination pattern, pigment on the corneal endothelium (Krukenberg spindle) and a heavily pigmented angle.",
      "Exercise or dilation can release a shower of pigment and spike the pressure.",
      "Pigment dispersion may lessen with age as the process 'burns out'."
    ],
    review: true
  },

  "Pseudoexfoliation Glaucoma": {
    summary: "A secondary open-angle glaucoma caused by a systemic fibrillar material that deposits on the lens, pupil margin and drainage angle, obstructing outflow. It tends to affect older patients, is often asymmetric, and can run higher and more resistant pressures than primary open-angle glaucoma.",
    facts: [
      "Look for greyish-white flakes on the anterior lens capsule (classically a target pattern) and at the pupil margin.",
      "Associated with weak zonules — a warning of higher cataract-surgery risk (lens dislocation).",
      "A systemic condition also linked to cardiovascular and other associations."
    ],
    review: true
  },

  "Neovascular Glaucoma": {
    summary: "An aggressive secondary glaucoma in which new vessels grow on the iris and drainage angle (in response to retinal ischaemia), scarring the angle shut. It presents with a painful red eye, very high pressure and reduced vision, usually after a vein occlusion, diabetic retinopathy or ocular ischaemia.",
    facts: [
      "A sight-threatening emergency — find and treat the underlying retinal ischaemia (laser/anti-VEGF) as well as the pressure.",
      "New vessels on the iris (rubeosis) are the warning sign before the angle closes.",
      "Often difficult to control and can lead to a blind, painful eye if neglected."
    ],
    review: true
  },

  "Steroid-Induced Glaucoma": {
    summary: "A rise in intraocular pressure caused by corticosteroid exposure (topical, periocular, inhaled or systemic) reducing outflow, in susceptible 'steroid responders'. It is usually open-angle and painless, so it can silently damage the nerve if pressure is not checked.",
    facts: [
      "Anyone on ocular or systemic steroids should have their pressure monitored.",
      "Often reverses when the steroid is stopped, but chronic exposure can cause permanent damage.",
      "Ask about all steroid routes, including skin creams and inhalers."
    ],
    review: true
  },

  "Angle Recession Glaucoma": {
    summary: "A late secondary open-angle glaucoma developing after blunt ocular trauma tore the ciliary body, leaving a recessed angle and damaged outflow. It can appear years after the injury, is often unilateral, and is easily missed unless the trauma history is sought.",
    facts: [
      "Gonioscopy shows a widened, torn ciliary-body band — the footprint of old trauma.",
      "The glaucoma can present many years after the original injury.",
      "A unilateral glaucoma should always prompt a question about past eye trauma."
    ],
    review: true
  },

  "Juvenile Open Angle Glaucoma": {
    summary: "An early-onset primary open-angle glaucoma presenting in older children and young adults, with an open angle but often high pressures and rapid nerve damage. It is frequently inherited and can be aggressive.",
    facts: [
      "Consider it in a young person with unexplained high pressure or a suspicious disc; family history is common.",
      "Pressures can be very high and the course more aggressive than adult-onset disease.",
      "Often needs surgical rather than purely medical management."
    ],
    review: true
  },

  "Neovascular Glaucoma (Diabetic)": {
    summary: "Neovascular glaucoma driven specifically by the retinal ischaemia of advanced (proliferative) diabetic retinopathy. Iris and angle new vessels raise the pressure, giving a painful eye with rubeosis in a diabetic patient.",
    facts: [
      "Signals severe posterior-segment ischaemia — treat the retina (panretinal laser / anti-VEGF) as well as the pressure.",
      "Rubeosis iridis is the early warning; the angle closes as the vessels fibrose.",
      "Prevention through good diabetic retinopathy control is far better than treating established disease."
    ],
    review: true
  },

  "Aphakic Glaucoma": {
    summary: "A secondary glaucoma occurring in an eye that has had the lens removed (often after childhood cataract surgery), through several mechanisms including angle changes and inflammation. It can appear years later, so aphakic eyes need lifelong pressure surveillance.",
    facts: [
      "Common after congenital-cataract surgery — these children need long-term monitoring.",
      "Onset can be delayed by years, so vigilance must be sustained.",
      "Mechanisms vary, which affects the choice of treatment."
    ],
    review: true
  },

  "Uveitis-Glaucoma-Hyphema (UGH) Syndrome": {
    summary: "A syndrome caused by an intraocular lens implant chafing adjacent tissue, producing recurrent uveitis, raised pressure and bleeding (hyphema/microhyphema). It presents with intermittent blurring, redness and pressure spikes after cataract surgery.",
    facts: [
      "Suspect it with recurrent post-cataract-surgery inflammation, pressure spikes and transient blood in the eye.",
      "The mechanism is mechanical lens-implant chafe — imaging of the lens position helps.",
      "Definitive treatment may require repositioning or exchanging the implant."
    ],
    review: true
  },

  "Posner-Schlossman Syndrome (Glaucomatocyclitic Crisis)": {
    summary: "Recurrent attacks of markedly raised intraocular pressure with mild anterior-chamber inflammation, typically unilateral in young to middle-aged adults. Attacks cause haloes and mild discomfort with a very high pressure but surprisingly few inflammatory signs.",
    facts: [
      "The striking mismatch — very high pressure with only mild inflammation — is characteristic.",
      "Attacks are self-limiting but recurrent, and repeated episodes can cause glaucomatous damage over time.",
      "An association with cytomegalovirus has been described in some cases."
    ],
    review: true
  },

  "Iridocorneal Endothelial (ICE) Syndrome": {
    summary: "A spectrum of disorders in which abnormal corneal endothelial cells proliferate across the angle and iris, causing angle closure, iris distortion (corectopia, holes) and corneal oedema. It is usually unilateral in middle-aged women.",
    facts: [
      "The combination of secondary angle-closure glaucoma with a distorted, holed iris and corneal oedema is characteristic.",
      "The abnormal 'ICE' membrane contracts, dragging the iris and closing the angle.",
      "Both the glaucoma and the corneal decompensation may need treatment."
    ],
    review: true
  },

  "Malignant Glaucoma (Aqueous Misdirection)": {
    summary: "A rare, dangerous form of angle closure in which aqueous is misdirected posteriorly into/behind the vitreous, pushing the lens-iris diaphragm forward and shallowing the whole anterior chamber despite a patent iridotomy. It often follows intraocular surgery.",
    facts: [
      "A uniformly shallow anterior chamber with high pressure after surgery, despite a patent iridotomy, is the clue.",
      "Standard angle-closure treatments (and miotics) can paradoxically worsen it — management differs.",
      "A sight-threatening emergency needing specialist care."
    ],
    review: true
  },

  "Phacolytic Glaucoma": {
    summary: "An acute secondary glaucoma in which leaked protein from a hypermature (advanced) cataract clogs the drainage meshwork. It presents with a sudden painful red eye, very high pressure and a dense white cataract, usually in an eye with long-neglected vision loss.",
    facts: [
      "Suspect it with acute high pressure in an eye that already had a mature, vision-obscuring cataract.",
      "Definitive treatment is removing the offending lens once the pressure is controlled.",
      "The anterior chamber may show floating white (lens-protein) material."
    ],
    review: true
  },

  "Plateau Iris Syndrome": {
    summary: "An angle-closure mechanism in which the peripheral iris is held forward by an anteriorly positioned ciliary body, so the angle can close despite a patent iridotomy and a reasonably deep central chamber. It causes angle closure, often in younger patients than typical primary angle closure.",
    facts: [
      "Angle closure that persists after a patent laser iridotomy points to a plateau-iris configuration.",
      "The central chamber can look relatively deep while the peripheral angle is dangerously narrow.",
      "Often managed with laser iridoplasty rather than iridotomy alone."
    ],
    review: true
  },

  "Primary Congenital Glaucoma": {
    summary: "Glaucoma present from birth or early infancy due to abnormal development of the drainage angle. It classically presents with the triad of watering, light sensitivity and blepharospasm, plus an enlarging, hazy cornea (buphthalmos) as the soft infant eye stretches.",
    facts: [
      "Tearing, photophobia and an enlarging cloudy cornea in an infant is a red flag needing urgent specialist care.",
      "The infant eye enlarges under pressure (buphthalmos), unlike the adult eye.",
      "Primarily a surgical disease — early treatment is essential to save vision."
    ],
    review: true
  },

  "Ghost Cell Glaucoma": {
    summary: "A secondary open-angle glaucoma in which degenerated ('ghost') red blood cells from an old vitreous haemorrhage pass forward and obstruct the drainage meshwork. It causes raised pressure weeks after a vitreous bleed, often with khaki-coloured cells visible in the anterior chamber.",
    facts: [
      "Occurs a few weeks after a vitreous haemorrhage, as rigid ghost cells reach the angle.",
      "Tan/khaki cells in the anterior chamber (and layered in the angle) are characteristic.",
      "Usually settles as the cells clear, but the pressure may need controlling meanwhile."
    ],
    review: true
  },

  "Schwartz-Matsuo Syndrome": {
    summary: "A rare secondary open-angle glaucoma associated with a chronic rhegmatogenous retinal detachment, in which photoreceptor outer segments pass forward and block the drainage meshwork. It causes raised pressure with mild anterior-chamber cells in an eye with a detachment.",
    facts: [
      "Raised pressure with a chronic retinal detachment and mild anterior-chamber activity is the clue.",
      "Repairing the retinal detachment typically resolves the glaucoma.",
      "The 'cells' are shed photoreceptor material, not true inflammation."
    ],
    review: true
  },

  /* ═══ Retina (curated) — Session 10j ═══ */

  "Central Serous Chorioretinopathy": {
    summary: "A serous (fluid) detachment of the neurosensory retina at the macula from focal leakage at the retinal pigment epithelium, typically in stressed, 'type A' middle-aged men. It causes a fairly sudden central blur, a dark or dim central patch, micropsia and reduced colour saturation in one eye.",
    facts: [
      "Ask about corticosteroids (any route) and stress — both are strongly associated.",
      "The acute form usually resolves spontaneously over a few months with good vision.",
      "OCT shows the subretinal fluid; recurrent or chronic disease can leave lasting deficit."
    ],
    review: true
  },

  "Macular Hole": {
    summary: "A full-thickness defect at the centre of the macula, usually from vitreous traction in older adults. It causes central blur, distortion and a central grey spot, with reduced acuity that depends on the hole's size and duration.",
    facts: [
      "Central metamorphopsia and a positive Watzke-Allen sign (a break in a slit beam) are suggestive.",
      "OCT confirms and stages it and guides surgical timing.",
      "Surgery (vitrectomy with gas) closes most holes, with better results the earlier it is done."
    ],
    review: true
  },

  "Epiretinal Membrane (ERM)": {
    summary: "A sheet of fibrocellular tissue that grows on the macular surface and contracts, wrinkling the retina ('macular pucker'). It causes gradual central blur and distortion, ranging from a symptomless cellophane sheen to marked visual loss.",
    facts: [
      "Often idiopathic and age-related, but can follow retinal tears, surgery or inflammation.",
      "OCT shows the membrane and the degree of retinal wrinkling/thickening.",
      "Surgical peeling helps when distortion or vision loss is significant."
    ],
    review: true
  },

  "Cystoid Macular Edema (CME)": {
    summary: "Fluid-filled cystic spaces in the central macula, most often after cataract surgery (Irvine-Gass), or from diabetes, vein occlusion or uveitis. It causes blurred and distorted central vision, classically a few weeks after otherwise-successful cataract surgery.",
    facts: [
      "A common cause of disappointing vision after cataract surgery — think of it when acuity dips at 4-6 weeks.",
      "OCT shows the characteristic petaloid cystic spaces at the fovea.",
      "Treat the cause; post-surgical CME often responds to topical anti-inflammatory therapy."
    ],
    review: true
  },

  "Macular Edema (General)": {
    summary: "Thickening of the central macula from fluid accumulation, a final common pathway of many retinal diseases (diabetes, vein occlusion, uveitis, post-surgery). It causes central blur and distortion and is a leading cause of vision loss across these conditions.",
    facts: [
      "OCT quantifies the thickening and fluid and is central to monitoring treatment.",
      "Management is directed at the underlying cause as well as the oedema itself.",
      "Persistent oedema can cause permanent photoreceptor damage, so timely treatment matters."
    ],
    review: true
  },

  "Vitreous Hemorrhage": {
    summary: "Bleeding into the vitreous cavity, causing sudden floaters, haze or profound painless vision loss depending on the amount. Common causes are proliferative diabetic retinopathy, a retinal tear/detachment, vein occlusion or trauma.",
    facts: [
      "A dense haemorrhage that obscures the retina mandates urgent ultrasound to exclude a retinal tear/detachment behind it.",
      "New floaters with a bleed should be treated as a possible retinal break until proven otherwise.",
      "Management depends on the cause; many clear spontaneously, others need laser or surgery."
    ],
    review: true
  },

  "Retinitis Pigmentosa": {
    summary: "A group of inherited progressive photoreceptor (rod-then-cone) dystrophies causing night blindness and gradually constricting peripheral fields ('tunnel vision'), with eventual central involvement. The classic fundus shows bone-spicule pigment, attenuated vessels and a waxy pale disc.",
    facts: [
      "Night blindness and progressive peripheral field loss over years is the typical history.",
      "The ERG is reduced/extinguished and helps confirm and monitor it.",
      "Can be isolated or part of a syndrome (e.g. Usher with hearing loss) — genetic and systemic assessment matters."
    ],
    review: true
  },

  "Hypertensive Retinopathy": {
    summary: "Retinal vascular changes from chronic (or acute severe) systemic hypertension — arteriolar narrowing, arteriovenous nicking, flame haemorrhages, cotton-wool spots and, when severe, disc swelling. It is usually asymptomatic but a valuable window on systemic vascular health.",
    facts: [
      "The retinal findings mirror systemic vascular damage — a reason to check and manage blood pressure.",
      "Disc swelling (malignant/accelerated hypertension) is an emergency.",
      "Graded by severity; changes can partly reverse with blood-pressure control."
    ],
    review: true
  },

  "Branch Retinal Vein Occlusion (BRVO)": {
    summary: "Occlusion of a branch of the retinal venous system, typically at an arteriovenous crossing, causing sector haemorrhages and oedema in the drained territory. It presents with painless partial visual field loss or central blur if the macula is involved.",
    facts: [
      "The haemorrhages are confined to one sector, pointing to the occluded branch.",
      "Macular oedema is the main cause of vision loss and is treatable.",
      "Associated with hypertension and vascular risk factors — assess and manage them."
    ],
    review: true
  },

  "Lattice Degeneration": {
    summary: "A common peripheral retinal thinning with characteristic criss-cross ('lattice') lines and overlying vitreous changes. It is usually asymptomatic but predisposes to retinal tears and detachment, especially in myopic eyes.",
    facts: [
      "Often an incidental finding, but it is a recognised risk factor for retinal breaks.",
      "New flashes, floaters or a shadow in someone with lattice warrant prompt dilated examination.",
      "Frequently bilateral and commoner in myopes."
    ],
    review: true
  },

  "Choroidal Nevus": {
    summary: "A common, usually flat, slate-grey pigmented lesion of the choroid — the eye's equivalent of a skin mole. Most are benign and stable, but a minority can transform, so documented surveillance matters.",
    facts: [
      "Reassuring features include being flat, small and having drusen on the surface.",
      "Warning features (thickness, orange pigment, subretinal fluid, symptoms, margin near the disc) raise concern for melanoma.",
      "Photograph and measure it so growth can be detected over time."
    ],
    review: true
  },

  "Choroidal Melanoma": {
    summary: "The commonest primary intraocular malignancy in adults, arising from choroidal melanocytes. It may be asymptomatic or cause blurred vision, field loss, floaters or photopsia, appearing as an elevated pigmented (sometimes amelanotic) choroidal mass, often with orange pigment and subretinal fluid.",
    facts: [
      "A thick pigmented choroidal lesion with orange pigment and subretinal fluid is suspicious and needs urgent ocular-oncology referral.",
      "It can metastasise, characteristically to the liver, so systemic surveillance is part of care.",
      "Ultrasound and imaging distinguish it from a benign nevus and guide treatment."
    ],
    review: true
  },

  "Macular Telangiectasia": {
    summary: "A bilateral disorder of the small parafoveal retinal capillaries (most often 'type 2', in middle age) causing gradual, usually mild central vision loss, blurring and subtle distortion. Early signs are subtle — a loss of retinal transparency and right-angled venules temporal to the fovea.",
    facts: [
      "Subtle bilateral parafoveal changes with a mild central deficit are typical; OCT/angiography help.",
      "Can be complicated by neovascularisation, which threatens more significant vision loss.",
      "Distinct from the unilateral, exudative type 1 (aneurysmal) form."
    ],
    review: true
  },

  "Central Retinal Artery Occlusion (Transient / Amaurosis Fugax)": {
    summary: "A transient, painless loss of vision in one eye — often described as a curtain or shade coming down and then lifting over minutes — from temporary retinal arterial insufficiency, usually embolic from the carotid or heart. It is a warning of impending stroke.",
    facts: [
      "Treat it like a transient ischaemic attack (a retinal TIA) — urgent vascular work-up (carotids, heart, and in older patients giant cell arteritis).",
      "Vision returns fully between episodes, unlike a completed artery occlusion.",
      "Prompt evaluation can prevent a subsequent, permanent stroke or artery occlusion."
    ],
    review: true
  },

  /* ═══ Neuro-Ophthalmic (curated) — Session 10j ═══ */

  "Ischemic Optic Neuropathy (AION)": {
    summary: "Sudden, painless loss of vision (often altitudinal — a horizontal half of the field) from infarction of the front of the optic nerve. The non-arteritic form occurs in patients with vascular risk factors and a small, crowded 'disc at risk'; the arteritic form is due to giant cell arteritis.",
    facts: [
      "Always distinguish arteritic (giant cell arteritis) from non-arteritic — the arteritic form is an emergency threatening the other eye, so check ESR/CRP and symptoms in the over-50s.",
      "An altitudinal field defect with disc swelling and an afferent pupillary defect is typical.",
      "The non-arteritic form is managed by addressing vascular risk factors; there is no proven acute cure."
    ],
    review: true
  },

  "Compressive Optic Neuropathy": {
    summary: "Slowly progressive optic-nerve dysfunction from a compressive lesion (tumour, thyroid eye disease, aneurysm) along its course. It causes gradual painless vision and colour loss with an afferent pupillary defect, and may show optic-disc pallor or swelling and, sometimes, proptosis.",
    facts: [
      "Progressive unexplained optic neuropathy, especially with proptosis or optic-disc shunt vessels, warrants urgent imaging.",
      "Vision can recover after timely decompression — the key reason not to miss it.",
      "Colour vision and the afferent pupillary defect are sensitive early markers."
    ],
    review: true
  },

  "Papilledema": {
    summary: "Swelling of both optic discs specifically due to raised intracranial pressure. Vision is often preserved early, with transient visual obscurations, headache and pulsatile tinnitus; chronic papilloedema threatens the fields and eventually acuity.",
    facts: [
      "By convention 'papilloedema' means disc swelling from raised intracranial pressure — it is bilateral and demands urgent neuroimaging.",
      "Enlarged blind spots and, later, constricted fields are the visual footprint.",
      "Distinguish it from other causes of a swollen disc (pseudopapilloedema, optic neuritis, ischaemia)."
    ],
    review: true
  },

  "Third Cranial Nerve Palsy": {
    summary: "Palsy of the oculomotor nerve, causing a 'down-and-out' eye, ptosis and (if the pupil is involved) a dilated pupil, with double vision. Pupil involvement is the crucial branch point in assessing the cause.",
    facts: [
      "A painful, pupil-involving third-nerve palsy is a posterior communicating artery aneurysm until proven otherwise — an emergency needing urgent imaging.",
      "A pupil-sparing palsy in an older vasculopath is often ischaemic (microvascular).",
      "The ptosis and 'down-and-out' position are characteristic."
    ],
    review: true
  },

  "Sixth Cranial Nerve Palsy": {
    summary: "Palsy of the abducens nerve, weakening the lateral rectus so the eye cannot fully abduct, causing horizontal double vision worse in the direction of the weak muscle and at distance. Its long intracranial course makes it a sensitive but non-specific localiser.",
    facts: [
      "Often microvascular and self-limiting in older vasculopaths, but can be a false-localising sign of raised intracranial pressure.",
      "In children or with other signs, image to exclude a compressive/inflammatory cause.",
      "Horizontal diplopia worst on gaze toward the affected side is typical."
    ],
    review: true
  },

  "Fourth Cranial Nerve Palsy": {
    summary: "Palsy of the trochlear nerve, weakening the superior oblique, causing vertical/torsional double vision that is worse on looking down and toward the nose — so patients struggle reading or on stairs and adopt a compensatory head tilt away from the affected side.",
    facts: [
      "The head tilt (away from the palsy) and a positive Bielschowsky head-tilt test are characteristic.",
      "Commonly congenital (decompensating in adulthood) or from head trauma.",
      "Look at old photographs for a long-standing head tilt suggesting a congenital cause."
    ],
    review: true
  },

  "Internuclear Ophthalmoplegia (INO)": {
    summary: "A disorder of horizontal gaze from a lesion of the medial longitudinal fasciculus in the brainstem, causing failure of adduction of one eye with nystagmus of the abducting fellow eye. It produces horizontal double vision on lateral gaze.",
    facts: [
      "In a young patient, especially if bilateral, it strongly suggests demyelination (multiple sclerosis); in older patients, a brainstem stroke.",
      "Convergence may be preserved, helping localise the lesion.",
      "Warrants neuroimaging to identify the cause."
    ],
    review: true
  },

  "Homonymous Hemianopia": {
    summary: "Loss of the same half of the visual field in both eyes, from a lesion of the retrochiasmal visual pathway (optic tract to occipital cortex). It preserves central acuity but causes people to miss things and bump into objects on the affected side.",
    facts: [
      "A field defect respecting the vertical midline localises behind the chiasm; the more congruous, the more posterior.",
      "An acute hemianopia is usually a stroke and should be managed as such.",
      "Formal perimetry maps it and helps with rehabilitation and driving advice."
    ],
    review: true
  },

  "Bitemporal Hemianopia": {
    summary: "Loss of both temporal (outer) half-fields from compression of the optic chiasm, classically by a pituitary tumour growing upward. Central vision is preserved until late, so the defect can go unnoticed by the patient.",
    facts: [
      "A field defect respecting the vertical midline that affects both temporal fields localises to the chiasm — image the pituitary/sella.",
      "May come with endocrine symptoms or, acutely and painfully, pituitary apoplexy.",
      "Often recovers after decompression if treated before optic atrophy sets in."
    ],
    review: true
  },

  "Quadrantanopia": {
    summary: "Loss of one quarter of the visual field in both eyes, from a lesion of the optic radiations — temporal-lobe lesions give a superior ('pie in the sky') quadrantanopia, parietal lesions an inferior one. Central acuity is preserved.",
    facts: [
      "The quadrant affected helps localise the lesion (temporal vs parietal radiation).",
      "Usually reflects a stroke, tumour or other structural lesion — image accordingly.",
      "Congruity and associated signs refine the localisation."
    ],
    review: true
  },

  "Optic Atrophy": {
    summary: "Pallor of the optic disc reflecting loss of nerve fibres — the final common endpoint of many optic neuropathies (compressive, ischaemic, inflammatory, hereditary, toxic, glaucomatous). It signals established, usually irreversible, damage with reduced acuity, colour vision and an afferent pupillary defect.",
    facts: [
      "Optic atrophy is a sign, not a diagnosis — the task is to find and treat any ongoing/treatable cause.",
      "Reduced colour vision and a relative afferent pupillary defect accompany unilateral cases.",
      "The pattern of pallor and history guide the cause (e.g. temporal pallor in some hereditary/toxic causes)."
    ],
    review: true
  },

  "Cortical Visual Impairment": {
    summary: "Reduced vision from damage to the brain's visual pathways/cortex rather than the eyes, so the eye examination and pupils are often normal. In children it commonly follows hypoxic or developmental brain injury; in adults it follows stroke or trauma.",
    facts: [
      "Normal-looking eyes with markedly reduced or variable visual behaviour point to a cortical cause.",
      "Vision can fluctuate and is often better for familiar or moving/coloured targets, especially in children.",
      "Management is rehabilitative and multidisciplinary."
    ],
    review: true
  },

  "Thyroid Eye Disease": {
    summary: "An autoimmune orbital inflammation associated with thyroid dysfunction (usually Graves'), causing lid retraction, proptosis, restrictive double vision and surface irritation. In its active phase it can threaten sight through corneal exposure or optic-nerve compression at the orbital apex.",
    facts: [
      "Lid retraction and proptosis are the classic signs; asymmetric or unilateral cases still need imaging.",
      "Reduced colour vision or acuity suggests compressive optic neuropathy — a sight-threatening emergency.",
      "Smoking markedly worsens it; disease activity and thyroid status both guide management."
    ],
    review: true
  },

  "Horner Syndrome": {
    summary: "Interruption of the sympathetic supply to the eye, giving the triad of a mild ptosis, a small pupil (miosis) and reduced facial sweating on the same side. The pupils are more unequal in the dark, and the small pupil dilates slowly.",
    facts: [
      "A painful, acute Horner (especially with neck pain) can signal carotid dissection — an emergency.",
      "The lesion can be anywhere along a long sympathetic pathway; associated signs and pharmacological testing help localise it.",
      "A Horner with a lung apex history raises the question of a Pancoast tumour."
    ],
    review: true
  },

  "Migraine with Visual Aura": {
    summary: "A transient, fully reversible visual disturbance — classically a shimmering, expanding zigzag (fortification) or a scintillating scotoma — lasting up to about an hour and often followed by headache. It reflects a spreading wave of cortical activity, affecting both eyes' fields together.",
    facts: [
      "The aura builds and moves over minutes and resolves completely — a key distinction from a fixed vascular field loss.",
      "It is binocular (a hemifield phenomenon), even though patients often perceive it as one eye.",
      "New, atypical or persistent visual symptoms, or a first aura in an older patient, warrant assessment to exclude other causes."
    ],
    review: true
  },

  /* ═══ Anterior / Uveitis (Session 10j) ═══ */

  "Anterior Uveitis (Chronic / Recurrent)": {
    summary: "Anterior-chamber inflammation that is persistent or repeatedly recurrent, sometimes with few symptoms between episodes. Chronic disease risks complications — posterior synechiae, cataract, raised pressure and macular oedema — even when the eye is relatively white.",
    facts: [
      "Recurrent or bilateral disease warrants a systemic work-up for an underlying cause.",
      "Chronic low-grade inflammation can be surprisingly quiet yet still damaging — monitor for complications.",
      "Look for posterior synechiae, band keratopathy and pressure changes over time."
    ],
    review: true
  },

  "Intermediate Uveitis": {
    summary: "Inflammation centred on the vitreous and peripheral retina (the pars plana), with vitreous cells, 'snowballs' and inferior 'snowbanking'. It typically causes floaters and blurred vision with a relatively white, painless eye, often in younger patients.",
    facts: [
      "Floaters and blur with minimal redness or pain are characteristic.",
      "Cystoid macular oedema is the main cause of vision loss and needs monitoring.",
      "Often idiopathic but can be associated with sarcoidosis and multiple sclerosis."
    ],
    review: true
  },

  "Posterior Uveitis": {
    summary: "Inflammation of the choroid and/or retina (chorioretinitis, retinitis), causing floaters, blurred vision and scotomata, usually with a quiet anterior segment. Because the retina and choroid are involved, it can directly and permanently threaten central vision.",
    facts: [
      "The pattern and distribution of lesions guide the (often infective or systemic) cause — imaging and targeted tests are key.",
      "Infective causes (e.g. toxoplasma, viral, tuberculous, syphilitic) must be considered before immunosuppression.",
      "Macular and optic-nerve involvement carry the greatest visual risk."
    ],
    review: true
  },

  "Panuveitis": {
    summary: "Inflammation involving the anterior chamber, vitreous and retina/choroid together — the whole uveal tract. It causes a red, painful, photophobic eye with floaters and marked vision loss, and often reflects a significant systemic or infective disease.",
    facts: [
      "Whole-eye inflammation warrants a thorough systemic and infective work-up (e.g. sarcoid, Behçet, VKH, tuberculosis, syphilis).",
      "Vision is threatened from multiple directions, so treatment is often aggressive.",
      "Exclude infective causes before starting immunosuppression."
    ],
    review: true
  },

  "HLA-B27 Associated Uveitis": {
    summary: "A recurrent, typically unilateral, acute anterior uveitis associated with the HLA-B27 tissue type and the seronegative spondyloarthropathies. Attacks are often sudden and severe, with intense redness, pain, photophobia and sometimes a hypopyon or fibrin.",
    facts: [
      "Ask about back stiffness, joint and bowel symptoms — it links to ankylosing spondylitis, reactive arthritis and inflammatory bowel disease.",
      "Attacks are acute and recurrent, often alternating between eyes over time.",
      "Usually responds well to prompt topical treatment, but recurrences are the rule."
    ],
    review: true
  },

  "Herpetic Anterior Uveitis": {
    summary: "Anterior-chamber inflammation caused by herpes simplex or zoster virus, often with raised intraocular pressure, patchy iris atrophy and sometimes reduced corneal sensation or a history of corneal disease. It is typically unilateral and recurrent.",
    facts: [
      "Uveitis with raised pressure and sectoral iris atrophy strongly suggests a herpetic cause.",
      "Look for associated corneal scarring/dendrites and reduced corneal sensation.",
      "Needs antiviral cover — treating it as a simple uveitis with steroids alone can worsen it."
    ],
    review: true
  },

  "Traumatic Iritis": {
    summary: "Anterior-chamber inflammation following blunt ocular trauma, causing an aching, photophobic eye with tenderness and a small pupil a day or two after the injury. It is a common, usually self-limiting consequence of a knock to the eye.",
    facts: [
      "Examine for other blunt-trauma damage (hyphema, angle recession, commotio, retinal breaks).",
      "Photophobia and pain on accommodation/convergence are typical.",
      "Usually settles with cycloplegia and topical anti-inflammatory treatment."
    ],
    review: true
  },

  "Lens-induced Uveitis": {
    summary: "Inflammation triggered by exposure of the immune system to lens proteins, from a leaking hypermature cataract, a ruptured lens capsule after trauma or retained lens material after surgery. It causes a red, painful eye, sometimes with raised pressure.",
    facts: [
      "Suspect it with uveitis in an eye that has an advanced cataract, recent trauma or recent lens surgery.",
      "Definitive treatment is removing the offending lens material.",
      "Can be mistaken for endophthalmitis, which must be excluded."
    ],
    review: true
  },

  "Hypopyon Uveitis": {
    summary: "Anterior uveitis severe enough to layer white cells as a visible fluid level (hypopyon) in the anterior chamber. It signals intense inflammation and demands a search for a specific cause — notably Behçet disease, HLA-B27 disease, or infection.",
    facts: [
      "A hypopyon is a sign of severe inflammation or infection — endophthalmitis and infective keratitis must be excluded urgently.",
      "A mobile, shifting hypopyon is classically described in Behçet disease.",
      "The underlying cause dictates urgent versus routine management."
    ],
    review: true
  },

  "Endophthalmitis": {
    summary: "A sight-threatening infection of the inside of the eye, most often after intraocular surgery or a penetrating injury, or spread from the bloodstream. It causes rapidly worsening pain, redness, reduced vision and a hypopyon, with intense vitreous inflammation.",
    facts: [
      "An emergency — rapidly increasing pain and vision loss after eye surgery or injury is endophthalmitis until proven otherwise.",
      "Needs urgent sampling and intravitreal antibiotics; delay costs vision.",
      "Endogenous cases point to a systemic source (e.g. bloodstream infection) needing systemic work-up."
    ],
    review: true
  },

  "Fuchs Heterochromic Uveitis": {
    summary: "A chronic, low-grade, usually unilateral anterior uveitis characterised by diffuse stellate keratic precipitates, iris atrophy causing heterochromia (the affected eye often lighter), and few symptoms. Cataract and glaucoma are the main long-term issues.",
    facts: [
      "A quiet chronic uveitis with iris heterochromia and no synechiae is characteristic.",
      "It responds poorly to (and generally does not need) intensive steroid treatment.",
      "Cataract surgery is common but carries a higher risk of intraoperative bleeding (Amsler sign)."
    ],
    review: true
  },

  "Sarcoid Uveitis": {
    summary: "Ocular inflammation caused by sarcoidosis, a multisystem granulomatous disease. It can affect any part of the eye — granulomatous anterior uveitis with 'mutton-fat' precipitates, intermediate uveitis with snowballs, or retinal periphlebitis with 'candle-wax' exudates.",
    facts: [
      "Granulomatous inflammation with mutton-fat keratic precipitates and iris nodules is suggestive.",
      "Look beyond the eye — chest imaging and blood tests support the systemic diagnosis.",
      "Frequently bilateral and chronic, often needing systemic immunosuppression."
    ],
    review: true
  },

  "Toxoplasma Retinochoroiditis": {
    summary: "The commonest cause of infectious posterior uveitis, from the Toxoplasma parasite. A new focus of retinitis (a fuzzy white lesion) typically flares up next to an old pigmented scar, with overlying vitritis giving a 'headlight in the fog' appearance and causing floaters and blur.",
    facts: [
      "A focal retinitis beside a pigmented chorioretinal scar is highly characteristic.",
      "Lesions near the fovea or optic nerve threaten vision and warrant treatment.",
      "Usually a reactivation of congenital disease; can be more severe in the immunocompromised."
    ],
    review: true
  },

  "Sympathetic Ophthalmia": {
    summary: "A rare bilateral granulomatous panuveitis that follows penetrating injury or surgery to one eye, when the immune system attacks uveal antigens in both eyes. The uninjured ('sympathising') eye develops inflammation weeks to months (occasionally years) after the trigger.",
    facts: [
      "Any new inflammation in the fellow eye after a penetrating injury/surgery is sympathetic ophthalmia until proven otherwise.",
      "Early recognition and immunosuppression protect the sympathising eye's vision.",
      "Very early removal of a blind, severely injured eye can prevent it, but this is a difficult judgement."
    ],
    review: true
  },

  "Pars Planitis": {
    summary: "The idiopathic subset of intermediate uveitis, with prominent inferior 'snowbanking' over the pars plana and vitreous 'snowballs'. It typically affects children and young adults with floaters and blurred vision in a white, painless eye.",
    facts: [
      "Snowbanking and snowballs with a quiet anterior segment are the hallmark.",
      "Cystoid macular oedema is the leading cause of vision loss.",
      "A diagnosis of exclusion within intermediate uveitis — consider sarcoid and MS."
    ],
    review: true
  },

  "Posterior Scleritis": {
    summary: "Inflammation of the sclera behind the equator, causing a deep, boring pain (often with pain on eye movement) and variable vision loss. It can produce disc swelling, choroidal folds, exudative retinal detachment and proptosis, and is easily missed.",
    facts: [
      "Deep pain out of proportion to visible signs, with disc swelling or choroidal folds, should raise suspicion — ultrasound (a thickened sclera with fluid) confirms it.",
      "Frequently associated with systemic inflammatory disease.",
      "Can masquerade as other causes of disc swelling or a mass, so imaging matters."
    ],
    review: true
  },

  "Traumatic Hyphema": {
    summary: "Blood in the anterior chamber after blunt or penetrating ocular trauma, seen as a red fluid level or diffuse haze, with reduced vision and often raised pressure. The main dangers are a pressure spike, corneal blood-staining and — most feared — a rebleed a few days later.",
    facts: [
      "Assess and control the intraocular pressure and warn about the rebleed risk over the first several days.",
      "Sickle-cell status matters — even trait raises the risk of pressure complications and influences treatment.",
      "Rest, a shield and avoidance of anticoagulants/NSAIDs are usual; large hyphemas may need surgery."
    ],
    review: true
  },

  "Toxic Anterior Segment Syndrome": {
    summary: "A sterile, acute inflammation of the anterior segment after cataract or other anterior-segment surgery, caused by a non-infectious toxic agent (a contaminant on instruments/solutions). It presents within a day of surgery with blurred vision, diffuse corneal oedema and anterior-chamber reaction — but characteristically little pain.",
    facts: [
      "Very early onset (12-24 h) with limbus-to-limbus corneal oedema and minimal pain distinguishes it from infective endophthalmitis.",
      "Endophthalmitis must still be excluded because the treatment is completely different.",
      "It usually responds to intensive topical steroids; the priority is ruling out infection."
    ],
    review: true
  },

  "Vogt-Koyanagi-Harada Disease": {
    summary: "A bilateral granulomatous panuveitis with systemic features (headache, meningism, hearing changes, and later skin/hair depigmentation), thought to be an autoimmune attack on melanocytes. It classically causes bilateral serous retinal detachments and marked vision loss.",
    facts: [
      "Bilateral panuveitis with exudative retinal detachments and meningeal/auditory symptoms is characteristic.",
      "Early, aggressive and sustained immunosuppression improves the visual outcome.",
      "Later 'sunset-glow' fundus and poliosis/vitiligo reflect melanocyte loss."
    ],
    review: true
  },

  "Behcet Disease (Ocular)": {
    summary: "The ocular manifestation of Behçet disease, a systemic vasculitis, typically an explosive recurrent panuveitis with occlusive retinal vasculitis and sometimes a shifting hypopyon. Repeated attacks cause cumulative, sight-threatening damage.",
    facts: [
      "Ask about recurrent oral and genital ulcers and skin lesions — the systemic clues.",
      "Occlusive retinal vasculitis is what makes the ocular disease so damaging; prompt systemic immunosuppression is key.",
      "Attacks can be recurrent and severe, so early aggressive control matters."
    ],
    review: true
  },

  "Ocular Toxocariasis": {
    summary: "Eye disease from the larvae of the dog/cat roundworm Toxocara, usually in children, producing a granuloma at the posterior pole or periphery, or a chronic endophthalmitis-like picture. It typically causes unilateral vision loss, a squint or leukocoria.",
    facts: [
      "Leukocoria or a white retinal granuloma in a child must be distinguished from retinoblastoma and Coats disease.",
      "Usually unilateral and linked to a history of contact with puppies or soil (pica).",
      "Tractional complications rather than the live larva often threaten vision."
    ],
    review: true
  },

  "Aniridia": {
    summary: "A congenital, usually bilateral, near-total absence of the iris (a rudimentary stump remains), part of a pan-ocular developmental disorder. It causes glare, photophobia and reduced vision from associated foveal hypoplasia and nystagmus, and carries lifelong risks of glaucoma, cataract and corneal surface failure.",
    facts: [
      "A systemic and genetic diagnosis — sporadic aniridia in a child mandates screening for Wilms tumour (WAGR / PAX6).",
      "Foveal hypoplasia and nystagmus limit vision, not just the missing iris.",
      "Lifelong surveillance for glaucoma, cataract and limbal stem-cell failure is needed."
    ],
    review: true
  },

  "Juvenile Idiopathic Arthritis (JIA) Uveitis": {
    summary: "A chronic, typically bilateral, non-granulomatous anterior uveitis complicating juvenile idiopathic arthritis. It is notoriously silent — the eye stays white and the child asymptomatic — so it is detected by screening, yet it can cause severe complications if missed.",
    facts: [
      "The eye is white and painless despite active inflammation — regular slit-lamp screening of at-risk children is essential.",
      "Highest risk in young girls with oligoarticular, ANA-positive disease.",
      "Untreated it causes band keratopathy, cataract, glaucoma and vision loss."
    ],
    review: true
  },

  "Tubulointerstitial Nephritis & Uveitis (TINU)": {
    summary: "A syndrome combining acute tubulointerstitial nephritis with (usually bilateral) anterior uveitis, most often in adolescents and young women. The uveitis can precede, accompany or follow the kidney disease and may recur.",
    facts: [
      "Consider it in a young patient with bilateral anterior uveitis — check renal function and urinalysis.",
      "The kidney and eye disease may not appear at the same time, so keep the link in mind.",
      "The uveitis can be recurrent or chronic even after the nephritis settles."
    ],
    review: true
  },

  "Syphilitic Uveitis": {
    summary: "Ocular inflammation from syphilis — 'the great masquerader' — which can mimic almost any uveitis pattern (anterior, posterior with placoid lesions, panuveitis, optic neuritis). It is an important, treatable and often bilateral cause that must be actively excluded.",
    facts: [
      "Because it imitates so many patterns, syphilis serology is part of the routine uveitis work-up.",
      "It is treatable with appropriate antibiotics, and neurosyphilis must be considered/tested.",
      "A public-health diagnosis — partner notification and screening for co-infection (including HIV) apply."
    ],
    review: true
  },

  /* ═══ Binocular Vision (Session 10j) ═══ */

  "Convergence Insufficiency": {
    summary: "A common binocular-vision disorder in which the eyes struggle to turn inward and stay converged for near work, giving a receded near point of convergence. It causes eye strain, headaches, blurred or double vision and words 'swimming' during sustained reading.",
    facts: [
      "A receded near point of convergence and reduced near positive fusional vergence are the key signs.",
      "Symptoms are near-work related and ease with rest or closing one eye.",
      "Responds well to convergence (orthoptic) exercises."
    ],
    review: true
  },

  "Convergence Excess": {
    summary: "A binocular disorder where the eyes over-converge for near, giving a larger inward deviation at near than distance. It causes near eye strain, headaches and intermittent blur or diplopia during close work.",
    facts: [
      "A near esodeviation greater than at distance, often with a high accommodative-convergence relationship, is characteristic.",
      "Reading (plus) additions and vergence therapy are typical management.",
      "Check the refraction — uncorrected hyperopia can drive it."
    ],
    review: true
  },

  "Divergence Insufficiency": {
    summary: "A disorder in which the eyes cannot diverge adequately for distance, giving an esodeviation (and horizontal double vision) that is worse at distance than near. In older adults a similar picture ('sagging eye syndrome') can arise from age-related orbital changes.",
    facts: [
      "Distance horizontal diplopia with a comitant esodeviation worse at distance is the pattern.",
      "A new distance esotropia in an adult should prompt exclusion of a sixth-nerve palsy or neurological cause.",
      "Prism correction often relieves the diplopia."
    ],
    review: true
  },

  "Divergence Excess": {
    summary: "An intermittent outward deviation (exotropia) that is larger at distance than near, often noticed as one eye drifting out when tired, unwell or in bright light (with reflex squinting/eye-closure). It is a form of intermittent exotropia.",
    facts: [
      "A distance exodeviation greater than at near, intermittent and worse with fatigue/bright light, is typical.",
      "Control tends to worsen over time in some patients, which guides the timing of any surgery.",
      "Bright-light squinting of one eye is a classic parental observation."
    ],
    review: true
  },

  "Accommodative Insufficiency": {
    summary: "A reduced ability to focus for near that is out of keeping with the patient's age (i.e. not simple presbyopia). It causes near blur, eye strain and headache with sustained close work, and difficulty sustaining clear focus.",
    facts: [
      "Reduced amplitude of accommodation for the patient's age is the defining finding.",
      "Can be idiopathic or secondary to illness, medications or fatigue — review the context.",
      "Managed with near (plus) correction and accommodative exercises."
    ],
    review: true
  },

  "Accommodative Excess": {
    summary: "Over-activity or spasm of the focusing system, causing variable and often intermittent distance blur, near eye strain and headaches, typically in patients doing intense near work. It can shade into pseudomyopia.",
    facts: [
      "A cycloplegic refraction unmasks the true refractive error and confirms the excess focusing.",
      "Associated with prolonged, stressful near work.",
      "Managed by addressing near-work habits, correcting any genuine error and relaxing accommodation."
    ],
    review: true
  },

  "Accommodative Infacility": {
    summary: "Difficulty changing focus quickly and accurately between distance and near, even when the amplitude of accommodation is adequate. It causes transient blur when shifting gaze (e.g. from board to book), eye strain and reading fatigue.",
    facts: [
      "Slow, sluggish results on accommodative-facility (flipper) testing are the key sign.",
      "Symptoms centre on the transition between distances rather than sustained focus alone.",
      "Improves with accommodative-facility (flipper) training."
    ],
    review: true
  },

  "Fusional Vergence Dysfunction": {
    summary: "Reduced ability to use fusional (vergence) reserves to keep the eyes aligned, despite normal alignment and focusing amplitudes. It causes non-specific asthenopia — eye strain, headaches and intermittent blur/diplopia — with reading and close work.",
    facts: [
      "Reduced fusional vergence ranges with otherwise normal alignment and accommodation are characteristic.",
      "A diagnosis reached after excluding a specific vergence or accommodative disorder.",
      "Vergence (orthoptic) training is the mainstay."
    ],
    review: true
  },

  "Intermittent Exotropia": {
    summary: "The commonest childhood exotropia, in which one eye drifts outward intermittently — typically when tired, unwell, daydreaming or in bright light — while alignment is maintained the rest of the time. Children often close one eye in bright sunlight.",
    facts: [
      "The deviation's frequency and control (how easily fusion is regained) guide management more than its size.",
      "Bright-light monocular eye-closure is a classic sign.",
      "Deteriorating control or a manifest constant deviation may prompt surgery."
    ],
    review: true
  },

  "Esotropia": {
    summary: "A manifest inward turning of an eye (a convergent squint). It has many forms — infantile, accommodative, and those secondary to nerve palsy or poor vision — and in children risks amblyopia and loss of binocular vision if not treated.",
    facts: [
      "In a child, correct any hyperopia, treat amblyopia and then consider surgery for residual deviation.",
      "A new esotropia with diplopia in an adult needs a cause sought (e.g. sixth-nerve palsy).",
      "The age of onset and the near-distance pattern point to the type."
    ],
    review: true
  },

  "Basic Exotropia": {
    summary: "An exotropia (outward eye turn) that is roughly equal at distance and near, as opposed to the divergence-excess or convergence-insufficiency patterns. It may be intermittent or constant and causes cosmetic deviation and, if constant from childhood, loss of binocular vision.",
    facts: [
      "By definition the distance and near deviations are similar in size.",
      "Assess control and stereopsis; intermittent cases can be stable for years.",
      "Surgery is considered for poor control, a large angle or cosmetic/functional concern."
    ],
    review: true
  },

  "Sensory Strabismus": {
    summary: "An eye deviation that develops because poor vision in one eye (from cataract, corneal scar, retinal or optic-nerve disease, or dense amblyopia) removes the drive to keep it aligned. Younger children tend to turn in, older children and adults to turn out.",
    facts: [
      "The squint is a consequence of the poor vision — find and, if possible, treat the underlying sensory cause.",
      "In a child, sensory strabismus should prompt a careful search for a serious cause (including retinoblastoma).",
      "Realigning surgery can be done for the deviation once the cause is addressed."
    ],
    review: true
  },

  "Decompensated Phoria": {
    summary: "A latent eye misalignment (heterophoria) that the fusional system can usually control but which 'breaks down' under fatigue, illness or stress, becoming intermittently manifest. It causes intermittent double vision, eye strain and headaches.",
    facts: [
      "Symptoms fluctuate with tiredness and workload — a clue to a decompensating phoria rather than a fixed tropia.",
      "A previously comfortable phoria may decompensate after illness, a change in glasses or with age.",
      "Prisms, vergence exercises or refractive adjustment can restore comfortable control."
    ],
    review: true
  },

  "Amblyopia (Refractive)": {
    summary: "Reduced vision in an eye that developed while the visual system was maturing, because a significant or unequal refractive error left its retinal image chronically blurred. The eye is structurally normal, and the deficit is potentially reversible if treated early enough.",
    facts: [
      "Correct the refractive error first; then treat with patching or atropine penalisation of the better eye.",
      "Earlier treatment gives better results, though improvement is possible into later childhood.",
      "Anisometropic amblyopia can be subtle because the eyes look straight — screening catches it."
    ],
    review: true
  },

  "Consecutive Exotropia": {
    summary: "An outward eye turn that develops after a previous inward turn (esotropia) — either spontaneously over time or, more often, following strabismus surgery for esotropia. It causes an exodeviation with variable binocular function.",
    facts: [
      "The history of prior esotropia or its surgery defines it.",
      "Management weighs the deviation size, binocular potential and any amblyopia.",
      "Can appear years after the original esotropia was treated."
    ],
    review: true
  },

  "Accommodative Esotropia": {
    summary: "A convergent squint driven by the extra convergence that accompanies focusing effort in an uncorrected hyperopic (long-sighted) child. It typically appears in the toddler/pre-school years and can be fully or partly corrected simply by prescribing glasses.",
    facts: [
      "A full cycloplegic refraction and glasses are the first and often definitive treatment.",
      "A high near deviation relative to distance suggests a high accommodative-convergence component (may need bifocals).",
      "Treat any amblyopia; residual non-accommodative deviation may need surgery."
    ],
    review: true
  },

  "Convergence Paralysis": {
    summary: "A distinct inability to converge the eyes despite normal individual eye movements and adduction, from a lesion affecting the midbrain convergence centre. It causes double vision and blur specifically for near tasks, with normal distance alignment.",
    facts: [
      "Preserved adduction on other testing but absent convergence points to a central (dorsal midbrain) lesion.",
      "Warrants neuroimaging, as it can reflect midbrain pathology.",
      "Distinguished from the far commoner (benign) convergence insufficiency by the complete, central nature of the failure."
    ],
    review: true
  },

  "Vertical Heterophoria": {
    summary: "A latent vertical misalignment of the eyes, controlled most of the time by fusion but capable of causing symptoms when it decompensates. It gives vertical eye strain, headaches, intermittent vertical diplopia and sometimes a subtle head tilt.",
    facts: [
      "Even a small vertical phoria can be disproportionately symptomatic.",
      "A decompensating or new vertical deviation should prompt exclusion of a fourth-nerve palsy or skew.",
      "Small vertical prisms in the glasses often relieve symptoms."
    ],
    review: true
  },

  "Duane Retraction Syndrome": {
    summary: "A congenital eye-movement disorder from abnormal innervation of the lateral rectus, causing limited abduction and/or adduction with retraction of the globe and narrowing of the lid fissure on attempted adduction. It is usually unilateral and often causes a compensatory head turn.",
    facts: [
      "Globe retraction and palpebral-fissure narrowing on adduction are the giveaway signs.",
      "Present from birth (a miswiring, not a nerve palsy) and often associated with a face turn to maintain single vision.",
      "Surgery is reserved for a significant head turn, misalignment in primary gaze or marked up/down-shoots."
    ],
    review: true
  },

  "Brown Syndrome": {
    summary: "A restriction of the superior oblique tendon/trochlea complex that prevents the eye from elevating in adduction (looking up and in). It may be congenital or acquired (e.g. from inflammation or trauma) and causes a downshoot in adduction and sometimes vertical diplopia.",
    facts: [
      "Limited elevation in adduction with a positive forced-duction test distinguishes it from an inferior-oblique palsy.",
      "Acquired cases can be inflammatory (and may fluctuate or resolve) — ask about associated arthritis/trauma.",
      "Surgery is considered for a manifest deviation in primary gaze or an anomalous head posture."
    ],
    review: true
  },

  /* ═══ Cornea (curated) — Session 10j ═══ */

  "Herpes Simplex Keratitis": {
    summary: "Corneal infection by herpes simplex virus, the epithelial form causing a branching (dendritic) ulcer with a painful, red, watering eye and reduced corneal sensation. Recurrent stromal disease can cause scarring and vision loss.",
    facts: [
      "The dendritic ulcer with terminal end-bulbs, staining with fluorescein, is characteristic.",
      "Reduced corneal sensation is a useful clue; the disease is typically unilateral and recurrent.",
      "Avoid unsupervised topical steroids in active epithelial disease — they can worsen it; antivirals are the mainstay."
    ],
    review: true
  },

  "Herpes Zoster Ophthalmicus (Corneal)": {
    summary: "Reactivation of varicella-zoster in the ophthalmic division of the trigeminal nerve, causing a painful vesicular forehead/eyelid rash and a range of corneal problems (pseudodendrites, stromal keratitis, neurotrophic disease). Nose-tip involvement (Hutchinson's sign) predicts eye involvement.",
    facts: [
      "A dermatomal rash respecting the midline with Hutchinson's sign flags likely ocular involvement.",
      "Prompt systemic antiviral treatment reduces ocular complications.",
      "Late neurotrophic keratitis and post-herpetic neuralgia can follow and need ongoing care."
    ],
    review: true
  },

  "Corneal Ulcer": {
    summary: "A defect of the corneal epithelium with underlying stromal inflammation/infiltrate, usually infective. It causes a painful red eye, photophobia, watering and reduced vision, with a visible white corneal opacity that stains with fluorescein.",
    facts: [
      "A central or enlarging ulcer with an infiltrate — especially in a contact-lens wearer — is sight-threatening and needs urgent assessment and scraping.",
      "Identify risk factors (lens wear, trauma, surface disease) that point to the likely organism.",
      "A hypopyon indicates significant intraocular reaction to the infection."
    ],
    review: true
  },

  "Corneal Edema": {
    summary: "Swelling of the cornea from excess fluid, usually because the endothelial pump is failing or overwhelmed (dystrophy, surgery, high pressure, inflammation). It causes blurred vision, haloes and, when severe, painful epithelial blistering.",
    facts: [
      "Morning blur that clears through the day suggests endothelial (e.g. Fuchs) dysfunction.",
      "Find the cause — endothelial disease, a pressure spike, or intraocular inflammation/surgery.",
      "Persistent decompensation may ultimately need endothelial transplantation."
    ],
    review: true
  },

  "Recurrent Corneal Erosion": {
    summary: "Repeated breakdown of the corneal epithelium where it is poorly anchored, often after a prior sharp abrasion or on a background of epithelial basement membrane dystrophy. It causes sudden sharp pain, watering and photophobia, classically on waking or opening the eyes.",
    facts: [
      "Sharp pain on waking, recurring at the site of an old scratch, is the classic history.",
      "Look for map-dot-fingerprint dystrophy in both eyes as a predisposing factor.",
      "Lubrication (especially night-time ointment) is first-line; refractory cases have procedural options."
    ],
    review: true
  },

  "Fuchs Endothelial Dystrophy": {
    summary: "An inherited, progressive loss of corneal endothelial cells with guttata (excrescences on Descemet's membrane), leading to corneal oedema as the pump fails. It causes gradual blurring and glare, characteristically worse in the morning and improving through the day.",
    facts: [
      "Morning blur that improves with the day, plus guttata on examination, is characteristic.",
      "Cataract surgery can tip a borderline cornea into decompensation — a key pre-operative consideration.",
      "Advanced disease is treated with endothelial keratoplasty."
    ],
    review: true
  },

  "Contact Lens Related Keratitis": {
    summary: "Corneal inflammation or infection associated with contact-lens wear, ranging from sterile peripheral infiltrates to sight-threatening microbial keratitis. It causes a painful red eye with discharge and reduced vision, often after overnight wear or poor hygiene.",
    facts: [
      "Any painful red eye in a lens wearer must have microbial keratitis excluded before assuming a sterile cause.",
      "Central location, an epithelial defect over the infiltrate, and significant pain are high-risk features.",
      "Stop lens wear and refer urgently if infection is suspected."
    ],
    review: true
  },

  "Band Keratopathy": {
    summary: "A band of calcium deposition across the exposed (interpalpebral) cornea, typically from chronic ocular inflammation, chronic surface disease or high blood calcium. It causes a horizontal, whitish, often stippled band that can reduce vision and cause irritation.",
    facts: [
      "A band across the cornea in the lid-fissure zone, often with clear 'holes', is characteristic.",
      "Look for a cause — chronic uveitis (including JIA), long-standing eye disease, or systemic hypercalcaemia.",
      "Symptomatic cases can be treated with EDTA chelation of the calcium."
    ],
    review: true
  },

  "Arcus Senilis": {
    summary: "A greyish-white ring of lipid deposition in the peripheral cornea, separated from the limbus by a clear zone. It is an extremely common, benign ageing change that does not affect vision.",
    facts: [
      "In older patients it is a normal finding needing no treatment.",
      "Arcus in someone under about 40 (arcus juvenilis) may warrant a lipid/cardiovascular assessment.",
      "It is peripheral and does not encroach on the visual axis."
    ],
    review: true
  },

  "Corneal Scar": {
    summary: "Permanent corneal opacity from previous injury, infection or inflammation. Its visual effect depends on density and location — a scar over the visual axis causes blur, glare and sometimes irregular astigmatism, while a peripheral scar may be visually silent.",
    facts: [
      "Note the location relative to the visual axis and any induced irregular astigmatism.",
      "The history often reveals the cause (old ulcer, trauma, herpetic disease).",
      "Visually significant central scars may be treated with a rigid contact lens or corneal surgery."
    ],
    review: true
  },

  "Marginal Keratitis": {
    summary: "A hypersensitivity reaction to staphylococcal antigens (usually on a background of blepharitis), producing peripheral corneal infiltrates separated from the limbus by a clear zone. It causes irritation, redness and mild photophobia.",
    facts: [
      "Sterile peripheral infiltrates with a clear zone to the limbus, on a background of lid disease, are characteristic.",
      "It is immune-mediated, not infective — but a true infective ulcer must be excluded.",
      "Treating the underlying blepharitis reduces recurrences."
    ],
    review: true
  },

  "Phlyctenular Keratoconjunctivitis": {
    summary: "A nodular hypersensitivity reaction of the conjunctiva/cornea (a phlyctenule) to microbial antigens — classically staphylococcal or, historically, tuberculous. It causes a localised raised nodule with intense surrounding redness, tearing and photophobia, often in children/young adults.",
    facts: [
      "A small nodule at or near the limbus with a leash of vessels is characteristic.",
      "Associated with blepharitis; where relevant, consider tuberculosis exposure.",
      "Corneal involvement can scar and reduce vision, so it is more than a cosmetic nuisance."
    ],
    review: true
  },

  "Interstitial Keratitis": {
    summary: "Inflammation and vascularisation of the corneal stroma with an intact epithelium and endothelium, usually an immune response to an infection (classically congenital syphilis, also herpes, tuberculosis and others). Active disease causes pain, photophobia and blurred vision; healed disease leaves 'ghost vessels' and scarring.",
    facts: [
      "Deep stromal vascularisation with a quiet surface suggests interstitial keratitis — hunt for the underlying infection.",
      "Old, non-perfused 'ghost vessels' indicate previous (often congenital syphilitic) disease.",
      "Treatment targets the cause plus inflammation control."
    ],
    review: true
  },

  "Neurotrophic Keratitis": {
    summary: "Corneal breakdown due to impaired corneal sensation (from herpetic disease, diabetes, trigeminal damage or surgery), which removes the protective reflexes that keep the surface healthy. It causes a persistent epithelial defect and stromal thinning — often with surprisingly little pain given the severity.",
    facts: [
      "A non-healing epithelial defect with reduced corneal sensation and little pain is the hallmark.",
      "It can progress silently to melting and perforation, so it needs proactive surface protection.",
      "Management focuses on protecting and healing the surface (lubrication, protective measures, specialist therapies)."
    ],
    review: true
  },

  "Bullous Keratopathy": {
    summary: "Chronic corneal oedema with painful epithelial blisters (bullae) that rupture, from end-stage endothelial failure — commonly after complicated cataract surgery (pseudophakic/aphakic) or advanced Fuchs dystrophy. It causes blurred vision and recurrent, sharp surface pain.",
    facts: [
      "Recurrent surface pain from ruptured bullae, on a background of endothelial failure, is characteristic.",
      "Definitive treatment is endothelial (or full-thickness) corneal transplantation.",
      "Bandage lenses and lubrication help symptoms while awaiting or if unsuitable for surgery."
    ],
    review: true
  },

  "Corneal Neovascularization": {
    summary: "Ingrowth of new blood vessels into the normally avascular cornea in response to chronic hypoxia (e.g. contact-lens overwear), inflammation or surface disease. It threatens corneal clarity and, importantly, the success of any future corneal graft.",
    facts: [
      "Find and treat the driver — lens overwear, chronic inflammation or limbal stem-cell failure.",
      "Deep or lipid-laden vascularisation can permanently reduce clarity.",
      "Vascularised corneas are at higher risk of graft rejection, which affects surgical planning."
    ],
    review: true
  },

  "Pellucid Marginal Degeneration": {
    summary: "A peripheral corneal thinning disorder (a cousin of keratoconus) in which the inferior cornea thins in a band, with the cornea protruding above the thinnest point. It causes progressive, high against-the-rule irregular astigmatism and blur that glasses correct poorly.",
    facts: [
      "A classic 'crab-claw' or 'kissing doves' topography pattern is characteristic.",
      "Distinguished from keratoconus by the inferior band of thinning below the point of maximal protrusion.",
      "Managed with specialist contact lenses; surgery is more challenging than for central ectasia."
    ],
    review: true
  },

  "Keratoglobus": {
    summary: "A rare, usually bilateral disorder in which the whole cornea is thinned and globularly protruding from limbus to limbus. It causes high myopia and irregular astigmatism, and the diffusely thin cornea is very vulnerable to rupture from minor trauma.",
    facts: [
      "Generalised (not focal) corneal thinning distinguishes it from keratoconus and pellucid degeneration.",
      "The globally thin cornea is at high risk of perforation — eye protection is important.",
      "Can be congenital or associated with connective-tissue disorders."
    ],
    review: true
  },

  "Salzmann Nodular Degeneration": {
    summary: "A slowly progressive degeneration in which bluish-white or greyish nodules of fibrous tissue form on the superficial cornea, often on a background of chronic surface disease. It causes irritation, foreign-body sensation, glare and blur if the nodules approach the axis.",
    facts: [
      "Raised superficial nodules, often peripheral or mid-peripheral, on a chronically irritated eye are characteristic.",
      "Associated with long-standing ocular-surface disease (dry eye, blepharitis, prior keratitis).",
      "Superficial keratectomy can remove visually or symptomatically significant nodules."
    ],
    review: true
  },

  "Thygeson Superficial Punctate Keratitis": {
    summary: "A chronic, bilateral condition of recurrent tiny raised epithelial lesions on an otherwise white, quiet eye. It causes intermittent foreign-body sensation, watering, photophobia and mild blur, with characteristically long remissions and relapses over years.",
    facts: [
      "A white eye with scattered coarse punctate epithelial lesions and out-of-proportion symptoms is typical.",
      "Notable for its chronic relapsing-remitting course, often over many years.",
      "Responds to lubrication and, in flares, gentle anti-inflammatory measures; the prognosis for vision is good."
    ],
    review: true
  },

  "Superficial Punctate Keratitis": {
    summary: "A non-specific pattern of tiny epithelial defects staining with fluorescein — a sign shared by many surface disorders (dry eye, blepharitis, exposure, toxicity, UV/contact-lens injury). It causes grittiness, mild photophobia and fluctuating vision.",
    facts: [
      "A finding rather than a diagnosis — the distribution of the staining hints at the cause (e.g. inferior in blepharitis, interpalpebral in dry eye, superior in SLK).",
      "Treatment is directed at the underlying surface problem.",
      "Usually reversible once the cause is addressed."
    ],
    review: true
  },

  "Exposure Keratitis": {
    summary: "Corneal surface damage from inadequate lid closure or blinking, so part of the cornea dries out. It arises from facial-nerve palsy, proptosis, ectropion, reduced consciousness or nocturnal lagophthalmos, and causes irritation, redness and, if severe, ulceration.",
    facts: [
      "The damage is typically in the lower third (the exposed zone) — check lid closure and Bell's phenomenon.",
      "Aggressive lubrication and mechanical protection prevent progression to ulceration and scarring.",
      "Address the cause (e.g. the palsy or the proptosis) as well as protecting the surface."
    ],
    review: true
  },

  /* ═══ Surface & Lids (curated) — Session 10j (completes all 334) ═══ */

  "Blepharitis - Posterior (MGD)": {
    summary: "Chronic inflammation of the posterior lid margin from meibomian gland dysfunction, where the oil glands become blocked and their secretions thick and turbid. It destabilises the tear film, causing burning, grittiness, fluctuating vision and recurrent styes/chalazia.",
    facts: [
      "Look for capped, plugged gland orifices and thickened, toothpaste-like expressed secretions.",
      "The leading cause of evaporative dry eye; strongly linked to rosacea.",
      "A control-not-cure condition managed with warm compresses, lid hygiene and gland expression."
    ],
    review: true
  },

  "Demodex Blepharitis": {
    summary: "Lid-margin inflammation associated with Demodex mites living in the lash follicles and glands. It causes itching (especially in the morning), irritation and lash problems, with characteristic cylindrical dandruff (collarettes) cuffing the lash bases.",
    facts: [
      "Cylindrical collarettes at the lash roots are the hallmark sign.",
      "Itching is often prominent; the mites are commoner with age.",
      "Tea-tree-oil-based lid treatments target the mites; standard lid hygiene alone is often insufficient."
    ],
    review: true
  },

  "Vernal Keratoconjunctivitis": {
    summary: "A severe, chronic, seasonally recurrent allergic eye disease of children and young people (often boys in warm climates). It causes intense itching, photophobia, ropey discharge and thick upper-tarsal 'cobblestone' papillae, and can threaten the cornea with shield ulcers.",
    facts: [
      "More severe than ordinary allergic conjunctivitis — corneal involvement (shield ulcer) is sight-threatening.",
      "Giant cobblestone papillae on the upper tarsus and/or limbal Horner-Trantas dots are characteristic.",
      "Often outgrown after puberty, but active disease needs proper anti-inflammatory control."
    ],
    review: true
  },

  "Atopic Keratoconjunctivitis": {
    summary: "A chronic, bilateral allergic surface disease in adults with atopic dermatitis, involving the lids, conjunctiva and cornea. It causes persistent itching, burning, redness and a thickened, scarring conjunctiva, and carries risks of keratoconus, cataract and surface failure.",
    facts: [
      "Occurs on a background of atopic dermatitis, often with eczematous, thickened lids.",
      "Unlike the seasonal vernal form, it is perennial and persists into adulthood.",
      "Chronic disease can cause conjunctival scarring, corneal vascularisation and secondary infection."
    ],
    review: true
  },

  "Pinguecula": {
    summary: "A common, benign yellowish-white deposit of degenerated tissue on the bulbar conjunctiva, usually nasally, related to sun, wind and dust exposure. It is typically asymptomatic but can become inflamed (pingueculitis) and irritated.",
    facts: [
      "It sits on the conjunctiva and does not cross onto the cornea — distinguishing it from a pterygium.",
      "Usually needs only reassurance and lubrication; UV protection slows progression.",
      "When inflamed it can be red and gritty, settling with lubricants or a short anti-inflammatory course."
    ],
    review: true
  },

  "Conjunctival Cyst": {
    summary: "A thin-walled, fluid-filled cyst of the conjunctiva, either developmental or arising after inflammation or surgery. It appears as a clear, dome-shaped swelling that may cause a foreign-body sensation or a cosmetic concern.",
    facts: [
      "A translucent, fluid-filled bleb that transilluminates is typical and benign.",
      "Many are asymptomatic and simply monitored.",
      "Symptomatic or enlarging cysts can be drained or excised."
    ],
    review: true
  },

  "Contact Lens Intolerance": {
    summary: "A progressive inability to wear contact lenses comfortably, from a combination of dryness, hypoxia, deposits, allergy or an ill-fitting lens. It causes end-of-day discomfort, redness, blurring and a shortening tolerable wearing time.",
    facts: [
      "Usually multifactorial — assess the tear film, lens fit, material, hygiene and any giant papillary reaction.",
      "Rule out infective or inflammatory keratitis in any painful red eye before attributing symptoms to intolerance.",
      "Often improved by changing lens type/material, wear schedule and managing dry eye."
    ],
    review: true
  },

  "Angular Blepharitis": {
    summary: "Inflammation concentrated at the outer (and sometimes inner) corners of the eyelids, often from Moraxella or staphylococcal infection. It causes red, macerated, cracked skin at the lid angles with irritation and sometimes an associated conjunctivitis.",
    facts: [
      "The localisation to the lid angles (canthi) is the distinguishing feature.",
      "Moraxella is a classic cause of the macerated angular appearance.",
      "Responds to targeted antibiotic treatment plus lid hygiene."
    ],
    review: true
  },

  "Preseptal Cellulitis": {
    summary: "Infection of the eyelid and periocular soft tissue anterior to the orbital septum, causing a red, swollen, tender lid — but with normal eye movements, normal vision and no proptosis. Distinguishing it from orbital cellulitis is the critical task.",
    facts: [
      "Normal eye movements, vision and pupil, without proptosis, point to preseptal (not orbital) disease.",
      "Any restriction of eye movement, proptosis, or reduced/altered vision means orbital cellulitis — an emergency.",
      "Often follows local skin breaks, styes or sinus/upper-respiratory infection."
    ],
    review: true
  },

  "Dacryocystitis": {
    summary: "Infection of the lacrimal sac, usually behind a blocked nasolacrimal duct, presenting as a painful, red, tender swelling just below the inner canthus with watering and discharge. Pressure over the sac may express pus from the punctum.",
    facts: [
      "The tender swelling is below the medial canthal tendon — a swelling above it suggests something else.",
      "Acute cases need antibiotics; recurrent disease usually needs surgery (dacryocystorhinostomy) to bypass the blockage.",
      "In neonates it can be serious and needs urgent attention."
    ],
    review: true
  },

  "Epiphora (Lacrimal Obstruction)": {
    summary: "Watering of the eye due to impaired tear drainage anywhere along the lacrimal pathway (punctum, canaliculus, sac or nasolacrimal duct). It causes a constantly wet eye with tears spilling onto the cheek and secondary skin irritation.",
    facts: [
      "Distinguish a drainage problem (true overflow) from reflex watering driven by a dry, irritated surface.",
      "Syringing and probing localise the level of obstruction.",
      "Treatment depends on the site — from punctal procedures to dacryocystorhinostomy for duct obstruction."
    ],
    review: true
  },

  "Conjunctival Foreign Body": {
    summary: "A foreign particle lodged on the conjunctiva, commonly under the upper lid, causing a sharp foreign-body sensation, watering and redness that worsen with blinking. Sub-tarsal foreign bodies can leave vertical corneal scratch marks.",
    facts: [
      "Always evert the upper lid — sub-tarsal foreign bodies are easily missed and cause linear corneal abrasions.",
      "Consider a high-velocity mechanism and the possibility of penetration/intraocular foreign body.",
      "Removal usually gives immediate relief; check the cornea afterwards."
    ],
    review: true
  },

  "Exposure Keratopathy (Surface Related)": {
    summary: "Drying and breakdown of the corneal surface because the lids cannot adequately cover and lubricate it (from lagophthalmos, proptosis, ectropion or poor blink). It causes irritation, redness and inferior corneal staining, progressing to ulceration if unchecked.",
    facts: [
      "The damage is typically in the lower exposed zone — assess lid closure and Bell's phenomenon.",
      "Intensive lubrication and mechanical protection (taping, moisture chambers) prevent progression.",
      "Correcting the underlying lid/orbit problem is the definitive step."
    ],
    review: true
  },

  "Lagophthalmos": {
    summary: "Incomplete eyelid closure, so the eye cannot fully shut — from facial-nerve palsy, lid scarring/retraction, proptosis or during sleep (nocturnal). The exposed cornea dries, causing irritation and risking exposure keratopathy and ulceration.",
    facts: [
      "Assess the size of the closure gap and whether Bell's phenomenon protects the cornea.",
      "Nocturnal lagophthalmos is an under-recognised cause of morning irritation.",
      "Protect the surface (lubricants, taping) while addressing the underlying cause."
    ],
    review: true
  },

  "Madarosis": {
    summary: "Loss of eyelashes (and sometimes eyebrow hair), which is a sign rather than a diagnosis. Causes range from chronic blepharitis and trauma/rubbing to lid tumours, systemic disease and dermatological conditions.",
    facts: [
      "Localised lash loss over a lid lesion should raise concern about a lid malignancy (e.g. sebaceous carcinoma).",
      "Diffuse loss may reflect chronic blepharitis or systemic/dermatological disease.",
      "The pattern and associated findings guide the search for a cause."
    ],
    review: true
  },

  "Trichiasis": {
    summary: "Misdirected eyelashes that turn back and rub against the ocular surface, while the lid itself is in a normal position (unlike entropion). It causes a chronic foreign-body sensation, watering, redness and, if persistent, corneal abrasion and scarring.",
    facts: [
      "The lid margin is correctly positioned but individual lashes point inward — distinguishing it from entropion.",
      "Common after chronic lid inflammation and scarring (including trachoma).",
      "Managed by epilation, or more durably by electrolysis/cryotherapy for recurrent lashes."
    ],
    review: true
  },

  "Entropion": {
    summary: "Inward turning of the eyelid margin so the lashes and lid skin rub against the eye. Usually age-related (involutional) in the lower lid, or cicatricial from conjunctival scarring, it causes irritation, watering, redness and risk of corneal damage.",
    facts: [
      "The whole lid margin is rotated inward (unlike trichiasis, where only lashes are misdirected).",
      "Involutional entropion may evert temporarily but recurs; cicatricial entropion reflects underlying scarring disease.",
      "Taping gives temporary relief; surgery provides a lasting correction."
    ],
    review: true
  },

  "Ectropion": {
    summary: "Outward turning (sagging away) of the eyelid margin, usually the lower lid, so it no longer sits against the eye. Commonly age-related, or from facial-nerve palsy or skin scarring, it causes watering, exposure of the conjunctiva, irritation and a chronically sore, red eye.",
    facts: [
      "The everted lid disrupts tear drainage (causing watering) and exposes the surface (causing keratopathy).",
      "Look for the cause — involutional laxity, a facial-nerve palsy, or cicatricial skin shortening.",
      "Lubrication protects the eye; surgery corrects the lid position."
    ],
    review: true
  },

  "Conjunctival Hyperemia (Non-specific)": {
    summary: "Redness of the conjunctiva from dilated surface vessels — a common, non-specific sign shared by countless conditions from mild irritation and dry eye to serious intraocular disease. Its importance lies in the accompanying features that reveal the cause.",
    facts: [
      "Redness alone is non-specific — the pattern, discharge, pain, vision and pupil determine the significance.",
      "A ciliary flush (redness concentrated around the cornea) suggests more serious intraocular disease.",
      "Reduced vision, significant pain, or a fixed/abnormal pupil are red flags needing prompt assessment."
    ],
    review: true
  },

  "Orbital Cellulitis": {
    summary: "Infection of the soft tissues behind the orbital septum, usually spreading from the ethmoid sinuses. It presents with a red, swollen, painful eye plus the danger signs of proptosis, painful and restricted eye movements, and reduced or altered vision.",
    facts: [
      "A sight- and life-threatening emergency — proptosis, restricted painful movements, or reduced vision distinguish it from preseptal cellulitis and mandate urgent admission and imaging.",
      "Complications include abscess formation, optic-nerve compromise and intracranial spread (cavernous sinus thrombosis).",
      "Needs urgent intravenous antibiotics and combined ophthalmology/ENT care."
    ],
    review: true
  },

  /* ═══ Batch 10 — new conditions (Session 10k) ═══ */

  "Choroidal Osteoma": {
    summary: "A rare benign tumour of mature bone within the choroid, typically near the optic disc or macula in young women. It is often asymptomatic but causes gradual blurring, distortion or a scotoma if it involves the macula or is complicated by fluid or choroidal neovascularisation.",
    facts: [
      "A yellow-white, well-defined juxtapapillary/macular lesion; ultrasound shows a highly reflective calcified plaque with shadowing.",
      "Vision is threatened mainly by overlying fluid, atrophy or secondary CNV rather than the mass itself.",
      "Usually unilateral and slowly growing; distinguished from amelanotic melanoma and other choroidal lesions by imaging."
    ],
    review: true
  },

  "Sclerochoroidal Calcification": {
    summary: "Benign deposits of calcium at the level of the sclera/choroid, usually an incidental finding in older adults, appearing as yellow-white sub-retinal placoid lesions in the mid-periphery. Vision is typically unaffected.",
    facts: [
      "Often bilateral and asymptomatic, found on routine examination or imaging.",
      "Most cases are idiopathic, but consider a metabolic cause (abnormal calcium/phosphate, e.g. Bartter/Gitelman) especially when extensive.",
      "Imaging (ultrasound/OCT) helps distinguish it from a choroidal tumour or metastasis."
    ],
    review: true
  },

  "Retinal Cavernous Hemangioma": {
    summary: "A benign vascular hamartoma of the retina — a cluster of thin-walled, grape-like ('cluster of grapes') aneurysmal saccules, often with a plasma-red cell interface. It is usually asymptomatic but can cause floaters or vision loss from vitreous haemorrhage.",
    facts: [
      "The 'cluster of grapes' appearance with fluorescein plasma-erythrocyte layering is characteristic.",
      "Usually sporadic and unilateral, but can be part of a neuro-oculo-cutaneous syndrome — consider skin/CNS lesions.",
      "Generally stable; intervention is reserved for recurrent haemorrhage."
    ],
    review: true
  },

  "Frosted Branch Angiitis": {
    summary: "A dramatic, usually bilateral retinal vasculitis in which the vessels are sheathed by thick white perivascular exudate resembling frost on branches. It causes sudden floaters and vision loss, often after a viral illness or as part of a systemic/infective process.",
    facts: [
      "The striking, widespread white vascular sheathing is the hallmark; it can be primary (often young, post-viral) or secondary.",
      "Work up for infective and inflammatory causes (including CMV in the immunocompromised) before/alongside immunosuppression.",
      "Often responds well to treatment of the cause plus steroids, with good visual recovery in the primary form."
    ],
    review: true
  },

  "Bietti Crystalline Dystrophy": {
    summary: "A rare inherited retinal dystrophy in which glistening yellow-white crystals deposit in the retina (and sometimes cornea), with progressive chorioretinal atrophy. It causes night blindness, reduced central vision and constricting fields, usually starting in early adulthood.",
    facts: [
      "Tiny sparkling retinal crystals with progressive RPE/choroidal atrophy are characteristic.",
      "Autosomal recessive (CYP4V2) — a lipid-metabolism defect; relevant for family counselling.",
      "The ERG declines over time; distinguished from other crystalline retinopathies (drug-induced, oxalosis) by the pattern and genetics."
    ],
    review: true
  },

  /* ═══ Batch 11 — new conditions (Session 10k) ═══ */

  "Iris Melanoma": {
    summary: "A malignant melanocytic tumour of the iris (or ciliary body), usually appearing as an enlarging, variably pigmented, vascularised iris nodule that may distort the pupil or seed pigment into the angle. It is the least aggressive of the uveal melanomas but still carries metastatic risk.",
    facts: [
      "A growing, thick or vascularised pigmented iris lesion — especially with pupil distortion, raised pressure or angle seeding — warrants urgent ocular-oncology referral.",
      "Documented growth is the key feature distinguishing it from a stable iris nevus.",
      "Lower metastatic risk than posterior uveal melanoma, but it still needs oncological surveillance."
    ],
    review: true
  },

  "Optic Disc Melanocytoma": {
    summary: "A benign, densely pigmented (dark brown-black) melanocytic tumour of the optic nerve head, usually an incidental finding. Most cause no symptoms, though a minority produce a mild afferent defect, an enlarged blind spot or subtle field loss.",
    facts: [
      "A jet-black disc lesion that is stable over time is characteristic and benign.",
      "Rare malignant transformation means new growth or significant vision change should be re-evaluated — so document and monitor.",
      "Distinguished from a melanoma by its very dark colour, disc location and stability."
    ],
    review: true
  },

  "Retinal Astrocytic Hamartoma": {
    summary: "A benign glial tumour of the retina, appearing as a whitish, sometimes calcified 'mulberry' lesion, often near the disc. It is usually asymptomatic but is an important clue to systemic disease.",
    facts: [
      "Strongly associated with tuberous sclerosis (and, less so, neurofibromatosis) — its discovery should prompt a systemic evaluation.",
      "The calcified mulberry appearance is characteristic; multiple/bilateral lesions increase the syndromic suspicion.",
      "Usually stable and rarely threatens vision, so most are simply monitored."
    ],
    review: true
  },

  "Optic Disc Coloboma": {
    summary: "A congenital defect of the optic disc from incomplete closure of the embryonic fissure, giving an excavated, enlarged disc. It causes a variable, often superior, field defect and reduced vision, and can be complicated by serous macular detachment.",
    facts: [
      "An enlarged, excavated disc with a corresponding field defect in a young patient suggests a congenital coloboma rather than glaucoma.",
      "Often part of a wider coloboma spectrum (iris, retina, choroid) and can be syndromic (e.g. CHARGE).",
      "Carries a lifelong risk of serous macular detachment, which can reduce central vision."
    ],
    review: true
  },

  "Choroidal Metastasis": {
    summary: "A secondary (metastatic) tumour deposit in the choroid — the commonest intraocular malignancy overall — usually a creamy-yellow placoid lesion with overlying serous fluid. It causes blurred vision, distortion or a field defect, sometimes as the presenting sign of a systemic cancer.",
    facts: [
      "A creamy choroidal lesion with subretinal fluid, especially in someone with a cancer history (commonly breast or lung), should raise strong suspicion.",
      "Can be the first sign of an occult primary — it warrants systemic work-up and oncology referral.",
      "Often multiple or bilateral, which helps distinguish it from a primary choroidal melanoma."
    ],
    review: true
  },

  /* ═══ Lens — common conditions batch (Session 10l) ═══ */

  "Mature Cataract": {
    summary: "An age-related cataract that has progressed to complete opacification, so the lens is uniformly white and the fundus view is lost. Vision is reduced to counting fingers or hand movements, and the red reflex is absent.",
    facts: [
      "A dense white lens with no view of the retina — B-scan ultrasound is used to check the posterior segment before surgery.",
      "The mainstay is cataract surgery; a very mature lens is technically more challenging.",
      "Left too long, it can progress to hypermature/Morgagnian change with lens-induced glaucoma."
    ],
    review: true
  },

  "Hypermature (Morgagnian) Cataract": {
    summary: "An over-ripe cataract in which the cortex has liquefied, sometimes letting the dense nucleus sink within the capsular bag (Morgagnian cataract). It represents long-neglected lens opacity and risks leaking lens protein.",
    facts: [
      "Leaked lens protein can clog the drainage angle and cause phacolytic glaucoma — a painful pressure spike.",
      "The sunken brown nucleus in a bag of milky cortex is the classic Morgagnian appearance.",
      "Surgery is indicated but more complex owing to the weakened capsule and dense nucleus."
    ],
    review: true
  },

  "Intumescent Cataract": {
    summary: "A cataract in which the lens has taken up water and swollen, becoming intumescent. The enlarged lens pushes the iris forward and shallows the anterior chamber, creating a risk of acute angle closure.",
    facts: [
      "The swollen lens can precipitate phacomorphic angle closure — a painful, high-pressure emergency.",
      "The anterior chamber is shallower than expected for the eye — compare with the fellow eye.",
      "Definitive treatment is removing the lens; the pressure is controlled first if the angle has closed."
    ],
    review: true
  },

  "Anterior Subcapsular Cataract": {
    summary: "An opacity just beneath the front lens capsule, often from anterior-segment inflammation, trauma or fibrous metaplasia of lens epithelium. It causes glare and blur, with a plaque-like opacity in the pupillary axis.",
    facts: [
      "Often secondary — look for a cause such as prior uveitis, trauma or atopic disease.",
      "Being axial, it affects vision and glare relatively early.",
      "Distinguished from the commoner posterior subcapsular cataract by its anterior location."
    ],
    review: true
  },

  "Pseudoexfoliation (Lens Deposition)": {
    summary: "Deposition of a greyish-white fibrillar (pseudoexfoliation) material on the anterior lens capsule and pupil margin, part of a systemic condition. It is important less for the lens itself than for the raised glaucoma risk and the weak zonules that complicate cataract surgery.",
    facts: [
      "A classic target/bull's-eye pattern of flaky material on the lens capsule (best seen dilated) is diagnostic.",
      "Signals higher risks of glaucoma and of zonular weakness (lens dislocation) at surgery — plan accordingly.",
      "Frequently asymmetric; associated with systemic vascular conditions."
    ],
    review: true
  },

  "Anterior Lenticonus": {
    summary: "A congenital cone-shaped bulging of the anterior lens surface, giving progressive irregular (often lenticular myopic) astigmatism and blur. It produces a characteristic central 'oil-droplet' reflex on retroillumination.",
    facts: [
      "Bilateral anterior lenticonus is a hallmark of Alport syndrome — check for renal disease and hearing loss.",
      "Refraction is unstable and spectacles correct it poorly as the cone progresses.",
      "Lens surgery is the definitive treatment when vision is significantly affected."
    ],
    review: true
  },

  "Christmas-Tree Cataract": {
    summary: "A cataract with striking polychromatic, needle-like crystalline deposits that glitter red, green and gold in the lens ('Christmas-tree' appearance). It is often mild but can accompany systemic disease.",
    facts: [
      "The iridescent crystals are visually striking on slit-lamp examination.",
      "Associated with myotonic dystrophy and with ageing — consider the systemic context.",
      "Often coexists with other lens opacities; managed as for other visually significant cataract."
    ],
    review: true
  },

  "Diabetic Snowflake Cataract": {
    summary: "A true diabetic cataract — bilateral, rapidly progressing grey-white 'snowflake' cortical opacities in a young person with poorly controlled (often type 1) diabetes. It differs from the commoner acceleration of ordinary age-related cataract in diabetics.",
    facts: [
      "Rapid, bilateral cortical snowflake opacities in a young diabetic are characteristic.",
      "Reflects significant hyperglycaemia — glycaemic control is central.",
      "Can progress quickly, sometimes to a mature cataract over weeks to months."
    ],
    review: true
  },

  "IOL Dislocation": {
    summary: "Displacement of an implanted intraocular lens out of its intended position, from zonular/capsular weakness or trauma, which may occur soon after surgery or years later. It causes blurred or double vision, glare, and the lens edge or an empty pupil may be visible.",
    facts: [
      "Late spontaneous dislocation is commoner in eyes with pseudoexfoliation or prior vitreoretinal surgery.",
      "A fully dislocated lens into the vitreous needs surgical retrieval/repositioning.",
      "Symptoms range from a shift in refraction to marked blur depending on the degree of displacement."
    ],
    review: true
  },

  "Aphakia": {
    summary: "The absence of the crystalline lens, almost always after cataract surgery without a lens implant (or after lens removal/dislocation). Without the lens the eye is very long-sighted and cannot accommodate, needing a strong correction.",
    facts: [
      "Requires a high plus correction — aphakic spectacles, a contact lens, or a secondary intraocular lens.",
      "Aphakic eyes carry increased long-term risks of glaucoma and retinal detachment (especially in children).",
      "Congenital aphakia is rare; the vast majority is surgical."
    ],
    review: true
  },

  /* ═══ Refractive & Binocular — common conditions batch (Session 10m) ═══ */

  "High (Pathological) Myopia": {
    summary: "Severe short-sightedness (typically beyond about -6 dioptres) in an excessively long eye, where the ongoing axial stretching threatens the retina, choroid and optic nerve. Beyond needing a strong correction, it carries a raised lifetime risk of sight-threatening complications.",
    facts: [
      "Warrants periodic dilated examination — higher risks of retinal detachment, myopic maculopathy/CNV and glaucoma.",
      "New floaters, flashes or a field shadow should prompt urgent dilated review for a retinal tear/detachment.",
      "Distinct from ordinary myopia by the degree and the degenerative fundus changes."
    ],
    review: true
  },

  "Aniseikonia": {
    summary: "A perceived difference in the size or shape of the image between the two eyes, usually from unequal refractive error (anisometropia), which makes the images hard to fuse. It causes eye strain, headaches, distorted space perception and difficulty with binocular tasks.",
    facts: [
      "Suspect it when an anisometropic patient is uncomfortable in their 'correct' full spectacle prescription.",
      "Contact lenses reduce the image-size disparity that spectacles create and often resolve symptoms.",
      "Can occur after unilateral cataract surgery or retinal (macular) surgery."
    ],
    review: true
  },

  "Irregular Astigmatism": {
    summary: "Astigmatism in which the corneal (or lenticular) surface is distorted unevenly, so it cannot be corrected with ordinary sphero-cylindrical spectacles. It causes blur, ghosting and glare that glasses improve only partially.",
    facts: [
      "Almost always points to a corneal cause — keratoconus, scarring, ectasia or previous surgery — so examine the cornea and topography.",
      "Rigid gas-permeable or scleral contact lenses are usually needed to restore good vision.",
      "Distinguished from regular astigmatism, which glasses correct well."
    ],
    review: true
  },

  "Infantile (Congenital) Esotropia": {
    summary: "A large, constant inward eye turn appearing in the first months of life, typically with a big angle, cross-fixation and little refractive error. Early treatment matters to give the best chance of some binocular vision.",
    facts: [
      "Large, early-onset esotropia — distinguished from accommodative esotropia (later onset, driven by hyperopia).",
      "Treat any amblyopia first; surgical alignment is usually needed, ideally in early childhood.",
      "Associated features (inferior oblique overaction, DVD, latent nystagmus) commonly emerge over time."
    ],
    review: true
  },

  "Dissociated Vertical Deviation (DVD)": {
    summary: "A slow upward drift of one eye when it is covered or during inattention, which returns when fixation resumes — not obeying the usual laws of ocular movement. It is usually bilateral (often asymmetric) and typically accompanies early-onset (infantile) strabismus.",
    facts: [
      "The hallmark is a slow upward (and often outward/extorted) drift of the non-fixing eye, with no matching downward movement of the other.",
      "Frequently seen alongside infantile esotropia and latent nystagmus.",
      "Surgery is considered when the drift is frequent, large or cosmetically noticeable."
    ],
    review: true
  },

  "Pseudostrabismus": {
    summary: "The false appearance of an eye turn (usually a convergent squint) created by facial features — prominent epicanthal folds, a wide nasal bridge or a narrow interpupillary distance — when the eyes are actually straight. It is a very common reason infants are referred for a 'squint'.",
    facts: [
      "Symmetric corneal light reflexes and a normal cover test confirm the eyes are truly aligned.",
      "It is reassuring and needs no treatment — but a true squint must be excluded, and can coexist.",
      "The apparent turn often lessens as the face grows and the nasal bridge develops."
    ],
    review: true
  },

  /* ═══ Retina — common conditions batch (Session 10n) ═══ */

  "Retinal Arterial Embolus (Hollenhorst Plaque)": {
    summary: "A bright, refractile cholesterol embolus lodged at a retinal arteriolar bifurcation, often found incidentally. It is a visible marker of carotid or cardiac disease and a warning of stroke and vascular risk, even when vision is normal.",
    facts: [
      "Its presence warrants vascular work-up (carotids, heart, risk factors) as for a transient ischaemic attack — a 'retinal TIA'.",
      "May be asymptomatic, or associated with episodes of transient monocular vision loss (amaurosis fugax).",
      "A calcific (dull white) embolus behaves differently and is more likely to cause permanent occlusion."
    ],
    review: true
  },

  "Branch Retinal Artery Occlusion (BRAO)": {
    summary: "Occlusion of a branch retinal artery, usually embolic, causing sudden painless loss of the corresponding sector of vision with whitening of the affected retina. Central acuity is preserved unless the fovea's supply is involved.",
    facts: [
      "Treat as an acute retinal stroke — urgent vascular assessment to find the embolic source and reduce future stroke risk.",
      "In older patients, always consider and exclude giant cell arteritis.",
      "The visual field defect corresponds to the ischaemic sector; an embolus may be visible upstream."
    ],
    review: true
  },

  "Roth Spots": {
    summary: "Retinal haemorrhages with pale (white) centres — a sign rather than a diagnosis, reflecting a systemic condition. They point to causes such as infective endocarditis, leukaemia, severe anaemia, or diabetes.",
    facts: [
      "Finding Roth spots should trigger a systemic search — notably for endocarditis and haematological disease.",
      "The white centre represents fibrin, platelet-fibrin thrombus, or leukaemic cells.",
      "Vision is usually unaffected unless a haemorrhage involves the fovea."
    ],
    review: true
  },

  "Hydroxychloroquine (Plaquenil) Retinopathy": {
    summary: "Toxic damage to the macula from long-term antimalarial (hydroxychloroquine/chloroquine) use, classically producing a 'bull's-eye' maculopathy. Early disease is asymptomatic, which is why structured screening is essential; advanced disease causes irreversible central vision loss.",
    facts: [
      "Risk rises with cumulative dose and duration, renal impairment and concurrent tamoxifen — screen accordingly.",
      "Detected early with sensitive tests (OCT, fields, autofluorescence) before symptoms or the bull's-eye appear.",
      "Stopping the drug is the only intervention; damage already present does not reverse."
    ],
    review: true
  },

  "Congenital Hypertrophy of the RPE (CHRPE)": {
    summary: "A benign, flat, sharply demarcated darkly pigmented patch of the retinal pigment epithelium, usually an incidental finding. Solitary lesions are harmless, but multiple bilateral atypical lesions can be a marker of systemic disease.",
    facts: [
      "Multiple, bilateral, small pisciform ('fish-tail') lesions can signal familial adenomatous polyposis — worth noting the family/bowel history.",
      "A solitary typical CHRPE is benign and simply documented.",
      "Flatness and sharp margins distinguish it from a choroidal naevus or melanoma."
    ],
    review: true
  },

  "Grouped Pigmentation (Bear Tracks)": {
    summary: "A benign congenital pattern of multiple small, grouped, darkly pigmented RPE spots resembling animal footprints ('bear tracks'), usually confined to one sector. It is asymptomatic and needs no treatment.",
    facts: [
      "A characteristic clustered, footprint-like pattern that is stable over life.",
      "Benign and typically an incidental finding — reassurance is all that is required.",
      "Distinguished from CHRPE by the grouped, smaller, multiple morphology."
    ],
    review: true
  },

  "Torpedo Maculopathy": {
    summary: "A rare, benign congenital defect of the retinal pigment epithelium shaped like a torpedo, lying temporal to the fovea with its tip pointing toward it. It is usually asymptomatic and found incidentally.",
    facts: [
      "The characteristic torpedo shape and temporal-to-fovea location are diagnostic.",
      "Usually stable and vision is preserved unless it encroaches on the fovea.",
      "OCT shows the corresponding outer-retinal/RPE changes."
    ],
    review: true
  },

  "Myelinated Nerve Fibres": {
    summary: "Patches of myelin extending onto the retinal nerve-fibre layer (which is normally unmyelinated), seen as white, feathery-edged areas usually adjacent to the optic disc. They are a benign congenital variant.",
    facts: [
      "The feathery leading edge and superficial location that obscures underlying vessels are characteristic.",
      "Usually asymptomatic, though extensive patches can give a corresponding scotoma; rarely associated with myopia/amblyopia when peripapillary and dense.",
      "A stable finding needing no treatment, but worth documenting so it is not mistaken for pathology."
    ],
    review: true
  },

  "Retinal Pigment Epithelial Detachment (PED)": {
    summary: "A separation of the retinal pigment epithelium from the underlying Bruch's membrane by fluid, blood or drusenoid material, seen as a dome-shaped elevation. It causes blurred or distorted central vision and is usually a feature of an underlying macular disease.",
    facts: [
      "Look for the cause — age-related macular degeneration/CNV, central serous chorioretinopathy, or polypoidal choroidal vasculopathy.",
      "OCT characterises the PED (serous, drusenoid, fibrovascular, haemorrhagic), which guides management.",
      "A tear of the RPE can occur, causing sudden vision change."
    ],
    review: true
  },

  "Snail-track Degeneration": {
    summary: "A peripheral retinal degeneration appearing as glistening, frost-like or 'snail-track' white dots on a thinned area of retina, related to lattice degeneration. It is usually asymptomatic but predisposes to retinal holes and detachment.",
    facts: [
      "A risk factor for retinal breaks and detachment, similar to lattice degeneration.",
      "New flashes, floaters or a field shadow in someone with peripheral degeneration warrants urgent dilated review.",
      "Often an incidental finding on peripheral retinal examination."
    ],
    review: true
  },

  "Peripheral Cystoid Degeneration": {
    summary: "A very common, benign age-related change at the extreme peripheral retina (near the ora serrata) in which tiny cystic spaces form. It is asymptomatic and essentially a normal ageing finding.",
    facts: [
      "An almost universal finding with age, seen just behind the ora serrata.",
      "Benign and of little clinical consequence on its own.",
      "Rarely, coalescence can contribute to peripheral (typically benign) retinoschisis."
    ],
    review: true
  },

  /* ═══ Surface & Lids — common conditions batch (Session 10o) ═══ */

  "Dermatochalasis": {
    summary: "Redundant, lax upper- (and sometimes lower-) eyelid skin from age-related loss of elasticity. The overhanging skin can be purely cosmetic or, when it droops over the lashes, obstruct the superior visual field and cause brow ache from compensatory forehead lifting.",
    facts: [
      "Distinguish it from true ptosis — here the lid margin position is normal; it is the skin that hoods the eye.",
      "A documented superior visual-field obstruction supports a functional (rather than cosmetic) indication for surgery.",
      "Often accompanied by brow ptosis, which should be assessed too."
    ],
    review: true
  },

  "Xanthelasma": {
    summary: "Soft, yellowish plaques of lipid-laden cells, typically at the inner (medial) aspect of the upper and lower eyelids, often bilateral and symmetric. They are harmless but can be a marker of abnormal blood lipids.",
    facts: [
      "Check a fasting lipid profile — a substantial proportion of patients (especially younger ones) have dyslipidaemia.",
      "Purely a cosmetic problem for the eye; removal options exist but recurrence is common.",
      "Their presence has been linked to cardiovascular risk independent of lipids."
    ],
    review: true
  },

  "Eyelid Papilloma": {
    summary: "A common benign eyelid growth — either a soft, pedunculated squamous papilloma or a viral wart (verruca). It appears as a fleshy, sometimes finger-like or cauliflower lesion on the lid or margin, occasionally causing irritation.",
    facts: [
      "Benign, but any pigmented, ulcerated, rapidly growing or lash-destroying lesion should be biopsied to exclude malignancy.",
      "Viral (HPV) papillomas can be multiple and are more common in children/young adults.",
      "Simple excision is curative when removal is wanted."
    ],
    review: true
  },

  "Eyelid Epidermoid / Sebaceous Cyst": {
    summary: "A benign, smooth, dome-shaped cyst of the eyelid — an epidermoid (keratin-filled) cyst, or a cyst of Moll (clear, sweat gland) or Zeis (sebaceous). It grows slowly and is usually painless unless it becomes inflamed.",
    facts: [
      "A cyst of Moll is typically translucent; an epidermoid/sebaceous cyst is more opaque and firm.",
      "Benign — excised for comfort or cosmesis; complete removal of the wall prevents recurrence.",
      "Sudden pain, redness and enlargement suggest secondary infection."
    ],
    review: true
  },

  "Distichiasis": {
    summary: "An extra, aberrant row of eyelashes emerging from the meibomian gland orifices along the lid margin. These misdirected lashes can rub the ocular surface, causing irritation, watering and, if chronic, corneal damage.",
    facts: [
      "Distinguished from trichiasis: here a whole extra row arises from the meibomian line, not just misdirected normal lashes.",
      "Can be congenital (sometimes with lymphoedema — lymphoedema-distichiasis syndrome) or acquired from chronic lid inflammation.",
      "Treated by epilation or, for lasting control, ablation of the offending lash follicles."
    ],
    review: true
  },

  "Eyelid Contact Dermatitis": {
    summary: "An eczematous inflammation of the thin eyelid skin from an allergic or irritant reaction — commonly to cosmetics, nail products, eye drops/preservatives or metals. It causes itchy, red, swollen, scaly and sometimes weeping lids.",
    facts: [
      "Itch is prominent, and the eyelids are often affected because hands transfer allergens to this delicate skin.",
      "Identifying and removing the trigger (a careful product/drop history, sometimes patch testing) is the mainstay.",
      "Preservatives in glaucoma or other eye drops are a frequently overlooked cause."
    ],
    review: true
  },

  "Phthiriasis Palpebrarum (Lice)": {
    summary: "Infestation of the eyelashes by the pubic (crab) louse, which grips the lash bases with its claws, laying nits along the shafts. It causes persistent itching and irritation of the lid margins and can mimic blepharitis.",
    facts: [
      "Look closely at the lash bases for translucent lice and cemented nits — easily missed and often misdiagnosed as blepharitis.",
      "Usually indicates close/sexual contact — screen for other sexually transmitted infections and treat contacts.",
      "Treated by mechanically removing lice/nits and smothering them; the lids and contacts both need attention."
    ],
    review: true
  },

  "Congenital Ptosis": {
    summary: "A droopy upper eyelid present from birth, usually from poor development of the levator muscle, most often unilateral. Its importance is the risk to visual development if the lid covers the visual axis.",
    facts: [
      "A lid covering the pupil, or inducing astigmatism, can cause amblyopia — the reason for early assessment and sometimes early surgery.",
      "Children often adopt a chin-up head posture or lift the brow to see under the lid.",
      "Poor levator function distinguishes it from acquired aponeurotic ptosis; check for associated syndromes (e.g. Marcus Gunn jaw-winking)."
    ],
    review: true
  },

  "Symblepharon": {
    summary: "An adhesion between the palpebral (lid) and bulbar (globe) conjunctiva from scarring, which shortens the fornix and can restrict eye movement, disrupt the tear film and pull the lid out of position. It is a sign of a cicatrising process.",
    facts: [
      "Always identify the underlying cause — chemical burn, Stevens-Johnson syndrome, mucous membrane pemphigoid or trachoma — and treat it.",
      "Fornix shortening and restricted movement are the functional consequences.",
      "Surgical release alone tends to re-scar unless the underlying inflammatory disease is controlled."
    ],
    review: true
  },

  "Conjunctival Concretions": {
    summary: "Small, hard, yellowish-white deposits of degenerated epithelial cells and secretions within the tarsal (usually lower) conjunctiva, very common in older adults and in chronic inflammation. They are usually asymptomatic.",
    facts: [
      "Most are incidental and need no treatment.",
      "If a concretion erodes through the surface it can cause a foreign-body sensation, and is then simply removed.",
      "Associated with chronic conjunctival inflammation and ageing."
    ],
    review: true
  },

  "Chemosis (Conjunctival Edema)": {
    summary: "Swelling of the conjunctiva from fluid accumulation, giving a boggy, ballooned, sometimes gelatinous appearance that can bulge over the lid margin. It is a sign of many processes rather than a diagnosis in itself.",
    facts: [
      "Causes span the trivial (allergy, rubbing) to the serious (orbital cellulitis, thyroid eye disease, venous obstruction) — the context decides the urgency.",
      "Marked chemosis with proptosis, pain or restricted movement should prompt urgent assessment for orbital disease.",
      "Treatment is directed at the underlying cause."
    ],
    review: true
  },

  /* ═══ Batch 16 ═══ */

  "Pseudophakia": {
    summary: "The normal state of an eye after cataract surgery in which the natural lens has been replaced by an intraocular lens implant. It is not a disease but a status — vision is usually good, though the implant does not accommodate, so reading correction is typically needed.",
    facts: [
      "A status, not a pathology — but note it, as it changes the differential (e.g. later PCO, dysphotopsia, dislocation or endophthalmitis).",
      "The implant provides a fixed focus; presbyopic correction or a multifocal/EDOF lens addresses near vision.",
      "Examine the implant position and capsule at follow-up; new glare or blur may be posterior capsule opacification."
    ],
    review: true
  },

  /* ═══ Batch 17 ═══ */

  "Computer Vision Syndrome (Digital Eye Strain)": {
    summary: "A cluster of eye and vision symptoms from prolonged screen use — eye strain, headache, tired eyes, intermittent blur and dryness, typically worse toward the end of a screen-heavy day. It is a functional strain, not a structural disease, driven by reduced blink rate, sustained near focus and uncorrected refractive/binocular error.",
    facts: [
      "Reduced blink rate at screens dries the tear film; convergence and accommodation held at near add to the fatigue.",
      "Manage with refractive correction (including a small near add or intermediate lenses), the 20-20-20 rule, blink and lubrication, and ergonomics — not a pathological cause.",
      "Persistent or one-sided symptoms warrant checking for uncorrected error, binocular-vision dysfunction or dry eye disease."
    ],
    review: true
  },
  "Strabismic Amblyopia": {
    summary: "Reduced best-corrected vision in one eye because a manifest squint in early childhood caused the brain to suppress that eye's image. The eye is structurally normal; the deficit is developmental and becomes harder to reverse with age.",
    facts: [
      "Suspect it when reduced acuity accompanies a longstanding eye turn and does not improve with refraction.",
      "Treatment (optical correction, patching/atropine of the better eye, sometimes surgery for the strabismus) is most effective in the sensitive period of visual development.",
      "The underlying strabismus is a separate diagnosis and is coded and managed alongside the amblyopia."
    ],
    review: true
  },
  "Photokeratitis": {
    summary: "An acute, painful inflammation of the corneal surface from ultraviolet exposure — welder's flash, snow glare or sunlamps. Symptoms are typically delayed 6–12 hours after exposure and are usually bilateral: intense pain, photophobia, tearing and foreign-body sensation from diffuse punctate epithelial damage.",
    facts: [
      "The history of UV exposure and the delayed, bilateral onset are the key discriminators from infective keratitis.",
      "It is self-limiting over 24–72 hours; management is supportive — lubrication, cycloplegia for comfort, oral analgesia, and photoprotection.",
      "Take-home message for prevention: appropriate UV-blocking eyewear for welding, high-altitude and snow environments."
    ],
    review: true
  },
  "Vitreous Floaters (Benign)": {
    summary: "Small mobile opacities in the vitreous gel (muscae volitantes) seen as drifting dots or threads, especially against bright backgrounds. Longstanding, stable floaters without flashes or field loss are usually benign and need reassurance rather than treatment.",
    facts: [
      "Benign when chronic and stable; new or suddenly increased floaters — particularly WITH flashes or a shadow/curtain — require a prompt dilated exam to exclude a retinal tear or detachment.",
      "They arise from vitreous syneresis and condensation; most people adapt and stop noticing them.",
      "Rarely, very dense symptomatic floaters are treated (laser vitreolysis or vitrectomy), but the default is watchful reassurance."
    ],
    review: true
  },

  /* ═══ Batch 18 ═══ */

  "Anisometropic Amblyopia": {
    summary: "Reduced best-corrected vision in one eye because a significant difference in refractive error between the two eyes (anisometropia) left one eye chronically defocused during visual development, so the brain favoured the clearer eye. The eye is structurally normal.",
    facts: [
      "Suspect it when one eye reads worse than the other despite full refraction and there is a meaningful spectacle difference between the eyes — often with no visible squint.",
      "Treatment is full-time correction of the anisometropia, then patching/atropine of the better eye if needed, most effective in the sensitive period.",
      "The underlying anisometropia is a separate diagnosis and is corrected first."
    ],
    review: true
  },
  "Uveitic Glaucoma": {
    summary: "A secondary rise in intraocular pressure driven by intraocular inflammation — from trabecular meshwork obstruction by inflammatory cells, trabeculitis, steroid response, or angle closure from synechiae. It complicates uveitis and threatens the optic nerve if the pressure is sustained.",
    facts: [
      "Look for raised IOP together with anterior-chamber cells, flare or keratic precipitates; the pattern can be open-angle or angle-closure.",
      "Management balances controlling the inflammation with lowering pressure; note that steroids used for the uveitis can themselves raise IOP (steroid response).",
      "The underlying uveitis is coded and treated in its own right."
    ],
    review: true
  },
  "Contact Lens Overwear (Corneal Hypoxia)": {
    summary: "Acute corneal distress from wearing contact lenses too long or overnight, starving the cornea of oxygen. It typically presents hours after lens removal with pain, redness, photophobia and tearing from diffuse epithelial damage and stromal oedema.",
    facts: [
      "A history of extended or overnight wear with delayed-onset pain after removal is the giveaway; the epithelium shows diffuse punctate staining.",
      "Manage by stopping lens wear, lubrication and (if needed) prophylaxis; always exclude microbial keratitis, which is the dangerous look-alike.",
      "Chronic hypoxia drives corneal neovascularisation — reinforce lens hygiene, wear time and higher-oxygen (silicone hydrogel) materials."
    ],
    review: true
  },
  "Latent Nystagmus": {
    summary: "A horizontal jerk nystagmus that appears or worsens when one eye is covered and is usually absent with both eyes open. It is strongly linked to infantile esotropia and dissociated vertical deviation, and reflects an early disruption of binocular development.",
    facts: [
      "Because occluding an eye brings it out, measure monocular acuity with a fogging lens rather than a full occluder to avoid under-reading vision.",
      "It rarely needs treatment itself; management is of the associated strabismus and any amblyopia.",
      "Distinguish from manifest (constant) nystagmus, which is present with both eyes open."
    ],
    review: true
  },
  "Optic Disc Drusen": {
    summary: "Calcified hyaline deposits within the optic nerve head that make the disc look elevated and blurred — a common cause of 'pseudopapilledema'. Usually an incidental, benign finding, though it can produce visual-field defects and, rarely, vascular complications.",
    facts: [
      "The key job is to distinguish it from TRUE disc oedema before an intracranial-pressure work-up — B-scan ultrasound, autofluorescence or OCT show the drusen.",
      "Fields can show an enlarged blind spot or nasal/arcuate defects; monitor rather than treat in most cases.",
      "Often bilateral and familial; reassurance with periodic field and nerve monitoring is the usual course."
    ],
    review: true
  },
  "Facial Nerve Palsy (Bell's) — Ocular": {
    summary: "The ocular consequences of a seventh (facial) nerve palsy: the eyelids no longer close fully (lagophthalmos) and blinking is weakened, so the cornea is left exposed. Bell's palsy is the idiopathic, sudden-onset form; the eye is at risk of exposure keratopathy while the palsy persists.",
    facts: [
      "The sight-threatening issue is corneal exposure — check for lagophthalmos, a poor Bell's phenomenon and reduced corneal sensation; protect the eye with copious lubrication, taping or a moisture chamber at night.",
      "A red or painful exposed eye needs prompt review for exposure keratitis or ulceration.",
      "New facial palsy is not automatically 'Bell's' — bilateral palsy, other cranial-nerve signs, a slow onset, ear vesicles (Ramsay Hunt) or systemic features warrant a cause work-up before labelling it idiopathic."
    ],
    review: true
  },
  "Ophthalmoplegic Migraine": {
    summary: "Recurrent headache accompanied by a transient palsy of an ocular motor nerve (most often the third), producing double vision, a droopy lid and limited eye movement around the headache. Now regarded by headache classification as a recurrent painful ophthalmoplegic neuropathy rather than a true migraine.",
    facts: [
      "It is a diagnosis of exclusion — a painful third-nerve palsy, especially with pupil involvement, must be imaged urgently to rule out a posterior communicating artery aneurysm.",
      "The ophthalmoplegia typically follows the headache and recovers over days to weeks, though repeated episodes can leave a residual deficit.",
      "Far rarer than the common mimics (microvascular nerve palsy, compressive lesions); the diagnosis is only reasonable once those are excluded on imaging."
    ],
    review: true
  }

};

/* Lookup helper — returns the info entry for a condition name, or null. */
function getConditionInfo(name) {
  if (!name || typeof CONDITION_INFO === "undefined") return null;
  return Object.prototype.hasOwnProperty.call(CONDITION_INFO, name) ? CONDITION_INFO[name] : null;
}


/* ═══════════════════════════════════════════════════════════════ */
/* DERIVED PROFILE — content for the ~90% of conditions that have    */
/* no hand-authored summary yet.                                     */
/*                                                                  */
/* This is NOT fabricated: it is a faithful, plain-language          */
/* restatement of the condition's OWN definition already in the      */
/* knowledge base — its domain, ICD code, and the required /         */
/* supportive / contradicting findings the deterministic engine      */
/* already scores on. Because it is generated from the same          */
/* structured fields the engine reads, it is inherently consistent   */
/* with the engine (that is the "connect the info to the engine"     */
/* link at the definition level; the live per-patient link is added  */
/* by the advisory panel from the engine's evidence trail).          */
/*                                                                  */
/* It never invents statistics, thresholds, doses, or citations —    */
/* it only rephrases tokens. `prettify` maps a token to a readable   */
/* label (kbPrettyToken at runtime); falls back to de-underscoring.  */
/* Returns { summary, facts[], derived:true, icdStatus }.            */
/* ═══════════════════════════════════════════════════════════════ */
function buildConditionProfile(cond, prettify) {
  if (!cond) return null;
  var pretty = (typeof prettify === "function") ? prettify : function (t) { return String(t).replace(/_/g, " "); };
  function list(arr, cap) {
    if (!arr || !arr.length) return "";
    var out = [];
    for (var i = 0; i < arr.length && i < (cap || 6); i++) out.push(pretty(arr[i]));
    if (arr.length > (cap || 6)) out.push("…");
    return out.join(", ");
  }

  var domain = cond._domain || cond.route || "";
  /* Vowel-aware article for the word that actually follows it. */
  var firstWord = cond.urgent ? "urgent" : (domain || "condition");
  var article = /^[aeiou]/i.test(firstWord) ? "an" : "a";
  var summary = cond.name + " is " + article + " " +
    (cond.urgent ? "urgent " : "") +
    (domain ? (domain + "-related ") : "") +
    "condition in Entopic's knowledge base." +
    (cond.urgent ? " It carries an urgent flag — treat suspected cases as time-critical." : "");

  var facts = [];
  var reqs = list(cond.req, 6);
  if (reqs) facts.push("Recognised when present: " + reqs + ".");
  var sups = list(cond.sup, 6);
  if (sups) facts.push("Findings that support it: " + sups + ".");
  var cons = list(cond.con, 6);
  if (cons) facts.push("Findings that argue against it: " + cons + ".");
  var tests = list(cond.tests, 4);
  if (tests) facts.push("Helpful to confirm: " + tests + ".");
  if (cond.icd) {
    facts.push("ICD-10: " + cond.icd + (cond.icd_label ? " — " + cond.icd_label : "") + ".");
  }

  return {
    summary: summary,
    facts: facts,
    derived: true,
    icdStatus: cond.icd_status || ""
  };
}

/* Resolve the best available content for a condition: hand-authored rich entry
   if one exists, otherwise a derived profile built from the KB definition.
   `findCond` and `prettify` are injected so this stays dependency-free (the
   browser passes findCondition + kbPrettyToken; tests pass their own).        */
function resolveConditionInfo(name, findCond, prettify) {
  var rich = getConditionInfo(name);
  if (rich) return { kind: "authored", summary: rich.summary, facts: rich.facts || [], review: !!rich.review };
  var cond = (typeof findCond === "function") ? findCond(name) : null;
  var prof = buildConditionProfile(cond, prettify);
  if (prof) return { kind: "derived", summary: prof.summary, facts: prof.facts, icdStatus: prof.icdStatus };
  return null;
}

/* Node/UMD export for tooling & tests (browser ignores this). */
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CONDITION_INFO: CONDITION_INFO,
    getConditionInfo: getConditionInfo,
    buildConditionProfile: buildConditionProfile,
    resolveConditionInfo: resolveConditionInfo
  };
}
