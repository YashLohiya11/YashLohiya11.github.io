---
title: Temporal Knowledge Graph Completion
summary: Co-authoring a review that compares models for predicting missing facts in time-stamped knowledge graphs, benchmarked with MRR and Hits@K.
kind: research
status: ongoing
method: Survey across 6 benchmarks
result: "MRR, Hits@K"
stack: [Python, Literature review]
headline: { value: "6", label: "benchmark datasets compared" }
metrics:
  - { label: Benchmark datasets, value: "6" }
  - { label: Research period reviewed, value: "2025–26" }
featured: true
order: 1
---

## The question

A knowledge graph stores facts as (subject, relation, object). A *temporal* knowledge graph adds when each fact was true. Temporal knowledge graph completion (TKGC) predicts the missing facts, either filling gaps in the past (**interpolation**) or forecasting the future (**extrapolation**).

## What I'm doing

- Co-authoring a comprehensive review paper that classifies modern TKGC architectures into interpolation-based and extrapolation-based methods.
- Analysing research from 2025 to 2026 and comparing framework performance using **MRR and Hits@K** across six benchmark datasets, including ICEWS, GDELT, YAGO and WIKI.
- Documenting how tensor decomposition models and temporal logical rule models are implemented, to identify where graph reasoning is advancing.

<!-- TODO(Yash): your co-authors and supervisor (with permission), the taxonomy figure, and the preprint link once it's public. -->
