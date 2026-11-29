---
title: Lifeline
pitch: A phone-to-phone emergency network. Phones pass text messages and SOS beacons along to each other, with no tower, SIM or internet.
status: measured
featured: true
order: 1
tags: [networking, distributed-systems, security]
stack: [Python, Mininet-WiFi, wmediumd, Ed25519, X25519, ChaCha20-Poly1305]
summary:
  problem: "Disasters take out towers and backhaul."
  built: "Signed, encrypted messaging that floods phone to phone."
  status: "All 18 evaluation runs are complete. Their analysis and the security experiments are still to be published."
used:
  - { area: "Python" }
  - { area: "Security", note: "Ed25519, X25519, ChaCha20-Poly1305" }
context: Course project, Computer Networks, FAST NUCES
role: Mininet-WiFi emulator characterization, neighbour discovery, the emulation scenario planner and runner, and co-design of the protocol contracts
team:
  - { name: Abdullah, part: ECIES crypto pipeline }
  - { name: Abu Bakar }
period: { start: 2026-10 }
metrics:
  - { value: "18", label: Evaluation runs completed, note: "Relay and baseline, 3 loss levels, 3 seeds, 30 emulated nodes" }
  - { value: "100 m", label: Handheld radio range in emulation, note: "99.5% of frames received up to 100 m, 0% from 110 m" }
  - { value: "520 m", label: Relay-node range (r90), note: Symmetric in both directions }
  - { value: "±0.2 pp", label: Loss-injection accuracy, note: "4.92% measured for 5% configured; 15.20% for 15%" }
links:
  repo: https://github.com/Furqan-2006/Lifeline
  repoVisibility: public
updated: 2026-11-29
---

## Problem

In a disaster, the infrastructure people use to reach each other is usually the first thing to fail. Towers lose power and backhaul gets cut. Lifeline asks what we can still do with only the devices people already carry. Phones in radio range talk directly. Phones out of range reach each other through whoever is in between, who acts as a router. The network carries two kinds of traffic, short text messages and SOS beacons with coordinates, and aims to cover at least a kilometre.

## Design

<figure class="diagram">
<svg viewBox="0 0 760 230" role="img" aria-label="Lifeline relaying: phone A floods a message to its neighbours, relays pass it on to phone D, and D sends an acknowledgement back to A.">
<defs><marker id="ar-life" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="var(--color-muted)"/></marker></defs>
<g font-family="var(--font-mono)" font-size="12" fill="var(--color-text)">
<rect x="20" y="85" width="120" height="60" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="80" y="112" text-anchor="middle">Phone A</text><text x="80" y="130" text-anchor="middle" fill="var(--color-muted)">sender</text>
<rect x="230" y="20" width="120" height="60" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="290" y="47" text-anchor="middle">Phone B</text><text x="290" y="65" text-anchor="middle" fill="var(--color-muted)">relay</text>
<rect x="230" y="150" width="120" height="60" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="290" y="177" text-anchor="middle">Phone C</text><text x="290" y="195" text-anchor="middle" fill="var(--color-muted)">relay</text>
<rect x="480" y="85" width="120" height="60" rx="8" fill="var(--color-panel)" stroke="var(--color-line)"/><text x="540" y="112" text-anchor="middle">Phone D</text><text x="540" y="130" text-anchor="middle" fill="var(--color-muted)">recipient</text>
</g>
<g stroke="var(--color-muted)" stroke-width="1.5" fill="none" marker-end="url(#ar-life)">
<path d="M140 100 L228 55"/>
<path d="M140 130 L228 175"/>
<path d="M350 50 L478 98"/>
<path d="M350 180 L478 132"/>
<path d="M540 145 V224 H80 V147" stroke-dasharray="5 5"/>
</g>
<g font-family="var(--font-mono)" font-size="10.5" fill="var(--color-muted)">
<text x="450" y="217" text-anchor="middle">end-to-end acknowledgement</text>
<text x="610" y="108">A and D are</text>
<text x="610" y="124">out of range of</text>
<text x="610" y="140">each other</text>
</g>
</svg>
<figcaption>Illustration. A message floods outward with a TTL, duplicates are dropped by ID, and A keeps it until D acknowledges. The return path is simplified.</figcaption>
</figure>

The forwarding protocol is called Relay, and it is simple on purpose. It floods messages with a TTL, drops duplicates by message ID, rate-limits each neighbour and keeps a replay window per sender. We left adaptive routing out of scope so we could measure how flooding itself behaves.

Delivery is end to end. A per-hop acknowledgement only tells you a frame was sent, so the sender holds on to a text until the recipient's acknowledgement arrives, and offers it again on a timer. Relays don't take custody of messages. When buffers fill up, texts are dropped before SOS messages.

Every message is signed. A node's ID is a 128-bit hash of its Ed25519 public key, and each message carries an Ed25519 signature. Texts are encrypted with a one-shot ECIES-style scheme (ephemeral X25519, HKDF, ChaCha20-Poly1305). A node learns keys either from HELLO beacons, trusting the first one it sees, or from a QR code, which counts as verified.

The code is built around four frozen contracts. A module never reads the wall clock or a global random source. Time, randomness and logging are passed in, and every node writes the same structured event log. That lets us reproduce a run from its seed, test modules against an in-memory network with no sockets, and gives the later emulation one record to analyse.

## Evidence

Before building on the emulator, the team tested the emulator itself. The spike report covers ten areas and all of them pass. These findings shaped the design:

| Question | Result |
| --- | --- |
| Is the loss shim accurate? | 0.00%, 4.92% and 15.20% measured for 0%, 5% and 15% configured |
| Are losses independent between receivers? | Joint-loss ratio 0.96 and 0.99 (1.0 means independent) |
| Where does handheld range end? | A hard step between 100 m and 110 m |
| What is a relay's reach? | r90 = 520 m, symmetric |
| Does it scale? | 5, 15, 20 and 30 stations pass, 6% CPU at 30 |
| Is it reproducible? | Three identical runs differ by 0.000; five start/stop cycles leak nothing |

With the protocol built, we ran integration checks on the emulator with 12 nodes:

| Check | Result |
| --- | --- |
| Signed SOS over several hops | Reached 5 hops; all 12 nodes found neighbours |
| Encrypted text with acknowledgement | Delivered over 6 hops and acknowledged |
| Text across a network partition | Carried over by a moving node and acknowledged |
| Forged message | 4 bad-signature drops, no delivery |
| Replayed message | 10 drops, no double delivery |

The main evaluation is 18 runs of 900 seconds each: Relay against naive flooding at 5%, 10% and 15% loss, three seeds each, with 30 nodes of which 6 are relay-class. All 18 finished with no node errors. I haven't published the comparison yet, because the logs still have to be analysed.

One result I want to be upfront about. We saw 0.5% frame loss with 16 receivers. My first guess was receive-buffer overflow at startup, so a follow-up test drained the buffers first. It drained zero packets and delivered slightly less, so that guess was wrong. The more likely cause is a race while stations join the network. We treat it as a startup effect and don't count it as range loss.

## Limits and next steps

Everything here is emulated. The emulator's radio model has a hard range cutoff and no gradual fade, so the range results show how the protocol behaves under that model, not on real radios. We cut the hardware prototype from scope. Security experiments (relays that drop traffic, and SOS floods with and without rate limits) are being run now. I'll add the delivery, latency and overhead comparison, and the security results, once they are analysed.

The security scope is narrow too, by design. Lifeline defends against forged, replayed, tampered and flooding traffic. It does not defend against Sybil attackers, key compromise or someone impersonating a node at first contact.
