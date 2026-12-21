# Clinic expansion — review list (KB 1.19.0, 2026-12-15)

The founder asked for at least double the 394 conditions. This list is every
one of the **424 conditions added**, by subspecialty, with its source. All are
AI-drafted and **NEEDS_CLINICAL_REVIEW**: nothing here is a clinical sign-off.

How they were made:
- Each has a PubMed source whose PMID, title, journal and year were read back
  from PubMed when the entry was written. Some sources are case reports or
  older papers; the "check first" lines name the weakest.
- Each can be recorded from the exam or symptom screens, ranks first on its
  own presentation, and passes the same gates as the rest of the expansion
  (`tests/kb-expansion.test.js`, `tests/kb-clinic-expansion.test.js`).
- No existing condition loses its top-3 place or an urgent alert on its own
  presentation. Five presentations gain a new entry in their top 3 (listed
  under F, M and G below).
- No ICD-10 codes were added. None was guessed.

## Eyelids and tear drainage — 41 conditions (5 urgent)

**Check first:** Eyelid SCC, Merkel cell carcinoma, Kaposi sarcoma and lacrimal sac tumour are flagged urgent, like the existing eyelid BCC and sebaceous carcinoma (founder, 2026-12-21). Eyelid angioedema and congenital dacryocele carry airway risk but are not urgent. Lid-margin and canalicular lacerations say same-day repair but are not urgent.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Eyelid Squamous Cell Carcinoma | Surface & Lids | yes | Watson AH, et al. Adnexal squamous cell carcinoma: incidence of eyelid margin involvement. Orbit. 2023. (35766103) |
| Merkel Cell Carcinoma of the Eyelid | Surface & Lids | yes | North VS, et al. Merkel cell carcinoma of the eyelid: A review. Surv Ophthalmol. 2019. (30871952) |
| Keratoacanthoma (Eyelid) | Surface & Lids |  | Hintschich CR, et al. [Keratoacanthoma of the eyelid area. Problems and risks in diagnosis and therapy]. Klin Monbl Augenheilkd. 1997. (9235396) |
| Seborrhoeic Keratosis of the Eyelid | Surface & Lids |  | Jara K, et al. Clinicopathological comparison of benign eyelid tumours in tertiary care centers in Lima and Montreal from 2010 to 2019. Can J Ophthalmol. 2025. (39900113) |
| Actinic Keratosis of the Eyelid | Surface & Lids |  | Rossato LA, et al. Relationship between actinic keratosis and malignant skin lesions on the eyelid. Arq Bras Oftalmol. 2023. (35170648) |
| Kaposi Sarcoma of the Eyelid | Surface & Lids | yes | Moharer OA, et al. Eyelid margin Kaposi sarcoma leading to AIDS diagnosis. Proc (Bayl Univ Med Cent). 2020. (33456161) |
| Eyelid Dermal Naevus | Surface & Lids |  | Custer PL, et al. Clinical features and management of eyelid margin nevi. Orbit. 2024. (36688501) |
| Eyelid Hidrocystoma (Apocrine / Eccrine) | Surface & Lids |  | Cape HT, et al. Apocrine Hidrocystoma of the Upper Eyelid. Eplasty. 2022. (36072057) |
| Syringoma (Periorbital) | Surface & Lids |  | Al Aradi IK. Periorbital syringoma: a pilot study of the efficacy of low-voltage electrocoagulation. Dermatol Surg. 2006. (17034373) |
| Eyelid Milia | Surface & Lids |  | Wong SS, et al. Milia en plaque. Clin Exp Dermatol. 1999. (10354175) |
| Eyelid Laceration (Margin-Involving) | Surface & Lids |  | Doğan E, et al. Demographic, Etiological, and Clinical Characteristics of Eyelid Lacerations. Turk J Ophthalmol. 2024. (38385316) |
| Canalicular Laceration | Surface & Lids |  | Alhammad F, et al. Management outcomes of canalicular laceration in children. Saudi J Ophthalmol. 2020. (33575530) |
| Eyelid Myokymia | Surface & Lids |  | Barmettler A, et al. Eyelid myokymia: not always benign. Orbit. 2011. (21957885) |
| Hemifacial Spasm | Surface & Lids |  | Lefaucheur JP, et al. Diagnosis of primary hemifacial spasm. Neurochirurgie. 2018. (29673578) |
| Apraxia of Eyelid Opening | Surface & Lids |  | Zarifkar P, et al. Lesion network mapping of eye-opening apraxia. Brain Commun. 2023. (37953849) |
| Mechanical Ptosis | Surface & Lids |  | Finsterer J. Ptosis: causes, presentation, and management. Aesthetic Plast Surg. 2003. (12925861) |
| Marcus Gunn Jaw-Winking Ptosis | Surface & Lids |  | Zhuang S, et al. Progress in MGJWS: A 74-Year Review of Marcus Gunn Jaw-Winking Syndrome. J Child Neurol. 2025. (39648605) |
| Brow Ptosis | Surface & Lids |  | Georgescu D, et al. Brow ptosis correction: a comparison of five techniques. Facial Plast Surg. 2010. (20524166) |
| Blepharophimosis-Ptosis-Epicanthus Inversus Syndrome (BPES) | Surface & Lids |  | Méjécase C, et al. The Genetic and Clinical Features of FOXL2-Related Blepharophimosis, Ptosis and Epicanthus Inversus Syndrome. Genes (Basel). 2021. (33806295) |
| Epiblepharon | Surface & Lids |  | Huang S, et al. Congenital epiblepharon in Chinese school-age children: a cross-sectional study. J AAPOS. 2024. (38796139) |
| Congenital Eyelid Coloboma | Surface & Lids |  | Tawfik HA, et al. Congenital upper eyelid coloboma: embryologic, nomenclatorial, nosologic, etiologic, pathogenetic, epidemiologic, clinical, and management perspectives. Ophthalmic Plast Reconstr Surg. 2015. (25419956) |
| Epicanthus | Surface & Lids |  | Shin DH, et al. Relationship between lower eyelid epiblepharon and epicanthus in Korean children. PLoS One. 2017. (29161299) |
| Herpes Simplex Blepharoconjunctivitis (Primary Vesicular) | Surface & Lids |  | Holland EJ, et al. Ocular involvement in an outbreak of herpes gladiatorum. Am J Ophthalmol. 1992. (1334374) |
| Herpes Zoster Ophthalmicus (Periocular Skin, No Keratitis) | Surface & Lids |  | Kaufman SC. Anterior segment complications of herpes zoster ophthalmicus. Ophthalmology. 2008. (18243929) |
| Periocular Necrotising Fasciitis | Surface & Lids | yes | Wladis EJ. Periorbital necrotizing fasciitis. Surv Ophthalmol. 2022. (35183613) |
| Eyelid Abscess | Surface & Lids |  | Bacorn C, et al. Eyelid abscess masking underlying sebaceous cell carcinoma. Orbit. 2020. (31530211) |
| Eyelid Angioedema (Allergic) | Surface & Lids |  | Carlisle RT, et al. Differential Diagnosis of the Swollen Red Eyelid. Am Fam Physician. 2015. (26176369) |
| Atopic Eyelid Dermatitis | Surface & Lids |  | Wolf R, et al. Periorbital (eyelid) dermatides. Clin Dermatol. 2014. (24314387) |
| Trichotillomania (Lashes / Brows) | Surface & Lids |  | Mawn LA, et al. Trichotillomania. Ophthalmology. 1997. (9400781) |
| Plexiform Neurofibroma of the Eyelid (NF1) | Surface & Lids |  | Alkhairy S, et al. Ocular Neurofibromatosis. Cureus. 2021. (34659976) |
| Steatoblepharon (Orbital Fat Prolapse) | Surface & Lids |  | Bhattacharjee K, et al. Lower eyelid blepharoplasty: An overview. Indian J Ophthalmol. 2020. (32971612) |
| Lacrimal Gland Prolapse | Surface & Lids |  | Eshraghi B, et al. Diagnosis and Treatment of Lacrimal Gland Prolapse: A Narrative Review. Aesthetic Plast Surg. 2024. (38740621) |
| Malar Festoons | Surface & Lids |  | Kpodzo DS, et al. Malar mounds and festoons: review of current management. Aesthet Surg J. 2014. (24431347) |
| Drug-Induced Trichomegaly | Surface & Lids |  | Kim JS, et al. Prostaglandin-Associated Periorbitopathy in Children and Young Adults with Glaucoma. Ophthalmol Glaucoma. 2020. (33008561) |
| Primary Acquired Nasolacrimal Duct Obstruction (Adult) | Surface & Lids |  | Ali MJ. Etiopathogenesis of primary acquired nasolacrimal duct obstruction (PANDO). Prog Retin Eye Res. 2023. (37394093) |
| Chronic Dacryocystitis with Mucocele | Surface & Lids |  | Robert PY, et al. [Lacrimal duct infections]. J Fr Ophtalmol. 2024. (39488146) |
| Congenital Dacryocele | Surface & Lids |  | Ali MJ, et al. Congenital dacryocele with large intranasal cyst: efficacy of cruciate marsupialization, adjunctive procedures, and outcomes. Ophthalmic Plast Reconstr Surg. 2014. (24918546) |
| Lacrimal Sac Tumour | Surface & Lids | yes | Krishna Y, et al. Lacrimal Sac Tumors--A Review. Asia Pac J Ophthalmol (Phila). 2017. (28399337) |
| Canalicular Obstruction | Surface & Lids |  | Satchi K, et al. Idiopathic Acquired Lacrimal Canalicular Obstruction. Ophthalmic Plast Reconstr Surg. 2019. (30234837) |
| Lacrimal Pump Failure (Functional Epiphora) | Surface & Lids |  | Usmani E, et al. Functional epiphora: an under-reported entity. Int Ophthalmol. 2023. (36952153) |
| Gustatory Lacrimation (Crocodile Tears) | Surface & Lids |  | Pattanayak S, et al. Transconjunctival botulinum toxin injection into the lacrimal gland in crocodile tears syndrome. Indian J Ophthalmol. 2022. (35326051) |

## Orbit — 27 conditions (8 urgent)

