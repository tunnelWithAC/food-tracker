# food-tracker

## Development

This project targets Node 22 (see `.nvmrc`) — run `source ~/.nvm/nvm.sh && nvm use` first if you use nvm.

```sh
npm install       # install dependencies
npm run dev       # start the Vite dev server (http://localhost:5173)
npm test          # run the vitest suite once
npm run build     # type-check (tsc -b) and produce a production build in dist/
```

Active development happens on the `feat/food-tracker-mvp` branch. Per-screen specs (design tokens, navigation, tracking, planning, shopping list, weight tracking, settings, and the data model) live under `docs/specs/`.
