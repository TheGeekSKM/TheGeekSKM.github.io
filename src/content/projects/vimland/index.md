---
title: Vimland
section: current
order: 2
tier: deep-dive
deepDivePublic: true
category: engine
tags:
  - { label: C# / .NET 10, kind: tool }
  - { label: MMO / MUD, kind: game }
hook: A dark-fantasy MMORPG you play entirely with Vim keys, where your inventory is a $PATH.
teaser: I solo-built the **deterministic C# simulation**, the reusable **VimEngine** terminal-game engine, a **Node/TypeScript SSH + browser gateway**, a **Roslyn hot-reloaded component system**, and an **MCP server** so AI agents can author content under validation and rollback.
role: Solo Developer (Design, Engine, Networking, Tools)
timeframe: Nov 2026 – Present (v2.1.0)
team: Solo
status: Live
stack: [C# / .NET 10, Roslyn, Avalonia, Node 22 + TypeScript, xterm.js, SQLite, Docker, Gitea CI, WebAssembly]
links:
  - { label: Play in Browser, href: 'https://vimland.saimangipudi.dev' }
  - { label: Visit Gitea, href: 'https://git.saimangipudi.dev/sai/vimland-saga' }
cover: ./cover.webp
coverAlt: Vimland's terminal UI, with a map panel, status panel, combat log and Vim-style mode line
coverIsPlaceholder: true
credits:
  aiUse: AI was used to **scaffold the server project and help generate parts of the C# backend**, plus code review and difficult bug fixes. **All of the game design and the command language are mine.** No generative AI was used for art or audio; every sound is synthesized procedurally at runtime.
  inspiredBy: [Vim, classic MUDs, Unix shells & the Linux filesystem]
  builtWith: [Roslyn, Avalonia, xterm.js, zzfx, SharpConsoleUI, SQLite]
---

<!-- MEDIA: cover.webp - [capture: 16:9 real capture of a browser session mid-combat] -->
<!-- MEDIA: /projects/vimland/preview.webm - [capture: 4s loop: hjkl cursor → `:blade.Attack(g1)` → poise-break particles] -->

## Context & Goal

Vimland is a **terminal-native MMORPG** you play with Vim motions. You move a look-cursor with `hjkl`, act with commands like `:blade.Attack(g1)` or `:torch.Light()`, record macros with `qa … q`, and manage an inventory that is literally a **Linux-style directory tree with a `$PATH`** (items in `~/hand` and `~/belt` are free to use; reaching into `~/pack` costs an extra tick).

Two goals drove the engineering:

1. **One world, every client.** The same game had to be playable over **SSH**, in a **browser**, and **offline solo**, all from one source of truth.
2. **A creator engine, not just a game.** Other people (and AI agents) should be able to build worlds as data packs without touching the engine.

## A pure, deterministic simulation

The heart of the project is `Vimland.Sim`: an ECS simulation with **no I/O, console, network or NuGet dependencies**. All randomness flows through one `Rng` (**Mulberry32**) seeded from the world seed, so **the same seed, pack and command stream always produce the same world**. That's enforced as a test, not a hope.

Because the sim is pure, the **server, the offline DevCli, the Avalonia IDE and the test suite all host the exact same code**. Time is split into three clocks so the world feels alive without everything ticking at once:

| Clock | Default | Drives |
|---|---|---|
| `playerTickMs` | 250 ms | one queued action per player |
| `worldTickMs` | 500 ms | cellular physics: fire spreads and heats rooms, water douses flames and pours down chutes, smoke and miasma drift between floors |
| `aiTickMs` | 1200 ms | utility AI for settlers (hunger, warmth, shelter, duty) and enemies |

Item methods cost ticks (`[2t]`), so a command line like `approach(@cursor); pickaxe.Mine(@cursor)` is really a **queued program** that the sim executes at a fair, server-controlled pace.

> **Aha:** Making the simulation pure felt like a constraint at first. It turned out to be the feature that made everything else cheap: the IDE's embedded playtest, the live debugger's pause/step, offline mode and the determinism tests all came "for free" once the sim couldn't touch the outside world.

## One sim, many clients

```text
SSH client ─┐                            ┌─ 20 Hz loop · SessionUi · VFX
Browser ────┼─▶ Node/TS gateway ◀─NDJSON─▶ C# game server ─▶ Vimland.Sim (pure)
AI agent ───┘   :2222 SSH · :8080 WS      │                 └─ SQLite world storage
                                           └─ Roslyn pack-script compiler
```

A **Node 22 + TypeScript gateway** terminates SSH (`:2222`) and WebSockets (`:8080`, with an **xterm.js** browser client) and talks to the **.NET 10 game server** over a small **NDJSON-over-TCP** protocol. The life of a keystroke:

1. The terminal sends raw bytes, e.g. `:blade.Attack(g1)\r`.
2. The gateway wraps them: `{"t":"key","sid":"ssh-1","data":"<base64>"}`.
3. The server's VT decoder turns bytes into key presses, and the `CommandParser` turns those into a queued action.
4. Every 50 ms the server renders each session's view through an **alpha compositor** (layers, post-process passes, translucent UI windows) and streams the frame back.

The browser client synthesizes **every sound live with zzfx**, so the game ships zero audio files, and it adds an optional CRT shader. Underneath sits **VimEngine**, the reusable engine extracted from the game. It has its own CLI (`vimengine new my_game`), hosts for terminal, headless server and **WebAssembly**, and an opt-in **SharpConsoleUI** kit for real terminal widgets.

<!-- MEDIA: ssh-vs-browser.webm - One world, two clients: an SSH terminal (left) and the browser client (right) showing the same action. [capture: 6s split screen] -->

## Creator tooling: packs, three editors, hot-reload

A **pack** is a folder of JSON files (maps, items, blueprints, particles) plus optional C# scripts that layer over the `core` pack. Every file has a **JSON Schema**, so the same pack can be edited in any of three ways, all reading and writing the same files:

- **Desktop IDE** (Avalonia): map painter, **node-based particle editor**, Inspector, embedded playtest.
- **Browser Pack Studio** at `/studio`.
- **VS Code** with schema IntelliSense.

Behavior can be data (`WHEN / IF / DO` event rules, interactables with requirements, costs and cooldowns) or code: Unity-style `VimComponent` classes in `packs/<id>/scripts/*.cs`, **compiled with Roslyn, hot-reloaded on save**, and shown in the Inspector. Players get a sandbox too: `.viml` scripts with sensors and conditionals, capped by an **instruction budget** so no one can hang the server.

<!-- MEDIA: ide-particle-editor.png - The Avalonia IDE: particle node graph with a live preview. [capture: 16:10 capture] -->

## MCP server: AI as a constrained co-author

Vimland ships a built-in **Model Context Protocol (MCP) server**, so agents like Claude Code, Cursor or VS Code can design floors, items and components. I treated that as an engineering-ethics problem as much as a feature: **an agent should never be able to leave a world broken**. Every write goes through the same pipeline:

```text
tool call → snapshot current bytes → write file(s) → C# validator (+ Roslyn for .cs)
          ├─ ok    → hot-reload the running server, bump the pack revision
          └─ error → restore the snapshot byte-for-byte, return diagnostics to the agent
```

The agent gets the same validator a human gets (`--validate-pack`), Creator Mode is gated off by default on public servers, and a failed write is **indistinguishable from no write at all**. The broader lesson I'm taking into my research interests: **AI tools are safest when the system around them makes mistakes cheap and visible**, rather than relying on the tool to never make them.

## Outcome & What's Next

- **Live** at [vimland.saimangipudi.dev](https://vimland.saimangipudi.dev) and `ssh -p 2223 vimserver.saimangipudi.dev`, self-hostable from **one Docker image** (`docker compose up -d`) with Gitea CI building releases.
- Backed by **73 simulation, engine, rendering, UI-kit and scripting checks** plus end-to-end suites that boot a real server and gateway (multiplayer, Pack Studio hot-reload, live debugger, MCP rollback).
- Next: building on the newly landed dialogue/cutscene system, more packs, and thin desktop clients that stream compact `WorldDelta` updates.