**Check first:** Superior orbital fissure syndrome, medial wall fracture and metastatic neuroblastoma are urgent. IgG4 disease and sarcoid dacryoadenitis are separated mainly by history and age.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Subperiosteal Orbital Abscess | Neuro-Ophthalmic | yes | Coenraad S, et al. Surgical or medical management of subperiosteal orbital abscess in children: a critical appraisal of the literature. Rhinology. 2009. (19382489) |
| Rhino-Orbital-Cerebral Mucormycosis | Neuro-Ophthalmic | yes | Gamaletsou MN, et al. Rhino-orbital-cerebral mucormycosis. Curr Infect Dis Rep. 2012. (22684277) |
| Orbital Compartment Syndrome (Retrobulbar Haemorrhage) | Neuro-Ophthalmic | yes | Murali S, et al. Orbital compartment syndrome: Pearls and pitfalls for the emergency physician. J Am Coll Emerg Physicians Open. 2021. (33733246) |
| Orbital Cavernous Venous Malformation (Cavernous Haemangioma) | Neuro-Ophthalmic |  | McNab AA, et al. The natural history of orbital cavernous hemangiomas. Ophthalmic Plast Reconstr Surg. 2015. (24927030) |
| Orbital Lymphatic Malformation (Lymphangioma) | Neuro-Ophthalmic |  | Saha K, et al. Orbital lymphangiomas: a review of management strategies. Curr Opin Ophthalmol. 2012. (22828166) |
| Orbital Varix | Neuro-Ophthalmic |  | Al-Wassiti ASA, et al. Orbital varices: Epidemiology, clinical presentation, and treatment outcomes - A scoping review. Surg Neurol Int. 2024. (39108399) |
| Orbital Dermoid Cyst | Surface & Lids |  | Abou-Rayyah Y, et al. Clinical, radiological and pathological examination of periocular dermoid cysts: evidence of inflammation from an early age. Eye (Lond). 2002. (12194059) |
| Orbital Metastasis | Neuro-Ophthalmic |  | El-Hadad C, et al. Multidisciplinary Management of Orbital Metastasis and Survival Outcomes. Ophthalmic Plast Reconstr Surg. 2021. (33587417) |
| Fronto-ethmoidal Mucocele | Neuro-Ophthalmic |  | Tailor R, et al. Fronto-orbital mucocele and orbital involvement in occult obstructive frontal sinus disease. Br J Ophthalmol. 2016. (26276170) |
| IgG4-Related Orbital Disease | Neuro-Ophthalmic |  | Wallace ZS, et al. Ophthalmic manifestations of IgG4-related disease: single-center experience and literature review. Semin Arthritis Rheum. 2014. (24513111) |
| Orbital Myositis | Neuro-Ophthalmic |  | Mombaerts I, et al. Idiopathic Orbital Myositis Revisited. Curr Rheumatol Rep. 2022. (35138592) |
| Orbital Granulomatosis with Polyangiitis | Neuro-Ophthalmic |  | Davila-Camargo A, et al. Orbital manifestations of granulomatosis with polyangiitis: 12-year experience in Mexico City. Orbit. 2020. (32166989) |
| Lacrimal Gland Pleomorphic Adenoma | Neuro-Ophthalmic |  | Horochoski L, et al. Lacrimal gland pleomorphic adenoma: a narrative review. Arq Bras Oftalmol. 2022. (36350911) |
| Lacrimal Gland Adenoid Cystic Carcinoma | Neuro-Ophthalmic |  | Wang X, et al. Treatment strategies and prognostic insights for lacrimal gland adenoid cystic carcinoma: a review. Discov Oncol. 2025. (40402353) |
| Sarcoid Dacryoadenitis | Neuro-Ophthalmic |  | Salim S, et al. Orbital and adnexal sarcoidosis: Clinical presentations and management outcomes. Indian J Ophthalmol. 2025. (39853142) |
| Orbital Apex Syndrome | Neuro-Ophthalmic | yes | Badakere A, et al. Orbital Apex Syndrome: A Review. Eye Brain. 2019. (31849556) |
| Superior Orbital Fissure Syndrome | Neuro-Ophthalmic | yes | Caldarelli C, et al. Superior Orbital Fissure Syndrome in Lateral Orbital Wall Fracture: Management and Classification Update. Craniomaxillofac Trauma Reconstr. 2016. (27833704) |
| Silent Sinus Syndrome | Neuro-Ophthalmic |  | Pula JH, et al. Silent sinus syndrome. Curr Opin Ophthalmol. 2014. (25237931) |
| Medial Orbital Wall Fracture | Neuro-Ophthalmic | yes | Alafaleq M, et al. A retrospective study of pure medial orbital wall fracture management. J Fr Ophtalmol. 2019. (31088740) |
| Orbital Emphysema (Post-traumatic) | Neuro-Ophthalmic |  | Roelofs KA, et al. Orbital Emphysema: A Case Report and Comprehensive Review of the Literature. Ophthalmic Plast Reconstr Surg. 2019. (30130334) |
| Orbital Foreign Body | Neuro-Ophthalmic | yes | Cho RI, et al. Intraoperative fluoroscopy-guided removal of orbital foreign bodies. Ophthalmic Plast Reconstr Surg. 2009. (19454934) |
| Sphenoid Wing Meningioma | Neuro-Ophthalmic |  | Kim RB, et al. Visual Outcomes in Spheno-Orbital Meningioma: A 10-Year Experience. World Neurosurg. 2022. (34800732) |
| Optic Nerve Sheath Meningioma | Neuro-Ophthalmic |  | Douglas VP, et al. Optic nerve sheath meningioma. Curr Opin Ophthalmol. 2020. (33009076) |
| Orbital Plexiform Neurofibroma | Neuro-Ophthalmic |  | Avery RA, et al. Visual outcomes in children with neurofibromatosis type 1 and orbitotemporal plexiform neurofibromas. Am J Ophthalmol. 2013. (23453281) |
| Dacryops (Lacrimal Ductule Cyst) | Surface & Lids |  | Tanaboonyawat S, et al. Dacryops - A review. Orbit. 2020. (31512543) |
| Orbital Metastatic Neuroblastoma | Neuro-Ophthalmic | yes | Ahmed S, et al. Neuroblastoma with orbital metastasis: ophthalmic presentation and role of ophthalmologists. Eye (Lond). 2006. (15895028) |
| Subconjunctival Orbital Fat Prolapse | Surface & Lids |  | Secondi R, et al. Subconjunctival Orbital Fat Prolapse: An Update on Diagnosis and Management. Semin Ophthalmol. 2019. (30741060) |

## Cornea — 37 conditions (4 urgent)

**Check first:** Pythium, Nocardia, topical anaesthetic abuse and non-traumatic perforation are urgent. DLK, infectious crystalline keratopathy, pressure-induced stromal keratitis and a dislocated LASIK flap say same-day care but are not urgent. HSV stromal keratitis and HSV endotheliitis sit beside the existing Herpes Simplex Keratitis. The existing Vortex Keratopathy (Drug-Induced) still has no verticillata input.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Herpes Simplex Stromal Keratitis (Immune / Necrotizing) | Cornea |  | Knickelbein JE, et al. Management of herpes simplex virus stromal keratitis: an evidence-based review. Surv Ophthalmol. 2009. (19298901) |
| Herpes Simplex Endotheliitis (Disciform Keratitis) | Cornea |  | Holland EJ, et al. Classification of herpes simplex virus keratitis. Cornea. 1999. (10090359) |
| Microsporidial Keratoconjunctivitis | Cornea |  | Agashe R, et al. Clinical and demographic study of microsporidial keratoconjunctivitis in South India: a 3-year study (2013-2015). Br J Ophthalmol. 2017. (28228409) |
| Pythium Keratitis | Cornea | yes | Hasika R, et al. Pythium keratitis in South India: Incidence, clinical profile, management, and treatment recommendation. Indian J Ophthalmol. 2019. (30574890) |
| Nocardia Keratitis | Cornea | yes | Lalitha P, et al. Nocardia keratitis: clinical course and effect of corticosteroids. Am J Ophthalmol. 2012. (22959881) |
| Infectious Crystalline Keratopathy | Cornea |  | Porter AJ, et al. Infectious crystalline keratopathy. Surv Ophthalmol. 2018. (29097211) |
| Topical Anaesthetic Abuse Keratopathy | Cornea | yes | Yagci A, et al. Topical anesthetic abuse keratopathy: a commonly overlooked health care problem. Cornea. 2011. (21598429) |
| Reis-Bücklers Corneal Dystrophy | Cornea |  | Vinciguerra P, et al. Sequential Customized Therapeutic Keratectomy for Reis-Bücklers' Corneal Dystrophy: Long-term Follow-up. J Refract Surg. 2018. (30296329) |
| Thiel-Behnke Corneal Dystrophy | Cornea |  | Hieda O, et al. Clinical outcomes of phototherapeutic keratectomy in eyes with Thiel-Behnke corneal dystrophy. Am J Ophthalmol. 2013. (22967865) |
| Avellino Corneal Dystrophy (Granular Type 2) | Cornea |  | Jun RM, et al. Avellino corneal dystrophy after LASIK. Ophthalmology. 2004. (15019320) |
| Fleck Corneal Dystrophy | Cornea |  | Gee JA, et al. Identification of novel PIKFYVE gene mutations associated with Fleck corneal dystrophy. Mol Vis. 2015. (26396486) |
| Posterior Crocodile Shagreen (incl. Central Cloudy Dystrophy) | Cornea |  | Belliveau MJ, et al. Ultrastructural features of posterior crocodile shagreen of the cornea. Surv Ophthalmol. 2009. (19682623) |
| Anterior Crocodile Shagreen | Cornea |  | Tripathi RC, et al. Secondary anterior crocodile shagreen of Vogt. Br J Ophthalmol. 1975. (1079137) |
| Cornea Farinata | Cornea |  | Kotulak JC, et al. Age-related changes in the cornea. J Am Optom Assoc. 1980. (6969271) |
| Polymorphic Amyloid Degeneration | Cornea |  | Woodward M, et al. In vivo confocal microscopy of polymorphic amyloid degeneration and posterior crocodile shagreen. Cornea. 2007. (17198022) |
| Lipid Keratopathy | Cornea |  | Hall MN, et al. Lipid Keratopathy: A Review of Pathophysiology, Differential Diagnosis, and Management. Ophthalmol Ther. 2020. (33058067) |
| Kayser-Fleischer Ring (Wilson Disease) | Cornea |  | Chevalier K, et al. Eye Involvement in Wilson's Disease: A Review of the Literature. J Clin Med. 2022. (35566651) |
| Cystinosis (Corneal Crystals) | Cornea |  | Kruse F, et al. Corneal Manifestation in Patients with Infantile Nephropathic Cystinosis. Klin Monbl Augenheilkd. 2023. (36696914) |
| Fabry Disease (Cornea Verticillata) | Cornea |  | Leonardi A, et al. Cornea verticillata in Fabry disease: a comparative study between slit-lamp examination and in vivo corneal confocal microscopy. Br J Ophthalmol. 2020. (31401555) |
| Mucopolysaccharidosis (Corneal Clouding) | Cornea |  | Nagpal R, et al. Mucopolysaccharidosis: A broad review. Indian J Ophthalmol. 2022. (35791104) |
| Corneal Haze after PRK | Cornea |  | Moshirfar M, et al. Management of Corneal Haze After Photorefractive Keratectomy. Ophthalmol Ther. 2023. (37603162) |
| Diffuse Lamellar Keratitis (after LASIK) | Cornea |  | Linebarger EJ, et al. Diffuse lamellar keratitis: diagnosis and management. J Cataract Refract Surg. 2000. (10946202) |
| Epithelial Ingrowth after LASIK | Cornea |  | Henry CR, et al. Epithelial ingrowth after LASIK: clinical characteristics, risk factors, and visual outcomes in patients requiring flap lift. J Refract Surg. 2012. (22716032) |
| LASIK Flap Striae / Dislocation | Cornea |  | Ting DSJ, et al. Late-onset traumatic dislocation of laser in situ keratomileusis corneal flaps: a case series with many clinical lessons. Int Ophthalmol. 2019. (29752594) |
| Pressure-Induced Stromal Keratitis (after LASIK) | Cornea |  | Wong CW, et al. Pressure-induced interlamellar stromal keratitis after vitreoretinal surgery. Retin Cases Brief Rep. 2013. (25390813) |
| Corneal Neuropathic Pain | Cornea |  | Watson SL, et al. Corneal neuropathic pain: a review to inform clinical practice. Eye (Lond). 2024. (38627548) |
| Endothelial Keratoplasty Graft Detachment (DMEK / DSEK) | Cornea |  | Parekh M, et al. Graft detachment and rebubbling rate in Descemet membrane endothelial keratoplasty. Surv Ophthalmol. 2018. (28739402) |
| Corneal Graft Failure (Non-Rejection Endothelial Failure) | Cornea |  | Claerhout I, et al. Graft failure: I. Endothelial cell loss. Int Ophthalmol. 2008. (17508129) |
| Megalocornea | Cornea |  | Roche O, et al. [Congenital megalocornea]. J Fr Ophtalmol. 2002. (11941259) |
| Microcornea | Cornea |  | Jiang Z, et al. Corneal Biometric Parameters and Refractive Properties in Microcornea With Normal Axial Length. Cornea. 2022. (34690270) |
| Sclerocornea | Cornea |  | Rajagopal R, et al. Overview of sclerocornea. Taiwan J Ophthalmol. 2023. (38249514) |
| Posterior Keratoconus | Cornea |  | Silas MR, et al. Posterior keratoconus. Br J Ophthalmol. 2018. (29122822) |
| Brittle Cornea Syndrome | Cornea |  | Walkden A, et al. Brittle cornea syndrome: current perspectives. Clin Ophthalmol. 2019. (31496642) |
| Corneal Perforation (Non-traumatic) | Cornea | yes | Bouazza M, et al. [Non-traumatic corneal perforations: Therapeutic modalities]. J Fr Ophtalmol. 2015. (25891769) |
| White Limbal Girdle of Vogt | Cornea |  | Kotulak JC, et al. Age-related changes in the cornea. J Am Optom Assoc. 1980. (6969271) |
| Brown-McLean Syndrome | Cornea |  | Kam KW, et al. Brown-McLean syndrome. BMJ Case Rep. 2013. (24108775) |
| Furrow Degeneration | Cornea |  | Rumelt S, et al. Computerized corneal topography of furrow corneal degeneration. J Cataract Refract Surg. 1997. (9292668) |

