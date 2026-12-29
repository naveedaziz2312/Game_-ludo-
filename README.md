# Ludo Game

A mobile-friendly, four-player local Ludo web app.

## Files
- `index.html` — game structure
- `style.css` — responsive board and interface
- `script.js` — dice, turns, tokens, captures and win logic
- `manifest.json` — installable web-app metadata
- `service-worker.js` — offline caching after the first successful load
- `icon-192.png`, `icon-512.png` — app icons

## Publish with GitHub Pages (Android phone)
1. Create a public GitHub repository named `ludo-game`.
2. Upload **all files in this folder** to the repository root (not the ZIP itself).
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch `main` and folder `/(root)`, then tap **Save**.
6. Wait for the Pages URL to appear. Open that HTTPS URL in Chrome.
7. In Chrome menu, tap **Install app**.

## Important
This is a four-player pass-and-play game on one device. It is a web app/PWA, not a signed native Android APK. The service worker can cache the game after its first successful online load. This project is an initial playable implementation; test the rules and movement before sharing it as a finished commercial product.
