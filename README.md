# The Crest Guild — sito web

Sito statico (HTML/CSS/JS). Live: **https://www.thecrestguild.com**  
Host: Vercel (`the-crest-web-sbun`) · DNS: Squarespace.

## Pagine live

- `index.html` — homepage
- `pathways.html` — ranghi, servizi (`#revisione` `#affiancamento` `#maestria`), form candidatura
- `quiz.html` — quiz di posizionamento + gate email
- `about.html` — mission / vision / founder
- `ecosystem.html` — famiglia ArmoFlow

I file `*-preview.html` hanno `noindex` e non sono destinati alla navigazione pubblica.

## Setup lead + analytics

Config: [`assets/config.js`](assets/config.js)

1. **Formspree** — collegato
   - Candidatura: `mbgrdkbz` · Quiz lead: `mjybgozj`
   - Domain restrict: non disponibile sul piano free (ok)
2. **GA4** — attivo: `G-5M9YNQHV9T`
3. **Email footer:** `fed@armoflow.com`

Finché non vedi eventi in Realtime, fai hard refresh sul live e controlla adblock.

Checklist go-live: [`docs/GO-LIVE-CHECKLIST.md`](docs/GO-LIVE-CHECKLIST.md)  
Formspree/GA4: [`docs/SETUP-FORMSPREE-GA4.md`](docs/SETUP-FORMSPREE-GA4.md)  
Vercel/dominio: [`docs/SETUP-VERCEL-DOMAIN.md`](docs/SETUP-VERCEL-DOMAIN.md)

## Script condivisi

- `assets/config.js` — ID pubblici
- `assets/analytics.js` — GA4 + `window.crestTrack`
- `assets/forms.js` — Formspree candidatura + footer contact
- `assets/quiz.js` — quiz + lead gate
- `assets/trail.js` — UI ranghi
- `assets/site.js` — reveal, mobile nav, external links
- `assets/style-guild.css` — design system

## Brand assets (`assets/img/`)

Sorgenti vettoriali (SVG, monogramma in Cormorant Garamond convertito in tracciati):

- `crest-mark.svg` (avorio, fondi scuri) · `crest-mark-dark.svg` (inchiostro, fondi chiari) · `crest-mark-gold.svg` · `crest-mark-wire.svg`
- `logo-lockup.svg` / `logo-lockup-dark.svg` (orizzontale) · `logo-full.svg` / `logo-full-white.svg` (verticale)
- `logo-wordmark.svg` / `logo-wordmark-plain.svg` / `logo-wordmark-dark.svg`
- `favicon.svg` (versione semplificata per 16–48 px) + `/favicon.ico` (16/32/48)
- Icone app: `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` → `site.webmanifest`
- Social: `og-image.png` (1200×630)

I PNG con i nomi storici (`crest-mark*.png`, `logo-*.png`, `lockup-crisp-*.png`) sono rigenerati dagli stessi SVG.

## Deploy

Push su `main` → Vercel production su `the-crest-web-sbun`.
