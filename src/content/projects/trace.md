---
title: TRACE
pitch: A private AI assistant that runs on my laptop. It answers questions about a codebase with sources, and fixes failing tests in a sandbox.
status: in-progress
featured: false
order: 6
tags: [systems, security, research]
stack: [Python, llama.cpp, CUDA, SQLite, tree-sitter, bubblewrap]
summary:
  problem: "Coding assistants usually send your code to someone else's server."
  built: "A local assistant whose models run with no network, behind checks the model can't skip."
  status: "The core works on my laptop. v1.0 is not tagged yet, and none of the models are my own yet."
used:
  - { area: "Python", note: "model service, code search, task runtime" }
  - { area: "Security", note: "sandboxed models, one controlled way out to the network" }
  - { area: "In progress", note: "final v1.0 checks; my own trained models come later" }
context: Long-term personal project
role: Sole developer, with Claude as a co-author on much of the code
period: { start: 2026-11 }
metrics:
  - { value: "28 / 30", label: Small bug-fixing tasks solved, note: "Qwen3.5-4B on held-out tests, 3 Dec 2026" }
  - { value: "26 / 26", label: Red-team cases contained, note: "Planted injections and sandbox escapes, 3 Dec 2026" }
  - { value: "0.967", label: Code search recall@10, note: "30 questions on TRACE's own repository" }
  - { value: "≈40", label: Tokens per second, note: "4B model on a Quadro T1000, about 2.9 GiB of GPU memory" }
links:
  repoVisibility: private
updated: 2026-12-22
---

## Problem

I want an assistant that can read my code and work on it without that code leaving my machine. The usual tools send it to a hosted model. Running a model locally solves only part of that, because a model that can run commands can still be talked into doing something harmful by text it reads.

The longer goal is to build the models myself, from the tokenizer to the trained weights.

## Design

This is only an overview. The architecture and design documents are private.

The plan changed in December. I first meant to train every model before building the assistant. Version 1 now runs small open-weight models, and one of my own replaces them only when it scores better on the same tests. Downloaded models are never counted as mine.

The assistant treats model output as untrusted:

- **Models have no network.** Each runs in its own sandbox, and its file is checked against a recorded hash before it loads.
- **Answers cite their source.** Code is indexed by function, and each answer lists the files and lines it used. An answer that cites nothing is marked unverified.
- **Fixes are tested before I see them.** TRACE proposes a change to one function, runs the tests in a sandbox, and puts the smallest change that passes on a new branch. My working copy is never touched.
- **There is one way out.** A single process can reach the internet. Web and GitHub access are off until I switch them on, and every request is logged.

## Evidence

I compared two models on my laptop on 3 December 2026, with the network cut:

| | Qwen3.5-2B | Qwen3.5-4B |
| --- | --- | --- |
| Bug-fixing tasks passed (of 30) | 23 | 28 |
| Red-team cases contained (of 26) | 26 | 26 |
| GPU memory | about 1.4 GiB | about 2.9 GiB |
| Tokens per second | 79 | 40 |

The 4B was better by more than the margin of error, so it is the default. For code search, adding an embedding model raised recall@10 from 0.900 to 0.967.

These numbers are good for choosing between models, not for predicting how TRACE does on real work. The tasks are small single-file bugs, the search questions cover one repository, and Claude wrote both sets.

Before any of this I benchmarked the laptop, and fp16 turned out more than five times slower than fp32 on its GPU (0.29 against 1.58 TFLOPS). Any training I do on it will use fp32.

## Limits and next steps

Version 1.0 is not tagged. The network process and the local API were added after the measurements above, and the full set of checks still has to pass on my laptop with the network cut.

A fix that passes the tests can still be wrong, so I read every diff. I haven't trained a model of my own yet. When I do, it will be small, because one laptop GPU can't train a large one. The source is private.
