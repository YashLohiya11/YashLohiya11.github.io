# Yash Lohiya: portfolio site

Built with [Astro](https://astro.build) 5. Static output, no server needed.

Design ("Latent"): a dark, warm palette (ink on near-black, champagne gold and a soft teal), Instrument Serif for display type, Geist for text and Geist Mono for data. The hero draws the name with particles that "denoise" out of random noise, like a diffusion model sampling an image, and the particles push away from the cursor. The rest of the motion: smooth scrolling (Lenis), a two-row skills marquee, a statement whose words light up as you scroll, sticky stacked project cards with live CSS visuals, count-up numbers, magnetic buttons, tilt cards and a custom cursor. All motion turns off for visitors who prefer reduced motion.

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
| Hero particle animation | `src/scripts/diffusion.ts` |
| Scroll, cursor, reveal and count-up motion | `src/scripts/motion.ts` |
| Project stack, project visuals, more projects, contact | `src/components/WorkStack.astro`, `src/components/Visual.astro`, `src/components/MoreList.astro`, `src/components/Contact.astro` |

## Pages

`/` · `/work` · `/work/<project>` · `/about` · `/resume` · `/contact` · `/now` · `/notes` · `404`

## Not done yet

- **TODO(Yash)** comments mark content only Yash can write: the About paragraph, figures and next steps for each project, co-authors for the paper, the Firefox Add-ons link. LinkedIn couldn't be read without signing in, so nothing from it is on the site yet.
- **Hosting.** GitHub Pages from the repository `YashLohiya11.github.io`. Every push to `main` builds and deploys through `.github/workflows/deploy.yml`. In the repository settings, Pages must use "GitHub Actions" as its source.
- **Notes.** Hidden from the main nav until the first post is published.
