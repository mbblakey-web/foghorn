# Foghorn SF

A talking walking guide to San Francisco. No accounts, no server, no build step, nothing to pay for.

## What runs by itself
All free, on GitHub, under the **Actions** tab.

- **Weekly stops review** (Mondays): rebuilds `stops.json` from `tools/picks.py`, city business records and the Snack Sensei's map. Drops places that closed, and new places after six months.
- **Good-weather calendar** (every morning): rebuilds `alerts.ics` from the forecast.
- **Record the voice**: records any story whose words changed.

## Everyday changes
Raise `v` in `version.json` and write a line in `notes`; phones show it after updating.

- **Which stops are listed, and why:** `tools/picks.py`. Every place needs a source. Give a new place its opening month.
- **Vistas, nature routes, landmarks, weather ideas:** `places.js`
- **Stories:** `stories.js`. Long versions: `more.js`. `k` is the one-line summary shown above the story. Open with who and why it mattered, then tell it. Never reuse an `id`; stamps are stored by it.
- **The welcome guide:** `guide()` in `app.js`
- **Map, activities, turn-by-turn, place search, learning:** `guide.js`
- **Live conversation:** `talk.js`. Voices and the foghorn: `voice.js`, `voice-worker.js`
- **City data, blocks, route planner:** `city.js`
- **Screens:** `app.js`, `app.css`. Pictures: `art.js`. Offline and updates: `sw.js`

## Credits
Foghorn: "Golden Gate Bridge fog horn with ships" by Tim Kahn, freesound.org/people/tim.kahn/sounds/833643, CC BY 4.0, trimmed. Voice: Kokoro-82M, Apache 2.0. Map data © OpenStreetMap contributors, © OpenMapTiles, tiles by OpenFreeMap, drawn with MapLibre. Routes: FOSSGIS OSRM. Transit: Transitous. Place search: Photon and Nominatim. Snack Sensei spots: smacksmap.com. City records: DataSF. Weather and elevation: Open-Meteo. Encyclopedia text: Wikipedia, CC BY-SA. Fonts: Anton and DM Sans, SIL Open Font License.
