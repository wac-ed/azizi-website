# Azizi — website prototype

A static HTML/CSS/JS prototype of the Azizi home page and its AI search flow, built from the
"Azizi - Website" Figma file (Home Page frame).

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home page: hero with the search bar (AI / Search switch), About, highlights carousel, project slider, Location, Categories, Invest |
| `ai.html` | Ask AI results: the reading of the question as editable tags, the answer, matching homes (list or map), payment plans, investor guide, refine bar, and a side panel per home |
| `project.html` | Project detail page: overview, payment plan and investment sections, Register interest |

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

The pages are laid out on a 1920px desktop artboard and scaled to the window width.

## Files

- `styles.css`, `main.js`: home page
- `mobile.css`: phone layout for every page (under 1000px wide, `html.ph`)
- `home-mobile.css`, `home-mobile.js`: the home page on phones (Figma 1127:20845): its own header, tab bar,
  gallery carousel, awards and testimonial sliders and footer accordions; loaded by `index.html` only.
  Blocks marked `m-only` show on phones only, `d-only` on desktop only
- `ai.css`, `ai.js`: results page and home side panel
- `project.css`, `project.js`: project page
- `reveal.js`, `smooth.js`, `motion.js`/`motion.css`: scroll reveals, smooth wheel scrolling and parallax
  (motion timings are the `--ease-*`, `--t-*` and `--stagger` variables at the top of `styles.css`)
- `shared.js`: shared project data, unit prices, payment plans, and the Register interest form
- `assets/`: images (WebP) and icons (SVG) exported from Figma; `assets/m/` holds the phone-only ones

## Prototype notes

- Search, the AI answers, listings, unit prices and payment plans are sample data in `shared.js`.
  Only Azizi Venice's name, area (Dubai South) and starting price (AED 758K) come from the design.
- Register interest and the advisor buttons are not connected to any backend; nothing is sent.
- Book a consultation links to `https://azizi-wireframe.netlify.app/book-visit.html`.
- The design uses Helvetica Neue; it falls back to Helvetica/Arial where it isn't installed.
