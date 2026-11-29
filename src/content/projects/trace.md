---
title: TRACE
pitch: Small AI models trained from scratch, a router that picks between them, and a local engineering assistant. Just started, with no model trained yet.
status: in-progress
featured: false
order: 5
tags: [systems, research]
stack: [Python, NumPy, PyTorch, CUDA]
summary:
  problem: "A pretrained part can slip into an 'own' model without anyone noticing."
  built: "Written ownership rules, an audit for them, a hardware benchmark and a written design."
  status: "Phase 0: environment and measurement. No model has been trained."
used:
  - { area: "In progress", note: "from-scratch models and assistant; hardware measured, no model yet" }
context: Long-term personal project
role: Sole developer
period: { start: 2026-11 }
metrics:
  - { value: "≈1.6", label: TFLOPS in fp32 on the training GPU, note: "Quadro T1000, 4 GB. A peak figure, so the plan budgets 0.8 sustained" }
  - { value: "≈0.29", label: TFLOPS in fp16 on the same GPU, note: "Much slower than fp32 on this card" }
  - { value: "175 GB/s", label: GPU memory copy bandwidth, note: "Recorded 28 Nov 2026" }
links:
  repoVisibility: private
updated: 2026-11-29
---

## Problem

I want to build models I can call my own, from the tokenizer to the trained weights, and use them inside a local engineering assistant that works offline. The easy way to fail at that is quietly: a borrowed vocabulary file, a downloaded checkpoint, or a call to someone else's API in a helper script.

## Design

This is only an overview of what is planned. The architecture and design documents are private.

One GPU can't train a large model, so the plan is several small ones behind a single interface. Specialists each do one job, such as code completion or search. A generalist takes the open-ended steps, and a router picks which model handles a request. Each has its own test it must pass. The models are meant to get their usefulness from things I control, such as retrieval over a codebase, compilers and test runners.

The assistant treats model output as untrusted: it proposes, and the runtime checks the action, runs it in a sandbox and verifies the result. Weights never change while it is in use. Improvement happens by retraining one specialist at a time on reviewed results, and the new version replaces the old only if it does better on frozen tests.

The ownership rules are written down before any model code. Frameworks such as PyTorch are allowed. Pretrained weights, including borrowed embeddings and vocabularies, are not, and neither are commercial AI APIs or distilling from another model's outputs. NVIDIA's drivers and CUDA libraries are the one closed part I accept. An audit in the project's check command flags weight files and code that loads pretrained models.

One question is still open: whether to allow an open-weights model as a temporary generalist until my own passes its test. The specialists would be mine either way.

## Evidence

The first job was to measure my own machine, since every training time estimate scales with it. I wrote a development plan, a system architecture and a detailed design, and these measurements have already changed the plan. These are from the benchmark's log on 28 November 2026:

| Measurement | Result |
| --- | --- |
| GPU matrix multiply, fp32 | 1.57 to 1.59 TFLOPS over three runs |
| GPU matrix multiply, fp16 | 0.29 TFLOPS |
| GPU memory copy | 175 GB/s |
| CPU matrix multiply, fp32 | 0.30 to 0.57 TFLOPS over five runs |
| CPU memory copy | 14 to 16 GB/s |

fp16 came out more than five times slower than fp32, so the plan now trains in fp32 only on this laptop. The 1.58 TFLOPS fp32 figure is a peak, so the time estimates assume 0.8 sustained, which still has to be confirmed by a real training run. The CPU result varies a lot between runs, so I don't rely on a single number there.

## Limits and next steps

There is no model, tokenizer, training pipeline, router or assistant yet. What exists is the rules, the audit, a hardware report, the benchmark and some determinism helpers. The numbers come from one laptop, and I haven't yet repeated them in controlled conditions.

The next step is finishing phase 0, then writing my own automatic differentiation. Each phase has an exit test, and the next one doesn't start until it passes. The laptop is enough only for the earliest, smallest models; larger ones need a new GPU.

The realistic target is small. A model trained on one consumer GPU can learn structure and complete short pieces of code. It won't be a general chat model, and I'm not aiming for one. The source is private.
