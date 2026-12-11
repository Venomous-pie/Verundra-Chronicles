# Verundra Chronicles — Prologue Design & Build Plan

A 2.5D top-down pixel-art action RPG prologue built with **Phaser 3** and **Vite**.
All placeholder graphics are generated into named Phaser texture keys from a central manifest so they can be swapped for real pixel-art PNGs/spritesheets later without rewriting scene, cutscene, or combat code.

---

## 1. Project & Folder Structure

```text
Verundra-Chronicles/
├── index.html                      # Browser entry point & pixel-crisp canvas container
├── package.json                    # Vite + Phaser 3 scripts (dev, build, preview)
├── vite.config.js                  # Vite dev server & build config
├── PLAN.md                         # Full prologue architecture, script, kit, boss & build plan
├── public/
│   └── assets/
│       └── sprites/                # Drop real pixel-art PNGs here later
└── src/
    ├── main.js                     # Phaser.Game bootstrap (1280x720 canvas, 2x zoomed 640x360 pixel world)
    ├── config/
    │   ├── constants.js            # Colors, depths, keybinds, balance numbers
    │   └── assetManifest.js        # Maps texture keys -> optional PNG paths (null = use placeholder)
    ├── gfx/
    │   ├── PlaceholderFactory.js   # Draws colored pixel-scale placeholder textures for unset manifest keys
    │   ├── DepthManager.js         # 2.5D Y-sorting helper (bottom-center origins, depth = baseY)
    │   └── LightingSystem.js       # Night darkness overlay, flickering fire/character cutouts, lightning flashes & dawn fade
    ├── cutscene/
    │   ├── CutscenePlayer.js       # Async step runner (dialogue, pauses, tweens, shakes, flashes; NO player movement)
    │   └── prologueScript.js       # Full dialogue & stage directions for Scenes 1, 2, 3, and Epilogue
    ├── entities/
    │   ├── Actor.js                # Base 2.5D sprite wrapper with ground shadow, y-sorting & simple pose/bob helpers
    │   ├── DarkElfPlayer.js        # Playable Captain Seris Vaelen (Scene 4 movement, sword combo, Anchor aura)
    │   └── MonsterBear.js          # Multi-part boss rig (scarred body, embedded man, glowing broken halo, swinging chains) + AI
    ├── combat/
    │   ├── CombatManager.js        # Hitboxes, hurtboxes, damage numbers, hit-stop freeze frames, knockback
    │   └── SkillSystem.js          # Seris's 3 actives, 2 passives (Stormbrand + Anchor Release) & Raijin ultimate
    ├── scenes/
    │   ├── BootScene.js            # Loads PNGs from assetManifest or generates placeholder textures
    │   ├── CabinScene.js           # Scenes 1 & 2: Night cabin interior cutscene & monster bear wall-smash ambush
    │   ├── ForestScene.js          # Scene 3 cutscene & Scene 4 playable boss fight + Raijin dawn finale
    │   └── UIScene.js              # Crisp screen-space dialogue box (Scenes 1–3) & combat HUD (Scene 4)
    └── vfx/
        └── EffectsManager.js       # Lightning bolts, golden Anchor sparks, wood debris, dark dust & rising ash
```

### How Systems Connect

```text
[BootScene]
  └─ Reads assetManifest.js -> loads PNGs if present, else runs PlaceholderFactory.createAll()
  └─ Launches [UIScene] (parallel screen-space overlay) + starts [CabinScene]

[CabinScene] (Scenes 1 & 2 — Story Cutscene Only, No Movement Control)
  ├─ LightingSystem renders night darkness + warm flickering campfire + character rim lights
  ├─ CutscenePlayer runs prologueScript.scene1 -> sends lines to UIScene dialogue box
  │    └─ Waits strictly for key press (SPACE / ENTER / E / Click) to advance each line
  └─ Chains directly into prologueScript.scene2 (bear wall-smash) -> transitions to [ForestScene]

[ForestScene] (Scene 3 Cutscene -> Scene 4 Playable Boss Fight -> Dawn Finale)
  ├─ Phase A (Scene 3): CutscenePlayer runs midair catch, bear charge, Jaden's sacrifice & blackout
  ├─ Phase B (Scene 4): Unlocks DarkElfPlayer input + activates MonsterBear AI + shows UIScene Combat HUD
  │    ├─ DarkElfPlayer <-> SkillSystem (manages cooldowns, Static stacks, Anchor Release form, Raijin charge)
  │    ├─ SkillSystem   <-> LightingSystem (lightning skills flash the night overlay; Anchor Release adds golden aura)
  │    ├─ CombatManager <-> MonsterBear (applies damage, enforces 1 HP Undying Halo floor until Raijin)
  │    └─ MonsterBear updates independent child pieces every frame (pulsing broken halo + pendulum chains)
  └─ Phase C (Raijin Execution): Freeze-frame -> bear splits into dark dust -> embedded man turns to ash ->
       LightingSystem.transitionToDawn() -> short epilogue -> End of Prologue screen
```

