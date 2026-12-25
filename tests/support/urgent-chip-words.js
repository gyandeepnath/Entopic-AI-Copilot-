/* Everyday typed forms of every chip that raises an urgent alert on its own
   (step 3, v1.19.108). tests/complaint-step3.test.js holds each form to the
   chip's own urgent alert. Ages are where the chip's alert fires. */
module.exports = {
  sudden_vision_loss: ["sudden loss of vision", "suddenly lost vision in right eye", "sudden vision loss since morning",
    "can't see suddenly from left eye", "vision went suddenly", "suddenly can’t see from one eye", "lost my sight all of a sudden", "sudden blindness in one eye"],
  curtain_vision: ["curtain coming down over my vision", "a curtain over my eye", "shadow coming across my vision like a curtain", "a veil came over my vision"],
  transient_vision_loss: ["vision went black for a minute then came back", "temporary loss of vision", "lost vision for a few seconds", "vision blacks out", "temporary blindness in one eye"],
  bilateral_transient_dimming: ["both eyes go dim for a few seconds", "vision dims in both eyes briefly"],
  field_loss: ["part of my vision is missing", "shadow in my vision", "can't see one side of things"],
  distortion: ["straight lines look wavy", "lines look bent", "distorted vision"],
  progressive_vision_loss: ["vision slowly getting dimmer", "gradually losing vision", "slowly losing sight"],
  sudden_severe_headache: ["sudden severe headache", "worst headache of my life", "thunderclap headache"],
  pain_severe: ["severe eye pain", "terrible pain in my eye", "unbearable eye pain"],
  deep_boring_pain: ["deep boring pain in the eye", "deep aching pain that wakes me at night", "boring pain behind the eye"],
  chemical_splash: ["chemical fell in my eye", "acid splashed in eye", "lime went into my eye", "cleaning liquid splashed in my eye", "chuna in eye"],
  hyperpurulent_discharge: ["lots of pus pouring from the eye", "thick pus keeps coming back after wiping", "heavy yellow discharge pouring out"],
  ptosis: ["drooping eyelid", "eyelid drooping", "upper lid has come down", "can't open my eye fully"],
  flashes: ["flashes of light", "seeing flashes", "lightning streaks in the corner of my eye"],
  proptosis: ["eye bulging out", "eye is protruding", "one eye pushed forward"],
  painless_lid_nodule: ["painless lump on the eyelid", "painless bump on my lid"],
  chaotic_eye_movements: ["eyes jerking in all directions", "eyes darting about randomly"],
  horizontal_gaze_palsy: ["can't move both eyes to one side", "cannot look to the left with both eyes"],
  brisk_pupils_poor_vision: ["can't see but pupils react normally"],
  facial_weakness: ["face drooping", "one side of my face has dropped", "mouth has gone to one side", "facial paralysis", "bell's palsy", "face is crooked since morning"]
};