## Conjunctiva, contact lenses and ocular surface — 27 conditions (2 urgent)

**Check first:** Gonococcal conjunctivitis and Kawasaki disease are urgent. The new one-eye acquired pigmentation finding also counts as pigmented_lesion, which the existing naevus and melanoma entries require.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Adenoviral Subepithelial Infiltrates (EKC) | Cornea |  | Labib BA, et al. Management of Adenoviral Keratoconjunctivitis: Challenges and Solutions. Clin Ophthalmol. 2020. (32256043) |
| Pharyngoconjunctival Fever | Surface & Lids |  | Chigbu DI, et al. Pathogenesis and management of adenoviral keratoconjunctivitis. Infect Drug Resist. 2018. (30046247) |
| Acute Haemorrhagic Conjunctivitis (Enteroviral) | Surface & Lids |  | Wright PW, et al. Acute hemorrhagic conjunctivitis. Am Fam Physician. 1992. (1309404) |
| Hyperacute Gonococcal Conjunctivitis | Surface & Lids | yes | Butler L, et al. Five-year review of ocular Neisseria gonorrhoeae infections presenting to ophthalmology departments in Greater Glasgow & Clyde, Scotland. Eye (Lond). 2022. (34211138) |
| Membranous / Pseudomembranous Conjunctivitis | Surface & Lids |  | De Cock R. Membranous, pseudomembranous and ligneous conjunctivitis. Dev Ophthalmol. 1997. (9386927) |
| Parinaud Oculoglandular Syndrome | Surface & Lids |  | Abd Rahim NN, et al. Parinaud Oculoglandular Syndrome Among Female Adults in Malaysia: A Case Series. Cureus. 2024. (39286673) |
| Conjunctival Papilloma | Surface & Lids |  | Hanbazazh M, et al. Ocular Human Papillomavirus Infections. Arch Pathol Lab Med. 2018. (29848037) |
| Primary Acquired Melanosis (Conjunctiva) | Surface & Lids |  | Shields JA, et al. Primary acquired melanosis of the conjunctiva: risks for progression to melanoma in 311 eyes. The 2006 Lorenz E. Zimmerman lecture. Ophthalmology. 2008. (17884168) |
| Complexion-Associated (Racial) Melanosis | Surface & Lids |  | McLean IW. Differential diagnosis of the conjunctival melanoses. Ann Diagn Pathol. 1998. (9845747) |
| Conjunctival Kaposi Sarcoma | Surface & Lids | yes | Donovan C, et al. Aggressive conjunctival Kaposi sarcoma as the initial manifestation of acquired immunodeficiency syndrome. Am J Ophthalmol Case Rep. 2020. (32715160) |
| Conjunctival Amyloidosis | Surface & Lids |  | Suesskind D, et al. Conjunctival amyloidosis -- clinical and histopathologic features. Graefes Arch Clin Exp Ophthalmol. 2015. (25619666) |
| Conjunctival Lymphangiectasia | Surface & Lids |  | Welch J, et al. Conjunctival lymphangiectasia: a report of 11 cases and review of literature. Surv Ophthalmol. 2012. (22019374) |
| Pseudopterygium | Surface & Lids |  | Urbinati F, et al. Pseudopterygium: An Algorithm Approach Based on the Current Evidence. Diagnostics (Basel). 2022. (36010195) |
| Lid Wiper Epitheliopathy | Surface & Lids |  | Efron N, et al. Lid wiper epitheliopathy. Prog Retin Eye Res. 2016. (27094372) |
| Sjogren Syndrome Dry Eye | Surface & Lids |  | Bjordal O, et al. Primary Sjögren's syndrome and the eye. Surv Ophthalmol. 2020. (31634487) |
| Ocular Graft-versus-Host Disease | Surface & Lids |  | Ogawa Y, et al. International Chronic Ocular Graft-vs-Host-Disease (GVHD) Consensus Group: proposed diagnostic criteria for chronic GVHD (Part I). Sci Rep. 2013. (24305504) |
| Mucus Fishing Syndrome | Surface & Lids |  | McCulley JP, et al. Mucus fishing syndrome. Ophthalmology. 1985. (4058886) |
| Pingueculitis | Surface & Lids |  | Song H, et al. Clinical Features of Pingueculitis Revealed by Anterior Segment Optical Coherence Tomography Findings. Eye Contact Lens. 2019. (31663916) |
| Contact Lens Peripheral Ulcer (CLPU) | Cornea |  | Aasuri MK, et al. Differential diagnosis of microbial keratitis and contact lens-induced peripheral ulcer. Eye Contact Lens. 2003. (12772733) |
| Contact Lens Sterile Infiltrative Keratitis | Cornea |  | Ho L, et al. Current understanding and therapeutic management of contact lens associated sterile corneal infiltrates and microbial keratitis. Clin Exp Optom. 2021. (33689618) |
| Solution-Induced Corneal Staining | Cornea |  | Young G, et al. Predisposing factors for solution-induced corneal staining. Optom Vis Sci. 2012. (23080059) |
| Tight Lens Syndrome | Cornea |  | Netland PA. Tight lens syndrome with extended wear contact lenses. CLAO J. 1990. (2249352) |
| Contact Lens Deposits (Spoilation) | Surface & Lids |  | Maïssa C, et al. Influence of contact lens material surface characteristics and replacement frequency on protein and lipid deposition. Optom Vis Sci. 1998. (9778704) |
| Superior Epithelial Arcuate Lesion (SEAL) | Cornea |  | Holden BA, et al. Superior epithelial arcuate lesions with soft contact lens wear. Optom Vis Sci. 2001. (11233339) |
| Three and Nine O'Clock Staining (RGP) | Cornea |  | van der Worp E, et al. Evaluation of signs and symptoms in 3- and 9-o'clock staining. Optom Vis Sci. 2009. (19165124) |
| Contact Lens-Induced Ptosis | Surface & Lids |  | de Silva DJ, et al. Outcome following surgery for contact lens-induced ptosis. Ophthalmic Plast Reconstr Surg. 2011. (21283033) |
| Retained Contact Lens (Lost in Fornix) | Surface & Lids |  | Zola E, et al. A conjunctival mass in the deep superior fornix after a long retained hard contact lens in a patient with keloids. Cornea. 2008. (19034144) |

## Glaucoma — 28 conditions (7 urgent)

**Check first:** Raised IOP after vitrectomy with gas, secondary angle closure from posterior segment causes and uveitic iris bombe are urgent; tube exposure is not.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Primary Angle Closure Suspect (PACS) | Glaucoma |  | He M, et al. Laser peripheral iridotomy for the prevention of angle closure: a single-centre, randomised controlled trial. Lancet. 2019. (30878226) |
| Primary Angle Closure (PAC) | Glaucoma |  | Foster PJ, et al. The definition and classification of glaucoma in prevalence surveys. Br J Ophthalmol. 2002. (11815354) |
| Drug-induced Bilateral Angle Closure (Topiramate / Sulfa) | Glaucoma | yes | Lachkar Y, et al. Drug-induced acute angle closure glaucoma. Curr Opin Ophthalmol. 2007. (17301614) |
| Pseudophakic Pupillary Block | Glaucoma | yes | Werner D, et al. Pseudophakic pupillary-block glaucoma. Br J Ophthalmol. 1977. (871462) |
| Secondary Angle Closure from Posterior Segment Causes | Glaucoma | yes | Gedde SJ. Management of glaucoma after retinal detachment surgery. Curr Opin Ophthalmol. 2002. (11880724) |
| Nanophthalmos | Glaucoma |  | Yang N, et al. The Pathogenesis and Treatment of Complications in Nanophthalmos. J Ophthalmol. 2020. (32765903) |
| Pigment Dispersion Syndrome | Glaucoma |  | Pang R, et al. Pigment dispersion syndrome and pigmentary glaucoma: overview and racial disparities. Graefes Arch Clin Exp Ophthalmol. 2023. (36085315) |
| Axenfeld-Rieger Syndrome | Glaucoma |  | Seifi M, et al. Axenfeld-Rieger syndrome. Clin Genet. 2018. (28972279) |
| Sturge-Weber Syndrome Glaucoma | Glaucoma |  | Sabeti S, et al. Consensus Statement for the Management and Treatment of Sturge-Weber Syndrome: Neurology, Neuroimaging, and Ophthalmology Recommendations. Pediatr Neurol. 2021. (34153815) |
| Glaucoma from Raised Episcleral Venous Pressure (Idiopathic) | Glaucoma |  | Ganesh N, et al. Outcomes of medical and surgical management in eyes with idiopathic elevated episcleral venous pressure. Indian J Ophthalmol. 2022. (36018111) |
| Iridoschisis | Glaucoma |  | Pieklarz B, et al. Iridoschisis-A Systematic Review. J Clin Med. 2020. (33081187) |
| Lens Particle Glaucoma | Glaucoma |  | Senthilkumar VA, et al. Lens Particle Glaucoma after Penetrating Injury. Ophthalmol Glaucoma. 2022. (35337653) |
| Silicone Oil-Induced Raised IOP | Glaucoma |  | Honavar SG, et al. Glaucoma after pars plana vitrectomy and silicone oil injection for complicated retinal detachments. Ophthalmology. 1999. (9917800) |
| Raised IOP after Vitrectomy with Gas Tamponade | Glaucoma | yes | Benz MS, et al. Immediate postoperative use of a topical agent to prevent intraocular pressure elevation after pars plana vitrectomy with gas tamponade. Arch Ophthalmol. 2004. (15136318) |
| Blebitis | Glaucoma | yes | Ayyala RS, et al. Bleb infections: clinically different courses of "blebitis" and endophthalmitis. Ophthalmic Surg Lasers. 1997. (9189948) |
| Bleb-related Endophthalmitis | Glaucoma | yes | Yassin SA. Bleb-related infection revisited: a literature review. Acta Ophthalmol. 2016. (26249675) |
| Bleb Leak | Glaucoma |  | Alwitry A, et al. Early bleb leak after trabeculectomy and prognosis for bleb failure. Eye (Lond). 2009. (18497838) |
| Encapsulated Bleb (Tenon Cyst) | Glaucoma |  | Schwartz AL, et al. The Advanced Glaucoma Intervention Study (AGIS): 5. Encapsulated bleb after initial trabeculectomy. Am J Ophthalmol. 1999. (9932993) |
| Overfiltration after Trabeculectomy | Glaucoma |  | Eha J, et al. Long-term results after transconjunctival resuturing of the scleral flap in hypotony following trabeculectomy. Am J Ophthalmol. 2013. (23394904) |
| Glaucoma Drainage Device Tube Exposure | Glaucoma |  | Chaku M, et al. Risk factors for tube exposure as a late complication of glaucoma drainage implant surgery. Clin Ophthalmol. 2016. (27099461) |
| Prostaglandin-associated Periorbitopathy | Glaucoma |  | Liu C, et al. Clinical Staging of Prostaglandin-Associated Periorbitopathy Syndrome in Glaucoma: A Review from Asia. Semin Ophthalmol. 2024. (38842062) |
| Brimonidine Allergic Conjunctivitis | Glaucoma |  | Yeh PH, et al. Brimonidine related acute follicular conjunctivitis: Onset time and clinical presentations, a long-term follow-up. Medicine (Baltimore). 2021. (34398046) |
| Epithelial Downgrowth | Glaucoma |  | Vargas LG, et al. Epithelial downgrowth after clear cornea phacoemulsification: report of two cases and review of the literature. Ophthalmology. 2002. (12466179) |
| Cyclodialysis Cleft | Glaucoma |  | Sethi A, et al. Surgical Management of Cyclodialysis Cleft: An Update. J Curr Glaucoma Pract. 2025. (41113793) |
| Uveitic Pupillary Block (Iris Bombe) | Glaucoma | yes | Betts TD, et al. Outcome of peripheral iridotomy in subjects with uveitis. Br J Ophthalmol. 2020. (31289035) |
| Iridociliary Cysts (Pseudoplateau Iris) | Glaucoma |  | Schmalfuss TR, et al. Glaucoma due to ciliary body cysts and pseudoplateau iris: a systematic review of the literature. Arq Bras Oftalmol. 2018. (29924202) |
| Congenital Ectropion Uveae | Glaucoma |  | Mandal AK, et al. Glaucoma management in congenital ectropion uveae: Surgical outcomes from a large tertiary referral center in South India. Eur J Ophthalmol. 2023. (35769044) |
| Overhanging Bleb (Bleb Dysesthesia) | Glaucoma |  | Anis S, et al. Sutureless revision of overhanging filtering blebs. Arch Ophthalmol. 2006. (16966627) |

