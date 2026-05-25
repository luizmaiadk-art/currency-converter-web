# Currency Converter (Web)

A web port of the iOS Currency Converter app with strict behavior parity plus desktop keyboard shortcuts.

## Develop

    npm install
    npm run dev
    npm test

## Build

    npm run build

Output is a static SPA in `dist/`. The Vite config sets `base: './'` so it works under any subpath.

## Deploy

- **Vercel**: `vercel --prod` from the repo root.
- **Netlify**: `netlify deploy --prod --dir=dist`.
- **GitHub Pages / generic static host**: upload the contents of `dist/`.

Frankfurter (`api.frankfurter.dev`) sends `Access-Control-Allow-Origin: *`, so no proxy is needed.

## Keyboard shortcuts (desktop)

- `Tab` / `Shift+Tab` — move between rows
- `+`, `-`, `*`, `/` — insert operator into the focused field
- `Enter` or `=` — evaluate the expression and blur
- `Escape` — blur without evaluating
