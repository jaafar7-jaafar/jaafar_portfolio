# jaafar.dev

The portfolio and digital CV of Jaafar Jaafar: a frontend-only React 18 site built with Create React App (react-scripts 5) and Lucide icons. It needs no server or API key.

## Run

```sh
npm install
npm start
```

Open http://localhost:3000. `npm run build` writes the production site to `build/`.

## Deploy to Netlify by drag and drop

1. Run `npm run build`.
2. Open https://app.netlify.com/drop and drag the `build` folder onto the page. Upload `build`, not the project folder.

`jaafar-dev-netlify.zip` holds the same compiled files, for hosts that take a zip. The `_redirects` and `_headers` files in `public/` are copied into `build/` automatically.

For a Git-connected deployment, `netlify.toml` sets the build command to `npm run build`, the publish directory to `build`, and Node.js 22.

Social preview tags in `public/index.html` point to `https://jaafar.dev`. If the site lives on another domain, change those absolute URLs and rebuild.

## Edit your content

All text lives in `public/data/portfolio.json`, which React loads at runtime. On a deployed site you can replace `data/portfolio.json` without rebuilding.

- `profile`, `contact`, `skills`, `experience`, `education`: the home page and the digital CV share these.
- `products`: the two featured products, in page order (Kinora, then AURION POS), each with `facts`, `highlights`, `tags` and `shots`. A shot has `src`, `w`, `h`, `title`, `caption`, and `phone: true` for a phone-shaped screen. `shotsNote` is the small line under the gallery. Kinora's `credit` is the anatomy licence line.
- `projects`: the list of client and earlier work. Each needs a unique `id`, `title`, `category`, `summary`, `description` and `tags`; `url`, `github` and `highlights` are optional. `npm run check` validates this file.

Product screens are WebP files in `public/assets/work/`. The AURION POS screens were captured from the running app with sample products; the Kinora screens come from its automated browser test runs, cropped to remove development overlays.

The anatomy figures in the Kinora section are adapted from BodyParts3D, © The Database Center for Life Science, under CC BY 4.0. The licence requires the credit line, so keep `credit` in the JSON whenever the body map is shown.

## Code

- `src/App.js`: header, hero, work, about, contact, and the project dialog.
- `src/Showcase.js`: product sections, the screen gallery with its full-size viewer, and the interactive body map.
- `src/DigitalCV.js`: the CV page at `/#cv`, with direct links, refresh and back navigation.
- `src/EntryExperience.js`: the 2.5-second intro on each full page load, with "Skip intro". Change `SPLASH_DURATION` to adjust it.
- `src/Loading.js`: the portrait with an initials fallback, and the skeleton shown while the JSON loads.
- `src/motion.js`: motion helpers: scroll reveals, count-up numbers, word-by-word headings, pointer parallax and scroll progress.
- `src/site.css`: layout and colour. Tokens for the page, Kinora and AURION POS are at the top.
- `src/motion.css`: the layered hero, ticker, reveals, Kinora pain chart, AURION receipt printer, body-map scan, gallery timers and splash.

Motion only runs when the visitor hasn't asked for reduced motion: `index.html` adds the `motion` class to `<html>` before React loads, and every hidden starting state depends on it. Galleries play on their own every 5.5 seconds while on screen, pause on hover or focus, and have a Pause button. Hero animations wait until the intro closes.

Dark is the default theme; a visitor's choice is saved under `jaafar-theme` in localStorage and applied before React loads.

## Checks

```sh
npm run check
npm run build
npx playwright test
```

The Playwright tests use a local Chrome or Edge and start the dev server themselves.