## Lens and after cataract surgery — 27 conditions (2 urgent)

**Check first:** Wound leak and iris prolapse after cataract surgery are urgent; the early post-operative IOP rise is not. Radiation cataract is told apart from steroid and posterior subcapsular cataract only by radiation history.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Cerulean (Blue-dot) Cataract | Lens |  | Xiao X, et al. Cerulean cataract mapped to 12q13 and associated with a novel initiation codon mutation in MIP. Mol Vis. 2011. (21850180) |
| Lamellar (Zonular) Cataract | Lens |  | Liu Q, Zhu S. Clinical characteristics of congenital lamellar cataract and myopia in a Chinese family. Biosci Rep. 2020. (32010934) |
| Sutural Cataract | Lens |  | Jinagal J, et al. Sutural cataract. Indian J Ophthalmol. 2018. (29786001) |
| Electrical Injury Cataract | Lens |  | Kaergaard A, et al. Electrical injury and the long-term risk of cataract: A prospective matched cohort study. Acta Ophthalmol. 2023. (35894089) |
| Radiation Cataract | Lens |  | Rehani MM, et al. Radiation and cataract. Radiat Prot Dosimetry. 2011. (21764807) |
| Galactosaemia Oil-droplet Cataract | Lens |  | Beigi B, et al. Ophthalmic findings in classical galactosaemia--prospective study. Br J Ophthalmol. 1993. (8457508) |
| Wilson Disease Sunflower Cataract | Lens |  | Langwinska-Wosko E, et al. The sunflower cataract in Wilson's disease: pathognomonic sign or rare finding? Acta Neurol Belg. 2016. (26577266) |
| Ectopia Lentis (Homocystinuria) | Lens |  | Morris AAM, et al. Guidelines for the diagnosis and management of cystathionine beta-synthase deficiency. J Inherit Metab Dis. 2017. (27778219) |
| Lens Coloboma | Lens |  | Gupta V, et al. Lens Coloboma: A Rare Association of Congenital Rubella Syndrome. Cureus. 2023. (37362544) |
| Posterior Lenticonus | Lens |  | Khalil M, Saheb N. Posterior lenticonus. Ophthalmology. 1984. (6514312) |
| Atopic Cataract | Lens |  | Garcia de Oteyza G, Garcia-Albisua AM. Shield-shaped cataract in severe atopic dermatitis. Can J Ophthalmol. 2021. (33745878) |
| Capsular Block Syndrome | Lens |  | Velez M, et al. Capsular block syndrome: a case report and literature review. Clin Ophthalmol. 2014. (25152612) |
| Anterior Capsule Contraction (Phimosis) | Lens |  | Feng KM, et al. Anterior capsular contraction syndrome with hyperopic shift. Am J Ophthalmol Case Rep. 2022. (35146200) |
| IOL Opacification (Calcification) | Lens |  | Kanclerz P, et al. A review of late intraocular lens opacifications. Curr Opin Ophthalmol. 2021. (33165018) |
| Negative Dysphotopsia | Lens |  | Henderson BA, Geneva II. Negative dysphotopsia: A perfect storm. J Cataract Refract Surg. 2015. (26703307) |
| Positive Dysphotopsia | Lens |  | Masket S, Fram NR. Pseudophakic Dysphotopsia: Review of Incidence, Cause, and Treatment of Positive and Negative Dysphotopsia. Ophthalmology. 2021. (32800744) |
| Multifocal IOL Intolerance | Lens |  | Woodward MA, et al. Dissatisfaction after multifocal intraocular lens implantation. J Cataract Refract Surg. 2009. (19465282) |
| Pseudophakic Cystoid Macular Oedema (Irvine-Gass) | Retina |  | Fouad YA, et al. Pseudophakic cystoid macular edema. Curr Opin Ophthalmol. 2025. (39446879) |
| Retained Lens Fragment after Cataract Surgery | Lens |  | Moshirfar M, et al. Anterior Chamber Retained Lens Fragments After Cataract Surgery: A Case Series and Narrative Review. Clin Ophthalmol. 2021. (34188441) |
| Wound Leak after Cataract Surgery | Cornea | yes | Tam DY, et al. The clear corneal tongue: a mechanism for wound incompetence after phacoemulsification. Am J Ophthalmol. 2007. (17317406) |
| Iris Prolapse after Cataract Surgery | Lens | yes | Nam NT, Anh NQ. Sympathetic Ophthalmia After Complicated Cataract Surgery. Med Arch. 2025. (40322297) |
| Descemet Membrane Detachment | Cornea |  | Singhal D, et al. Descemet membrane detachment. Surv Ophthalmol. 2020. (31923476) |
| Early Post-operative Corneal Oedema (Striate Keratopathy) | Cornea |  | Rajappa SA, Bhatt KP. Evaluation of striate keratopathy after manual small-incision cataract surgery and its final outcomes in a tertiary hospital. Indian J Ophthalmol. 2022. (36308137) |
| Early Post-operative IOP Rise (Retained Viscoelastic) | Glaucoma |  | Arshinoff SA, et al. Intraocular pressure after bilateral cataract surgery using Healon, Healon5, and Healon GV. J Cataract Refract Surg. 2002. (11955901) |
| Vitreous in Anterior Chamber after Capsule Rupture | Lens |  | Koser E, et al. Clinical features, management, and outcomes of posterior capsule rupture during phacoemulsification surgery. Arq Bras Oftalmol. 2025. (40699111) |
| Silicone Oil in Anterior Chamber | Anterior / Uveitis |  | Light DJ. Silicone oil emulsification in the anterior chamber after vitreoretinal surgery. Optometry. 2006. (16939886) |
| Intraocular Lens Decentration / Tilt | Lens |  | Chen XY, et al. Tilt and decentration with various intraocular lenses: A narrative review. World J Clin Cases. 2022. (35647149) |

## Uveitis and eye infection — 34 conditions (7 urgent)

**Check first:** Choroidal tubercles and malarial retinopathy are urgent because the patient is very ill. Gnathostomiasis, DUSN and cysticercosis are not urgent. Several uveitis entries pair one finding with a history chip (IBD, psoriatic arthritis, reactive arthritis, drug-induced). Krill's acute retinal pigment epitheliitis was left out because its status as a separate entity is disputed.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Tubercular Serpiginous-like Choroiditis | Anterior / Uveitis |  | Bansal R, Gupta V. Tubercular serpiginous choroiditis. J Ophthalmic Inflamm Infect. 2022. (36352169) |
| Choroidal Tuberculoma | Anterior / Uveitis |  | Agrawal R, et al. Collaborative Ocular Tuberculosis Study Consensus Guidelines on the Management of Tubercular Uveitis-Report 1: Guidelines for Initiating Antitubercular Therapy in Tubercular Choroiditis. Ophthalmology. 2021. (32115264) |
| Choroidal Tubercles (Disseminated Tuberculosis) | Anterior / Uveitis | yes | Biswas J, Shome D. Choroidal tubercles in disseminated tuberculosis diagnosed by the polymerase chain reaction of aqueous humor. A case report and review of the literature. Ocul Immunol Inflamm. 2002. (12854038) |
| Tubercular Anterior Uveitis (Granulomatous) | Anterior / Uveitis |  | Agrawal R, et al. Collaborative Ocular Tuberculosis Study Consensus Guidelines on the Management of Tubercular Uveitis-Report 2: Guidelines for Initiating Antitubercular Therapy in Anterior Uveitis, Intermediate Uveitis, Panuveitis, and Retinal Vasculitis. Ophthalmology. 2021. (32603726) |
| Ocular Cysticercosis (Intraocular) | Anterior / Uveitis |  | Wender JD, et al. Intraocular cysticercosis: case series and comprehensive review of the literature. Ocul Immunol Inflamm. 2011. (21770801) |
| Diffuse Unilateral Subacute Neuroretinitis (DUSN) | Anterior / Uveitis |  | Mazzeo TJMM, et al. Diffuse unilateral subacute neuroretinitis: review article. J Ophthalmic Inflamm Infect. 2019. (31883049) |
| Intraocular Gnathostomiasis (Live Worm in the Eye) | Anterior / Uveitis |  | Pillai GS, et al. Intraocular gnathostomiasis: report of a case and review of literature. Am J Trop Med Hyg. 2012. (22492146) |
| Ophthalmomyiasis Interna | Anterior / Uveitis |  | Chiang HH, et al. A case of ophthalmomyiasis interna in the Pacific Northwest. Am J Ophthalmol Case Rep. 2017. (29260045) |
| Endogenous Bacterial Endophthalmitis | Anterior / Uveitis | yes | Jackson TL, et al. Endogenous bacterial endophthalmitis: a 17-year prospective series and review of 267 reported cases. Surv Ophthalmol. 2003. (12850229) |
| Endogenous Fungal (Candida) Endophthalmitis | Anterior / Uveitis | yes | Phongkhun K, et al. Prevalence of Ocular Candidiasis and Candida Endophthalmitis in Patients With Candidemia: A Systematic Review and Meta-Analysis. Clin Infect Dis. 2023. (36750934) |
| Exogenous Fungal Endophthalmitis (After Plant or Soil Injury) | Anterior / Uveitis | yes | Durand ML. Bacterial and Fungal Endophthalmitis. Clin Microbiol Rev. 2017. (28356323) |
| Chronic Postoperative Endophthalmitis (Cutibacterium) | Anterior / Uveitis |  | Fowler BJ, et al. Postoperative Endophthalmitis Caused by Cutibacterium (Formerly Propionibacterium) Acnes: Case Series and Review. Case Rep Ophthalmol. 2021. (33613244) |
| Progressive Outer Retinal Necrosis (PORN) | Anterior / Uveitis | yes | Holland GN. The progressive outer retinal necrosis syndrome. Int Ophthalmol. 1994. (7852023) |
| Cytomegalovirus Anterior Uveitis / Endotheliitis | Anterior / Uveitis |  | Terada Y, et al. Distinguishing Features of Anterior Uveitis Caused by Herpes Simplex Virus, Varicella-Zoster Virus, and Cytomegalovirus. Am J Ophthalmol. 2021. (33773985) |
| Post-fever Retinitis (Rickettsial, Typhoid, Chikungunya) | Anterior / Uveitis |  | Mahendradas P, et al. Post-fever retinitis - Newer concepts. Indian J Ophthalmol. 2020. (32823394) |
| Dengue Maculopathy | Anterior / Uveitis |  | Agarwal A, et al. Dengue-Induced Inflammatory, Ischemic Foveolitis and Outer Maculopathy: A Swept-Source Imaging Evaluation. Ophthalmol Retina. 2019. (31014768) |
| Leptospiral Uveitis | Anterior / Uveitis |  | Baharani A, Reddy PRR. Leptospiral Uveitis: Case Series and Review of Literature. Ocul Immunol Inflamm. 2024. (38128077) |
| Malarial Retinopathy | Anterior / Uveitis | yes | Brodeur KRN, et al. Clinical aspects of malarial retinopathy: a critical review. Pathog Glob Health. 2023. (36262019) |
| Ocular Onchocerciasis (River Blindness) | Anterior / Uveitis |  | Cooper PJ, et al. Onchocerciasis in Ecuador: ocular findings in Onchocerca volvulus infected individuals. Br J Ophthalmol. 1995. (7696237) |
| Ocular Leprosy (Hansen Disease) | Anterior / Uveitis |  | Grzybowski A, et al. Ocular leprosy. Clin Dermatol. 2015. (25432813) |
| West Nile Virus Chorioretinitis | Anterior / Uveitis |  | Khairallah M, et al. Linear pattern of West Nile virus-associated chorioretinitis is related to retinal nerve fibres organization. Eye (Lond). 2007. (16628235) |
| Immune Recovery Uveitis | Anterior / Uveitis |  | Rodrigues Alves N, et al. Immune recovery uveitis: a focus review. Graefes Arch Clin Exp Ophthalmol. 2024. (38381160) |
| Bisphosphonate-associated Uveitis / Scleritis | Anterior / Uveitis |  | Chartrand NA, et al. Ocular Side Effects of Bisphosphonates: A Review of Literature. J Ocul Pharmacol Ther. 2023. (36409537) |
| Rifabutin-associated Uveitis | Anterior / Uveitis |  | Tseng AL, Walmsley SL. Rifabutin-associated uveitis. Ann Pharmacother. 1995. (8573961) |
| Immune Checkpoint Inhibitor-associated Uveitis | Anterior / Uveitis |  | Dow ER, et al. Immune Checkpoint Inhibitor-associated Uveitis: Review of Treatments and Outcomes. Ocul Immunol Inflamm. 2021. (32815757) |
| Inflammatory Bowel Disease-associated Uveitis | Anterior / Uveitis |  | Shah J, et al. Ocular Manifestations of Inflammatory Bowel Disease. Inflamm Bowel Dis. 2021. (33501989) |
| Psoriatic Arthritis-associated Uveitis | Anterior / Uveitis |  | Aguado Casanova V, et al. Epidemiology and clinical characteristics of psoriatic arthritis-related uveitis in Madrid, Spain. Int Ophthalmol. 2023. (36040549) |
| Reactive Arthritis (Conjunctivitis and Uveitis) | Anterior / Uveitis |  | Haller-Schober EM, El-Shabrawi Y. Chlamydial conjunctivitis (in adults), uveitis, and reactive arthritis, including SARA. Sexually acquired reactive arthritis. Best Pract Res Clin Obstet Gynaecol. 2002. (12473284) |
| Vitreoretinal Lymphoma (Masquerade) | Anterior / Uveitis |  | Soussain C, et al. Primary vitreoretinal lymphoma: a diagnostic and management challenge. Blood. 2021. (34036310) |
| Leukaemic Anterior Segment Infiltration (Pseudohypopyon) | Anterior / Uveitis | yes | Badeeb O, et al. Leukemic infiltrate versus anterior uveitis. Ann Ophthalmol. 1992. (1416627) |
| Uveitic Macular Oedema | Anterior / Uveitis |  | Teper SJ. Update on the Management of Uveitic Macular Edema. J Clin Med. 2021. (34575244) |
| Relentless Placoid Chorioretinitis | Anterior / Uveitis |  | Mirza RG, Jampol LM. Relentless placoid chorioretinitis. Int Ophthalmol Clin. 2012. (22954946) |
| Blau Syndrome (Early-onset Granulomatous Uveitis) | Anterior / Uveitis |  | Pillai P, Sobrin L. Blau syndrome-associated uveitis and the NOD2 gene. Semin Ophthalmol. 2013. (24010719) |
| Acute Syphilitic Posterior Placoid Chorioretinitis (ASPPC) | Anterior / Uveitis |  | Eandi CM, et al. Acute syphilitic posterior placoid chorioretinitis: report of a case series and comprehensive review of the literature. Retina. 2012. (22863970) |

