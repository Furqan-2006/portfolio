---
title: TRACE
pitch: A from-scratch AI model and local engineering assistant, with no pretrained weights and no commercial AI APIs. Just started, with no model trained yet.
status: in-progress
featured: false
order: 5
tags: [systems, research]
stack: [Python, NumPy, PyTorch, CUDA]
summary:
  problem: "A pretrained part can slip into an 'own' model without anyone noticing."
  built: "Written ownership rules, an automated audit for them and a hardware benchmark."
  status: "Phase 0: environment and measurement. No model has been trained."
used:
  - { area: "In progress", note: "from-scratch model and assistant; hardware measured, no model yet" }
context: Long-term personal project
role: Sole developer
period: { start: 2026-11 }
metrics:
  - { value: "≈1.6", label: TFLOPS in fp32 on the training GPU, note: "Quadro T1000, 4 GB; the plan had assumed 1.5" }
  - { value: "≈0.29", label: TFLOPS in fp16 on the same GPU, note: "Much slower than fp32 on this card" }
  - { value: "175 GB/s", label: GPU memory copy bandwidth, note: "Recorded 28 Nov 2026" }
links:
  repoVisibility: private
updated: 2026-11-29
---

## Problem

I want to build a model I can call my own, from the tokenizer to the trained weights, and use it inside a local engineering assistant. The easy way to fail at that is quietly: a borrowed vocabulary file, a downloaded checkpoint, or a call to someone else's API in a helper script.

## Design

This is only an overview. The architecture and design documents are private.

The rule is written down before any model code. Frameworks such as PyTorch are allowed. Pretrained weights of any kind are not, including embeddings and tokenizer vocabularies. Neither are commercial AI APIs, in training or in use, or distilling from another model's outputs. NVIDIA's drivers and CUDA libraries are the one closed part I accept.

A rule that depends on memory gets broken, so an audit runs as part of the project's check command. It flags model-weight files and code that loads pretrained models or calls commercial AI APIs. Any exception needs a written decision record.

The assistant is meant to get its usefulness from things I control, such as search over a codebase, compilers and test runners, because a model this small can't be relied on to reason on its own.

## Evidence

The first job was to measure my own machine, since every training time estimate scales with it. These are from the benchmark's log on 28 November 2026:

| Measurement | Result |
| --- | --- |
| GPU matrix multiply, fp32 | 1.57 to 1.59 TFLOPS over three runs |
| GPU matrix multiply, fp16 | 0.29 TFLOPS |
| GPU memory copy | 175 GB/s |
| CPU matrix multiply, fp32 | 0.30 to 0.57 TFLOPS over five runs |
| CPU memory copy | 14 to 16 GB/s |

The fp32 figure is close to what the plan assumed. fp16 coming out more than five times slower than fp32 matters, because it rules out the usual shortcut of training in lower precision for speed on this card. The CPU result varies a lot between runs, so I don't rely on a single number there.

## Limits and next steps

There is no model, tokenizer, training pipeline or assistant yet. What exists is the rules, the audit, a hardware report, the benchmark and some determinism helpers. The numbers come from one laptop, and I haven't yet repeated them in controlled conditions.

The realistic target is small. A model trained on one consumer GPU can learn structure and complete short pieces of code. It won't be a general chat model, and I'm not aiming for one. The source is private.
