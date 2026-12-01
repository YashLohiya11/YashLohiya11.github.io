---
title: Interactive Shopping Cart
summary: A framework-free shopping cart with live totals, volume discounts, a free-shipping threshold and a cart that survives a reload.
kind: software
status: complete
method: Vanilla JS state + DOM rendering
result: "2 discount tiers, 0 frameworks"
stack: [JavaScript, HTML, CSS]
headline: { value: "0", label: "frameworks, plain JavaScript" }
metrics:
  - { label: Volume-discount tiers, value: "2" }
  - { label: Frameworks or libraries, value: "0" }
repo: https://github.com/YashLohiya11/Portfolio-Projects/tree/main/Ecommerce-Shopping-Cart
featured: false
order: 12
---

## What it is

A shopping cart built without a framework: JavaScript manages the cart state and re-renders the page on every change.

## Details

- Live totals, quantity updates and two volume-discount tiers (10% off at 3 or more of an item, 15% at 5 or more).
- A free-shipping threshold and a checkout step.
- The cart survives a reload through `localStorage`.
