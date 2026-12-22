# Foghorn SF

A talking walking guide to San Francisco. No accounts, no server, no build step, nothing to pay for.

## Update your app
1. Open your repository on github.com, then **Add file > Upload files**.
2. Drag in everything inside this folder, including the `tools`, `fonts` and `icons` folders. Click **Commit changes**.
3. Wait two minutes, then open Foghorn on your phone. Your progress is kept.

First time? Create a public repository called `foghorn`, upload the files, then **Settings > Pages > Branch: main > Save**. Open the address in Safari (iPhone) or Chrome (Android) and add it to your home screen.

## Turn on the studio voice (once)
GitHub can record every signature story in a natural human voice, free, and save the foghorn inside your app.
1. In your repository choose **Add file > Create new file**.
2. For the name, type exactly `.github/workflows/voice.yml`
3. Paste in everything from `studio-voice.txt`, then **Commit changes**.
4. Watch it under the **Actions** tab. The first run may take up to an hour.

After that it runs by itself, and re-records only the stories whose words you change.

## Everyday changes
Raise `v` in `version.json` and write a line in `notes`; phones show it after updating.

- **Stories, neighborhoods, food stops, set walks:** `stories.js`. Never reuse an `id`; stamps are stored by it.
- **Pictures:** `art.js`. A story with no picture gets one for its category.
- **City data, blocks, route planner:** `city.js`
- **Voices, foghorn, microphone:** `voice.js`, `voice-worker.js`
- **Screens and conversation:** `app.js`, `app.css`
- **Offline and updates:** `sw.js`

## Credits
Foghorn: "Golden Gate Bridge fog horn with ships" by Tim Kahn, freesound.org/people/tim.kahn/sounds/833643, CC BY 4.0, trimmed. Voice: Kokoro-82M, Apache 2.0. Map data © OpenStreetMap contributors, © OpenMapTiles, tiles by OpenFreeMap, drawn with MapLibre. Walking routes: FOSSGIS OSRM. City records: DataSF. Weather and elevation: Open-Meteo. Encyclopedia text: Wikipedia, CC BY-SA. Fonts: Anton and DM Sans, SIL Open Font License.
