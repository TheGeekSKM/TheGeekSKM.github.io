---
title: 'Death Bloom: Arveado''s Final Chapter'
section: shipped
order: 2
tier: deep-dive
deepDivePublic: true
category: unreal
tags:
  - { label: Unreal, kind: engine }
  - { label: Horror, kind: game }
hook: Step into the shadows of a twisted mind, where darkness reigns and secrets lurk, in this chilling first-person horror puzzle game that will haunt your every move.
teaser: I built the enemy **Artificial Intelligence** with **Unreal's Blackboard and Behavior Tree System**, extended in **C++**. It was, for parts of production, genuinely too smart, so I also built a dial-down version designers could mold to each level. This was also my first time as a **UI/UX programmer**.
role: AI Programmer & UI/UX Programmer
timeframe: Jan 2023 – May 2023
team: UT Dallas Game Production Studio
status: Shipped
stack: [Unreal Engine, C++, Behavior Trees, Blackboards, Blueprints]
links:
  - { label: Visit Github, href: 'https://github.com/metalac190/GameLab_S23Game' }
cover: ./cover.png
coverAlt: Death Bloom key art
credits:
  aiUse: No AI tools were used on this project.
  collaborators: [The UT Dallas Game Production Studio]
  inspiredBy: []
  builtWith: [Unreal Engine]
---

<!-- TODO(Sai): name the custom BT tasks/services/decorators you wrote in C++, and what "too smart" looked like in a playtest -->
<!-- MEDIA: /projects/death-bloom/preview.webm - [capture: 4s loop: the enemy losing sight of the player, then searching their last known position] -->

## Context & Goal

*Death Bloom* is a first-person horror puzzle game, and the studio's first production in **Unreal Engine**. I owned the **enemy AI**. The goal sounds simple and isn't: an enemy that is **scary because it's competent**, but never **unfair**.

## Behavior Trees, extended in C++

I built the enemy on **Unreal's Blackboard + Behavior Tree** system, then went into **C++** to extend it with **custom inherited tasks and Blueprint-exposed nodes**, so designers could compose behaviors in the editor instead of asking for new code.

<!-- MEDIA: behavior-tree.png - The enemy's Behavior Tree, with the custom C++ nodes highlighted. [capture: 16:9 Unreal editor capture] -->

## When the AI was too good

For parts of production the AI was **genuinely too smart**: it found the player too reliably, which made the horror feel like a chase with no escape. Instead of nerfing the main AI, I built a second, **much less intelligent AI** that designers could easily mold to each level's needs. That left the team with **levels of intelligence to choose from** rather than one difficulty to fight against.

> **Aha:** For horror, the target isn't the smartest enemy. It's the one whose mistakes the player can *read*. Giving designers a dial beat polishing a single "perfect" brain.

## Outcome & Takeaways

- **Shipped** with the studio ([source on GitHub](https://github.com/metalac190/GameLab_S23Game)).
- My first time as a **UI/UX programmer**, too.
- Unreal + Git taught me why studios use Perforce. Anyone who has put an Unreal project on GitHub knows it's akin to stuffing a tiger into a fish tank.
