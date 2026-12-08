---
title: "Sanctuary"
section: tools
order: 2
tier: archive
deepDivePublic: false
category: tool
tags:
  - { label: "JavaScript", kind: tool }
  - { label: "Obsidian Vault Kit", kind: tool }
hook: "A quiet, ready-made journal for Obsidian, with tablet ink, art spreads and a Witcher-flavored morning ritual."
teaser: "A journaling **vault template + three custom Obsidian plugins** (setup wizard, art & ink, rituals/dashboard), with **cross-platform installers**, a live guide site, and **headless-Obsidian end-to-end tests**."
role: "Solo Developer"
timeframe: "Dec 2026"
team: "Solo"
status: Live
stack: ["JavaScript", "Obsidian Plugin API", "Bash", "Docker", "nginx"]
links:
  - { label: "Visit Guide + Download", href: "https://obsidian.saimangipudi.dev" }
cover: ./cover.webp
coverAlt: "Sanctuary title card with a journaling heatmap"
coverIsPlaceholder: true
credits:
  aiUse: Claude was used during development. **The vault design, rituals and features are mine.**
  collaborators: []
  inspiredBy: []
  builtWith: [Obsidian]
---

<!-- Compact archive page. Flip deepDivePublic: true to publish /projects/sanctuary -->

## About this project

Sanctuary is a ready-made journal for [Obsidian](https://obsidian.md): daily pages filed by year → month → day, weekly reflections, and a dashboard with streaks, mood and sleep, and a six-month heatmap.

- **Three plugins, no build step:** `sanctuary-setup` (setup wizard, sync, typography, migrations), `sanctuary-ink` (art gallery picker, sketchbook framing, Procreate/Inkidian tablet workflows) and `sanctuary-rituals` (morning check-in, tarot draw, dashboard, focus mode).
- **Installers** for Windows, macOS and Linux, plus a wizard that connects Git, Obsidian Sync, a cloud folder or Perforce.
- **Tests that drive a real, headless Obsidian** in Docker for end-to-end checks, and the same harness captures the guide's screenshots.
