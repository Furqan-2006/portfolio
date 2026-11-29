---
title: Aegis
pitch: A small Linux EDR. A C daemon watches processes, network connections, key files and privilege changes, and a rules engine raises alerts.
status: running
featured: true
order: 3
tags: [security, linux, systems]
stack: [C, Python, OpenSSL, Unix domain sockets, JSON Schema]
summary:
  problem: "Host detection tools tend to be one black box."
  built: "A C sensing daemon and a Python rules engine with a fixed schema between them."
  status: "Runs end to end. Polling can miss very short-lived processes."
used:
  - { area: "C, C++, Linux internals", note: "/proc, Unix sockets" }
context: Two-person project
role: The sensing layer in C (daemon, monitors, event emitter, schema) and a schema compliance review of the policy engine
team:
  - { name: Faizan, part: Python policy engine and detection rules }
period: { start: 2026-06 }
metrics:
  - { value: "4", label: Event sources, note: "process, TCP connection, file integrity, privilege change" }
  - { value: "≈1.5k", label: Lines of C in the sensing layer }
  - { value: "3", label: Bugs found and patched in the policy engine, note: Found by checking its output against the locked schema }
links:
  repo: https://github.com/Furqan-2006/Aegis
  repoVisibility: public
updated: 2026-11-29
---

## Problem

Host-based detection tools usually look like one black box. We built Aegis as two programs with a hard interface between them, so each half can be tested and reasoned about alone. A C daemon senses what the host is doing. A Python engine decides whether it matters.

## Design

<figure class="diagram">
<svg viewBox="0 0 760 270" role="img" aria-label="Aegis data flow: four monitors in the C daemon send newline-delimited JSON to a log and, over a Unix socket, to the Python policy engine, which raises alerts.">
<defs><marker id="ar-aegis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--color-muted)"/></marker></defs>
<g font-family="var(--font-mono)" font-size="12" fill="var(--color-text)">
<rect x="10" y="12" width="240" height="246" rx="10" fill="none" stroke="var(--color-accent)" stroke-dasharray="4 4"/>
<text x="25" y="34" fill="var(--color-accent)">aegisd (C daemon)</text>
<rect x="30" y="48" width="200" height="40" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="130" y="72" text-anchor="middle">processes</text>
<rect x="30" y="98" width="200" height="40" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="130" y="122" text-anchor="middle">TCP connections</text>
<rect x="30" y="148" width="200" height="40" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="130" y="172" text-anchor="middle">file integrity</text>
<rect x="30" y="198" width="200" height="40" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="130" y="222" text-anchor="middle">privilege changes</text>
<rect x="400" y="100" width="150" height="60" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="475" y="127" text-anchor="middle">policy engine</text><text x="475" y="145" text-anchor="middle" fill="var(--color-muted)">Python rules</text>
<rect x="640" y="100" width="110" height="60" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="695" y="134" text-anchor="middle">alerts</text>
<rect x="400" y="200" width="150" height="48" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="475" y="228" text-anchor="middle">log file</text>
</g>
<g stroke="var(--color-muted)" stroke-width="1.5" fill="none" marker-end="url(#ar-aegis)">
<path d="M250 130 H398"/>
<path d="M550 130 H638"/>
<path d="M250 224 H398"/>
</g>
<g font-family="var(--font-mono)" font-size="10.5" fill="var(--color-muted)">
<text x="325" y="120" text-anchor="middle">Unix socket</text>
<text x="325" y="150" text-anchor="middle">JSON, one per line</text>
<text x="325" y="216" text-anchor="middle">same events</text>
</g>
</svg>
<figcaption>The fixed JSON schema is the only contract between the daemon and the policy engine.</figcaption>
</figure>

The sensing daemon, `aegisd`, runs as a proper daemon. It double-forks and calls `setsid`, holds a PID file with `flock()` so a second copy refuses to start, and shuts down cleanly through a `volatile sig_atomic_t` flag set by the signal handler. It polls every 200 ms and watches four things: processes starting and exiting, TCP connections from `/proc/net/tcp`, changes to a few sensitive files (`/etc/passwd`, `/etc/shadow` and the SSH daemon config) checked with SHA-256 hashes, and UID/EUID changes.

Events are a tagged union in C. They go out as newline-delimited JSON, to a log and over a Unix domain socket. The JSON schema is fixed, and it is the only contract between the two halves. The policy engine reads the stream and applies detection rules. It starts with simple ones, like alerting when a sensitive file changes, and moves on to rules that use process lineage. We left eBPF and kernel modules out on purpose. Polling `/proc` was enough to show the design and keeps the daemon easy to audit.

## Evidence

The two halves run together end to end. Events from the daemon reach the policy engine over the socket, alerts fire in real time, and one supervisor script starts everything. The fixed schema paid off during integration. When I checked the policy engine against it, I found three bugs: a missing `bytes_sent` field, a user check with the logic backwards, and a misspelled name in the privilege check. All three are fixed. The daemon grew out of an earlier standalone monitor, SAM, which is listed separately on this site.

## Limits and next steps

These limits are known. Exit codes are always reported as -1. The setuid flag on a process-start event is always false, so the engine's rule that links a setuid launch to a later privilege change cannot fire. Also, the source fields on a file-modified event are zeroed. Network monitoring only covers IPv4 TCP. Since the daemon polls, a process that lives for less than the poll interval can be missed. That's the price of not using eBPF. Matching sockets to the processes that own them is postponed.
