# Rania Ben Alaya — Minimal Portfolio

A light, warm single-page portfolio inspired by modern designer portfolios: peach and lavender gradients, circular portrait with an availability card, pill buttons, project cards and a print stylesheet.

**Live:** https://benalayarania.github.io/Portfolio-Minimal/

Companion to the interactive 3D version: https://benalayarania.github.io/My-portfolio/

## Stack

HTML5 and CSS3 only (no JavaScript, no build step). Font: Plus Jakarta Sans from Google Fonts.

## Structure

```
.
├── index.html
├── style.css
├── rania.jpg
└── README.md
```

## Run locally

```bash
python -m http.server 8080
```

Content comes from my CV and public repositories.

## Screenshots and motion

- Project cards use real screenshots of the live sites (`img/`); Driver Fatigue is a Python desktop app, so it keeps a lettered tile instead of a fake preview.
- Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis) driven by the [GSAP](https://gsap.com/) ticker, with ScrollTrigger fade-ups and count-up numbers in the stats strip. Libraries are pinned and loaded with Subresource Integrity hashes. Everything is skipped under `prefers-reduced-motion` or if the libraries fail to load.


## Design

Cream, deep teal, peach and yellow palette with a serif display headline (Playfair Display), a script accent (Dancing Script) and Plus Jakarta Sans for body text. Layout: hero with arch portrait, a dark teal "Selected Works" panel with filter pills (All, Websites, Web apps, AI & IoT), About and What I Do, experience timeline, yellow stats band and a teal footer. Text contrast was checked against WCAG AA (4.5:1) for every text/background pair.
