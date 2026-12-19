# Match Point Mayhem
## Art study and production notes

> Historical design study from the four-player prototype. For the current six-player layout, see the [atlas contract](../assets/animations/README.md). The original kit and test notes below describe that earlier milestone.

The most important mark in the decisive-point reference is the yellow streak across the net. Cover it and the image reads like a lineup. Restore it and you immediately know who hit the ball and where to look next. Everything from palette choice to the reward overlay should protect that read.

### Four systems, four decisions

**Game Boy Advance — silhouette before costume.** [Copetti’s GBA graphics breakdown](https://www.copetti.org/writings/consoles/game-boy-advance/) describes how the display combines tiled backgrounds and separate sprite palettes. In a sports game the useful constraint is how little color a moving figure needs. Look at the far player at half window size. Coco’s ponytail breaks the outline on one side, Mimi’s buns break it on two sides, and Titan’s shoulders occupy the space where Rex has open air. Those are better identifiers than lettering on a jersey. Keep the racket rim dark and the string bed bright. Hold a neutral frame when stationary so movement always carries information.

**SNES — the ground sells the distance.** In the [F-Zero layer breakdown and Mode 7 discussion](https://www.copetti.org/writings/consoles/super-nintendo/), horizontal scanlines can present different parts of the scene using different display settings. The lesson for this court is that the floor may change scale while the crowd remains a stable frame. The supplied diagonal isometric tiles would steer attention toward a corner. Instead the game projects its existing 24-unit court toward a central vanishing area. Across each unit of depth the court grows wider, the floor spacing increases and the player scales up. The net hides the feet of the far player when approaching. The ball is drawn above the mesh to preserve visibility.

**Nintendo DS — give each layer a job.** [The DS graphics architecture](https://www.copetti.org/writings/consoles/nintendo-ds/) combines two 2D engines with a 3D engine. For a single widescreen browser window, use the central lane for depth and timing and the perimeter for persistent information. Court shake moves the world. The score, gear, and controls remain anchored. During a serve the latest drafted item gets a readable card. During the rally only equipped icons remain. The first rally intentionally has no fake equipment. The projected landing ellipse estimates the bounce and can drift with spin, drag or hazards.

**PlayStation — draw order is art direction.** [The PlayStation GPU command and ordering-table discussion](https://www.copetti.org/writings/consoles/playstation/) describes a renderer that consumes ordered primitives. The browser equivalent here is a deliberate painter’s order. Start with the stadium, then court and props, far fighter, net, target, near fighter, ball, particles and HUD. Use a short tapered wedge at contact and a separate history of actual ball positions for curves. A special adds edge streaks and orbital sparks. The ball keeps its black rim. A useful review test is to pause as the ball crosses the pale tape and check that its outline remains intact.

These are visual interpretations. This build uses a 1280 × 720 Canvas and high-resolution pixel-style artwork. It does not emulate console hardware or enforce a historical palette.

### Audit of the supplied material

| Input | Design decision |
| --- | --- |
| Offline HTML and character preview | Retain the scoring, roster data, abilities, draft and four modes. Replace the common four-frame loop, center signs and emoji rewards. |
| Partido de tenis pixelado, punto decisivo | Anchor the score left, wordmark center, meters and controls below the near baseline. Use a blue opening court, crown motifs and a packed violet arena. |
| Rex 4 × 4 and turnaround | Keep teal, white, gold and a black spiked silhouette. Use the near player's back to make the direction of play obvious. |
| Rex, Coco, Titan and Mimi action sheets | Preserve the four identities and use distinct front and back banks. The dense sheets mix labels, uneven spacing and baked effects. The replacement atlas separates poses from effects. |
| Ball and impact sheet | Keep a lime core and a yellow trajectory. Slice, fire and special states add distinct colors. Avoid decorative duplicate balls that could look playable. |
| Court and terrain sheet | Use the umpire, stands, plants, four surface palettes and obstacles. All four surfaces share the new stadium. |
| HUD sheet and retro equipment sheet | Use clipped dark plates, bright rims, segmented meters, a burst for timing and a dedicated item atlas. Reward descriptions and percentages come from the live item data. |

The WebP references were reviewed visually in the conversation. Their original binary downloads were unavailable. The new PNG sheets are generated artwork. The runtime sprites are extracted from those sheets. Generated poses can vary in proportion, especially hands, rackets and feet.

### Animation map

Each master player sheet has four rows in order of Rex, Coco, Titan and Mimi. The six columns are ready, stride A, stride B, windup, contact and overhead. The two run drawings are close in silhouette for some players. A ready frame between strides restores a readable foot plant. Front views face left by default. Back views face right. Horizontal mirroring follows movement.

| Event | Treatment |
| --- | --- |
| Ready / running | Small breathing motion, then a four-beat stepping loop |
| Dash | Directional afterimages for about 145 ms and ground particles |
| Charge / serve | Windup, live timing ruler and overhead jump. Gold window spans approximately 0.39–0.71 seconds. |
| Return | Contact pose, layered racket arc and recovery. Drives, slices and lobs share strike drawings. |
| Perfect / special | Short impact burst, reactive audio and a Hype readout. A full meter adds sparks. Specials add speed lines and shake. |
| Point | Winner hop and player-win confetti. Dedicated victory dances, misses and individual cinematic finishers remain future work. |

### Editing the kit

Open index.html beside the art directory. The four master PNG files are the original sheets and stadium. Edit the individual runtime files inside art to change what the game displays. Back views are numbered back0 through back23 in row order. Front views use the character name and column. Equipment filenames start with g. The dark plates, meter segments, net, wordmark and particles are drawn in the HTML.

Run `node bundle.cjs` in this directory to write Mayhem-offline.html. The bundler uses built-in Node modules only. The packaged version was checked against the standalone build byte for byte.

### Play and test

Use WASD to move, TFGH to aim, J for drive, K for slice and L for lob. Hold J to toss and release in the gold window. Left Shift dashes, E activates an ability, Space spends full Hype, Escape pauses, M toggles sound and V reduces effects. Player two uses arrows and numeric keypad 8/4/5/6 for aim, 1/2/3 for shots, 0 for dash, 7 for ability and 9 for special.

This edition starts on hard court and makes Mimi immediately selectable. Professor Net and Lucky remain in the engine data but are hidden from selection because they lack distinct finished art. The update also buffers short presses, adjusts shot arcs and dash duration, prevents consecutive AI self-returns, and allows a fallback reward pool when fewer than three fresh items remain. Late rewards can repeat across drafts.

Keyboard smoke tests covered all four modes in desktop Brave. Simulated serve tests covered 30, 60, 120 and 144 updates per second. The draft test forced 18 successive wins. These checks leave gamepad feel, a full human tour, high-power item combinations and long-session difficulty balance open for playtesting.
