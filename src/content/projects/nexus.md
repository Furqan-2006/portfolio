---
title: Nexus
pitch: A persistent, round, Earth-like world for people and AI agents, where nobody changes anything directly and a rule-enforcing core checks every proposal.
status: running
featured: true
order: 2
tags: [systems, determinism, security, research]
stack: [C++20, Go, Python]
summary:
  problem: "Direct writes let bugs and cheats break a shared world."
  built: "A deterministic C++20 core that checks every proposal."
  status: "The headless prototype runs end to end with scripted agents. Learning agents are not built yet."
used:
  - { area: "In progress", note: "C++20 core, Go gateway and Python agent runtime built and tested; learning agents not started" }
context: Long-term personal research and engineering project
role: Architecture, specification and core implementation
period: { start: 2026-04 }
metrics:
  - { value: "468", label: C++ tests passing, note: "Release build, from a recorded run on 28 Nov 2026" }
  - { value: "29 / 30", label: Work packages merged, note: Of the prototype development plan }
  - { value: "≈31k", label: Lines of C++, note: "About 17k of core, runtime and tools, about 14k of tests" }
  - { value: "25", label: Architecture decision records, note: Design decisions written and reviewed before coding }
links:
  repoVisibility: private
updated: 2026-11-29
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
<figcaption>The idea only: nobody changes the world directly. In the prototype, proposals arrive through a network gateway, from a person or from scripted agents.</figcaption>
</figure>

This is only an overview. The architecture, specification and decision records are private, because Nexus is the basis of a product I want to build. I'm happy to walk through them in an interview.

The shape is simple. One deterministic core, written once in C++20 with no throwaway prototype, is the only thing that can change the world. A network gateway, a Python agent SDK and two viewers (terminal and graphical) go around it. It is built so a logged run can be replayed and checked exactly. That's what lets it work both as a game world and as a controlled place to study agents.

## Evidence

I wrote the design down and reviewed it before writing code: a formal specification, 25 architecture decision records, a threat model and a development plan with 30 work packages.

The prototype now runs end to end. One script builds it, tests it, soaks it and plays a live demo, and I keep the log of a full run from 28 November 2026:

| Check | Result |
| --- | --- |
| C++ tests | 468 of 468 pass |
| Go tests | Unit and integration tests pass, including killing the core under a connected client |
| Python tests | 105 pass |
| Graphical client | 177 checks pass against a real core |
| 100,000-tick soak | p99.9 tick time 3.7 ms against a 100 ms deadline, no overruns |
| Replay | The log verifies and replays to every recorded state |

In the live demo, a person and a village of scripted agents act in the same world, the core is killed with `kill -9`, and it recovers from its log.

Most of the code was written with Claude as a co-author. It's in the commit history.

## Limits and next steps

The agents are scripted. Learning agents, the point of the research side, are not built yet.

The prototype gate is assessed but not signed off. In a 1,000,000-tick soak on a two-core virtual machine, p99.9 was 3.3 ms but one tick took 213 ms, so the rule that every tick meets its deadline was not met. Identical results on two different machines are not verified. CI has not run the last work packages because the free minutes ran out, so these results come from runs of the script, not from CI. Nobody else has yet built it from the README.

A person cannot yet create a new avatar on joining; the world provides one to claim. The last work package, a demo package, is not in the main branch yet. The source is private.
