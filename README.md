# Rania Ben Alaya — Portfolio

A light, warm single-page portfolio with a cursor-tracking hero: the portrait turns toward your cursor, a soft light follows it, and a cursor ring reacts to links. Glass surfaces, a bento grid of projects and scroll-driven motion.

**Live:** https://benalayarania.github.io/Portfolio-Minimal/

Companion to the interactive 3D version: https://benalayarania.github.io/My-portfolio/

## Stack

HTML, CSS and plain JavaScript, no build step. Fonts: Instrument Serif (display) and Plus Jakarta Sans (text) from Google Fonts. GSAP + ScrollTrigger and Lenis are pinned and loaded with Subresource Integrity hashes.

## Structure

```
.
├── index.html     page content
├── style.css      design system, layout, responsive and print styles
├── portrait.js    cursor-tracking portrait (2.5D WebGL photo, optional avatar clip) and cursor ring
├── fx.js          header state, progress bar, active nav link, card tilt and spotlight
├── motion.js      smooth scroll, entrance, reveals, timeline fill, count-up (GSAP + Lenis)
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

`portrait.js` turns `rania.jpg` into a 2.5D scene in WebGL: an approximate depth map (head, face, scarf, shoulders) shifts each layer with the pointer, so the face turns toward the cursor, and the side facing the cursor catches a little light. A warm glow and the Left / Center / Right indicator follow the cursor too. On touch screens the portrait slowly looks around by itself; with `prefers-reduced-motion` nothing moves; without WebGL the plain photo is shown.

**Using an AI avatar clip instead (optional).** Generate a short clip of an avatar looking from left to right (for example in Google Flow from this photo), then either:

- add it as a video: `<div class="portrait-stage" data-video="img/clip.mp4">`, or
- turn it into a sprite sheet and add `data-sprite="img/sheet.webp" data-frames="33"`:
  `ffmpeg -i clip.mp4 -vf fps=8,scale=480:-1 frames/%03d.png` then `magick montage frames/*.png -tile 33x1 -geometry +0+0 img/sheet.webp`

The cursor then picks the frame. The site-wide cursor ring only appears on fine pointers and never replaces the system cursor.

## Design

- Warm cream background (#F7F1EA) with a coral accent (#B5482A), paper grain, glass cards and serif display type.
- Bento grid: the first visible project is shown wide; cards tilt in 3D and show a spotlight under the pointer (fine pointers only).
- Text contrast checked against WCAG AA: body text 16.5:1, muted text 6.1:1, coral text 4.9:1 on the background; white on coral buttons 5.3:1.
- Keyboard: skip link, visible focus rings, 44 px minimum touch targets. All motion is skipped under `prefers-reduced-motion`, and the page is complete if the animation libraries fail to load.
- Project cards use real screenshots of the live sites. Driver Fatigue is a Python desktop app; its picture shows the app's built-in simulation.

Content comes from my CV and public repositories.
