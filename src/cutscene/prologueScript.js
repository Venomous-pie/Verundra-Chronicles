/**
 * Prologue Dialogue & Stage Script — Scene 1 (Exact Script).
 * Each entry is executed sequentially by CutscenePlayer.
 * Players have NO movement control during cutscenes; dialogue & stage beats advance on key press.
 */

const JADEN_META = {
  speaker: 'Jaden',
  portrait: 'portrait_jaden',
  accent: '#e2cba8',
  actor: 'jaden'
};

const ELF_META = {
  speaker: 'Dark Elf',
  portrait: 'portrait_seris',
  accent: '#9fb4eb',
  actor: 'seris'
};

const say = (meta, text, onStart = null) => ({
  type: 'say',
  ...meta,
  text,
  onStart
});

const narrate = (text, onStart = null) => ({
  type: 'narrate',
  text: `[${text}]`,
  onStart
});

export const SCENE_1_SCRIPT = [
  { type: 'wait', duration: 450 },

  narrate(
    'Night. A small cabin. The campfire pops. Jaden lies on a cot under a rough blanket. The dark elf sits on a stool with a book open on her knee.',
    'firePop'
  ),

  say(ELF_META, "Oh. You're awake."),

  narrate("She doesn't look up. She finishes her line, then turns the page.", 'turnPage'),

  say(JADEN_META, "(hoarse) Where— (coughs) Where's my phone?", 'jadenCough'),

  say(ELF_META, 'Your what?'),

  say(
    JADEN_META,
    'My phone. It was in my— (pats his pockets, keeps patting) It was right here.',
    'jadenPatPockets'
  ),

  say(ELF_META, "You didn't have anything on you."),

  say(JADEN_META, 'No, I— okay. Okay. Where is this?'),

  say(ELF_META, 'A cabin.'),

  say(JADEN_META, "(waits) ...That's it?"),

  say(ELF_META, "It's not mine, if that helps. Nobody's lived here in a while."),

  narrate(
    'Jaden tries to sit up. Halfway there, his whole body locks. He grits his teeth and finishes anyway.',
    'jadenStruggleSitUp'
  ),

  say(JADEN_META, 'Why does— why does everything hurt?'),

  say(ELF_META, 'You were face-down in a creek.'),

  say(JADEN_META, 'A creek.'),

  say(ELF_META, 'Shallow. You were lucky. Wolves come down to drink around there at night.'),

  say(JADEN_META, '(a short, wrong laugh) Lucky. Yeah.'),

  narrate('He stares at the fire. Too long.', 'stareAtFire'),

  say(JADEN_META, 'I was going home. I was just— I was going home, and then—'),

  narrate("He doesn't finish. She watches him over the book and doesn't push."),

  say(JADEN_META, '(rubbing his face) Sorry. What, uh. What are you reading?'),

  say(ELF_META, 'Nothing important.'),

  say(JADEN_META, 'You were smiling.'),

  say(ELF_META, '(beat) Was I.'),

  narrate('She closes the book on her finger.', 'closeBookOnFinger'),

  say(ELF_META, 'Do you have a name?'),

  say(JADEN_META, 'Jaden.'),

  say(ELF_META, 'Just Jaden?'),

  say(JADEN_META, 'Lancrest. Jaden Lancrest.'),

  say(ELF_META, 'Lancrest... (she thinks about it) No. Never heard of that house.'),

  say(JADEN_META, "It's not a— it's just my last name."),

  say(ELF_META, 'Hm. Where are you from, then?'),

  say(JADEN_META, "I'm from—"),

  narrate(
    'He finally looks at her properly. Her ears. Long, pointed, catching the firelight. He stares.',
    'earFirelightGlint'
  ),

  say(ELF_META, '...What?'),

  say(JADEN_META, "Nothing. (looks away, looks back) Nothing. I'm from... far."),

  say(ELF_META, 'Far.'),

  say(JADEN_META, 'Really far.'),

  say(ELF_META, "That's not a place."),

  say(JADEN_META, "I know. I know it's not."),

  narrate('She pokes the fire with a stick, not taking her eyes off him.', 'pokeFireWithStick'),

  say(ELF_META, "Your clothes are strange. The stitching. I've never seen work that even."),

  say(JADEN_META, "(looks down at himself) They're just from the mall."),

  say(ELF_META, 'Is that a city?'),

  say(JADEN_META, "It's... (gives up) Sure. Yeah. It's a city."),

  narrate('Silence. The fire pops. Somewhere outside, an owl.', 'firePop'),

  say(JADEN_META, "Why'd you help me?"),

  narrate('She ladles stew into a wooden bowl and holds it out.', 'ladleAndHoldOutStew'),

  say(JADEN_META, "That's not—"),

  say(ELF_META, 'Eat.'),

  say(JADEN_META, "You didn't answer."),

  say(ELF_META, "And it's getting cold while you complain."),

  narrate(
    "He takes it. Hesitates. One spoonful. Then another, faster. He hadn't noticed how hungry he was.",
    'jadenTakeAndEatStew'
  ),

  say(JADEN_META, '(mouth half full) Okay, this is— this is actually really good.'),

  say(ELF_META, "Don't sound so shocked."),

  say(JADEN_META, "No, it's just— you don't really look like the cooking type."),

  narrate('She glances down at her uniform, then back at him.', 'glanceUniform'),

  say(
    ELF_META,
    'Two years on field rations. You learn to cook or you lose the will to live. Slowly.'
  ),

  narrate(
    "He snorts into the bowl. For a second, it's almost normal. Then she sets the book down on the floor, and her voice changes.",
    'setBookOnFloor'
  ),

  say(ELF_META, 'Jaden. When I found you...'),

  say(JADEN_META, 'Yeah?'),

  say(
    ELF_META,
    "You weren't just lying there. There was a circle burned into the ground around you. The edges were perfect. Not a single blade of grass left inside."
  ),

  say(JADEN_META, '(spoon stops) What does that mean?', 'spoonStops'),

  say(ELF_META, "It means I've seen that mark once before. In a place where—"),

  narrate(
    "A low, wet growl outside. The campfire flattens like something breathed on it. She's on her feet before he sees her move, one hand already on her sword.",
    'growlAndSnapToFeet'
  ),

  say(JADEN_META, 'What was th—'),

  say(ELF_META, 'Quiet.'),

  narrate('The wall explodes.', 'wallExplodeCliffhanger')
];
