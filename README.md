# Azeroth: The Year We Shared

A personal, mobile first New Year quest for Lilt, built with React, TypeScript and Vite.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm run dev` and open the local address printed by Vite.

## Build

Run `npm run build`; the production site is written to `dist/`.

## Project layout

- `src/App.tsx` holds the scene progression, persistence, sound control, quiz and dialogs.
- `src/content.ts` holds typed memory, quiz and letter content.
- `src/icons.tsx` contains lightweight inline SVG interface icons.
- `src/styles.css` contains the responsive fantasy interface and scene animation.
- `public/assets/memories/` contains the supplied personal photos and Lilt character reference.

Progress is stored under `azeroth-year-we-shared` in localStorage. The sound button starts and stops a quiet filtered wind ambience after a user tap. Replay clears saved progress.
