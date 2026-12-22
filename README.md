# Foghorn SF

An installable walking-tour app for San Francisco. No accounts, no server, no API keys, no build step.

## Put it online (once, about five minutes)
1. On github.com, create a **public** repository called `foghorn`.
2. Choose **uploading an existing file**, drag in everything inside this folder (keep `fonts` and `icons` as folders), and commit.
3. Open **Settings > Pages**. Under Branch pick `main` and `/ (root)`, then Save.
4. After a minute or two your app is at `https://YOUR-USERNAME.github.io/foghorn/`.

## Install it on your phone
- **iPhone:** open the address in Safari, tap Share, then Add to Home Screen.
- **Android:** open it in Chrome, then menu, Install app.

Allow location when it asks.

## Push an update
1. Change the files on GitHub (or `git push`).
2. In `version.json`, raise `v` and write a line in `notes`.

Phones pick it up the next time the app opens, and show your note. If the app is already open, it offers an Update button. Progress is kept.

## Add a story
Copy a block in `stories.js` and change it. Use a new `id` and never reuse an old one, because stamps are stored by id. Get `c` by right-clicking a spot in Google Maps. To add it to a walk, put its id in that walk's list at the bottom of the file. A story with no drawing in `art.js` gets a map-pin picture.

## Files
`stories.js` content, `art.js` illustrations, `app.js` behaviour, `app.css` look, `sw.js` offline and updates.

## Credits
Map data © OpenStreetMap contributors, © OpenMapTiles, tiles by OpenFreeMap, drawn with MapLibre. Quiet blocks are filled from Wikipedia (CC BY-SA). Fonts: Anton and DM Sans, SIL Open Font License.
