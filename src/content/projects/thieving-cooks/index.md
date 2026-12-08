---
title: Thieving Cooks
section: current
order: 1
tier: deep-dive
deepDivePublic: true
category: unity
tags:
  - { label: Unity, kind: engine }
  - { label: Tactics RPG, kind: game }
hook: A GBA-style tactics RPG where the dinner rush is a battle map, and every ingredient on the menu was looted from something that fought back.
teaser: As **Lead & Solo Programmer + Tools Developer** on my MFA thesis team, I built the **turn-based combat state machine**, an **FE-style battle forecast**, a **Tetris-grid inventory**, and a **12-tool Unity "Studio"** that lets designers ship content without touching code.
role: Lead Programmer / Tools Developer
timeframe: Jul 2026 – Present
team: 2 core + 2 contributors
status: Vertical Slice
stack: [Unity 6, C#, Odin Inspector, Ink, DOTween, A* Pathfinding Project, Obsidian]
links: []
cover: ./cover.webp
coverAlt: Thieving Cooks title card over a GBA-style tactics grid
coverIsPlaceholder: true
credits:
  aiUse: Gemini assisted in drafting some scripts; **every script was reviewed and edited by me**. AI was also used for code review and difficult bug fixes. **No generative AI was used for art, audio, or any other assets.**
  collaborators: [Michael Cabrera (game design, systems design & narrative), Dr. Monica Evans (thesis advisor)]
  inspiredBy: [Fire Emblem (GBA era), Dave the Diver, Darkest Dungeon]
  builtWith: [A* Pathfinding Project, Odin Inspector, DOTween, Ink by inkle]
---

<!-- MEDIA: cover.webp - [capture: 16:9 battle-map capture with the battle forecast open] -->
<!-- MEDIA: /projects/thieving-cooks/preview.webm - [capture: 4s loop: select unit → move → forecast → attack + counter] -->

## Context & Goal

*Thieving Cooks* is my MFA thesis game at UT Dallas. It's a mash-up of three genres that don't normally share a save file: the **restaurant management** of *Dave the Diver*, the **worker-management pressure** of *Darkest Dungeon*, and the **grid tactics** of the GBA-era *Fire Emblem* games.

The constraint that shaped everything: **a team of two core developers, with one programmer (me).** Michael Cabrera owns game design and narrative. If every new weapon, unit, enemy or dinner-service event had to go through me, the project would stall the first week of production. So the engineering goal was never "build a tactics RPG". It was:

> **Build a tactics RPG *and* the tools that let a designer fill it without waiting on a programmer.**

The project currently has **~205 C# scripts / ~46k lines of my own code** (third-party plugins excluded), **six EditMode test suites**, and a playable vertical slice.

## The Studio: tools so the designer never waits on me

Everything a designer touches lives behind one hub window (`Tools > Thieving Cooks > Open Studio Hub`, `Ctrl+Shift+T`) built on **Odin Inspector's** `OdinMenuEditorWindow`. It's a quick-launch dashboard over a dozen purpose-built tools:

| Tool | What it does |
|---|---|
| **Unit Database** | Create, clone and edit playable characters and enemies: stats, growth rates, starting gear, AI behavior, loot drops, VFX/SFX |
| **Item Database** | Weapons, consumables, pouches and ingredients, including **drawing each item's Tetris inventory shape** |
| **Restaurant Scenario Database** | Dinner-service events (seated customers, broken appliances, floor loot, bar brawls) with a grayscale layout preview |
| **Dialogue Cutscene Database** | Reusable Ink cutscenes with waypoints, moving actors and follow-up gameplay events |
| **Level Painter** | Paint/erase terrain tiles (Plains, Forest, Mud…) straight onto the battle grid in the Scene view |
| **Combat Simulator & Balance Tables** | Monte Carlo matchup testing (more below) |
| **Project Validator** | Scans units, items, classes, techniques, story flags and the open scene; every issue gets a **Ping** and, where possible, a one-click **Fix** |
| **Dev Console** | Skip scenes, win battles, add gold/items, edit story flags mid-playtest |

![The Item Database: items are composed from behaviors (On Use, On Equip, On Break…) instead of hard-coded subclasses](./item-database.webp)

*The Item Database. A weapon is a stack of composable behaviors (here a `MeleeAttackAction`), so designers build new items without new code.*

The Level Painter is a good example of how these tools grow. It snaps to the **A* Pathfinding Project's GridGraph node math** when a graph exists (so painted tiles always line up with pathfinding), and falls back to manual grid math otherwise.

![Painting forest and wall tiles onto the battle grid with the Level Painter](./level-painter.webp)

*Painting terrain directly into the scene. Shift/Ctrl swap between paint and erase, and the brush radius scales the stroke.*

> **Aha:** The first version used `Physics.OverlapBox` to find the tile under the brush, and it kept **deleting neighboring tiles** whenever colliders touched. The fix was to stop asking physics at all: tiles are looked up **strictly by transform coordinates inside the grid parent with a 0.1-unit tolerance**, so a stroke can never reach a tile it isn't on.

<!-- MEDIA: studio-hub.png - The Studio hub: every designer tool, one shortcut away. [capture: 16:10 hub window with the tool list visible] -->

## Obsidian → Unity: the designer's notes *are* the data

Michael designs in an **Obsidian vault**: weapons and ingredients are Markdown notes with YAML frontmatter and stat tables. Copying those numbers into Unity by hand would have been slow and error-prone, and the two copies would drift apart.

The **Obsidian Item Importer** closes that loop:

1. **Scan** the vault and parse each note (YAML frontmatter for weapons, Markdown tables for ingredients).
2. **Diff** every note against its existing `ItemDataSO` and label it **Not Converted / Modified / Up to Date**, with a per-field list of what changed.
3. **Sync** in one click: convert all new notes, update all modified notes, or both.

The key design decision was **field ownership**. Obsidian owns the *numbers and words*. Unity owns everything that needs an artist or a programmer:

```csharp
// Sync Obsidian-owned fields (preserves Sprite, Shape, FXOverrides, ProjectilePrefab, Passives)
asset.ItemName    = row.ParsedName;
asset.Description = row.ParsedDescription;
asset.Worth       = row.ParsedWorth;
asset.Might       = row.ParsedMight;
if (asset.IsWeapon)
{
    asset.Accuracy    = row.ParsedAccuracy;
    asset.CritChance  = row.ParsedCrit;
    asset.WeaponRange = row.ParsedRange;
    // New weapons get a working default behavior immediately
    if (isNew && (asset.OnUseActions == null || asset.OnUseActions.Count == 0))
        asset.OnUseActions = new List<ItemAction> { new MeleeAttackAction() };
}
```

Because of that split, **re-importing never wipes art, inventory shapes or VFX**, and designers can rebalance the whole armory from a text editor without fear.

<!-- MEDIA: obsidian-to-unity.png - A weapon note in Obsidian (left) and the Importer flagging it as Modified, with the field-by-field diff (right). [capture: 16:9 side-by-side] -->

## Combat you can reason about

### A state machine, not a spaghetti `Update()`

Turns run through an explicit state machine: **PlayerInit → UnitMove → UnitAction → TargetSelection → Resolution → EnemyTurn**. Each state owns its input and UI, so "cancel" always means one thing and menus can't leak into each other. A separate `CombatEncounterRunner` coroutine plays each exchange the GBA way: **opening strike → defender counter → speed-based follow-up (the "double")**, then post-combat passives (e.g., poison ticks) and single-use status consumption.

### Every formula reads from one rules asset

Hit, avoid, crit, doubling thresholds, XP curves and even enemy AI weights all live in a single `CombatRulesConfigSO`. That includes **2RN "true hit"**, the *Fire Emblem* trick of averaging two rolls so displayed hit rates feel more honest at the extremes:

```csharp
public static bool RollPercentageChance(int chanceOutOf100, bool use2RN)
{
    if (chanceOutOf100 <= 0) return false;
    if (chanceOutOf100 >= 100) return true;
    if (use2RN)
    {
        int rollA = Random.Range(0, 100);
        int rollB = Random.Range(0, 100);
        return ((rollA + rollB) * 0.5f) < chanceOutOf100;   // 2RN: averages two rolls
    }
    return Random.Range(1, 101) <= chanceOutOf100;         // 1RN: what you see is what you get
}
```

The **battle forecast** reads the same functions the combat runner uses, so the numbers the player sees can't disagree with what actually happens.

<!-- MEDIA: battle-forecast.png - The battle forecast mid-fight: HP, hit, crit and the double, computed by the same rules the battle uses. [capture: 16:9 in-game capture] -->

### Balance before playtest: the Combat Simulator

The Studio's **Combat Simulator** takes any two units, a weapon and a tile distance, and runs **thousands of seeded Monte Carlo trials** of the real combat rules. It reports attacker/defender win %, both-survive %, average HP remaining, average rounds and projected XP. Rule toggles (2RN on/off, weapon triangle, effectiveness, crit multiplier, double threshold) apply instantly, so a balance question like *"is this boss unfair at range 2?"* takes seconds instead of a playtest session.

<!-- MEDIA: combat-simulator.png - The Combat Simulator: a matchup result with the formula breakdown expanded. [capture: 16:10 capture] -->

Enemy AI uses the same config: a **weighted utility score** per candidate tile and target (cowardly vs. aggressive distance weights, terrain protection, target focus), which means "make this enemy more reckless" is a number change, not a code change.

## The restaurant *is* the battlefield

Dinner service doesn't get its own engine. **Restaurant shifts run on the same turn system and grid** as combat, scored against a **par-turn target**: the closer you finish to (or under) par, the more gold and popularity the shift pays out. Seating, broken appliances and bar brawls are authored as data in the Restaurant Scenario Database.

<!-- MEDIA: /projects/thieving-cooks/restaurant-shift.webm - A dinner shift: customers seated, a unit serving, the par counter ticking. [capture: 6s loop] -->

Loot comes home in a **Tetris-style storage grid**. Auto-loot tries every rotation before giving up, and restores the original orientation if nothing fits:

```csharp
public bool TryAutoLootWithAllRotations(ItemInstance item)
{
    if (AutoLoot(item)) return true;
    bool[,] originalShape = item.CloneShape();
    int originalRotation  = item.RotationQuarterTurns;
    for (int r = 0; r < 3; r++)
    {
        item.RotateClockwise();
        if (AutoLoot(item)) return true;
    }
    item.CurrentShape = originalShape;          // nothing fit: leave the item exactly as it was
    item.RotationQuarterTurns = originalRotation;
    return false;
}
```

## Keeping a one-programmer codebase healthy

In November I ran a full **audit pass** on the project: fixing combat edge cases (non-lethal damage, counterattack win checks, party-wipe detection), recipe-batch and XP math, menu-cancel bugs, and customer seat double-counting. I then moved restaurant-shift logic out of the TurnManager, removed duplicated combat-preview and inventory-cursor code, and deleted unused scripts and packages. The audit also added **EditMode test suites** for combat rules, save/load and cooking, the storage grid, spirits and techniques, data-driven abilities, and core math, plus a **Unity CLI** entry point so the editor tooling can be driven from the command line.

## Outcome & What's Next

- **Shipped so far:** a playable vertical slice covering battle, camp and restaurant, plus a designer-facing tool suite with written docs (*Project Hub & Editor Tools Guide*, *Creating a New Unit*, *Scripting Your Own Techniques*…).
- **What I learned:** on a tiny team, **tools are the multiplier**. Every hour spent on the Importer or the Simulator paid itself back many times over in designer hours.
- **Next:** content production through spring 2027, a trailer, and the thesis defense (MFA expected May 2027).
