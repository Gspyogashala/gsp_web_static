# Guru Shishya Parampara Yogashala — Static HTML/JS Export

This is a pure HTML, CSS, and vanilla JavaScript version of the website with all images, SVG QR codes, and compiled styles bundled locally.

## Folder Structure

- `index.html` — Complete page markup and layout
- `css/styles.css` — Compiled standalone stylesheet (no build step or Tailwind CDN required)
- `js/data.js` — Editable data for upcoming gatherings and WhatsApp groups
- `js/app.js` — Vanilla JavaScript for navigation, scroll spy, mobile menu, dynamic event rendering, image fallbacks, and toast notifications
- `assets/images/` — Active site images (JPEG, PNG), logos, founder portrait, and scannable WhatsApp QR codes (`qr-trekking.svg`, `qr-samyak.svg`), plus local project assets
- `assets/images/library/` — All additional image assets referenced across the project data and design folder (JPEG, PNG)

## How to Use

1. Open `index.html` directly in any browser, or
2. Upload the entire contents of this folder to any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, cPanel, S3, etc.).

## Editing Content

- **Upcoming Gatherings**: Edit the `events` array in `js/data.js`.
- **Copy & Sections**: Edit `index.html`.
- **Images**: Replace files in `assets/images/` while keeping the same filenames, or update the `<img src="./assets/images/...">` paths in `index.html`.

Note: Google Fonts (`EB Garamond`, `Cinzel`, `Plus Jakarta Sans`, `Space Grotesk`) and Material Symbols icons load from Google Fonts when online, and gracefully fall back offline.
