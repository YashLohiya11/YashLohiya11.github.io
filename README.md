# Yash Lohiya: portfolio site

Built with [Astro](https://astro.build) 5. Static output, no server needed.

Design ("Graph"): a deep black canvas with stars and a dot grid, tangerine, mint and gold accents on deep black with a faint twinkling starfield (dark only), Geist for text and Geist Mono for labels and data. The hero is an interactive graph of projects, skills and education: nodes can be dragged, hovering highlights a node's connections, and project nodes open their case study. Motion is light: the graph draws in once, sections fade in on scroll, numbers count up, and each project has a small looping diagram. All motion turns off for visitors who prefer reduced motion.

## Run it

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Where things live

| What | File |
| --- | --- |
| Name, pitch, email, links, education, skills, certificate, /now items | `src/data/site.ts` |
| Project pages (one Markdown file each) | `src/content/projects/*.md` |
| Notes / blog posts (`draft: false` to publish) | `src/content/notes/*.md` |
| Resume PDF served at `/Yash-Lohiya-Resume.pdf` | `public/` |
| Shared page shell, header, footer | `src/layouts/Base.astro`, `src/components/` |
| All styles | `src/styles/base.css` |
| Hero graph (nodes, edges, layout and dragging) | `src/data/graph.ts`, `src/components/Graph.astro`, `src/scripts/graph.ts` |
| Fade-in, count-up and copy button | `src/scripts/motion.ts` |
| Project stack, project visuals, more projects, contact | `src/components/Projects.astro`, `src/components/Visual.astro`, `src/components/MoreList.astro`, `src/components/Contact.astro` |

## Pages

`/` · `/work` · `/work/<project>` · `/about` · `/resume` · `/contact` · `/now` · `/notes` · `404`

## Not done yet

- **TODO(Yash)** comments mark content only Yash can write: the About paragraph, figures and next steps for each project, co-authors for the paper, the Firefox Add-ons link. LinkedIn couldn't be read without signing in, so nothing from it is on the site yet.
- **Hosting.** GitHub Pages from the repository `YashLohiya11.github.io`. Every push to `main` builds and deploys through `.github/workflows/deploy.yml`. In the repository settings, Pages must use "GitHub Actions" as its source.
- **Notes.** Hidden from the main nav until the first post is published.