## Sclera, iris and systemic disease — 26 conditions (6 urgent)

**Check first:** Juvenile xanthogranuloma, GPA and Kawasaki are urgent; nodular scleritis, Cogan syndrome and lupus retinopathy are not, though the existing Scleritis entry is. Essential iris atrophy was left out (not separable from ICE syndrome).

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Necrotising Anterior Scleritis (with Inflammation) | Anterior / Uveitis | yes | Dutta Majumder P, et al. Necrotizing Scleritis: A Review. Ocul Immunol Inflamm. 2024. (37279404) |
| Scleromalacia Perforans | Anterior / Uveitis |  | de Figueiredo LQ, et al. Scleromalacia perforans as an early manifestation of late-onset rheumatoid arthritis: a case-based review. Rheumatol Int. 2024. (37925382) |
| Nodular Anterior Scleritis | Anterior / Uveitis |  | Sainz de la Maza M, et al. Severity of scleritis and episcleritis. Ophthalmology. 1994. (8115160) |
| Nodular Episcleritis | Anterior / Uveitis |  | Watson PG, et al. Scleritis and episcleritis. Br J Ophthalmol. 1976. (1268179) |
| Infectious Scleritis | Anterior / Uveitis | yes | Chen X, et al. Etiology, Pathogens, Clinical Features and Treatment of Bacterial Scleritis. Semin Ophthalmol. 2023. (36794923) |
| Surgically Induced Necrotising Scleritis | Anterior / Uveitis | yes | Ruiz-Lozano RE, et al. The clinical and pathogenic spectrum of surgically-induced scleral necrosis: A review. Surv Ophthalmol. 2021. (33422510) |
| Blue Sclera (Osteogenesis Imperfecta) | Anterior / Uveitis |  | Treurniet S, et al. Ocular characteristics and complications in patients with osteogenesis imperfecta: a systematic review. Acta Ophthalmol. 2022. (34009739) |
| Anterior Scleral Staphyloma | Anterior / Uveitis |  | Chen J, et al. Giant anterior scleral staphyloma caused by blunt ocular trauma: a case report. BMC Ophthalmol. 2023. (37964186) |
| Senile Scleral Plaque | Anterior / Uveitis |  | Muhammad H, et al. Senile Scleral Plaque Mimicking an Intraocular Foreign Body. Cureus. 2025. (40046385) |
| Iris Naevus | Anterior / Uveitis |  | Shields CL, et al. Iris nevus growth into melanoma: analysis of 1611 consecutive eyes: the ABCDEF guide. Ophthalmology. 2013. (23290981) |
| Iris Pigment Epithelial Cyst | Anterior / Uveitis |  | Shields JA. Primary cysts of the iris. Trans Am Ophthalmol Soc. 1981. (7342411) |
| Iris Stromal Cyst | Anterior / Uveitis |  | Shields JA, et al. Iris cysts in children: classification, incidence, and management. The 1998 Torrence A Makley Jr Lecture. Br J Ophthalmol. 1999. (10365043) |
| Lisch Nodules (Neurofibromatosis Type 1) | Anterior / Uveitis |  | Anguita R, et al. Lisch Nodules. N Engl J Med. 2022. (35108472) |
| Juvenile Xanthogranuloma (Iris) | Anterior / Uveitis | yes | Pantalon A, et al. Iris juvenile xanthogranuloma in an infant - spontaneous hyphema and secondary glaucoma. Rom J Ophthalmol. 2017. (29450403) |
| Iris Neovascularisation (Early, Normal Pressure) | Anterior / Uveitis |  | Senthil S, et al. Neovascular glaucoma - A review. Indian J Ophthalmol. 2021. (33595466) |
| Traumatic Iridodialysis | Anterior / Uveitis |  | Hsiao CC, et al. Traumatic Iridodialysis. N Engl J Med. 2019. (30970191) |
| Iris Coloboma | Anterior / Uveitis |  | Pagon RA. Ocular coloboma. Surv Ophthalmol. 1981. (6782689) |
| Persistent Pupillary Membrane | Anterior / Uveitis |  | Gokhale V, et al. Persistent Pupillary Membrane. N Engl J Med. 2017. (28177872) |
| Iris Metastasis | Anterior / Uveitis |  | Shields CL, et al. Iris metastasis from systemic cancer in 104 patients: the 2014 Jerry A. Shields Lecture. Cornea. 2015. (25343701) |
| Granulomatosis with Polyangiitis (Ocular) | Anterior / Uveitis | yes | Sfiniadaki E, et al. Ocular Manifestations of Granulomatosis with Polyangiitis: A Review of the Literature. Ophthalmol Ther. 2019. (30875067) |
| Lupus Retinopathy (Systemic Lupus Erythematosus) | Retina |  | Azevedo LGB, et al. Lupus retinopathy: epidemiology and risk factors. Arq Bras Oftalmol. 2021. (34287516) |
| Relapsing Polychondritis (Ocular) | Anterior / Uveitis |  | Gallagher K, et al. The ocular manifestations of relapsing polychondritis. Int Ophthalmol. 2023. (36856986) |
| Cogan Syndrome | Anterior / Uveitis |  | Belfeki N, et al. Cogan's syndrome. A comprehensive review. Eur J Intern Med. 2025. (40383683) |
| Kawasaki Disease (Ocular) | Surface & Lids | yes | Shiari R, et al. Relationship between ocular involvement and clinical manifestations, laboratory findings, and coronary artery dilatation in Kawasaki disease. Eye (Lond). 2020. (31900436) |
| Ocular Melanocytosis (Naevus of Ota) | Anterior / Uveitis |  | Shields CL, et al. Association of ocular and oculodermal melanocytosis with the rate of uveal melanoma metastasis: analysis of 7872 consecutive eyes. JAMA Ophthalmol. 2013. (23681424) |
| Ocular Ochronosis (Alkaptonuria) | Anterior / Uveitis |  | Giansanti F, et al. Ocular Ochronosis in Alkaptonuria. Ophthalmology. 2022. (35773072) |

## Macula, inherited and drug-related retinal disease — 39 conditions (5 urgent)

