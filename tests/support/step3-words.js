/* Everyday ways of saying the step-3 complaints (v1.19.108). Each form must
   give its token; each "not" form must not. tests/complaint-step3.test.js. */
module.exports = {
  red_patch: { yes: ["red patch on the white of my eye", "blood spot in my eye since morning", "blood in the white of my eye", "bleeding in the white part of the eye", "a red blotch on my eye", "blood clot in my eye", "eye white has turned red in one spot", "subconjunctival haemorrhage"], not: ["red spots on my eyelid", "red eye with discharge"] },
  lagophthalmos: { yes: ["can't close my eye", "can’t close my eye", "cannot close my right eye", "eye can not close", "my eye won't shut", "unable to shut my left eye", "eye stays open when I sleep", "eyelid doesn't close fully", "can not close the eye completely"], not: ["close my eyes to read", "I close one eye in the sun"] },
  facial_weakness: { yes: ["face drooping", "one side of my face has dropped", "mouth has gone to one side", "my mouth is deviated", "face is crooked", "facial paralysis", "bell's palsy", "half my face is weak", "face drooped since this morning"], not: ["droopy eyelids", "puffy face"] },
  transient_vision_loss: { yes: ["vision blacking out", "vision went black for a minute then came back", "temporary loss of vision", "lost vision for a few seconds", "temporary blindness in one eye", "sight went dark briefly"], not: ["I had a blackout yesterday", "black spots come and go for a minute"] },
  dermatomal_rash: { yes: ["rash on my forehead", "shingles", "blisters on my forehead and scalp", "herpes zoster", "painful rash around my eye on one side", "spots on forehead like chickenpox", "vesicles on the nose tip"], not: ["rash on my arm", "pimple on my nose"] },
  progressive_blur: { yes: ["my glasses keep changing", "my number keeps changing every six months", "power keeps increasing", "my spectacle power is going up every year", "need new glasses every few months", "prescription changes often"], not: ["I want new glasses", "my glasses broke"] },
  peripheral_field_loss: { yes: ["side vision getting less", "losing my side vision", "bumping into things", "can't see things at the side", "tunnel vision", "peripheral vision is reduced"], not: ["my side hurts"] },
  recent_eye_trauma: { yes: ["injury with a cricket ball", "blow to the eye", "got hit in the eye", "was punched in the eye", "a ball hit my eye", "something hit my eye", "my eye was struck by a stick", "slapped on the eye", "fell and hit my eye", "a cracker burst near my eye", "eye injured at work"], not: ["eye strain from work", "my eye hurts"] },
  chemical_splash: { yes: ["chemical fell in my eye", "acid splashed in eye", "lime went into my eye", "chuna in eye", "cleaning liquid splashed in my eye", "toilet cleaner went into my eye"], not: ["lime juice in my eye", "I work in a chemical lab"] },
  closing_one_eye: { yes: ["child closes one eye in sunlight", "shuts one eye in bright light", "keeps one eye closed outdoors", "screws up one eye in the sun"], not: ["close my eyes to rest"] }
};
/* Typed words that bring up a test without listing anything. */
module.exports.nudges = {
  lashes: { yes: ["eyelashes poking my eye", "lashes rubbing my eye", "eyelashes growing inwards", "ingrowing eyelashes", "lashes touch the eyeball", "my lashes are turning in"], not: ["false eyelashes", "lashes falling out"] },
  growth: { yes: ["growth on my eye", "something growing on my eye", "fleshy growth on the white of my eye", "extra skin growing over my eye", "a white lump on the eye", "membrane growing towards the black part", "flesh growing on my eye"], not: ["lump on my eyelid", "growth on my neck"] },
  yellow: { yes: ["yellow patches on my eyelids", "yellowish lumps near the inner corner of my eyelids", "xanthelasma", "yellow plaques on both lids"], not: ["yellow discharge", "whites of the eyes look yellow"] }
};
