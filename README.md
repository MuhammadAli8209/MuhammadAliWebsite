# Muhammad Ali — personal website

React (Create React App) site driven by a single scroll value (0–7000): bacteria-circle reveal, outline text,
flying icons, skills dissolve, work cards, contact reveal.

## Deploy (GitHub Pages)

1. `npm install`
2. `cp .env.example .env` and fill in your four EmailJS values (needed for the "Message" form; without them it cannot send).
   Create-React-App bakes these in at build time, so this must be done **before** step 3.
3. `npm run deploy`   (builds, then publishes `build/` to the `gh-pages` branch)

The prebuilt `build/` folder is also included and can be uploaded to any static host as-is
(it is built for the `homepage` URL in `package.json`; change that field and rebuild if the URL changes).
Note: a build made without `.env` shows the contact form but cannot send mail.

## Develop

`npm start`

## How it is organised

- `src/scene.js` – tiny store: the current scroll value + `useScene(fn)` so components update their own DOM nodes (no React re-renders per frame).
- `src/scrollEngine.js` – wheel / touch / keyboard input, smoothing, programmatic scrolling. Stops its animation loop when idle.
- `src/bacteriaReveal.js` – WebGL shader for the wobbly circle (falls back to a plain CSS circle if WebGL is unavailable).
- `src/components/*` – one file per section.

## License

This project is licensed under the Apache License 2.0. See [LICENSE](./LICENSE).
See [NOTICE](./NOTICE) for attribution requirements.