**Check first:** Quinine toxicity, pre-eclampsia choroidopathy, PCV, myopic CNV and RAP are urgent, like existing wet AMD (the three CNV types by the founder, 2026-12-21). PAMM is not. Quinine requires a pupil sign plus the quinine chip; sudden loss of vision is a supporting sign again since decision 4 (2026-12-21).

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Polypoidal Choroidal Vasculopathy | Retina | yes | Cheung CMG, et al. Polypoidal Choroidal Vasculopathy: Definition, Pathogenesis, Diagnosis, and Management. Ophthalmology. 2018. (29331556) |
| Retinal Angiomatous Proliferation (Type 3 MNV) | Retina | yes | Yannuzzi LA, et al. Review of retinal angiomatous proliferation or type 3 neovascularization. Retina. 2008. (18327130) |
| Myopic Choroidal Neovascularisation | Retina | yes | Cheung CMG, et al. Myopic Choroidal Neovascularization: Review, Guidance, and Consensus Statement on Management. Ophthalmology. 2017. (28655539) |
| Adult-Onset Foveomacular Vitelliform Dystrophy | Retina |  | Chowers I, et al. Adult-onset foveomacular vitelliform dystrophy: A fresh perspective. Prog Retin Eye Res. 2015. (25681578) |
| Pattern Dystrophy of the RPE | Retina |  | Tsang SH, et al. Pattern Dystrophy. Adv Exp Med Biol. 2018. (30578490) |
| Sorsby Fundus Dystrophy | Retina |  | Anand-Apte B, et al. Sorsby fundus dystrophy: Insights from the past and looking to the future. J Neurosci Res. 2019. (30129971) |
| North Carolina Macular Dystrophy | Retina |  | Green DJ, et al. North Carolina Macular Dystrophy: Phenotypic Variability and Computational Analysis of Disease-Associated Noncoding Variants. Invest Ophthalmol Vis Sci. 2021. (34125159) |
| Doyne Honeycomb Retinal Dystrophy | Retina |  | Hulleman JD. Malattia Leventinese/Doyne Honeycomb Retinal Dystrophy: Similarities to Age-Related Macular Degeneration and Potential Therapies. Adv Exp Med Biol. 2016. (26427406) |
| X-Linked Retinoschisis | Retina |  | Rao P, et al. Congenital X-Linked Retinoschisis: An Updated Clinical Review. Asia Pac J Ophthalmol (Phila). 2018. (29633586) |
| Usher Syndrome | Retina |  | Tsang SH, et al. Ciliopathy: Usher Syndrome. Adv Exp Med Biol. 2018. (30578505) |
| Congenital Stationary Night Blindness | Retina |  | Tsang SH, et al. Congenital Stationary Night Blindness. Adv Exp Med Biol. 2018. (30578486) |
| Fundus Albipunctatus | Retina |  | Katagiri S, et al. RDH5-Related Fundus Albipunctatus in a Large Japanese Cohort. Invest Ophthalmol Vis Sci. 2020. (32232344) |
| Oguchi Disease | Retina |  | Dai Y, et al. Oguchi's disease: two cases and literature review. J Int Med Res. 2021. (34057838) |
| Bardet-Biedl Syndrome Retinopathy | Retina |  | Forsythe E, et al. Bardet-Biedl syndrome. Eur J Hum Genet. 2013. (22713813) |
| Cone-Rod Dystrophy | Retina |  | Hamel CP. Cone rod dystrophies. Orphanet J Rare Dis. 2007. (17270046) |
| Occult Macular Dystrophy | Retina |  | Miyake Y, et al. Occult macular dystrophy. Jpn J Ophthalmol. 2015. (25665791) |
| Enhanced S-Cone Syndrome | Retina |  | de Carvalho ER, et al. Enhanced S-Cone Syndrome: Spectrum of Clinical, Imaging, Electrophysiologic, and Genetic Findings in a Retrospective Case Series of 56 Patients. Ophthalmol Retina. 2021. (32679203) |
| Cuticular Drusen | Retina |  | Boon CJF, et al. Cuticular drusen: stars in the sky. Prog Retin Eye Res. 2013. (24028794) |
| Reticular Pseudodrusen (Subretinal Drusenoid Deposits) | Retina |  | Monge M, et al. Subretinal drusenoid deposits: An update. Taiwan J Ophthalmol. 2022. (35813798) |
| Pachychoroid Pigment Epitheliopathy | Retina |  | Cheung CMG, et al. Pachychoroid disease. Eye (Lond). 2019. (29995841) |
| Focal Choroidal Excavation | Retina |  | Verma S, et al. Focal choroidal excavation: review of literature. Br J Ophthalmol. 2021. (32788327) |
| Dome-Shaped Macula | Retina |  | Kumar V, et al. Dome-shaped macula-Review of literature. Surv Ophthalmol. 2021. (33245953) |
| Myopic Traction Maculopathy (Foveoschisis) | Retina |  | Parolini B, et al. The new Myopic Traction Maculopathy Staging System. Eur J Ophthalmol. 2021. (32506945) |
| Lamellar Macular Hole | Retina |  | Hubschman JP, et al. Optical coherence tomography-based consensus definition for lamellar macular hole. Br J Ophthalmol. 2020. (32107208) |
| Macular Pseudohole | Retina |  | Ku HC, et al. Angulation of the inner nuclear layer as an indicator of the severity of macular pseudohole. Graefes Arch Clin Exp Ophthalmol. 2021. (32648155) |
| Paracentral Acute Middle Maculopathy | Retina |  | Moura-Coelho N, et al. Paracentral acute middle maculopathy-review of the literature. Graefes Arch Clin Exp Ophthalmol. 2020. (32661700) |
| Acute Macular Neuroretinopathy | Retina |  | Bhavsar KV, et al. Acute macular neuroretinopathy: A comprehensive review of the literature. Surv Ophthalmol. 2016. (26973287) |
| Tamoxifen Maculopathy | Retina |  | Tenney S, et al. Tamoxifen retinopathy: A comprehensive review. Surv Ophthalmol. 2024. (37482306) |
| Pentosan Polysulfate Maculopathy | Retina |  | Lindeke-Myers A, et al. Pentosan polysulfate maculopathy. Surv Ophthalmol. 2022. (34000253) |
| Thioridazine Retinopathy | Retina |  | Kozy D, et al. Nummular thioridazine retinopathy. Retina. 1984. (6531521) |
| Quinine Retinal Toxicity | Retina | yes | Su D, et al. QUININE TOXICITY: MULTIMODAL RETINAL IMAGING AND ELECTRORETINOGRAPHY FINDINGS. Retin Cases Brief Rep. 2017. (27662234) |
| Desferrioxamine Retinopathy | Retina |  | Di Nicola M, et al. Functional and Structural Abnormalities in Deferoxamine Retinopathy: A Review of the Literature. Biomed Res Int. 2015. (26167477) |
| MEK-Inhibitor Serous Retinopathy | Retina |  | Francis JH, et al. Clinical and Morphologic Characteristics of MEK Inhibitor-Associated Retinopathy: Differences from Central Serous Chorioretinopathy. Ophthalmology. 2017. (28709702) |
| Interferon Retinopathy | Retina |  | Xue JH, et al. Interferon-associated retinopathy risk in patients with diabetes and hypertensive hepatitis C. World J Gastroenterol. 2014. (24966622) |
| Vigabatrin Retinal Toxicity | Retina |  | Wright T, et al. VIGABATRIN TOXICITY IN INFANCY IS ASSOCIATED WITH RETINAL DEFECT IN ADOLESCENCE: A Prospective Observational Study. Retina. 2017. (27552291) |
| Laser Pointer Maculopathy | Retina |  | Bhavsar KV, et al. Retinal injury from handheld lasers: a review. Surv Ophthalmol. 2021. (32628946) |
| Pre-eclampsia / HELLP Choroidopathy | Retina | yes | Lee CS, et al. Serous retinal detachment in preeclampsia and malignant hypertension. Eye (Lond). 2019. (31089238) |
| Fingolimod-Associated Macular Oedema | Retina |  | Jain N, et al. Fingolimod-associated macular edema: incidence, detection, and management. Neurology. 2012. (22371414) |
| Retinal Pigment Epithelial Tear | Retina |  | Mitchell P, et al. MANAGEMENT OF RETINAL PIGMENT EPITHELIUM TEAR DURING ANTI-VASCULAR ENDOTHELIAL GROWTH FACTOR THERAPY. Retina. 2021. (33346626) |

## Retinal vessels, periphery, tumours, children and trauma — 40 conditions (11 urgent)

**Check first:** Leukaemic, hyperviscosity and hypertensive choroidopathy, cilioretinal artery occlusion and retinal dialysis are urgent. Vitreous haemorrhage and sudden loss of vision are listed again where clinically true since decision 4 (2026-12-21): both now raise their own urgent alert.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Cilioretinal Artery Occlusion | Retina | yes | Stoffelns BM, Laspas P. Cilioretinal artery occlusion. Klin Monbl Augenheilkd. 2015. (25902112) |
| Ophthalmic Artery Occlusion | Retina | yes | Lee JS, et al. Iatrogenic ophthalmic artery occlusion and retinal artery occlusion. Prog Retin Eye Res. 2020. (32165219) |
| Combined Central Retinal Artery and Vein Occlusion | Retina | yes | Raval V, et al. Combined retinal vascular occlusion: Demography, clinical features, visual outcome, systemic co-morbidities, and literature review. Indian J Ophthalmol. 2020. (32971625) |
| Idiopathic Retinal Vasculitis, Aneurysms and Neuroretinitis (IRVAN) | Retina |  | Samuel MA, et al. Idiopathic retinitis, vasculitis, aneurysms, and neuroretinitis (IRVAN): new observations and a proposed staging system. Ophthalmology. 2007. (17678691) |
| Leukaemic Retinopathy | Retina | yes | Koshy J, et al. Ophthalmic manifestations of acute and chronic leukemias presenting to a tertiary care center in India. Indian J Ophthalmol. 2015. (26576524) |
| Anaemic Retinopathy | Retina |  | Venkatesh R, et al. Determinants for Anemic Retinopathy. Beyoglu Eye J. 2023. (37521879) |
| Hyperviscosity Retinopathy | Retina | yes | Kuo HH, Shen EP. Hyperviscosity retinopathy as the initial presentation of aggressive multiple myeloma. Tzu Chi Med J. 2020. (33163389) |
| Hypertensive Choroidopathy (Elschnig Spots) | Retina | yes | Bourke K, et al. Hypertensive choroidopathy. J Clin Hypertens (Greenwich). 2004. (15308890) |
| HIV Microvasculopathy (Non-infectious HIV Retinopathy) | Retina |  | Harkins T. Noninfectious retinopathy. Optom Vis Sci. 1995. (7667005) |
| Radiation Retinopathy | Retina |  | Sahoo NK, et al. Radiation Retinopathy: Detection and Management Strategies. Clin Ophthalmol. 2021. (34526764) |
| Lipaemia Retinalis | Retina |  | Ganne P, et al. Lipemia Retinalis. Ophthalmol Retina. 2022. (35933120) |
| Retinal Racemose Haemangioma (Wyburn-Mason) | Retina |  | Shameem Y, et al. Wyburn-Mason Syndrome: A Narrative Review. Cureus. 2024. (39347253) |
| Giant Retinal Tear | Retina | yes | Lee S, Kim J. Rhegmatogenous Retinal Detachment with Giant Retinal Tear: Case Series and Literature Review. J Clin Med. 2024. (39200832) |
| Retinal Dialysis | Retina | yes | Hamrick KE, Helgeson MK. Retinal dialysis. Optom Clin. 1992. (1463917) |
| Vitreous Base Avulsion | Retina |  | Cox MS, Schepens CL, Freeman HM. Retinal detachment due to ocular contusion. Arch Ophthalmol. 1966. (5955152) |
| Tractional Retinal Detachment (Diabetic) | Retina |  | Sternfeld A, et al. Advantages of diabetic tractional retinal detachment repair. Clin Ophthalmol. 2015. (26604667) |
| Exudative (Serous) Retinal Detachment | Retina |  | Amer R, Nalci H, Yalcindag N. Exudative retinal detachment. Surv Ophthalmol. 2017. (28506603) |
| Proliferative Vitreoretinopathy | Retina |  | Pastor JC, et al. Proliferative vitreoretinopathy: A new concept of disease pathogenesis and practical consequences. Prog Retin Eye Res. 2016. (26209346) |
| Atrophic Retinal Hole | Retina |  | Benson WE, Morse PH. The prognosis of retinal detachment due to lattice degeneration. Ann Ophthalmol. 1978. (736407) |
| Retinal Tufts | Retina |  | Byer NE. Relationship of cystic retinal tufts to retinal detachment. Dev Ophthalmol. 1981. (7262422) |
| Pavingstone Degeneration | Retina |  | Pierro L, et al. Peripheral retinal changes and axial myopia. Retina. 1992. (1565864) |
| White Without Pressure | Retina |  | Orlin A, et al. Ultra-widefield fluorescein angiography of white without pressure. Clin Ophthalmol. 2013. (23737658) |
| Meridional Fold | Retina |  | Spencer LM, Foos RY, Straatsma BR. Meridional folds and meridional complexes of the peripheral retina. Trans Am Acad Ophthalmol Otolaryngol. 1969. (5771007) |
| Synchysis Scintillans | Retina |  | Yang Z, Chen Y, Zhao X. Synchysis Scintillans After Long-Standing History of Retinal Detachment. JAMA Ophthalmol. 2024. (39297902) |
| Active Retinopathy of Prematurity | Retina | yes | Chiang MF, et al. International Classification of Retinopathy of Prematurity, Third Edition. Ophthalmology. 2021. (34247850) |
| Persistent Fetal Vasculature | Retina |  | Chen C, Xiao H, Ding X. Persistent Fetal Vasculature. Asia Pac J Ophthalmol (Phila). 2019. (30375202) |
| Incontinentia Pigmenti Retinopathy | Retina |  | Danford ID, et al. The Prevalence of Retinal Disease and Associated CNS Disease in Young Patients with Incontinentia Pigmenti. Ophthalmol Retina. 2022. (35691580) |
| Norrie Disease | Retina |  | Warden SM, Andreoli CM, Mukai S. The Wnt signaling pathway in familial exudative vitreoretinopathy and Norrie disease. Semin Ophthalmol. 2007. (18097984) |
| Retinal Haemorrhages in Abusive Head Trauma | Retina | yes | Maguire SA, et al. Retinal haemorrhages and related findings in abusive and non-abusive head trauma: a systematic review. Eye (Lond). 2013. (23079748) |
| Retinal Capillary Haemangioblastoma (von Hippel-Lindau) | Retina |  | Wiley HE, et al. Management of Retinal Hemangioblastoma in von Hippel-Lindau Disease. Retina. 2019. (31259811) |
| Combined Hamartoma of the Retina and RPE | Retina |  | Ozdek S, et al. Combined Hamartoma of the Retina and Retinal Pigment Epithelium at Pediatric Age: Surgical Versus Conservative Approach. Retina. 2023. (36228191) |
| Vasoproliferative Tumour of the Retina | Retina |  | Shields CL, et al. Vasoproliferative tumors of the ocular fundus. Classification and clinical manifestations in 103 patients. Arch Ophthalmol. 1995. (7748132) |
| Ciliary Body Melanoma | Retina |  | Simpson ER. Ciliary body melanoma: a special challenge. Can J Ophthalmol. 2004. (15327101) |
| Choroidal Lymphoma | Retina |  | Mashayekhi A, et al. Choroidal lymphoma: clinical features and association with systemic lymphoma. Ophthalmology. 2014. (23978622) |
| Peripheral Exudative Haemorrhagic Chorioretinopathy | Retina |  | Elwood KF, et al. Peripheral Exudative Hemorrhagic Chorioretinopathy (PEHCR): Diagnostic and Therapeutic Challenges. Medicina (Kaunas). 2023. (37763626) |
| Chorioretinitis Sclopetaria | Retina |  | Beatty S, et al. Chorioretinitis sclopetaria. Injury. 2000. (10716052) |
| Suprachoroidal Haemorrhage | Retina | yes | Chu TG, Green RL. Suprachoroidal hemorrhage. Surv Ophthalmol. 1999. (10416790) |
| Talc Retinopathy | Retina |  | Tse DT, Ober RR. Talc retinopathy. Am J Ophthalmol. 1980. (6160767) |
| Bilateral Diffuse Uveal Melanocytic Proliferation (BDUMP) | Retina |  | Klemp K, et al. Bilateral diffuse uveal melanocytic proliferation: Case report and literature review. Acta Ophthalmol. 2017. (28636126) |
| Emulsified Silicone Oil | Retina |  | Miller JB, Papakostas TD, Vavvas DG. Complications of emulsified silicone oil after retinal detachment repair. Semin Ophthalmol. 2014. (25325856) |

