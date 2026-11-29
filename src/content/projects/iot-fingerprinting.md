---
title: Encrypted IoT Device Fingerprinting
summary: Identifying smart-home devices from the timing of their encrypted traffic, and flagging devices the model has never seen.
kind: ml
status: complete
method: DWT timing features, Random Forest, VAE
result: "99.3% acc · 0.9% FPR"
stack: [Python, PyTorch, Scikit-Learn, PyWavelets]
headline: { value: "99.3%", label: "test accuracy" }
metrics:
  - { label: Test accuracy, value: "99.3%" }
  - { label: Macro-F1, value: "0.99" }
  - { label: Unseen-device false positives, value: "0.9%" }
  - { label: Known-device verification, value: "94.2%" }
repo: https://github.com/YashLohiya11/iot-fingerprinting
featured: true
order: 0
---

## The problem

Smart-home traffic is encrypted, so you can't read what a device sends. But *when* it sends still leaks a lot. This project asks how well you can tell an Amazon Echo from a Philips Hue or a Samsung camera using nothing but packet timing.

## What I built

- An ML pipeline that turns encrypted traffic into packet inter-arrival windows and wavelet (DWT) features.
- Random Forest classifiers that reach **99.3% test accuracy (0.99 macro-F1)**. Splits are by time block, and scaling is fit on training data only, to rule out data leakage.
- A **Variational Autoencoder** for open-set detection. It flags devices the classifier was never trained on, with a 0.9% false-positive rate on known devices. Combined, the engine verifies known devices at 94.2% accuracy.

<!-- TODO(Yash): add a figure (confusion matrix or VAE reconstruction-error histogram), the dataset name, and what you'd try next. -->
