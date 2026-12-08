---
title: Cosmic Combat
section: shipped
order: 1
tier: deep-dive
deepDivePublic: true
category: unreal
tags:
  - { label: Unreal, kind: engine }
  - { label: Couch Co-Op, kind: game }
hook: 1 to 4 Combatants from across our galaxy compete in sports of strength and agility to become the next Galactic Gladiator!
teaser: My first time as **Lead Developer** on a large project, with up to **40 developers**. I was also the **Lead Architectural Engineer** behind our **UI Systems**, since Unreal's widgets didn't natively support controllers.
role: Lead Developer & UI Engineer
timeframe: Aug 2023 – May 2024
team: ~40 developers (10+ programmers)
status: Shipped
stack: [Unreal Engine, Blueprints, C++, UMG]
links:
  - { label: Download + Play, href: 'https://utdallas.box.com/shared/static/0fo98cmltlm92zxs2mgeq6edo5k7nl53.zip' }
cover: ./cover.jpg
coverAlt: Cosmic Combat key art
credits:
  aiUse: No AI tools were used on this project.
  collaborators: [The UT Dallas Game Production Studio (~40 developers)]
  inspiredBy: []
  builtWith: [Unreal Engine]
---

<!-- TODO(Sai): fill the specifics: the focus/navigation approach you used, how many screens/widgets it powered, one concrete bug you fixed -->
<!-- MEDIA: /projects/cosmic-combat/preview.webm - [capture: 4s loop: four controllers navigating the character-select screen at once] -->

## Context & Goal

*Cosmic Combat* is a **1–4 player couch co-op** party game of galactic sports. It was built by the UT Dallas Game Production Studio, roughly **40 developers** across art, design, audio, production and programming. I was the **Lead Developer**, managing a programming department of **10+ programmers**.

Two problems defined my year: keeping a 40-person team shipping without burning anyone out, and making **every menu in the game work with up to four controllers**, in an engine whose UI system was built for a mouse.

## Leading a 40-person production

As Lead, I worked with the department's Project Manager to turn requests from design, art and audio into scoped programming tasks, and to push back early when a request's **development or time complexity** didn't fit the schedule. Most of the job was protecting the team's focus: clear ownership per system, short feedback loops with design, and a lot of meetings. I truly learned, during this time, how many meetings I would have to attend…

## Controller-first UI in Unreal

Unreal's UMG widgets are built around mouse focus. On a couch, with **four players and no mouse**, that breaks immediately: focus gets stolen, two players can't hold separate cursors, and many screens can't be reached at all.

I architected a **modular UI layer** on top of UMG so every screen was **controller-native** by default: per-player focus and navigation, and screens built from reusable components instead of one-off widget graphs.

<!-- MEDIA: ui-architecture.png - How the UI routes input: Player Controller → UI Manager → screen stack → per-player focus. [capture: 16:9 diagram] -->

## Outcome & Takeaways

- **Shipped** and playable (Download + Play above).
- **What I learned:** at 40 people, communication *is* architecture. A shared system only works if its rules are simple enough that other programmers can build on it without a meeting.