## Optic nerve, visual pathway and cortex — 31 conditions (10 urgent)

**Check first:** Cerebral venous sinus thrombosis now appears, with an urgent alert, in the top 3 of Papilledema and IIH (intended: it is the mimic to exclude). Optic pathway glioma needs Lisch nodules, so a glioma without NF1 is not caught. Uhthoff, Alice in Wonderland syndrome and occipital lobe epilepsy are borderline as eye conditions.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Neuromyelitis Optica Spectrum Disorder (Optic Neuritis) | Neuro-Ophthalmic | yes | Huda S, et al. Neuromyelitis optica spectrum disorders. Clin Med (Lond). 2019. (30872305) |
| MOG Antibody-Associated Optic Neuritis | Neuro-Ophthalmic |  | Banwell B, et al. Diagnosis of myelin oligodendrocyte glycoprotein antibody-associated disease: International MOGAD Panel proposed criteria. Lancet Neurol. 2023. (36706773) |
| Posterior Ischaemic Optic Neuropathy | Neuro-Ophthalmic | yes | Buono LM, Foroozan R. Perioperative posterior ischemic optic neuropathy: review of the literature. Surv Ophthalmol. 2005. (15621075) |
| Ethambutol Optic Neuropathy | Neuro-Ophthalmic |  | Chamberlain PD, et al. Ethambutol optic neuropathy. Curr Opin Ophthalmol. 2017. (28759559) |
| Methanol Optic Neuropathy | Neuro-Ophthalmic | yes | Sanaei-Zadeh H, et al. Outcomes of visual disturbances after methanol poisoning. Clin Toxicol (Phila). 2011. (21370946) |
| Dominant Optic Atrophy (Kjer) | Neuro-Ophthalmic |  | Lenaers G, et al. Dominant optic atrophy. Orphanet J Rare Dis. 2012. (22776096) |
| Optic Pathway Glioma (Childhood / NF1) | Neuro-Ophthalmic |  | Chen Y, et al. An Overview of Optic Pathway Glioma With Neurofibromatosis Type 1: Pathogenesis, Risk Factors, and Therapeutic Strategies. Invest Ophthalmol Vis Sci. 2024. (38837168) |
| Radiation Optic Neuropathy | Neuro-Ophthalmic | yes | Carey AR, et al. Radiation-induced optic neuropathy: a review. Br J Ophthalmol. 2023. (36418146) |
| Infiltrative Optic Neuropathy (Leukaemia / Lymphoma) | Neuro-Ophthalmic | yes | Lee V, et al. Leukemic and Lymphomatous Optic Neuropathy: A Case Series. J Neuroophthalmol. 2021. (34629409) |
| Optic Perineuritis | Neuro-Ophthalmic |  | Hickman SJ. Optic Perineuritis. Curr Neurol Neurosci Rep. 2016. (26753870) |
| Morning Glory Disc Anomaly | Neuro-Ophthalmic |  | Wang YY, et al. Moyamoya Disease Associated With Morning Glory Disc Anomaly and Other Ophthalmic Findings: A Mini-Review. Front Neurol. 2020. (32499749) |
| Megalopapilla | Neuro-Ophthalmic |  | Randhawa S, et al. Megalopapilla, not glaucoma. Arch Ophthalmol. 2007. (17698767) |
| Superior Segmental Optic Nerve Hypoplasia | Neuro-Ophthalmic |  | Yamamoto T. Superior segmental optic hypoplasia as a differential diagnosis of glaucoma. Taiwan J Ophthalmol. 2019. (31198664) |
| Peripapillary Staphyloma | Neuro-Ophthalmic |  | Gottlieb JL, et al. Peripapillary staphyloma. Am J Ophthalmol. 1997. (9262555) |
| Pituitary Apoplexy | Neuro-Ophthalmic | yes | Briet C, et al. Pituitary Apoplexy. Endocr Rev. 2015. (26414232) |
| Craniopharyngioma | Neuro-Ophthalmic |  | Wan MJ, et al. Long-term visual outcomes of craniopharyngioma in children. J Neurooncol. 2018. (29344823) |
| Cerebral Venous Sinus Thrombosis (Papilloedema) | Neuro-Ophthalmic | yes | Liu KC, et al. Presentation and Progression of Papilledema in Cerebral Venous Sinus Thrombosis. Am J Ophthalmol. 2020. (31926886) |
| Charles Bonnet Syndrome | Neuro-Ophthalmic |  | Hamedani AG, Pelak VS. The Charles Bonnet Syndrome: a Systematic Review of Diagnostic Criteria. Curr Treat Options Neurol. 2019. (31342218) |
| Visual Snow Syndrome | Neuro-Ophthalmic |  | Traber GL, et al. Visual snow syndrome: a review on diagnosis, pathophysiology, and treatment. Curr Opin Neurol. 2020. (31714263) |
| Functional (Non-Organic) Visual Loss | Neuro-Ophthalmic |  | Dhanji S, Lawlor M. Functional visual loss. Curr Opin Neurol. 2017. (28141741) |
| Palinopsia | Neuro-Ophthalmic |  | Gersztenkorn D, Lee AG. Palinopsia revamped: a systematic review of the literature. Surv Ophthalmol. 2015. (25113609) |
| Posterior Cortical Atrophy | Neuro-Ophthalmic |  | Schott JM, Crutch SJ. Posterior Cortical Atrophy. Continuum (Minneap Minn). 2019. (30707187) |
| Cortical Blindness (Bilateral Occipital) | Neuro-Ophthalmic | yes | Kwong Yew K, et al. Recurrent bilateral occipital infarct with cortical blindness and anton syndrome. Case Rep Ophthalmol Med. 2014. (24744933) |
| Posterior Reversible Encephalopathy Syndrome (PRES) | Neuro-Ophthalmic | yes | Lifson N, et al. Ophthalmic Manifestations of Posterior Reversible Encephalopathy Syndrome. Neuroophthalmology. 2019. (31312242) |
| Vertebrobasilar Transient Visual Loss | Neuro-Ophthalmic | yes | Balmitgere T, Vighetto A. [Transient binocular visual loss: a diagnostic approach]. J Fr Ophtalmol. 2009. (19932523) |
| Wolfram Syndrome (Optic Atrophy) | Neuro-Ophthalmic |  | Urano F. Wolfram Syndrome: Diagnosis, Management, and Treatment. Curr Diab Rep. 2016. (26742931) |
| Amiodarone Optic Neuropathy | Neuro-Ophthalmic |  | Chen D, Hedges TR. Amiodarone optic neuropathy--review. Semin Ophthalmol. 2003. (15513002) |
| Optic Tract Syndrome | Neuro-Ophthalmic |  | Newman SA, Miller NR. Optic tract syndrome. Neuro-ophthalmologic considerations. Arch Ophthalmol. 1983. (6882255) |
| Uhthoff Phenomenon | Neuro-Ophthalmic |  | Jain A, et al. Wilhelm Uhthoff and Uhthoff's phenomenon. Mult Scler. 2020. (31621479) |
| Alice in Wonderland Syndrome | Neuro-Ophthalmic |  | Blom JD. Alice in Wonderland syndrome: A systematic review. Neurol Clin Pract. 2016. (27347442) |
| Occipital Lobe Epilepsy (Visual Seizures) | Neuro-Ophthalmic |  | Detchou D, Barrie U. Occipital lobe epilepsy surgery: treating seizures in the posterior cortex. Neurosurg Rev. 2024. (39212792) |

## Eye movements, pupils and nystagmus — 31 conditions (7 urgent)

**Check first:** Painful Horner (carotid dissection) now enters the Horner Syndrome top 3, and One-and-a-Half Syndrome the INO top 3. Opsoclonus is on the urgent route but has no urgent flag. Physiological anisocoria has only two supporting findings.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Argyll Robertson Pupil | Neuro-Ophthalmic |  | Thompson HS, et al. The Argyll Robertson pupil. J Neuroophthalmol. 2006. (16845316) |
| Pharmacological Mydriasis | Neuro-Ophthalmic |  | Kokulu K, et al. Pharmacologic anisocoria due to nebulized ipratropium bromide: A diagnostic challenge. Am J Emerg Med. 2019. (30948255) |
| Physiological (Simple) Anisocoria | Neuro-Ophthalmic |  | Lam BL, et al. The prevalence of simple anisocoria. Am J Ophthalmol. 1987. (3605282) |
| Tadpole Pupil | Neuro-Ophthalmic |  | Kawasaki A, et al. Tadpole pupil. Neurology. 2012. (22927680) |
| Painful Horner Syndrome (Carotid Artery Dissection) | Neuro-Ophthalmic | yes | Debette S, et al. Cervical-artery dissections: predisposing factors, diagnosis, and outcome. Lancet Neurol. 2009. (19539238) |
| Miller Fisher Syndrome | Neuro-Ophthalmic | yes | Wakerley BR, et al. Guillain-Barré and Miller Fisher syndromes--new diagnostic classification. Nat Rev Neurol. 2014. (25072194) |
| Wernicke Encephalopathy | Neuro-Ophthalmic | yes | Sinha S, et al. Wernicke Encephalopathy-Clinical Pearls. Mayo Clin Proc. 2019. (31171116) |
| Progressive Supranuclear Palsy | Neuro-Ophthalmic |  | Höglinger GU, et al. Clinical diagnosis of progressive supranuclear palsy: The movement disorder society criteria. Mov Disord. 2017. (28467028) |
| One-and-a-Half Syndrome | Neuro-Ophthalmic |  | Wall M, et al. The one-and-a-half syndrome--a unilateral disorder of the pontine tegmentum: a study of 20 cases and review of the literature. Neurology. 1983. (6683820) |
| Horizontal Gaze Palsy | Neuro-Ophthalmic | yes | Heo JH, et al. Pure motor hemiplegia with conjugate lateral gaze palsy in pontine lacunar infarction. Yonsei Med J. 1996. (8967115) |
| Botulism | Neuro-Ophthalmic | yes | Penas SC, et al. Ophthalmic manifestations in 18 patients with botulism diagnosed in Porto, Portugal between 1998 and 2003. J Neuroophthalmol. 2005. (16340490) |
| Lambert-Eaton Myasthenic Syndrome | Neuro-Ophthalmic |  | Titulaer MJ, et al. Lambert-Eaton myasthenic syndrome: from clinical characteristics to therapeutic strategies. Lancet Neurol. 2011. (22094130) |
| Ocular Neuromyotonia | Neuro-Ophthalmic |  | Soares-Dos-Reis R, et al. Ocular neuromyotonia. Pract Neurol. 2018. (29467180) |
| Mobius Syndrome | Neuro-Ophthalmic |  | Momtchilova M, et al. [Möbius syndrome: ocular and clinical manifestations]. J Fr Ophtalmol. 2007. (17318102) |
| Congenital Fibrosis of the Extraocular Muscles (CFEOM) | Neuro-Ophthalmic |  | Price JM, et al. Congenital fibrosis of the extraocular muscles: review of recent literature. Curr Opin Ophthalmol. 2019. (31313749) |
| Gaze-Evoked Nystagmus | Neuro-Ophthalmic |  | Romano F, et al. Gaze-evoked nystagmus induced by alcohol intoxication. J Physiol. 2017. (27981586) |
| Upbeat Nystagmus | Neuro-Ophthalmic |  | Marcelli V, et al. Upbeat nystagmus: a clinical and pathophysiological review. Front Neurol. 2025. (40667472) |
| Periodic Alternating Nystagmus | Neuro-Ophthalmic |  | Shallo-Hoffmann J, et al. Recognizing periodic alternating nystagmus. Strabismus. 2001. (11840355) |
| See-Saw Nystagmus | Neuro-Ophthalmic |  | Hari Kumar KVS, et al. Seesaw Nystagmus. N Engl J Med. 2017. (28614692) |
| Opsoclonus / Ocular Flutter | Neuro-Ophthalmic | yes | Oh SY, et al. Update on opsoclonus-myoclonus syndrome in adults. J Neurol. 2019. (30483882) |
| Benign Paroxysmal Positional Vertigo (BPPV) | Neuro-Ophthalmic |  | Bhattacharyya N, et al. Clinical Practice Guideline: Benign Paroxysmal Positional Vertigo (Update). Otolaryngol Head Neck Surg. 2017. (28248609) |
| Vestibular Neuritis | Neuro-Ophthalmic |  | Bae CH, et al. Current diagnosis and treatment of vestibular neuritis: a narrative review. J Yeungnam Med Sci. 2022. (34411472) |
| Bilateral Vestibulopathy | Neuro-Ophthalmic |  | Strupp M, et al. Bilateral vestibulopathy: Diagnostic criteria Consensus document of the Classification Committee of the Bárány Society. J Vestib Res. 2017. (29081426) |
| Spasm of the Near Reflex | Neuro-Ophthalmic |  | Goldstein JH, et al. Spasm of the near reflex: a spectrum of anomalies. Surv Ophthalmol. 1996. (8658338) |
| Cluster Headache with Ocular Features | Neuro-Ophthalmic |  | Hoffmann J, et al. Diagnosis, pathophysiology, and management of cluster headache. Lancet Neurol. 2018. (29174963) |
| Trigeminal Neuralgia (Ocular Pain) | Neuro-Ophthalmic |  | Cruccu G, et al. Trigeminal Neuralgia. N Engl J Med. 2020. (32813951) |
| Aberrant Regeneration of the Third Nerve | Neuro-Ophthalmic |  | Oke I, et al. Aberrant regeneration in an international registry of patients with 3rd-nerve palsy. Eur J Ophthalmol. 2023. (37265190) |
| Congenital Ocular Motor Apraxia | Neuro-Ophthalmic |  | Gonçalves Carrasquinho S, et al. Congenital ocular motor apraxia. Eur J Ophthalmol. 2008. (18320523) |
| Lateral Medullary (Wallenberg) Syndrome | Neuro-Ophthalmic | yes | Kim JS. Pure lateral medullary infarction: clinical-radiological correlation of 130 acute, consecutive patients. Brain. 2003. (12805095) |
| Oculogyric Crisis (Drug-Induced) | Neuro-Ophthalmic |  | Mahal P, et al. Spotlight on Oculogyric Crisis: A Review. Indian J Psychol Med. 2021. (34349300) |
| Voluntary Nystagmus | Neuro-Ophthalmic |  | Neppert B, et al. Familial voluntary nystagmus. Strabismus. 2006. (16760118) |

