---
title: GameScript
section: tools
order: 1
tier: deep-dive
deepDivePublic: true
category: tool
tags:
  - { label: GameMaker, kind: engine }
  - { label: Language Design, kind: tool }
hook: Your character's abilities don't come from a skill tree. You write them, in a language that fits on one page.
teaser: I designed and implemented **GameScript**, a tiny **custom programming language** that runs **inside a GameMaker game**. Players have to code their own abilities, and the language's **deliberate limits are the game design**.
role: Language Designer & Programmer
timeframe: '2025'
team: Solo
status: Prototype
stack: [GameMaker, GML, Custom interpreter, Prism.js (docs highlighting)]
links:
  - { label: Read the Docs, href: 'https://saimangipudi.dev/documentation.html' }
  - { label: Code Snippets, href: 'https://saimangipudi.dev/code-snippet.html' }
cover: ./cover.webp
coverAlt: A GameScript program that turns the Debugger toward the nearest bug and fires a volley, repeated for every enemy in range
coverIsPlaceholder: true
credits:
  aiUse: AI was used for code review and difficult bug fixes. The language design and the documentation's voice are mine. No generative AI was used for any assets.
  inspiredBy: []
  builtWith: [GameMaker, Prism.js]
---

<!-- TODO(Sai): add the game's title, your role/timeframe, the interpreter architecture (tokenizer → parser → executor?), and a gameplay capture -->
<!-- MEDIA: cover.webp - [capture: 16:9 in-game capture: the code editor panel next to the Debugger mid-volley] -->
<!-- MEDIA: /projects/gamescript/preview.webm - [capture: 4s loop: player types `Repeat(3) { Shoot(5); }`, hits run, the Debugger fires] -->

## Context & Goal

In this game you play the **Debugger**, a robot that hunts down "Reported Bugs". The twist is that you don't get abilities from a menu: you **write them**, in **GameScript**, a programming language that exists only inside the game.

The design problem: a language for **players**, not programmers. It had to be learnable from one page of docs, impossible to break the game with, and still expressive enough that writing a clever script feels like pulling off a combo.

## Designing a language by subtraction

Most of GameScript's design is about what it *refuses* to do:

| Rule | Why |
|---|---|
| **Integers only** | Every command takes whole numbers: steps, angles, shot counts. No floats, no strings, no type errors to explain. |
| **Immutable variables** (`var score = 100;`) | No reassignment means no hidden state, so a script reads top to bottom exactly the way it runs. |
| **`Repeat(n) { … }` is the only loop** | Bounded by construction. There's no `while`, so no infinite loop can freeze the game. |
| **Functions are pure syntactic sugar** | `function TurnToEnemyShoot() { … }` names a block for readability. Functions can't be called from elsewhere or nested, so there's no recursion and no call stack to blow. |
| **Return-value functions can't stand alone** | `FindAngleToEnemy()` must be stored or passed as a parameter, so every call does something visible. |

```js
var volley = 5;

// Functions only name a block: they run where they're written
function TurnToEnemyShoot()
{
    TurnTo(FindAngleToEnemy());
    Shoot(volley);
}

// One volley per enemy in range
Repeat(NumberOfEnemiesInRange())
{
    TurnTo(FindAngleToEnemy());
    Shoot(volley);
}
```

The built-in API is small on purpose: `Move(steps)`, `Turn(angle)`, `TurnTo(angle)`, `Shoot(n)`, plus sensors like `FindAngleToEnemy()` and `NumberOfEnemiesInRange()`. Every parameter slot accepts a literal, a variable or a sensor call, and that one rule gives the language most of its expressive power.

## Resource limits as game mechanics

Running code costs **Allocated Memory**. A long `Move(100)` is legal, but it drains memory unless the player cancels it (`Esc`) at the right moment. That turns a classic programming concern, resource budgets, into a **moment-to-moment risk/reward decision** instead of an error message.

<!-- MEDIA: memory-bar.png - The Allocated Memory bar drains as a long Move() runs. Memory is part of the puzzle. [capture: 16:9 HUD capture] -->

## Documentation as part of the game

The [GameScript docs](/documentation.html) and [snippet library](/code-snippet.html) are written **in-world**, by a documentation writer who is increasingly unsure what happened to the original developers ("*One of our previous developers used negative angles… he's no longer with us.*"). They double as a tutorial and as worldbuilding. I extended **Prism.js** with a custom `gamescript` grammar so code samples highlight GameScript keywords correctly.

## Outcome & Takeaways

- A complete, documented language with a reference page and copy-paste snippet library.
- **The big takeaway:** constraints are a design tool. Every feature I *didn't* add (loops without bounds, mutation, recursion) removed a whole category of player frustration and made the remaining features easier to teach.
