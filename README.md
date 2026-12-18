# Saltmarrow — The Grave Dated Tomorrow

An isometric, narrative RPG in black-and-white pixel art, made to be played full screen on a phone in the browser.

A city built inside the ribs of a drowned god. A letter that says *your stone is ready*. A gravestone with your name on it, dated tomorrow.

## Features
- **Character creation** like Baldur's Gate, in nine steps: difficulty, race, class, background, rolled attributes, skills, creed, an animated appearance preview and a name.
- **Four difficulties**: Novice, Normal, Hard and Godlike. Godlike only lets you save at shrines.
- **Five acts**:
  - The Writ and the sleeper in the 413th rib.
  - The catacombs.
  - The Hush and the forgotten tower.
  - Three factions at war over a way into the god.
  - The Drowned Choir.
- **Factions with consequences**: the Ledger, the Hollow Choir and the Unwritten. Each tracks your reputation, and each offers its own path and its own ending.
- **Eight endings**, each followed by epilogues that remember your choices.
- **Twelve side quests**, a moth companion, a codex, a bestiary and a faction journal.
- **Turn-based combat**: each turn you can move 4 tiles and take 1 action. Combat includes status effects, enemy special abilities, bosses and chaos magic (Entropy and wild surges).
- **Abilities**: 42 in total. Insight points let you learn new abilities and raise them to rank II and III. Several more are taught by characters in the world.
- **Maps**: five large hand-built maps with collision. Navigation help includes:
  - a quest marker and an off-screen arrow, with routing across maps
  - a minimap and a quest tracker
  - a Look button that labels what you can interact with
  - pinch zoom
- **Visuals**: dynamic field-of-view lighting that follows you, cast shadows, wind, weather particles, and animated, varied characters.
- **Sound**: generative music for each area, sound effects and ambience. The menu has separate volume sliders for each.
- **Saves**: stored locally, with 3 slots plus an autosave, and a copyable backup code.

## Play
Open `index.html` in a browser, or serve the folder with any static host (for example GitHub Pages).
On iPhone, use Share → Add to Home Screen for full screen.

## Files
- `js/data.js`: rules, difficulty, races, classes, backgrounds, abilities, items, foes, quests, lore
- `js/art.js`: procedural pixel art, characters, props and portraits
- `js/maps.js`: the map builder and the five maps
- `js/audio.js`: settings, generative music, sound effects, ambience
- `js/dialogue.js`: core dialogue (Act I–III characters, the Choir, base endings)
- `js/dlg_city.js`: city characters, factions and city side quests
- `js/dlg_deep.js`: the catacombs and the Hush
- `js/dlg_shore.js`: the Skull-Shore, the four ways in, faction endings and epilogues
- `js/splat.js`: a small software renderer for the large set pieces
- `js/big.js`: set pieces (ships, the wreck, the Rift, the Brow, the leviathan, tentacles)
- `js/props2.js`, `js/props3.js`: prop variety for the harbour, the shore, the Hush, the catacombs and the Choir
- `js/design.js`, `js/landmarks.js`, `js/clarity.js`: signature details, the story's landmarks, legible objects
- `js/minigame.js`: the stare, echo and higher-or-lower games
- `js/combat.js`: enemy intents, guards, weaknesses, combos, boss phases
- `js/dlg_parley.js`: parley, the ways out of a fight
- `js/reactions.js`: reputation, news and a world that remembers
- `js/content.js`: side content, puzzles and tavern games
- `js/world.js`: day and night, weather, birds and small lives
- `js/edges.js`: the smoothed edges of each map
- `js/game.js`: the engine (rendering, lighting, movement, combat, dialogue, UI, saves)