---

## 2. Full Prologue Dialogue & Stage Script

**Characters:**
- **Jaden Lancrest**: Transmigrated from the real world right after dying on his way home; wearing modern mall clothes with machine-even stitching.
- **Dark Elf**: Military officer (two years in the field) in a dark navy-and-silver uniform, carrying a longsword. Grounded, observant, dry-humored.
- **Monster Bear**: Escaped lab abomination—a huge mutant bear covered in scars with sharp angular features and sharp red highlights, broken chains hanging and swinging from its body, a fractured dark-red broken halo floating above its head, and a mindless man's body embedded in its chest.

### Scene 1 — The Cabin in the Woods (Night Cutscene — Exact Script)

*[Night. A small cabin. The campfire pops. Jaden lies on a cot under a rough blanket. The dark elf sits on a stool with a book open on her knee.]*

- **Dark Elf**: `Oh. You're awake.`
- *[She doesn't look up. She finishes her line, then turns the page.]*
- **Jaden**: `(hoarse) Where— (coughs) Where's my phone?`
- **Dark Elf**: `Your what?`
- **Jaden**: `My phone. It was in my— (pats his pockets, keeps patting) It was right here.`
- **Dark Elf**: `You didn't have anything on you.`
- **Jaden**: `No, I— okay. Okay. Where is this?`
- **Dark Elf**: `A cabin.`
- **Jaden**: `(waits) ...That's it?`
- **Dark Elf**: `It's not mine, if that helps. Nobody's lived here in a while.`
- *[Jaden tries to sit up. Halfway there, his whole body locks. He grits his teeth and finishes anyway.]*
- **Jaden**: `Why does— why does everything hurt?`
- **Dark Elf**: `You were face-down in a creek.`
- **Jaden**: `A creek.`
- **Dark Elf**: `Shallow. You were lucky. Wolves come down to drink around there at night.`
- **Jaden**: `(a short, wrong laugh) Lucky. Yeah.`
- *[He stares at the fire. Too long.]*
- **Jaden**: `I was going home. I was just— I was going home, and then—`
- *[He doesn't finish. She watches him over the book and doesn't push.]*
- **Jaden**: `(rubbing his face) Sorry. What, uh. What are you reading?`
- **Dark Elf**: `Nothing important.`
- **Jaden**: `You were smiling.`
- **Dark Elf**: `(beat) Was I.`
- *[She closes the book on her finger.]*
- **Dark Elf**: `Do you have a name?`
- **Jaden**: `Jaden.`
- **Dark Elf**: `Just Jaden?`
- **Jaden**: `Lancrest. Jaden Lancrest.`
- **Dark Elf**: `Lancrest... (she thinks about it) No. Never heard of that house.`
- **Jaden**: `It's not a— it's just my last name.`
- **Dark Elf**: `Hm. Where are you from, then?`
- **Jaden**: `I'm from—`
- *[He finally looks at her properly. Her ears. Long, pointed, catching the firelight. He stares.]*
- **Dark Elf**: `...What?`
- **Jaden**: `Nothing. (looks away, looks back) Nothing. I'm from... far.`
- **Dark Elf**: `Far.`
- **Jaden**: `Really far.`
- **Dark Elf**: `That's not a place.`
- **Jaden**: `I know. I know it's not.`
- *[She pokes the fire with a stick, not taking her eyes off him.]*
- **Dark Elf**: `Your clothes are strange. The stitching. I've never seen work that even.`
- **Jaden**: `(looks down at himself) They're just from the mall.`
- **Dark Elf**: `Is that a city?`
- **Jaden**: `It's... (gives up) Sure. Yeah. It's a city.`
- *[Silence. The fire pops. Somewhere outside, an owl.]*
- **Jaden**: `Why'd you help me?`
- *[She ladles stew into a wooden bowl and holds it out.]*
- **Jaden**: `That's not—`
- **Dark Elf**: `Eat.`
- **Jaden**: `You didn't answer.`
- **Dark Elf**: `And it's getting cold while you complain.`
- *[He takes it. Hesitates. One spoonful. Then another, faster. He hadn't noticed how hungry he was.]*
- **Jaden**: `(mouth half full) Okay, this is— this is actually really good.`
- **Dark Elf**: `Don't sound so shocked.`
- **Jaden**: `No, it's just— you don't really look like the cooking type.`
- *[She glances down at her uniform, then back at him.]*
- **Dark Elf**: `Two years on field rations. You learn to cook or you lose the will to live. Slowly.`
- *[He snorts into the bowl. For a second, it's almost normal. Then she sets the book down on the floor, and her voice changes.]*
- **Dark Elf**: `Jaden. When I found you...`
- **Jaden**: `Yeah?`
- **Dark Elf**: `You weren't just lying there. There was a circle burned into the ground around you. The edges were perfect. Not a single blade of grass left inside.`
- **Jaden**: `(spoon stops) What does that mean?`
- **Dark Elf**: `It means I've seen that mark once before. In a place where—`
- *[A low, wet growl outside. The campfire flattens like something breathed on it. She's on her feet before he sees her move, one hand already on her sword.]*
- **Jaden**: `What was th—`
- **Dark Elf**: `Quiet.`
- *[The wall explodes.]*

### Scene 2 — Cabin Smash & Throw Outside (Night Cutscene)
*(Continuation of `[The wall explodes.]`: Splinters, ash, and embers blast across the room as the scarred mutant bear—broken dark-red halo blazing above its head, broken chains whipping from its shackles, and a motionless man embedded in its chest—plows straight through the cabin, snuffing the fire and hurling both Jaden and the dark elf out into the dark forest.)*

### Scene 3 — Midair Catch & Jaden's Sacrifice (Night Forest Cutscene)
*(Moonlit forest clearing outside the shattered cabin. Thrown through the night air, the dark elf twists mid-flight, catches Jaden cleanly, and lands on her boots in the clearing before setting him down.)*

- **Dark Elf**: `Stay behind me. Can you stand?`
- **Jaden**: `I think— wait. What IS that?! There's— there's a person in its chest—`
- **Dark Elf**: `Escaped from a black-site lab. Don't look for a person in there—there isn't one left.`
- *(The monster bear crashes out of the cabin wreckage and charges straight at her. As she braces to draw, her footing slips half an inch on splintered timber—and Jaden moves without thinking, shoving her aside to shield her!)*
- **Jaden**: `MOVE!`
- *(CRACK! A chained claw swats Jaden across the clearing into the trunk of a massive pine tree. He slumps against the roots as his vision tunnels and dims.)*
- **Dark Elf**: `Jaden—!`
- **Jaden**: `(faint) ...even...`
- *(His vision slowly blurs toward black. Through half-shut eyes, he sees the dark elf step in front of his tree, drawing her sword as sharp lightning sparks jump across the dark grass.)*
- **Dark Elf**: `Idiot. Don't you dare die twice in one night.`
- *(Jaden blacks out completely—control switches to the Dark Elf for Scene 4!)*

### Scene 4 — Post-Raijin Epilogue (Dawn Cutscene)
*(After **Raijin** bisects the monster bear: freeze-frame. Its broken red halo shatters; the scarred beast splits and crumbles into dark dust while the man embedded in its chest dissolves quietly into pale ash on the wind. The night darkness fades into warm dawn light. She sheathes her sword and checks Jaden's pulse under the pine tree.)*

- **Dark Elf**: `Still breathing. Barely.`
- *(She looks up as first light breaks over the ruined cabin and drifting ash.)*
- **Dark Elf**: `Come on, Jaden Lancrest. Let's get you somewhere with stronger walls.`
- **System Card**: **`END OF PROLOGUE — VERUNDRA CHRONICLES`**

---

## 3. Dark Elf Full Combat Kit — Captain Seris Vaelen

### Base Stats & Basic Attack
- **Max HP**: `500`
- **Move Speed**: `145 px/s` (`174 px/s` during *Anchor Release*, up to `203 px/s` with max *Stormbrand* stacks)
- **Basic Sword Combo (`J` or `Left Click`)**: 3-hit rapid lightning-edged slash chain (`0.26s` / `0.26s` / `0.36s` recovery)
  - **Hit 1**: `28` dmg (`52px` reach, narrow arc)
  - **Hit 2**: `32` dmg (`54px` reach, reverse sweep)
  - **Hit 3**: `48` dmg (`62px` reach, wide thunder-edge finisher, applies **+1 Static stack** & subtle lightning flash)
  - Grants **+5 Anchor Gauge** per landed hit (**+4% Raijin Charge** per hit during *Anchor Release*).

---

### Passives (2)

| Slot | Name | Mechanics & Numbers |
| :--- | :--- | :--- |
| **Passive 1** | **Stormbrand Edge** | Skills and combo finishers apply **Static** stacks to the target (max **5 stacks**, shown as orbiting cyan sparks).<ul><li>Each active stack grants Seris **+4% Move Speed** (up to **+20%**).</li><li>At **5 stacks**, the next hit detonates a **Thunderburst**: deals **`90` bonus lightning damage** (`122` in *Anchor Release*), briefly illuminates a **`180px` radius** in the night overlay (`0.22s`), and grants **+18 Anchor Gauge** (or **+16% Raijin Charge** during *Anchor Release*).</li></ul> |
| **Passive 2** | **Anchor Release** *(Golden Power Form)* | Dealing damage, detonating *Stormbrand*, and landing counters fills the **Anchor Gauge (`0–100`)**. At **`100` Gauge**, Seris shatters her military limiter and enters **Anchor Release** (persists for the climax of the fight, minimum `20s`, refreshing on combat hits):<ul><li>**Visuals**: Cyan lightning transforms into **sovereign gold**; golden crest & **`115px` warm golden light aura** pierce the darkness.</li><li>**Buffs**: **+35% All Damage**, **-30% Active Cooldowns**, **+20% Move Speed**.</li><li>**Ultimate Unlock**: Unlocks and charges the **Raijin Gauge (`0–100%`)**.</li></ul> |

---

### Active Skills (3)

| Key | Skill Name | Cooldown | Damage (Base / Anchor) | Range & Effects |
| :--- | :--- | :--- | :--- | :--- |
| **`Q` / `1`** | **Voltaic Lunge** | `4.0s` / `2.8s` | `85` thrust + `35` trail pop<br>(`115` + `47` in Anchor) | **Lightning Gap-Closer**: Dash forward **`140px`** in `0.16s` with **`0.18s` i-frames**, piercing enemies. Leaves an electrified ground seam that detonates `0.25s` later. Applies **+2 Static stacks**, flashes lightning along the dash path, and grants **+15 Anchor Gauge** (**+18% Raijin** in Anchor). |
| **`E` / `2`** | **Arc Crescent** | `6.0s` / `4.2s` | `70` melee + `65` wave<br>(`95` + `88` in Anchor) | **Sword-Wave Projectile**: Sweeps a `140°` melee slash (`72px`) that launches a crescent lightning blade **`220px`** forward at `340 px/s` (carves a moving light source through the darkness). Applies **+2 Static stacks** (+1 per hit if both blade & wave connect), **slows target by 25% for `1.5s`**, and grants **+18 Anchor Gauge** (**+20% Raijin** in Anchor). |
| **`SPACE` / `3`** | **Tempest Ward** | `7.5s` / `5.25s` | `60` shock pulse<br>**`160` Perfect Counter**<br>(`81` / **`216`** in Anchor) | **Flash Step & Lightning Parry**: Short `60px` directional step wrapped in a `0.45s` storm barrier (100% damage immunity) that emits a `60` dmg shock (+1 Static).<br>**Perfect Counter**: If struck during the `0.45s` window, triggers an `80ms` hit-stop, calls down a sky-bolt for **`160` dmg** (`216` in Anchor) that lights up the entire forest, staggers the bear for **`1.0s`**, applies **+3 Static stacks**, refunds **50% cooldown**, and grants **+30 Anchor Gauge** (**+35% Raijin** in Anchor). |

---

### Ultimate (1)

| Key | Ultimate Name | Unlock Condition | Damage | Cinematic & Gameplay Effect |
| :--- | :--- | :--- | :--- | :--- |
| **`R` / `4`** | **Raijin** *(Heaven-Severing Flash)* | **Anchor Release** active + **100% Raijin Gauge** | **`99,999` True Execution Damage** *(Guaranteed One-Shot)* | **Full-Arena Lightning Dash-Through**:<br>1. `0.35s` golden storm convergence (world dims, camera focuses).<br>2. Instantaneous **`360px` golden-white lightning blink-slash** straight through the bear, lighting the entire night forest to 100% brightness.<br>3. **`0.65s` Freeze-Frame** as Seris sheathes her sword behind the beast and its dark-red broken halo shatters.<br>4. Bear splits vertically and crumbles into **dark dust**; chains fall empty; the **embedded man turns into rising pale ash**.<br>5. Night darkness fades smoothly into **golden dawn**, ending the prologue. |

---

## 4. Monster Bear Boss Design — Subject-09 (The Chimera Bear)

### Visual Anatomy (Multi-Piece Sprite Rig)
1. **Body (`bear_body`, `76x64` px)**: Hunched mutant bear silhouette with sharp, angular armor-like plates, jagged crimson rim highlights, and pale surgical/claw scars across its shoulders and snout.
2. **Embedded Man (`bear_embedded_man`, `24x26` px)**: Separate chest-mounted layer showing a pale, mindless man's torso, drooping head, and arms fused into the bear's sternum—animates subtly with the bear's breathing and detaches to turn into pale ash during *Raijin*.
3. **Broken Halo (`bear_halo`, `36x14` px)**: **Independent floating piece** hovering above its skull—an angular, fractured dark-red halo missing a shattered arc. Pulses with its own crimson glow and darkness-cutout light, bobbing asynchronously and flaring bright red during attack windups and *Undying Halo*.
4. **Broken Lab Chains (`bear_chain` x4, `8x26` px each)**: **Independent hanging pieces** anchored at top-pivot `(0.5, 0)` on both wrists and shoulders. Driven by damped pendulum physics so they swing back as the bear charges, whip outward on claw swipes, and oscillate after ground slams.

### Core Stats, Phases & Undying Rule
- **Max HP**: `1,500 HP`
- **Undying Halo Floor (`1 HP`)**: Normal attacks and active skills **cannot kill the bear**. At `1 HP`, its broken red halo flares continuously (`UNDYING HALO — UNLEASH RAIJIN [R]`), sustaining its body until severed by **Raijin** (and once **Raijin** is ready, pressing `R` one-shots the bear from *any* remaining HP).
- **Phase 1 (`100% – 50% HP`)**: Stalks Seris at `68 px/s`; standard windups.
- **Phase 2 (`< 50% HP` — Halo Overdrive)**: Broken halo burns brighter, move speed increases to `85 px/s`, attack windups shorten by **20%**, and **Broken Halo Malice Pulse** unlocks.

### Attacks & Behavior

| Attack | Trigger / Cooldown | Windup & Telegraph | Damage & Behavior |
| :--- | :--- | :--- | :--- |
| **1. Savage Rending Swipe** | Range `< 78px`<br>CD: `2.4s` | `0.55s` (`0.44s` P2): Halo flashes; crimson `150°` frontal arc (`82px`) appears on the dirt. | Lunges slightly and slashes across a wide front arc for **`45` damage** + knockback; wrist chains whip across the slash path. |
| **2. Lab-Breaker Charge** | Range `95–260px`<br>CD: `5.5s` | `0.75s` (`0.60s` P2): Drops low, chains pull taut, red charge lane (`240px` long, `52px` wide) locks onto Seris's direction. | Bull-rushes at `310 px/s` for **`65` impact damage** (`25` chain-graze damage). Slamming an arena border pine or getting *Tempest Ward* countered staggers it for **`1.1s`**. |
| **3. Tremor Chain Slam** | Range `< 115px`<br>CD: `7.0s` | `0.85s` (`0.68s` P2): Rears up on hind legs (exposing the embedded man); red `115px`-radius shock circle fills underfoot. | Crushes the earth for **`75` AoE damage** and whips 4 diagonal chain-shock lines (`145px` reach, **`35` damage**) outward. |
| **4. Broken Halo Malice Pulse** | Phase 2 (`< 50% HP`)<br>CD: `8.5s` | `0.90s`: Broken red halo levitates higher and hums; crimson runes/rings gather around its head. | Fires **6 angular red halo shards** radially (`190 px/s`, **`40` damage** each) plus a close **`70px` dark-red burst** (`45` damage). |

---

## 5. Numbered Build Plan (Small, Testable Steps)

Each step produces a clean, runnable build in the browser. We stop after each step so you can test before moving on.

1. **Step 1 — Project Setup & Scene 1 Cabin Cutscene** *(Current Step)*
   - Initialize Vite + Phaser 3 project, `assetManifest.js`, `PlaceholderFactory.js`, `DepthManager.js` (2.5D y-sorting), and `LightingSystem.js` (night darkness overlay + warm flickering campfire light + subtle character lights).
   - Build `CabinScene` with timber walls, floor, window moonlight, bedroll, crates, crackling campfire, Jaden, and Captain Seris reading nearby.
   - Build `UIScene` dialogue box and `CutscenePlayer` so **Scene 1 plays purely as a key-advanced cutscene (`SPACE` / `ENTER` / `E` / Click) with zero player movement control**.

2. **Step 2 — Monster Bear Multi-Part Rig & Scene 2 Cabin Smash Cutscene**
   - Build `MonsterBear` with its scarred angular red-highlighted body, embedded man torso, independent glowing broken red halo, and independent swinging chains.
   - Chain Scene 1's cliffhanger directly into Scene 2: fire flattens, chains scrape outside, bear explodes through the north cabin wall in a debris shower, snuffs the fire, and hurls Jaden and Seris out into the night.

3. **Step 3 — Night Forest Clearing & Scene 3 Cutscene (Midair Catch & Sacrifice)**
   - Build `ForestScene` (moonlit pine clearing, y-sorted trees, smoldering cabin edge, night darkness overlay).
   - Script Scene 3 cutscene (no movement control): Seris catches Jaden midair and lands cleanly, the Chimera Bear charges, Jaden shields Seris and gets swatted into a pine tree, and his vision slowly blacks out as Seris draws her sparking blade.

4. **Step 4 — Playable Dark Elf Controls, Basic Combo, Lightning Lighting & Combat HUD**
   - Transition from Scene 3's blackout into playable Scene 4 as Captain Seris!
   - Add 8-directional movement with 2.5D y-sorting, 3-hit basic sword combo (`J` / Left Click), dynamic lightning light-flashes on the night overlay, Combat HUD (HP, Anchor Gauge, Skill icons, Boss HP bar), and a targetable Bear dummy in the arena to test feel.

5. **Step 5 — Dark Elf Full Skill Kit & "Anchor Release" Golden Power Form**
   - Implement Passive 1 (*Stormbrand Edge* 5-stack Static bursts), Passive 2 (*Anchor Release* golden transformation + golden light aura + cooldown/damage buffs), and all 3 Active Skills (*Voltaic Lunge* `Q`, *Arc Crescent* `E`, *Tempest Ward* parry/counter `SPACE`) with night-illuminating lightning VFX.

6. **Step 6 — Monster Bear Boss AI, 4 Attacks & Undying Halo Mechanic**
   - Activate full `MonsterBear` combat AI (Phase 1 & Phase 2 overdrive), ground telegraphs, all 4 attacks (*Savage Swipe*, *Lab-Breaker Charge*, *Tremor Chain Slam*, *Broken Halo Malice Pulse*), dynamic chain-swing reactions, player damage/retry flow, and the `1 HP` *Undying Halo* clamp.

7. **Step 7 — Ultimate "Raijin" One-Shot Finale, Dust/Ash Dissolution & Dawn Transition**
   - Implement *Raijin* (`R`) charging during *Anchor Release* and its full cinematic execution: blinding lightning dash-through, hard freeze-frame shattering the broken halo, bear splitting and crumbling into dark dust, embedded man turning to pale rising ash, smooth fade from night to warm dawn, epilogue dialogue beside Jaden, and End of Prologue replay screen.
