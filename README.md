# Yash Lohiya: portfolio site

Built with [Astro](https://astro.build) 5. Static output, no server needed.

Design ("Signal"): a cobalt band with a live strip of packet-timing fingerprints (the idea behind the IoT project), oversized result numbers for each project, Unbounded for display type, Instrument Sans for text and JetBrains Mono for data. Motion is balanced: the name rises in once, the timing strip scrolls slowly (paused off-screen), sections fade in on scroll, and hovers respond. All motion turns off for visitors who prefer reduced motion. Light and dark follow the system setting.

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
| Hero timing strip | `src/components/SignalStrip.astro` |
| Project lists, contact band | `src/components/WorkList.astro`, `src/components/MoreList.astro`, `src/components/Closing.astro` |

## Pages

`/` · `/work` · `/work/<project>` · `/about` · `/resume` · `/contact` · `/now` · `/notes` · `404`

## Not done yet

- **TODO(Yash)** comments mark content only Yash can write: the About paragraph, figures and next steps for each project, co-authors for the paper, the Firefox Add-ons link. LinkedIn couldn't be read without signing in, so nothing from it is on the site yet.
- **Hosting.** GitHub Pages from the repository `YashLohiya11.github.io`. Every push to `main` builds and deploys through `.github/workflows/deploy.yml`. In the repository settings, Pages must use "GitHub Actions" as its source.
- **Notes.** Hidden from the main nav until the first post is published.
