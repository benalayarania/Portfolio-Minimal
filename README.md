# Rania Ben Alaya — Portfolio

A dark, cinematic single-page portfolio in the 2026 "3D website" style: a real-time 3D orb in the hero, glass surfaces, a bento grid of projects and scroll-driven motion.

**Live:** https://benalayarania.github.io/Portfolio-Minimal/

Companion to the interactive 3D version: https://benalayarania.github.io/My-portfolio/

## Stack

HTML, CSS and plain JavaScript, no build step. Fonts: Unbounded (display) and Plus Jakarta Sans (text) from Google Fonts. GSAP + ScrollTrigger and Lenis are pinned and loaded with Subresource Integrity hashes.

## Structure

```
.
├── index.html     page content
├── style.css      design system, layout, responsive and print styles
├── scene.js       hero 3D orb (WebGL fragment shader)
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

## The 3D hero

`scene.js` draws a ray-marched, morphing violet orb with an orbiting ring of light in a single WebGL fragment shader, so no 3D library is downloaded. It follows the mouse, changes shape as the hero scrolls away, renders below native resolution, and pauses when the hero is off screen or the tab is hidden. With `prefers-reduced-motion` it draws one still frame; without WebGL a CSS sphere is shown instead.

## Design

- Near-black background (#07060C) with violet (#8B5CF6) and peach (#FFB38A) light, film grain and glass cards.
- Bento grid: the first visible project is shown wide; cards tilt in 3D and show a spotlight under the pointer (fine pointers only).
- Text contrast checked against WCAG AA: body text 16.9:1, muted text 8.1:1, violet labels 8.3:1 on the background.
- Keyboard: skip link, visible focus rings, 44 px minimum touch targets. All motion is skipped under `prefers-reduced-motion`, and the page is complete if the animation libraries fail to load.
- Project cards use real screenshots of the live sites. Driver Fatigue is a Python desktop app; its picture shows the app's built-in simulation.

Content comes from my CV and public repositories.
