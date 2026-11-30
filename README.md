# Yash Lohiya · Portfolio

[![Deploy](https://github.com/YashLohiya11/YashLohiya11.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/YashLohiya11/YashLohiya11.github.io/actions/workflows/deploy.yml)

**Live site: [yashlohiya11.github.io](https://yashlohiya11.github.io)**

![Yash Lohiya, Computer Science student focused on AI and machine learning](public/og.png)

My personal site. I'm a B.Tech Computer Science student at VIT Vellore, focused on AI and machine learning, and open to ML and software engineering internships for summer 2027.

## What's on it

| Project | What it is | Result |
| --- | --- | --- |
| [Encrypted IoT Device Fingerprinting](https://yashlohiya11.github.io/work/iot-fingerprinting/) | Identifies smart-home devices from the timing of their encrypted traffic, and a Variational Autoencoder flags devices it has never seen | 99.3% test accuracy, 0.99 macro-F1 |
| [Temporal Knowledge Graph Completion](https://yashlohiya11.github.io/work/tkgc-review/) | Co-authoring a review of models that predict missing facts in time-stamped knowledge graphs | 6 benchmark datasets, MRR and Hits@K (in progress) |
| [AI Chat Exporter](https://yashlohiya11.github.io/work/ai-chat-exporter/) | Firefox extension that exports Claude, ChatGPT and Gemini chats to PDF, Word, ZIP or Markdown. [Get it on Firefox](https://addons.mozilla.org/en-US/firefox/addon/ai-chat-exporter-pdf-word-zip/) | v1.3.1, zero runtime dependencies |

There are also smaller projects (a C++ DSA library, a password strength checker and a shopping cart), plus my [resume](https://yashlohiya11.github.io/resume/) and what I'm working on [right now](https://yashlohiya11.github.io/now/).

## How it's built

- **[Astro](https://astro.build) 5** static site with Markdown content collections. No framework, no server.
- **Interactive hero graph.** A small hand-written force layout in SVG. You can drag the nodes, hovering one highlights its connections, and project nodes open their case studies.
- **Starfield.** One canvas fixed to the screen, drawn in a Web Worker with `OffscreenCanvas`, so the stars keep breathing smoothly while the page scrolls.
- **Performance.** Animations use only transform and opacity, looping visuals pause when they're off screen, and below-the-fold sections use `content-visibility`. Scrolling runs no JavaScript.
- **Page transitions.** Cross-document View Transitions, and links prefetch on hover so pages open instantly.
- **Accessibility.** Semantic headings, a skip link, keyboard focus states, readable contrast, and every animation turns off for visitors who prefer reduced motion.
- **SEO.** Open Graph and Twitter preview image, a canonical URL on every page, a sitemap and robots.txt.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

## Where things live

| What | File |
| --- | --- |
| Name, intro, links, education, skills, certificate, Now items | `src/data/site.ts` |
| Project case studies (one Markdown file each) | `src/content/projects/*.md` |
| Resume PDF (served at `/Yash-Lohiya-Resume.pdf`) | `public/` |
| Page shell, header, footer, contact | `src/layouts/Base.astro`, `src/components/` |
| Styles | `src/styles/base.css` |
| Hero graph | `src/data/graph.ts`, `src/components/Graph.astro`, `src/scripts/graph.ts` |
| Starfield | `src/scripts/sky.ts`, `src/scripts/sky-core.ts`, `src/scripts/sky.worker.ts` |
| Scroll reveals, count-ups, copy button | `src/scripts/motion.ts` |
| Sitemap | `src/pages/sitemap.xml.ts` |

## Deployment

Every push to `main` builds the site and deploys it to GitHub Pages through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). In **Settings → Pages**, the source must be **GitHub Actions**.

## Contact

[yashlohiya75@gmail.com](mailto:yashlohiya75@gmail.com) · [LinkedIn](https://www.linkedin.com/in/yash-lohiya-343b0731b/) · [GitHub](https://github.com/YashLohiya11)
