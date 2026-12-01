---
title: Passcheck, a password strength validator
summary: A real-time password meter that scores entropy, catches leaked passwords and repeated or sequential patterns, and estimates crack time, all in the browser.
kind: software
status: complete
method: Entropy scoring, pattern detection
result: "5 strength tiers, 0 network requests"
stack: [JavaScript, HTML, CSS]
headline: { value: "5", label: "strength tiers, Weak to Excellent" }
metrics:
  - { label: Strength tiers, value: "5" }
  - { label: Network requests, value: "0" }
repo: https://github.com/YashLohiya11/Portfolio-Projects/tree/main/Password-Strength-Validator
featured: false
order: 11
---

## What it is

A client-side security tool that scores a password against how it would actually be cracked, rather than just checking its length.

## How it works

- A five-tier strength meter, from Weak to Excellent, that updates on every keystroke.
- A live rule checklist: length, character classes, not a commonly leaked password, and no repeated or sequential runs such as `aaa` or `1234`.
- An estimated crack time from character-pool entropy (length × log2(pool size)), so "strong" is backed by a number.
- Nothing leaves the browser. There's no form submission, no network request, and the password is never stored.
