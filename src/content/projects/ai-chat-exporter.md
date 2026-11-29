---
title: AI Chat Exporter
summary: A Firefox extension that exports Claude, ChatGPT and Gemini conversations, images and files included, to PDF, Word, ZIP or Markdown in one click.
kind: software
status: shipped
method: WebExtensions, zero-dependency DOCX/ZIP
result: "v1.3.1 shipped"
stack: [JavaScript, WebExtensions API, Node.js, GitHub Actions]
headline: { value: "3", label: "AI platforms, one-click export" }
metrics:
  - { label: Current release, value: "v1.3.1" }
  - { label: Export formats, value: "4" }
  - { label: Runtime dependencies, value: "0" }
repo: https://github.com/YashLohiya11/ai-chat-exporter
featured: true
order: 2
---

## The problem

Chat assistants are where a lot of real work now happens, but getting a full conversation out of them, with the images and files, is surprisingly hard.

## What I built

- A Firefox extension (v1.3.1) that exports Claude, ChatGPT and Gemini conversations, including uploaded and AI-generated images and files, to **PDF, Word (.docx), ZIP and Markdown** in one click.
- It reads the full chat history from each site's internal conversation data, so messages hidden by lazy loading aren't lost. If that fails, it falls back to scanning the page and tells the user it did.
- The DOCX and ZIP builder is written from scratch with **zero runtime dependencies**.
- A GitHub Actions pipeline runs a jsdom test suite, Mozilla's `web-ext lint` and a packaged build on every push.

<!-- TODO(Yash): add the Firefox Add-ons listing link (as `link:` above), a screenshot or short GIF, and user numbers if you have them. -->
