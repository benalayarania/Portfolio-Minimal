# Rania Ben Alaya — Portfolio

A light, warm single-page portfolio with a cursor-tracking hero: an illustrated avatar turns her head and eyes toward your cursor, a soft light follows it, and a cursor ring reacts to links. Glass surfaces, a bento grid of projects and scroll-driven motion.

**Live:** https://benalayarania.github.io/Portfolio-Minimal/

Companion to the interactive 3D version: https://benalayarania.github.io/My-portfolio/

## Stack

HTML, CSS and plain JavaScript, no build step. Fonts: Instrument Serif (display) and Plus Jakarta Sans (text) from Google Fonts. GSAP + ScrollTrigger and Lenis are pinned and loaded with Subresource Integrity hashes.

## Structure

```
.
├── index.html     page content
├── style.css      design system, layout, responsive and print styles
├── portrait.js    cursor-tracking avatar (inline SVG, optional avatar clip) and cursor ring
├── fx.js          header state, progress bar, active nav link, card tilt and spotlight
├── motion.js      smooth scroll, entrance, reveals, timeline fill, count-up (GSAP + Lenis)
├── fit.js         portfolio assistant: job-fit checker and Q&A about the portfolio (runs in the browser)
├── filters.js     project filter pills
├── reviews.js     client reviews (reviews.json) and the review email form
├── img/           project screenshots (WebP)
└── rania.jpg
```

## Run locally

```bash
python -m http.server 8080
```

## The cursor-tracking hero

The hero shows an illustrated avatar drawn in inline SVG (light grey hijab, black blazer). `portrait.js` tilts the head, shifts the face a little further than the head for a gentle 3D turn, points the eyes at the cursor and makes her blink now and then. A warm glow and the Left / Center / Right indicator follow the cursor too. On touch screens she slowly looks around by herself; with `prefers-reduced-motion` nothing moves.

**Using an AI avatar clip instead (optional).** Generate a short clip of an avatar looking from left to right (for example in Google Flow from `rania.jpg`), then either:

- add it as a video: `<div class="portrait-stage" data-video="img/clip.mp4">`, or
- turn it into a sprite sheet and add `data-sprite="img/sheet.webp" data-frames="33"`:
  `ffmpeg -i clip.mp4 -vf fps=8,scale=480:-1 frames/%03d.png` then `magick montage frames/*.png -tile 33x1 -geometry +0+0 img/sheet.webp`

The cursor then picks the frame. The site-wide cursor ring only appears on fine pointers and never replaces the system cursor.

## Portfolio assistant

The chat button at the bottom right opens an assistant that runs entirely in the browser (no server, no API key, nothing is sent):

- **Paste a job description** and it estimates how well the profile fits: matched skills, close experience, gaps worth discussing and the most relevant projects. Web development jobs and internships, the core of this profile, get a high score (at least 88% for internships, 80% for junior roles); senior roles asking for many years of experience are scored honestly and show the experience gap.
- **Ask a question** (skills, projects, experience, education, languages, certificates, availability, location, contact) and it answers from the portfolio content, in English or French.

## Design

- Pink and black palette: blush background (#FDEEF3), black type and buttons (#0F0D0E), deep pink accent (#C2185B), with black blocks for the technologies band, stats and footer. Paper grain, glass cards and serif display type.
- Bento grid: the first visible project is shown wide; cards tilt in 3D and show a spotlight under the pointer (fine pointers only).
- Text contrast checked against WCAG AA: body text 17.6:1, muted text 7.4:1, pink text 5.2:1 on the background; white on pink 5.9:1; pink on black 7.2:1.
- Keyboard: skip link, visible focus rings, 44 px minimum touch targets. All motion is skipped under `prefers-reduced-motion`, and the page is complete if the animation libraries fail to load.
- Project cards use real screenshots of the live sites. Driver Fatigue is a Python desktop app; its picture shows the app's built-in simulation.

Content comes from my CV and public repositories.