## Strabismus, binocular vision, children and refraction — 36 conditions (0 urgent)

**Check first:** Consecutive Esotropia now enters the Esotropia top 3. Acute acquired comitant esotropia is not urgent, though its text says a neurological cause must be ruled out. Visual stress (pattern-related) has debated evidence and says so.

| Condition | Domain | Urgent | Source (PMID) |
|---|---|---|---|
| Microtropia (Monofixation Syndrome) | Binocular Vision |  | Hahn E, Cadera W, Orton RB. Factors associated with binocular single vision in microtropia/monofixation syndrome. Can J Ophthalmol. 1991. (2013019) |
| Acute Acquired Comitant Esotropia | Binocular Vision |  | Nishikawa N, Sato M. Acute acquired comitant esotropia: Current understanding of its etiological classification and treatment strategies. Taiwan J Ophthalmol. 2025. (40213304) |
| Sagging Eye Syndrome | Binocular Vision |  | Chaudhuri Z, Demer JL. Sagging eye syndrome: connective tissue involution as a cause of horizontal and vertical strabismus in older patients. JAMA Ophthalmol. 2013. (23471194) |
| Heavy Eye Syndrome (Myopic Strabismus Fixus) | Binocular Vision |  | Hennein L, Robbins SL. Heavy eye syndrome: Myopia-induced strabismus. Surv Ophthalmol. 2021. (32522490) |
| A-Pattern Strabismus | Binocular Vision |  | Debert I, Darcie ALF, Polati M. Bilateral superior oblique temporal tenectomy for the treatment of A-pattern strabismus. J AAPOS. 2020. (32861855) |
| V-Pattern Strabismus | Binocular Vision |  | Caldeira JA. V-pattern esotropia: a review; and a study of the outcome after bilateral recession of the inferior oblique muscle: a retrospective study of 78 consecutive patients. Binocul Vis Strabismus Q. 2003. (12597768) |
| Primary Inferior Oblique Overaction | Binocular Vision |  | Ozsoy E, Gunduz A, Ozturk E, Cankaya C. Surgical Management of Primary Inferior Oblique Muscle Overaction: A Subgroup-Specific Surgical Approach. Beyoglu Eye J. 2020. (35098060) |
| Superior Oblique Overaction | Binocular Vision |  | Sun C, Wang Z, Xia B. Modified superior oblique intrasheath tenectomy in A-pattern with superior oblique overaction. BMC Ophthalmol. 2021. (33882877) |
| Congenital Superior Oblique Palsy (Decompensated) | Binocular Vision |  | Demer JL. Vertical Comitance of Hypertropia in Congenital and Acquired Superior Oblique Palsy. J Neuroophthalmol. 2022. (34670252) |
| Cyclic Esotropia | Binocular Vision |  | Abdelaal AM, Alhemidan A, Alabdulqader RA, Jeddawi LH. Cyclic Esotropia Managed With Botulinum A Toxin Injections: A Report of Four Cases and Literature Review. Cureus. 2023. (37908945) |
| Nystagmus Blockage Syndrome | Binocular Vision |  | Isenberg SJ, Yee RD. The ETHAN syndrome. Ann Ophthalmol. 1986. (3813360) |
| Partially Accommodative Esotropia | Binocular Vision |  | Elkhawaga M, Kassem A, Helaly H, El Shakankiri N, Elkamshoushy A. Treatment of partially accommodative esotropia in children using a medial rectus muscle fenestration technique. J AAPOS. 2022. (34973447) |
| Dissociated Horizontal Deviation | Binocular Vision |  | Brodsky MC, Fray KJ. Dissociated horizontal deviation after surgery for infantile esotropia: clinical characteristics and proposed pathophysiologic mechanisms. Arch Ophthalmol. 2007. (18071123) |
| Monocular Elevation Deficiency | Binocular Vision |  | Struck MC, Larson JC. Surgery for Supranuclear Monocular Elevation Deficiency. Strabismus. 2015. (26669423) |
| Deprivation Amblyopia | Binocular Vision |  | Kaur S, Sharda S, Aggarwal H, Dadeya S. Comprehensive review of amblyopia: Types and management. Indian J Ophthalmol. 2023. (37417105) |
| Bilateral Refractive (Isoametropic) Amblyopia | Binocular Vision |  | Wallace DK, Chandler DL, Beck RW, et al. Treatment of bilateral refractive amblyopia in children three to less than 10 years of age. Am J Ophthalmol. 2007. (17707330) |
| Meridional Amblyopia | Binocular Vision |  | Harvey EM. Development and treatment of astigmatism-related amblyopia. Optom Vis Sci. 2009. (19430327) |
| Post-Concussion Vision Syndrome | Binocular Vision |  | Gallaway M, Scheiman M, Mitchell GL. Vision Therapy for Post-Concussion Vision Disorders. Optom Vis Sci. 2017. (27505624) |
| Restrictive Strabismus after Scleral Buckle or Drainage Device | Binocular Vision |  | Chang JH, Hutchinson AK, Zhang M, Lambert SR. Strabismus surgery outcomes after scleral buckling procedures for retinal reattachment. Strabismus. 2013. (24299332) |
| Delayed Visual Maturation | Binocular Vision |  | Lloyd A, Hadfield M. Average recovery time from delayed visual maturation. Int Ophthalmol. 2021. (33786710) |
| Basic Esophoria | Binocular Vision |  | Pichler U, Schmidbauer E, Hermann P, Wagner H, Bolz M, Mursch-Edlmayr AS. A comparative study of various prism adaptation forms in the surgical management of esophoria. Acta Ophthalmol. 2022. (34431217) |
| Consecutive Esotropia | Binocular Vision |  | Kang H, Shin HJ, Lee AG. Risk of consecutive esotropia after surgery for intermittent exotropia according to passive duction force. PLoS One. 2023. (36795708) |
| Central Fusion Disruption (Horror Fusionis) | Binocular Vision |  | Sharkey JA, Sellar PW. Acquired central fusion disruption following cataract extraction. J Pediatr Ophthalmol Strabismus. 1994. (7714704) |
| Visual Stress (Pattern-Related) | Binocular Vision |  | Evans BJW, Allen PM, Wilkins AJ. A Delphi study to develop practical diagnostic guidelines for visual stress (pattern-related visual stress). J Optom. 2017. (27890547) |
| Near-Work-Induced Transient Myopia | Refractive |  | Ong E, Ciuffreda KJ. Nearwork-induced transient myopia: a critical review. Doc Ophthalmol. 1995. (8861637) |
| Latent Hyperopia | Refractive |  | Silbert JA, Alexander A. Cyclotherapy in the treatment of symptomatic latent hyperopia. J Am Optom Assoc. 1987. (3819287) |
| Index Myopia (Lens-Induced Myopic Shift) | Refractive |  | Cho YK, Huang W, Nishimura E. Myopic refractive shift represents dense nuclear sclerosis and thin lens in lenticular myopia. Clin Exp Optom. 2013. (23700989) |
| Diabetic Refractive Shift | Refractive |  | Giusti C. Transient hyperopic refractive changes in newly diagnosed juvenile diabetes. Swiss Med Wkly. 2003. (12811676) |
| Night Myopia | Refractive |  | Charman WN. Night myopia and driving. Ophthalmic Physiol Opt. 1996. (8944194) |
| Drug-Induced Accommodative Paresis | Refractive |  | Mateo Montoya A, Mavrakanas N, Schutz JS. Acute anticholinergic syndrome from Atropa belladonna mistaken for blueberries. Eur J Ophthalmol. 2009. (19123171) |
| Spectacle Non-Tolerance | Refractive |  | Bist J, Kaphle D, Marasini S, Kandel H. Spectacle non-tolerance in clinical practice - a systematic review with meta-analysis. Ophthalmic Physiol Opt. 2021. (33751648) |
| Progressive Addition Lens Adaptation Difficulty | Refractive |  | Hutchings N, Irving EL, Jung N, Dowling LM, Wells KA, Lillakas L. Eye and head movement alterations in naïve progressive addition lens wearers. Ophthalmic Physiol Opt. 2007. (17324203) |
| Monovision Intolerance | Refractive |  | Evans BJ. Monovision: a review. Ophthalmic Physiol Opt. 2007. (17718882) |
| Chalazion-Induced Astigmatism | Refractive |  | Jin KW, Shin YJ, Hyon JY. Effects of chalazia on corneal astigmatism : Large-sized chalazia in middle upper eyelids compress the cornea and induce the corneal astigmatism. BMC Ophthalmol. 2017. (28359272) |
| Progressive Childhood Myopia | Refractive |  | Huang HM, Chang DS, Wu PC. The Association between Near Work Activities and Myopia in Children-A Systematic Review and Meta-Analysis. PLoS One. 2015. (26485393) |
| Refractive Surprise after Cataract Surgery | Refractive |  | Gurnani B, Kaur K. Refractive Surprises After Cataract Surgery: Identification and Management in Optometric Practice- A Comprehensive Review. Clin Optom (Auckl). 2026. (42083643) |

