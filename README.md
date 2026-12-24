# Yash Lohiya's website

[![Deploy](https://github.com/YashLohiya11/YashLohiya11.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/YashLohiya11/YashLohiya11.github.io/actions/workflows/deploy.yml)

**Live at [yashlohiya11.github.io](https://yashlohiya11.github.io)**

![Yash Lohiya, Computer Science student at VIT Vellore](public/og.png)

My portfolio. I'm a B.Tech Computer Science student at VIT Vellore, India, open to machine learning and software
internships in any month.

| Project | What it is | Result |
| --- | --- | --- |
| [An agent that picks video quality](https://yashlohiya11.github.io/work/video-streaming/) | Reinforcement learning for video streaming, with a live demo of the trained agent | Beat the common speed-based method on 19 of 22 unseen connections, slightly behind the best planner |
| [Recognising smart-home devices](https://yashlohiya11.github.io/work/iot-fingerprinting/) | Names a device from the timing of its encrypted traffic, and tries to spot devices it has never seen | 99.3% accuracy on five known devices, caught 1 of 2 unseen ones |
| [AI Chat Exporter](https://yashlohiya11.github.io/work/ai-chat-exporter/) | Firefox extension that saves Claude, ChatGPT and Gemini chats as PDF, Word, ZIP or Markdown | 26 daily users (December 2026) |
| [Temporal knowledge graph review](https://yashlohiya11.github.io/work/tkgc-review/) | Review paper with a team, on predicting missing facts in knowledge graphs that change over time | Draft |

Smaller projects: a [C++ data structures library](https://yashlohiya11.github.io/work/dsa-library/) and
[Passcheck](https://yashlohiya11.github.io/work/password-validator/), a password strength checker you can
[try](https://yashlohiya11.github.io/demos/passcheck/).

## How it's built

- [Astro](https://astro.build) 5, as a static site. The project pages are MDX, so they can include figures. Two hover
  effects from [React Bits](https://reactbits.dev) run on Preact and load only on devices with a mouse.
- The figures use real results. The packet timeline, for example, is five minutes of traffic from the project's dataset.
- The 30-second brief (`/#brief`) is a summary for recruiters. Printing the home page prints the brief on one sheet.
- The graph on the home page is a small force layout written by hand. It's hidden on phones, where its script doesn't run.
- The stars are one canvas drawn in a Web Worker, so scrolling never slows them down.
- Every animation turns off for people who ask their system for less motion.

I built it with help from Claude.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static files in dist/
npm test         # checks the streaming simulator against the Python original
```

Every push to `main` builds the site and puts it on GitHub Pages
([deploy.yml](.github/workflows/deploy.yml)). In **Settings → Pages**, the source must be **GitHub Actions**.

## Where things are

| What | Where |
| --- | --- |
| Name, links, availability, skills, coursework, "Right now", the brief | `src/data/site.ts` |
| Project pages | `src/content/projects/*.mdx` |
| Figures on the project pages | `src/components/figures/` |
| Graph on the home page | `src/data/graph.ts`, `src/components/Graph.astro`, `src/scripts/graph.ts` |
| Styles | `src/styles/base.css`, `brief.css`, `print.css` |
| Password checker demo, copied from [Portfolio-Projects](https://github.com/YashLohiya11/Portfolio-Projects) | `public/demos/passcheck/` |
| Share images, 1200 × 630, one per project page | `public/og/<page name>.png` |
| Resume | `public/Yash-Lohiya-Resume.pdf`, source in `resume/` |

**Things to update now and then**

- "Right now" and its date, in `site.ts`.
- The extension's daily users. They're in `site.ts`, `graph.ts`, `ai-chat-exporter.mdx` and the resume.
- To count visitors without cookies, make a free [GoatCounter](https://www.goatcounter.com) account and put its code
  in `goatcounter` in `site.ts`.

**Rebuilding the resume.** Run `pdflatex resume.tex` in `resume/`, then copy the PDF to
`public/Yash-Lohiya-Resume.pdf`. `resume-software.tex` builds the version for software roles. To add a
phone number to copies you send out, make `resume/phone.tex` as described at the top of `resume.tex`. Git ignores that
file, so the number stays out of this public repository.

## Contact

[yashlohiya75@gmail.com](mailto:yashlohiya75@gmail.com) ·
[LinkedIn](https://www.linkedin.com/in/yash-lohiya-343b0731b/) · [GitHub](https://github.com/YashLohiya11)
