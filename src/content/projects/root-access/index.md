---
title: RootAccess
section: current
order: 3
tier: deep-dive
deepDivePublic: true
category: tool
tags:
  - { label: Python, kind: tool }
  - { label: Narrative Puzzle, kind: game }
hook: A woman is dead, the AGI is three chatbots in a trenchcoat, and the only honest witness is a door log. Open a terminal.
teaser: I built a **virtual Linux filesystem engine** (multi-host SSH, permissions, `nano`, disk/JSON sync), a **spreadsheet-driven story pipeline** that compiles a story-bible `.xlsx` into the world, a **localhost intranet wiki server**, and an **automated solvability test suite** for the mystery.
role: Solo Developer & Writer
timeframe: Nov 2026 – Dec 2026 (v2.0.0)
team: Solo
status: Shipped
stack: [Python 3, PyInstaller, stdlib http.server, Excel (story bible), Gitea Actions]
links:
  - { label: Download + Play, href: 'https://git.saimangipudi.dev/sai/root-access/releases/download/2.0.0/RootAccess_SaiMangipudi.zip' }
  - { label: Visit Gitea, href: 'https://git.saimangipudi.dev/sai/root-access' }
cover: ./cover.webp
coverAlt: RootAccess terminal showing ls -la output and a suspiciously cheerful email from a "definitely not hacked" friend
coverIsPlaceholder: true
credits:
  aiUse: Gemini was used to help with bug fixes. **The story, characters, puzzles and game design are mine.** No generative AI was used for any assets.
  # TODO(Sai): list the games/works that inspired RootAccess, e.g. inspiredBy: [Game A, Game B]
  inspiredBy: []
  builtWith: [Python standard library, PyInstaller]
---

<!-- MEDIA: cover.webp - [capture: 16:9 real capture of Toby's box mid-investigation (`diff` of the two door logs)] -->
<!-- MEDIA: /projects/root-access/preview.webm - [capture: 4s loop: `ls -la` → `find ~/.sync -name "*login*"` → `ssh` hop with the new host banner] -->

## Context & Goal

*RootAccess* is a dark-comedy murder mystery you solve entirely inside a fake Linux terminal. **Meridian Systems** is about to close a $400M buyout on the strength of **Mr.Ai**, a "100-trillion-parameter sovereign AGI" that is actually three rented chatbot APIs and an overworked call centre. When principal architect **Sarah Lindqvist** discovers the truth and threatens to go to the SEC, she suffocates in a nitrogen purge of the cold-storage vault, and a deepfake starts attending her Zoom calls.

You start on your own laptop with a dead-man's-switch email from your friend Simon, and you work outward host by host: `ls -la`, `find`, `grep`, `diff`, `ssh`, `kill`. **Every clue is a real command.**

The design goal had two halves that pull against each other:

1. **Teach real Linux.** A player who finishes should actually be able to use a shell.
2. **Stay a mystery.** Tutorials kill tension, so the teaching has to hide inside the fiction.

The satire is the point, too: a story about an industry that **hides human labour behind "AI"** and treats disclosure as a PR risk. It's the same question I care about in game development, from the other side.

## A fake Linux that feels real

`vfs_engine.py` is a **virtual filesystem** with Unix-style permissions, owners, hidden dotfiles and `sudo`-gated nodes. Each machine you `ssh` into is a mounted host profile (hostname, IP, default user, login banner) with its own session and working directory. The shell supports the things players actually reach for: `ls -la/-R`, `grep -A/-B`, `find` globs, pipes, `2>/dev/null` redirects, chained commands, and a working **`nano` editor**.

Files live **on disk and in memory at once**. The VFS scrapes real folders into the tree at boot, syncs edits back to disk, and saves a JSON snapshot per host, so a player's progress, their notes and any files they create survive between sessions. A small **localhost intranet** (an "ArchWiki"-style site on stdlib `http.server`) serves in-world web pages, and some of them unlock only once you've found the right evidence.

> **Aha:** Players typo paths constantly, and a bare `No such file or directory` reads as "you're wrong" instead of "you're close". The VFS now runs **case-insensitive match suggestions** on failed lookups, so the error itself nudges you without giving anything away.

<!-- MEDIA: ssh-hop.png - Right after `ssh` into Toby's box: the host banner and the objective tracker. [capture: 16:9 terminal capture] -->

## The story bible *is* the game

Every host, file, character, process, hint and timed event lives in one **Excel story bible** (`RootAccess_Story_Bible_v2.xlsx`), with tabs for *Setting, Difficulty_Rules, Characters, Hosts, Processes, Evidence_Checks, Mission_Hints, Live_Events* and *Story_Documents*. Writing the mystery happens in a spreadsheet, not in Python.

The loader reads the workbook with **only `zipfile` + `xml.etree`** (no openpyxl), which keeps the PyInstaller build **dependency-free**, and it can round-trip every tab to CSV for diffing in Git. `python story_loader.py --validate` checks every `{{placeholder}}` and the sheet structure before a build.

**Easy and Hard mode come from the same data.** Easy keeps every document in the home folder and highlights the next command (`` `ssh sman@…` `` marks render bold cyan) and key evidence (`==N2_PURGE==` renders bold yellow). Hard spreads the *same* files across a realistic Linux layout and names them without ever giving you the command.

<!-- MEDIA: easy-vs-hard.png - The same document in Easy mode (highlighted command and evidence) and Hard mode (plain, buried in /var/log). [capture: 16:9 split] -->

## Testing a mystery

A mystery has a failure mode a normal game doesn't: it can be **unsolvable** and still look fine. `test_mystery.py` plays the game end-to-end in throwaway temp directories and asserts things like:

- **The critical path completes** in both modes: laptop → Simon → Sarah → Toby → Simon → win.
- **The signposting rule holds.** In Easy, every command the player must type was shown on screen first. In Hard, every file the player must open was named on screen first. **No character is mentioned before the document that introduces them.**
- **Linux behaves like Linux:** `ls -la` owners, `grep` context flags, `find` globs, `ssh` hopping, the intranet's 403/404 pages.
- **Saves are isolated:** separate Easy/Hard worlds, *Continue* keeps progress, *New case* wipes it.

> **Aha:** The signposting test turned a writing guideline ("never ask the player for something you haven't shown them") into a **build-breaking assertion**. Every time I edited the story bible, the test told me exactly where I'd broken fair play.

## Outcome

- **Shipped v2.0.0** as a standalone Windows build via **PyInstaller**, released through a self-hosted **Gitea Actions** runner.
- Ships with plain-Markdown **case-file guides** (Easy/Hard spoilers) generated from the same story data.
- Beat the game and a hidden post-game frequency opens: an invite to my live MMO, [Vimland](/projects/vimland).
