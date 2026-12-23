# Neaz Hamim portfolio

- Text, looks and images: `src/data.mjs`. Put new images in `public/img` as `name.webp` (about 1800 px wide) and `name-s.webp` (about 720 px).
- `npm run dev` runs the site locally. `npm run build` makes the production version in `dist`.
- `index.html`, `about.html`, `gallery.html`, `404.html` and `work/` are generated from `scripts/gen-pages.mjs`. Do not edit them by hand.
- `public/sim/gown.look` holds the 3D gown and model, made from the CLO file. `src/cloth.js` moves the skirt while it turns.
- Vercel: import the repository and keep the root directory as it is. `vercel.json` already has the settings.
