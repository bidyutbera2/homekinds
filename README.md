# HomeKinds

Marketing site for HomeKinds — personally inspected, owner-verified PGs, hostels and
apartments in Kolkata. Static HTML, Tailwind CSS, vanilla JavaScript. No framework, no
build step beyond the stylesheet.

## Getting started

```bash
npm install
npm run dev     # rebuilds css/style.css on change
npm run serve   # serves the folder at http://localhost:3000
```

`npm run build` produces the minified `css/style.css` that ships. Run it before
committing if you changed markup or `src/input.css`.

## Layout

```
index.html          Home
listing.html        Search results (12 stays, client-side filtering)
details.html        Single stay; adapts to ?stay=<slug>
src/input.css       Source styles — edit this, never css/style.css
css/style.css       Build output (committed so the host needs no build step)
js/stays.js         Property data — single source of truth
js/main.js          All interactivity
assets/             Images and icons
```

### Property data

Everything about the 12 stays lives in `js/stays.js`. Editing an entry there updates the
search overlay, the details page and the listing page's JSON-LD together. The listing
cards themselves are static HTML (so they work without JavaScript and are crawlable) —
if you change a price in `js/stays.js`, update the matching card in `listing.html` too.

## Responsive breakpoints

| Breakpoint | Width | Layout |
|---|---|---|
| base | < 640px | single column |
| `sm` | ≥ 640px | 2-up cards |
| `md` | ≥ 768px | tablet — fluid, 40px gutters |
| `lg` | ≥ 1024px | desktop — sidebars and split layouts appear |
| `xl` | ≥ 1280px | the pixel values from the original design |

Design-spec pixel widths are pinned to `xl`; `lg` uses smaller or fluid equivalents so
nothing overflows between 1024 and 1280.

## Deploying

Built for Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `/`
- Custom domain: point `homekinds.in` nameservers at Cloudflare, then add the domain in
  the Pages project.

Every push to `main` deploys.

## Known gaps

- **The call-back form needs an access key.** It posts to Web3Forms, which emails you
  each request. Set `WEB3FORMS_KEY` near the top of the call-back block in `js/main.js`
  — get the key free at web3forms.com. While it is empty, submissions are not delivered
  and a warning is logged to the console.
- **All 12 stays share one URL.** `details.html?stay=<slug>` is swapped in with
  JavaScript and canonicalises to `/details.html`, so search engines see one property,
  not twelve. Generating a static page per stay is the biggest remaining SEO win.
- **Placeholder content** — social links point to bare domains, the testimonial is
  stock, and property data is dummy. All of it also feeds the JSON-LD schema.
