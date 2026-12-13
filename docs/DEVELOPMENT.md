# ARCANA development guide

ARCANA is an interactive tarot atlas, reading ceremony, and private journal. Its frontispiece pairs a procedural astronomical diagram with Pamela Colman Smith’s historical artwork. The interface moves from a dark folio to a parchment card table and back to a detailed, dark reading room.

Tarot readings are symbolic prompts for reflection and entertainment. ARCANA generates them in the browser from the deck’s written meanings, spread guides, and the reader’s chosen approach.

## Run locally

Install Node.js 22 LTS (22.13 or later) and run the following from the project directory.

```bash
npm ci
npm run dev
```

Browse to the URL Vite prints. For a production build with installation and offline support, run the following.

```bash
npm run build
npm run preview
```

Deploy the contents of `dist/` to a static HTTPS host. Hash-based routes support direct links to the reading, archive, journal, and individual cards on hosts without rewrite configuration. Service workers require HTTPS or localhost. Install from the browser or from About when an install prompt is available. [Launch and hosting guide](DEPLOYMENT.md)

## Features

- Six spreads from a single-card Daily Reflection to the ten-card Celtic Cross.
- An optional intention and reading focus, randomized shuffle, face-down selection with undo, individual reveals, and position-aware interpretation.
- All 78 Rider–Waite–Smith cards with Classic as the default and Noir available in the edition menu. The reader’s saved edition takes priority.
- A searchable illustrated archive with arcana and suit filters, card symbolism, and upright and reversed readings.
- A local journal with saved spreads, editable reflections, date and category filters, deletion, and JSON export.
- Responsive layouts, keyboard access, and reduced-motion support.

## Architecture

React, TypeScript, and Vite handle rendering and route splitting. SVG supplies the astronomical diagrams, ornaments, and card backs. CSS handles the responsive layouts, rotatable artwork, and paper surfaces. GSAP animates the shuffled deck and card placement. The app uses browser storage for journal entries and preferences and a service worker for its installable shell.

| Location | Responsibility |
| --- | --- |
| `src/types/tarot.ts` | Card, spread, session, interpretation, and journal types |
| `src/data/tarot-cards.json` | 78 canonical cards with unique meanings, symbols, and questions |
| `src/data/card-details.ts` | Numbered artwork notes for all 78 cards, with positions in percentages from the upright card’s edges |
| `src/data/spreads.ts` | Spread definitions, category labels, and position guides |
| `src/data/tarot-assets.json` | Per-card provenance and the responsive image manifest |
| `src/engine/` | Randomization, state transitions, and interpretation |
| `src/components/` | Reusable cards, ornaments, reading views, and navigation |
| `src/pages/` | Landing, ceremony, archive, journal, and About routes |
| `src/lib/journal.ts` | Validated storage and journal mutations |
| `src/lib/motion.ts` and `src/styles/motion.css` | Scene handoffs, shared-card transitions, and motion timing |
| `src/styles/` | Shared design tokens and route-specific layouts |
| `scripts/` | Artwork acquisition, processing, integrity checks, and service worker generation |

## Reading engine

The engine uses Fisher–Yates with rejection-sampled Web Crypto integers. It shuffles all 78 identifiers and samples an orientation for each card. A spread stores the indices picked by the reader, in selection order. The reducer allows each action in its corresponding stage and rejects incomplete or duplicate draws. Interpretations combine the matching orientation keywords and meaning with the selected category, spread position, and reflective question. The closing view connects the themes across positions.

For a new spread, add a definition to `src/data/spreads.ts` with a unique ID, title, default category, representative card ID, and ordered position descriptions. Position count determines the draw size and the reflection layout. If a spread ID already appears in saved journals, preserve its position count or migrate the saved history.

Edit card text in `src/data/tarot-cards.json`. Customize contextual and combined readings in `src/engine/interpretation.ts`. The engine’s typed results can support a future backend or optional interpretation provider.

## Artwork

Pamela Colman Smith’s illustrations first appeared in the Rider–Waite–Smith deck in 1909. The image manifest and attribution table record the Wikimedia source page and public-domain status for each scan. The ARCANA card back, interface, and SVG diagrams are original to this project. [Artwork attribution](../ATTRIBUTION.md)

Cinzel and Cormorant Garamond are bundled locally through Fontsource. Both font licenses ship with the production build. [Cinzel license](../public/fonts/licenses/cinzel-OFL.txt), [Cormorant Garamond license](../public/fonts/licenses/cormorant-garamond-OFL.txt)

The two editions are already included in `public/cards/`. These commands rebuild them from the approved Wikimedia collections.

```bash
npm run art:acquire
npm run art:process
npm run art:validate
```

Acquisition uses individual MediaWiki licensing records. It downloads verified scans in small batches, retries temporary errors, and reuses validated files in the ignored `.artwork/` cache. Processing validates the mapping and writes the manifest and attribution table. Classic retains the source colors. Noir applies grayscale, tonal normalization, and an ivory tint.

For a replacement collection, update the Wikimedia mapping and license rules in `scripts/tarot-art-config.mjs` and `scripts/acquire-tarot-assets.mjs`. Keep the canonical card IDs and regenerate imagery and credits. For licensed local replacements, supply equivalent IDs, variants, and per-file provenance records. Validate the deck before deployment. Each edition uses the same filenames in the `thumbnails/`, `standard/`, and `detailed/` directories at 160, 400, and 800 pixels wide.

If the illustration framing changes, check the numbered points in `src/data/card-details.ts` against the new upright card. The shared annotated card used in readings, journals, and The Deck mirrors these positions when the card is reversed.

## Visual customization and performance

Use the tokens in `src/styles/base.css` to change the colors, type, linework, page framing, and motion timings. Reading and archive styles define their own layouts over those tokens. The SVG back uses a 320-by-550 view box and rotational symmetry, so a face-down card has a consistent appearance at either orientation.

Scene changes keep the current view visible while the destination loads. The browser animates the handoff when it supports view transitions. The ceremony shares the card artwork across reveal and interpretation, and rapid input can skip an animation while preserving its state update.

The front page loads a curated three-card plate and local fonts. Additional routes are split into separate chunks, and the app lazy-loads archive thumbnails and serves responsive WebP drawings. The procedural diagrams use SVG and CSS 3D, keeping the rendering accessible without WebGL. Animation pauses while diagrams are outside the viewport or the document is hidden. Reduced motion disables ambient rotation and bypasses the animated shuffle.

The production worker caches the app shell and retains recently accessed artwork. Offline illustrations depend on which editions and sizes the device has already loaded. Cards remain identifiable by name if an illustration is unavailable.

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run art:validate
npm run build
```

The unit suite covers deck composition, Fisher–Yates permutations, all six spreads, orientations, invalid actions, undo, contextual interpretation, recovery from damaged journal records, and route parsing.

For browser verification, run `npx playwright install chromium`, start the Vite server, and run `npm run test:browser`. You can set `ARCANA_BROWSER` to a local Chromium executable instead. Set `ARCANA_URL` to test a different server and `ARCANA_OFFLINE=1` to include the production service worker and hosting checks. The workflow covers desktop and mobile reading ceremonies, deck filtering and editions, keyboard navigation, journal persistence and export, and axe accessibility audits.

## Limitations and roadmap

- Journals and settings are tied to the current browser and site origin. Clearing browser storage removes them. JSON export is available for backup and portability.
- Readings in progress are held in memory. Save a completed reading to keep it.
- Historical scans vary slightly in paper tone and proportions. The shared frame preserves each full composition.
- Future work could add JSON import, an opt-in encrypted sync mechanism, richer cross-card interpretation, and additional curated spreads.
