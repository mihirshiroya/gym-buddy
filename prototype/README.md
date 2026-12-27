# Gym Buddy mobile prototype

Run these commands from the prototype directory using Node 24.

```sh
npm ci
npm run build
python -m http.server 3187 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:3187 or download dist/index.html and open it in a modern browser. All images, fonts, scripts and styles are bundled into that file. For local development use npm run dev.

The desktop showcase has three interactive phones. Start in the center or use All screens to inspect any route. The mobile layout opens at Welcome. Use the circular arrow to clear preview state. Press Escape to dismiss the index or go back.

OpenUI Lang renders the screen definitions and structured onboarding questions using @openuidev/react-lang. React context holds in-memory choices across routes. There is no model call or production integration. The prototype is independent of the Expo client and API. See FEATURES.md for scope and assumptions.

With the built page served on port 3187, run python check.py in another terminal with Playwright and Chromium installed. The script checks all screens at 320 px and exercises selection, logging, meal confirmation, saving, subscription dismissal and reset.
