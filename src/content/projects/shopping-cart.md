---
title: Interactive Shopping Cart
summary: A framework-free shopping cart with live totals, volume discounts, a free-shipping threshold and saved state, tested end to end in the DOM.
kind: software
status: complete
method: Vanilla JS state + DOM rendering
result: "25 tests passing"
stack: [JavaScript, HTML, CSS]
headline: { value: "25", label: "UI tests passing" }
metrics:
  - { label: Automated UI tests, value: "25" }
repo: https://github.com/YashLohiya11/Portfolio-Projects/tree/main/Ecommerce-Shopping-Cart
featured: false
order: 12
---

## What it is

A shopping cart built without a framework: JavaScript manages the cart state and re-renders the page on every change.

## Details

- Live totals, quantity updates and two volume-discount tiers.
- A free-shipping threshold and a checkout step.
- The cart survives a reload through `localStorage`.

A 25-assertion jsdom test suite clicks through the real rendered page. Writing it caught and fixed a bug where the "cart is empty" message could get detached from the page.
