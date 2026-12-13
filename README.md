# CORAL COURT

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ayangg88/roguelike-deckbuilder-20261213-v4/reward.svg)

A sunlit reef-garden **roguelike deckbuilder** in one static page. You are the
Tidewarden, gardener-knight of a drowned court, climbing 12 floors of coral
arches to dethrone the Drowned Queen. Every foe telegraphs a big readable
intent pill — *"Attacks for 10"*, *"Applies 3 Brine"*, *"Gains 12 Block"* —
so every turn is a planning puzzle: block the hit, melt them with Brine, or
burst them down first?

## What's in the run

- **44 cards** (Attack / Skill / Power / Status, Common–Rare, every card
  upgradeable): multi-hit, AoE, 0-cost cantrips, exhaust engines, draw and
  energy combos, and three archetypes that interlock — **Brine** (stacking
  damage-over-time you can double with Salt Catalyst), **Bloom** (a scaling
  resource that feeds Harvest Scythe and Bloom Nova), and **Thorns/Block**
  (Walled Garden keeps your Block forever).
- **17 foes** across four tiers — Kelp Brutes, Glass Jellies, Rust Crabs,
  Anemone Duchesses, Urchin Knights, a Squid Bard who silts up your deck —
  plus **2 elites** (Shark Baron, Coral Golem) and a **two-phase boss**:
  at half HP the Drowned Queen shatters her crown, gains Strength and Block,
  and swaps to a furious double-attack moveset.
- **Branching 12-floor map** with labelled Battle / Elite / Rest / Shop /
  Event / Treasure / Boss nodes; reachable rooms glow, paths are dashed,
  and every route forces trade-offs (elite relic vs. rest vs. shop removal).
- **14 relics** (Tide Bell makes every 3rd card free, Glass Slipper doubles
  your first Attack, Lucky Conch drafts 4), **6 potions**, gold economy,
  card removal, rest-site heal-or-smith, 5 story events with real choices,
  treasure chests, and draft-1-of-3 (or skip) after every battle.
- **Complete run loop**: title screen with seed entry, deterministic seeded
  RNG (same seed = same map, foes and drafts), deck viewer, win/death
  screens with full run stats, and New Run.
- **Feel**: chunky hand-drawn inline-SVG characters with faces, a filled
  sunlit backdrop (god rays, stone arches, kelp, coral gardens, bubbles),
  cream cards with big cost orbs and coloured art panels, floating damage
  numbers, screen-shake hits, a one-line combat log, and WebAudio synth SFX.
  No emoji art, no stock images, no external assets, no network.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit
http://localhost:8080). Click a glowing map room, then in combat click a
card and click a target. You have **3 energy**, draw **5 cards** a turn,
Block absorbs damage and expires next turn, Brine ticks at the foe's turn
start, Weak cuts damage by 25%, Vulnerable adds 50%.

Keyboard: **1–9** play/select cards, **←/→** choose target, **E** or
**Space** end turn, **D** deck viewer, **Esc** deselect/close. Potions are
clicked in the top bar.

## Structure

- `game/index.html` — stage, layout and all CSS (fixed 1280×800, scaled to fit)
- `game/src/data.js` — 44 cards, 17 foes with intent movesets, 14 relics,
  6 potions, 5 events
- `game/src/art.js` — every character, card panel, icon and backdrop as
  original inline SVG
- `game/src/game.js` — seeded RNG, map generation, combat engine, screens,
  keyboard/mouse input, WebAudio SFX, deterministic `?shot=` scenes
- `main.ts` — copies `game/` + `screenshots/` to the output dir and writes
  `dossier.json` via the kit's `buildDossier`
- `screenshots/` — combat cover, full map, card draft, boss phase 2
  (reproducible via `?shot=combat|map|reward|boss&seed=7`, see `shots.json`)

Built for make.fun — referral code `ye9vf8mj`. MIT licensed. Screenshot
scenes are deterministic: the same seed always renders the same court.
