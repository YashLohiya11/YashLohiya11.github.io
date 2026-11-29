---
title: DSA Code Library
summary: A header-only C++17 library of data structures and algorithms, from AVL trees to Dijkstra, with an assertion-backed test for every module.
kind: software
status: complete
method: C++17 templates, header-only
result: "7 modules, 0 warnings"
stack: [C++17, Make]
headline: { value: "7", label: "modules, 0 warnings" }
metrics:
  - { label: Modules, value: "7" }
  - { label: Compiler warnings (-Wall -Wextra), value: "0" }
repo: https://github.com/YashLohiya11/Portfolio-Projects/tree/main/DSA-Code-Library
featured: false
order: 10
---

## What it is

A centralized, header-only library covering linear and non-linear data structures, graph algorithms, and searching and sorting. It's built with C++17 templates, so every structure works with any comparable type.

## What's inside

- **AVL tree**: self-balancing BST with O(log n) insert, remove and search.
- **Hash map**: separate chaining, resizes automatically at a 0.75 load factor.
- **Stack and queue**: O(1) push/pop and enqueue/dequeue.
- **Graph**: Dijkstra's shortest path with path reconstruction, and Prim's minimum spanning tree.
- **Sorting and searching**: quicksort, merge sort, heap sort, and linear and binary search.

The demo in `src/main.cpp` doubles as a test suite. Each section ends with an `assert`-backed check, and the whole library compiles with `g++ -std=c++17 -Wall -Wextra` with zero warnings.
