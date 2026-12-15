# Saltmarrow — The Grave Dated Tomorrow

An isometric, narrative RPG in black-and-white pixel art, made to be played full screen on a phone in the browser.

A city built inside the ribs of a drowned god. A letter that says *your stone is ready*. A gravestone with your name on it, dated tomorrow.

## Features
- Baldur's Gate–style character creation: 5 races, 5 classes, rolled attributes, skills, creeds and appearance
- Branching dialogue with skill, stat, race, class and creed checks; 5 endings with epilogues
- Four planes: the Rib Quarter, the Ossuary Catacombs, the Hush and the Drowned Choir
- Six side quests, a moth companion, a codex and a bestiary
- Turn-based combat and chaos magic: Entropy and 16 wild surges
- Dynamic field-of-view lighting and shadows, wind, dithered procedural pixel art
- Local saves (3 slots + autosave) and a copyable backup code

## Play
Open `index.html` in a browser, or serve the folder with any static host (for example GitHub Pages).
On iPhone, use Share → Add to Home Screen for full screen. Best in landscape.

## Files
- `js/data.js` — rules, races, classes, items, foes, quests, lore
- `js/maps.js` — the four maps
- `js/dialogue.js` — all dialogue and endings
- `js/art.js` — procedural pixel art and portraits
- `js/game.js` — engine: rendering, lighting, movement, combat, UI, saves, audio
