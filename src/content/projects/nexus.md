---
title: Nexus
pitch: A persistent, round, Earth-like world where human avatars and learning AI agents live together, and a rule-enforcing core checks every change.
status: in-progress
featured: true
order: 2
tags: [systems, determinism, security, research]
stack: [C++20, Go, Python]
summary:
  problem: "Direct writes let bugs and cheats break a shared world."
  built: "A deterministic C++20 core that checks every proposal."
  status: "Core and tick loop tested. No gateway, agent runtime or viewer yet."
used:
  - { area: "In progress", note: "C++20 core built and tested; Go is only a gateway skeleton so far, nothing shipped yet" }
context: Long-term personal research and engineering project
role: Architecture, specification and core implementation
period: { start: 2026-11 }
metrics:
  - { value: "344", label: Automated tests passing, note: "Release build, run on a clean machine; C++ only" }
  - { value: "15 / 30", label: Work packages done, note: Of the prototype development plan }
  - { value: "≈20k", label: Lines of C++, note: "About 11k of core and runtime, about 9k of tests" }
  - { value: "25", label: Architecture decision records, note: Design decisions written and reviewed before coding }
links:
  repoVisibility: private
updated: 2026-11-27
---

## Problem

A shared world where players and learning agents both act has a consistency problem. If anyone can change the state directly, a bug, a cheat or an agent exploiting a loophole can break the world, and you can never reproduce a run for research. Nexus starts from a different rule: nobody changes the world directly. Everyone submits a proposal, and a rule-enforcing core decides whether the resulting state is valid before anything is committed. That gives two things I want: a game world, and an environment where runs can be replayed to train and study agents.

## Design

<figure class="diagram">
<svg viewBox="0 0 760 170" role="img" aria-label="Nexus overview: people and agents submit proposals to the core, which either commits the change to the world or rejects it.">
<defs><marker id="ar-nexus" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--color-muted)"/></marker></defs>
<g font-family="var(--font-mono)" font-size="12" fill="var(--color-text)">
<rect x="10" y="25" width="170" height="50" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="95" y="54" text-anchor="middle">human avatars</text>
<rect x="10" y="95" width="170" height="50" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="95" y="124" text-anchor="middle">AI agents</text>
<rect x="300" y="50" width="170" height="70" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="385" y="82" text-anchor="middle">core</text><text x="385" y="100" text-anchor="middle" fill="var(--color-muted)">checks the rules</text>
<rect x="580" y="50" width="170" height="70" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="665" y="82" text-anchor="middle">world state</text><text x="665" y="100" text-anchor="middle" fill="var(--color-muted)">committed</text>
</g>
<g stroke="var(--color-muted)" stroke-width="1.5" fill="none" marker-end="url(#ar-nexus)">
<path d="M180 50 L298 75"/>
<path d="M180 120 L298 95"/>
<path d="M470 85 H578"/>
<path d="M385 120 V150 H300"/>
</g>
<g font-family="var(--font-mono)" font-size="10.5" fill="var(--color-muted)">
<text x="240" y="48" text-anchor="middle">proposal</text>
<text x="240" y="132" text-anchor="middle">proposal</text>
<text x="524" y="76" text-anchor="middle">if valid</text>
<text x="292" y="154" text-anchor="end">rejected if not</text>
</g>
</svg>
<figcaption>The idea only: nobody changes the world directly. The network gateway and agent runtime that will carry proposals are not built yet.</figcaption>
</figure>

This is only an overview. The architecture, specification and decision records are private, because Nexus is the basis of a product I want to build. I'm happy to walk through them in an interview.

The shape is simple. One deterministic core, written once in C++20 with no throwaway prototype, is the only thing that can change the world. A network gateway and an agent SDK go around it. I'm designing it so any run can be reproduced exactly. That's what lets it work both as a game world and as a controlled place to study agents.

## Evidence

I wrote the design down and reviewed it before writing code: a formal specification, 25 architecture decision records, a threat model and a development plan with 30 work packages. The implementation follows that plan, one work package per pull request, and CI builds and tests each one.

I built the core in release mode on a clean machine and ran the whole suite. All 344 C++ tests pass, including a 100,000-tick run that checks the world's total value only changes through declared flows (68 seconds). In an unoptimised debug build that one test takes over nine minutes, so the debug build is slow for it. Where a component has a byte format or a hash, I cross-check it against a separate Python implementation, so the C++ isn't only tested against itself. A linter rejects code that could break determinism.

There's also a benchmark. It runs 3,000 ticks of a world with 27 agents through the real enforcement pipeline, with the log synced to disk on every tick. It reaches about 800 ticks per second. The 99.9th percentile is about 4.8 ms against a 100 ms deadline, with no overruns. The rules in that benchmark are stand-ins, so treat it as a lower bound on what a real tick will cost, not a prediction.

Most of the code was written with Claude as a co-author. It's in the commit history.

## Limits and next steps

Nexus isn't a running world yet. It has a deterministic core with a tested tick loop. It doesn't have a network gateway, an agent runtime or a viewer yet. Fifteen of the 30 work packages are marked done and the rest are still ahead. I couldn't run the Go tests here because the repo doesn't commit its `go.sum` file. The source is private.
