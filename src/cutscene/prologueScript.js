/**
 * Prologue Dialogue & Stage Script — Scene 1 (Exact Script).
 * Each entry is executed sequentially by CutscenePlayer.
 * Players have NO movement control during cutscenes; dialogue & stage beats advance on key press.
 */

const JADEN_META = {
  speaker: 'Jaden',
  portrait: 'portrait_jaden',
  portraitChar: 'jaden',
  accent: '#e2cba8',
  actor: 'jaden'
};

const ELF_META = {
  speaker: 'Dark Elf',
  portrait: 'portrait_seris',
  portraitChar: 'seris',
  accent: '#9fb4eb',
  actor: 'seris'
};

const say = (meta, text, onStart = null, expr = 'neutral') => ({
  type: 'say',
  ...meta,
  expr,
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

  say(ELF_META, "Oh. You're awake.", null, 'neutral'),

  narrate("She doesn't look up. She finishes her line, then turns the page.", 'turnPage'),

  say(JADEN_META, "(hoarse) Where— (coughs) Where's my phone?", 'jadenCough', 'hoarse'),

  say(ELF_META, 'Your what?', null, 'neutral'),

  say(
    JADEN_META,
    'My phone. It was in my— (pats his pockets, keeps patting) It was right here.',
    'jadenPatPockets',
    'confused'
  ),

  say(ELF_META, "You didn't have anything on you.", null, 'neutral'),

  say(JADEN_META, 'No, I— okay. Okay. Where is this?', null, 'confused'),

  say(ELF_META, 'A cabin.', null, 'neutral'),

  say(JADEN_META, "(waits) ...That's it?", null, 'confused'),

  say(ELF_META, "It's not mine, if that helps. Nobody's lived here in a while.", null, 'smile'),

  narrate(
    'Jaden tries to sit up. Halfway there, his whole body locks. He grits his teeth and finishes anyway.',
    'jadenStruggleSitUp'
  ),

  say(JADEN_META, 'Why does— why does everything hurt?', null, 'hoarse'),

  say(ELF_META, 'You were face-down in a creek.', null, 'neutral'),

  say(JADEN_META, 'A creek.', null, 'confused'),

  say(ELF_META, 'Shallow. You were lucky. Wolves come down to drink around there at night.', null, 'neutral'),

  say(JADEN_META, '(a short, wrong laugh) Lucky. Yeah.', null, 'hoarse'),

  narrate('He stares at the fire. Too long.', 'stareAtFire'),

  say(JADEN_META, 'I was going home. I was just— I was going home, and then—', null, 'hoarse'),

  narrate("He doesn't finish. She watches him over the book and doesn't push."),

  say(JADEN_META, '(rubbing his face) Sorry. What, uh. What are you reading?', null, 'neutral'),

  say(ELF_META, 'Nothing important.', null, 'neutral'),

  say(JADEN_META, 'You were smiling.', null, 'neutral'),

  say(ELF_META, '(beat) Was I.', null, 'smile'),

  narrate('She closes the book on her finger.', 'closeBookOnFinger'),

  say(ELF_META, 'Do you have a name?', null, 'neutral'),

  say(JADEN_META, 'Jaden.', null, 'neutral'),

  say(ELF_META, 'Just Jaden?', null, 'neutral'),

  say(JADEN_META, 'Lancrest. Jaden Lancrest.', null, 'neutral'),

  say(ELF_META, 'Lancrest... (she thinks about it) No. Never heard of that house.', null, 'serious'),

  say(JADEN_META, "It's not a— it's just my last name.", null, 'confused'),

  say(ELF_META, 'Hm. Where are you from, then?', null, 'neutral'),

  say(JADEN_META, "I'm from—", null, 'neutral'),

  narrate(
    'He finally looks at her properly. Her ears. Long, pointed, catching the firelight. He stares.',
    'earFirelightGlint'
  ),

  say(ELF_META, '...What?', null, 'serious'),

  say(JADEN_META, "Nothing. (looks away, looks back) Nothing. I'm from... far.", null, 'confused'),

  say(ELF_META, 'Far.', null, 'neutral'),

  say(JADEN_META, 'Really far.', null, 'neutral'),

  say(ELF_META, "That's not a place.", null, 'serious'),

  say(JADEN_META, "I know. I know it's not.", null, 'neutral'),

  narrate('She pokes the fire with a stick, not taking her eyes off him.', 'pokeFireWithStick'),

  say(ELF_META, "Your clothes are strange. The stitching. I've never seen work that even.", null, 'serious'),

  say(JADEN_META, "(looks down at himself) They're just from the mall.", null, 'confused'),

  say(ELF_META, 'Is that a city?', null, 'smile'),

  say(JADEN_META, "It's... (gives up) Sure. Yeah. It's a city.", null, 'relieved'),

  narrate('Silence. The fire pops. Somewhere outside, an owl.', 'firePop'),

  say(JADEN_META, "Why'd you help me?", null, 'neutral'),

  narrate('She ladles stew into a wooden bowl and holds it out.', 'ladleAndHoldOutStew'),

  say(JADEN_META, "That's not—", null, 'confused'),

  say(ELF_META, 'Eat.', null, 'neutral'),

  say(JADEN_META, "You didn't answer.", null, 'confused'),

  say(ELF_META, "And it's getting cold while you complain.", null, 'neutral'),

  narrate(
    "He takes it. Hesitates. One spoonful. Then another, faster. He hadn't noticed how hungry he was.",
    'jadenTakeAndEatStew'
  ),

  say(JADEN_META, '(mouth half full) Okay, this is— this is actually really good.', null, 'relieved'),

  say(ELF_META, "Don't sound so shocked.", null, 'smile'),

  say(JADEN_META, "No, it's just— you don't really look like the cooking type.", null, 'relieved'),

  narrate('She glances down at her uniform, then back at him.', 'glanceUniform'),

  say(
    ELF_META,
    'Two years on field rations. You learn to cook or you lose the will to live. Slowly.',
    null,
    'smile'
  ),

  narrate(
    "He snorts into the bowl. For a second, it's almost normal. Then she sets the book down on the floor, and her voice changes.",
    'setBookOnFloor'
  ),

  say(ELF_META, 'Jaden. When I found you...', null, 'serious'),

  say(JADEN_META, 'Yeah?', null, 'neutral'),

  say(
    ELF_META,
    "You weren't just lying there. There was a circle burned into the ground around you. The edges were perfect. Not a single blade of grass left inside.",
    null,
    'serious'
  ),

  say(JADEN_META, '(spoon stops) What does that mean?', 'spoonStops', 'shocked'),

  say(ELF_META, "It means I've seen that mark once before. In a place where—", null, 'serious'),

  narrate(
    "A low, wet growl outside. The campfire flattens like something breathed on it. She's on her feet before he sees her move, one hand already on her sword.",
    'growlAndSnapToFeet'
  ),

  say(JADEN_META, 'What was th—', null, 'shocked'),

  say(ELF_META, 'Quiet.', null, 'alarmed'),

  narrate('The wall explodes.', 'wallExplodeCliffhanger')
];

export const SCENE_2_SCRIPT = [
  { type: 'action', name: 'bearWallSmash' },
  { type: 'wait', duration: 350 },
  narrate(
    'Splinters, ash, and embers blast across the room as the scarred mutant bear plows straight through the cabin, snuffing the fire and hurling both Jaden and the dark elf out into the dark forest.',
    'bearHurlsOut'
  ),
  { type: 'wait', duration: 600 }
];

export const SCENE_3_SCRIPT = [
  { type: 'action', name: 'midairCatchLanding' },
  say(ELF_META, 'Stay behind me. Can you stand?', null, 'serious'),
  say(JADEN_META, "I think— wait. What IS that?! There's— there's a person in its chest—", null, 'shocked'),
  say(ELF_META, "Escaped from a black-site lab. Don't look for a person in there—there isn't one left.", null, 'serious'),
  { type: 'action', name: 'bearChargeSlip' },
  say(JADEN_META, 'MOVE!', 'jadenShove', 'determined'),
  { type: 'action', name: 'jadenSwattedToPine' },
  say(ELF_META, 'Jaden—!', null, 'alarmed'),
  say(JADEN_META, '(faint) ...even...', 'jadenVisionDims', 'faint'),
  { type: 'action', name: 'serisDrawsSparkingBlade' },
  say(ELF_META, "Idiot. Don't you dare die twice in one night.", null, 'injured'),
  { type: 'wait', duration: 350 }
];

export const SCENE_4_EPILOGUE_SCRIPT = [
  { type: 'wait', duration: 650 },
  say(ELF_META, 'Still breathing. Barely.', 'checkJadenPulse', 'injured'),
  narrate('She looks up as first light breaks over the ruined cabin and drifting ash.'),
  say(ELF_META, "Come on, Jaden Lancrest. Let's get you somewhere with stronger walls.", null, 'neutral'),
  { type: 'wait', duration: 400 }
];
