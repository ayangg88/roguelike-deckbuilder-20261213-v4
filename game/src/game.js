// CORAL COURT — engine. A complete roguelike deckbuilder run in one module:
// title -> branching 12-floor map -> intent-driven turn combat -> draft/shop/
// rest/event/treasure -> two-phase boss -> win or death stats. Deterministic
// seeded RNG, WebAudio blips, mouse + full keyboard play, zero network.
import { CARDS, STARTER_DECK, FOES, RELICS, POTIONS, EVENTS, NODE_LABEL } from './data.js';
import { heroSVG, foeSVG, iconSVG, cardArtSVG, backdropSVG, nodeIcon } from './art.js';

const $stage = document.getElementById('stage');
const cardById = id => CARDS.find(c => c.id === id);
const foeById = id => FOES.find(f => f.id === id);
const relicById = id => RELICS.find(r => r.id === id);
const potionById = id => POTIONS.find(p => p.id === id);
const params = new URLSearchParams(location.search);

// ---------- deterministic RNG (mulberry32) ----------
let rngState = 7;
function rng() {
  rngState |= 0; rngState = rngState + 0x6D2B79F5 | 0;
  let t = Math.imul(rngState ^ rngState >>> 15, 1 | rngState);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
const ri = (a, b) => a + Math.floor(rng() * (b - a + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---------- sound: tiny WebAudio synth, no audio files ----------
let audioCtx = null;
function blip(freq, dur = 0.09, type = 'triangle', vol = 0.12) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}
const sfx = {
  card: () => blip(520, .08), hit: () => blip(150, .14, 'sawtooth', .14), block: () => blip(320, .1, 'square', .07),
  heal: () => { blip(660, .1); setTimeout(() => blip(880, .12), 90); }, gold: () => blip(1180, .12, 'sine', .1),
  hurt: () => blip(110, .18, 'sawtooth', .15), win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, .16), i * 120)),
};

// ---------- run state ----------
let S = null;
function newRun(seed) {
  rngState = seed >>> 0;
  S = {
    screen: 'title', seed, hp: 75, maxhp: 75, gold: 99, floor: 0,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: [], potions: ['healp'], map: genMap(), cur: null, visited: new Set(),
    combat: null, reward: null, shop: null, event: null, overlay: null, overlayMode: null,
    log: '', banner: '', stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 },
    endTitle: '', endText: '',
  };
}
function genMap() {
  const counts = [3, 3, 4, 3, 4, 3, 4, 3, 4, 3, 3];
  const floors = [];
  for (let f = 1; f <= 11; f++) {
    const nodes = [];
    for (let i = 0; i < counts[f - 1]; i++) {
      let type = 'battle';
      const r = rng();
      if (f === 1) type = 'battle';
      else if (f === 11) type = i % 2 ? 'rest' : 'shop';
      else if (f === 6 && i === 1) type = 'treasure';
      else if (r < 0.13 + f * 0.012) type = 'elite';
      else if (r < 0.30) type = 'event';
      else if (r < 0.42) type = 'rest';
      else if (r < 0.54) type = 'shop';
      else if (r < 0.60) type = 'treasure';
      nodes.push({ id: `f${f}n${i}`, floor: f, idx: i, type, edges: [] });
    }
    floors.push(nodes);
  }
  floors.push([{ id: 'boss', floor: 12, idx: 0, type: 'boss', edges: [] }]);
  for (let f = 0; f < 11; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    cur.forEach((n, i) => {
      const pos = nxt.length === 1 ? 0 : Math.round(i * (nxt.length - 1) / Math.max(1, cur.length - 1));
      n.edges.push(nxt[pos].id);
      if (nxt.length > 1 && rng() < 0.55) {
        const alt = nxt[Math.min(nxt.length - 1, Math.max(0, pos + (rng() < .5 ? -1 : 1)))].id;
        if (!n.edges.includes(alt)) n.edges.push(alt);
      }
    });
    // guarantee every next node is reachable from somewhere
    nxt.forEach(m => { if (!cur.some(n => n.edges.includes(m.id))) pick(cur).edges.push(m.id); });
  }
  return floors;
}
const nodeById = id => S.map.flat().find(n => n.id === id);
function reachableIds() {
  if (!S.cur) return S.map[0].map(n => n.id);
  return nodeById(S.cur).edges;
}
const hasRelic = id => S.relics.includes(id);
function gainRelic(id) {
  if (hasRelic(id)) { S.gold += 40; return; }
  S.relics.push(id);
  if (id === 'pearlheart') { S.maxhp += 12; S.hp = Math.min(S.maxhp, S.hp + 12); }
}
function randomRelic() {
  const pool = RELICS.filter(r => !hasRelic(r.id));
  return pool.length ? pick(pool).id : null;
}
function draftChoices(n) {
  const pool = CARDS.filter(c => c.rarity !== 'Status');
  const out = [];
  while (out.length < n) {
    const r = rng();
    const rarity = r < 0.58 ? 'Common' : r < 0.88 ? 'Uncommon' : 'Rare';
    const c = pick(pool.filter(x => x.rarity === rarity));
    if (!out.includes(c.id)) out.push(c.id);
  }
  return out;
}

// ---------- combat ----------
function startCombat(kind) {
  const f = S.floor;
  let foeIds = [];
  if (kind === 'boss') foeIds = ['queen'];
  else if (kind === 'elite') foeIds = [pick(FOES.filter(x => x.elite)).id, pick(FOES.filter(x => x.tier === 2)).id];
  else {
    const tier = f <= 3 ? 1 : f <= 7 ? 2 : 3;
    const pool = FOES.filter(x => x.tier <= tier && !x.elite && !x.boss);
    const count = f === 1 ? 2 : ri(2, 3);
    for (let i = 0; i < count; i++) foeIds.push(pick(pool).id);
  }
  const scale = 1 + (f - 1) * 0.045;
  const foes = foeIds.map(id => {
    const base = foeById(id);
    const hp = Math.round(base.hp * (base.boss ? 1 : scale));
    return { id, name: base.name, art: base.art, hp, maxhp: hp, block: 0, brine: hasRelic('brinevial') ? 3 : 0,
             weak: 0, vuln: 0, str: 0, thorns: 0, moveIdx: ri(0, base.moves.length - 1), phase: 1, dead: false, boss: !!base.boss, elite: !!base.elite };
  });
  S.combat = {
    kind, foes, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: shuffle(S.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
    heroBlock: hasRelic('coralshield') ? 10 : 0, bloom: hasRelic('bloomseed') ? 2 : 0,
    str: hasRelic('sharpshell') ? 1 : 0, thorns: hasRelic('thorncrown') ? 4 : 0, weak: 0, vuln: 0,
    powers: [], selected: -1, target: 0, busy: false, cardsThisTurn: 0, firstAttackDone: false, energyDebt: 0, floats: [],
  };
  S.screen = 'combat';
  S.log = kind === 'boss' ? 'The Drowned Queen rises from her coral throne!' :
          kind === 'elite' ? 'An elite of the Court blocks your path!' : 'The Court\'s gardeners attack — read their intents!';
  startTurn(true);
}
function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) { c.drawPile = shuffle(c.discard); c.discard = []; }
    if (!c.drawPile.length || c.hand.length >= 10) return;
    const card = c.drawPile.pop();
    c.hand.push(card);
    if (card.id === 'silt') c.energyDebt += 1;
  }
}
function startTurn(first = false) {
  const c = S.combat;
  c.turn++; S.stats.turns++;
  if (!first && !c.powers.includes('retain')) c.heroBlock = 0;
  c.energy = c.maxEnergy - c.energyDebt; c.energyDebt = 0;
  if (first && hasRelic('suncoin')) c.energy += 1;
  c.cardsThisTurn = 0; c.selected = -1;
  if (c.powers.includes('sun')) c.bloom += 1;
  if (c.powers.includes('sunPlus')) { c.bloom += 1; c.heroBlock += 3; }
  if (c.powers.includes('reef')) { c.heroBlock += 6; c.bloom += 1; healHero(2); }
  if (c.powers.includes('reefPlus')) { c.heroBlock += 9; c.bloom += 1; healHero(3); }
  drawCards(5 + (first && hasRelic('kelpboots') ? 1 : 0));
  if (!first) S.log = `Turn ${c.turn} — ${c.energy} energy. Plan around the intents!`;
}
function healHero(n) { S.hp = Math.min(S.maxhp, S.hp + n); }
function foeIntent(foe) {
  const base = foeById(foe.id);
  const moves = (foe.boss && foe.phase === 2) ? base.phase2 : base.moves;
  return moves[foe.moveIdx % moves.length];
}
function intentText(foe) {
  const m = foeIntent(foe);
  const dmg = Math.max(0, Math.floor((m.v + foe.str) * (foe.weak ? 0.75 : 1)));
  switch (m.k) {
    case 'atk': return { text: m.hits ? `Attacks ${dmg} x${m.hits}` : `Attacks for ${dmg}`, cls: '', icon: 'claw' };
    case 'block': return { text: `Gains ${m.v} Block`, cls: 'defend', icon: 'shell' };
    case 'brine': return { text: `Applies ${m.v} Brine`, cls: 'buff', icon: 'drop' };
    case 'weak': return { text: `Applies ${m.v} Weak`, cls: 'buff', icon: 'sand' };
    case 'vuln': return { text: `Applies ${m.v} Vulnerable`, cls: 'buff', icon: 'lantern' };
    case 'buff': return { text: `Gains ${m.v} Strength`, cls: 'buff', icon: 'crown' };
    case 'buffAll': return { text: `All foes +${m.v} Strength`, cls: 'buff', icon: 'crown' };
    case 'heal': return { text: `Heals ${m.v} HP`, cls: 'defend', icon: 'flower' };
    case 'thorns': return { text: `Gains ${m.v} Thorns`, cls: 'defend', icon: 'urchin' };
    case 'silt': return { text: `Adds ${m.v} Silt to deck`, cls: 'buff', icon: 'sand' };
    default: return { text: 'Waits', cls: 'defend', icon: 'bubble' };
  }
}
function addFloat(who, text, cls = '') {
  S.combat.floats.push({ who, text, cls, id: Math.random() });
  setTimeout(() => { if (S.combat) { S.combat.floats = S.combat.floats.filter(f => f.text !== text || f.who !== who); } }, 1150);
}
function damageFoe(foe, raw, ignoreBlock = false) {
  if (foe.dead) return 0;
  let dmg = raw;
  if (foe.vuln) dmg = Math.floor(dmg * 1.5);
  if ((foe.elite || foe.boss) && hasRelic('deepanchor')) dmg = Math.floor(dmg * 1.15);
  let dealt = dmg;
  if (!ignoreBlock && foe.block > 0) { const absorbed = Math.min(foe.block, dmg); foe.block -= absorbed; dealt = dmg - absorbed; }
  foe.hp -= dealt; S.stats.damageDealt += dealt;
  addFloat(foe.name, dealt > 0 ? `-${dealt}` : 'Blocked');
  if (foe.boss && foe.phase === 1 && foe.hp <= foe.maxhp / 2 && foe.hp > 0) {
    foe.phase = 2; foe.str += 3; foe.block += 15; foe.moveIdx = 0;
    S.banner = 'PHASE 2 — THE QUEEN UNLEASHED!';
    S.log = 'The Drowned Queen shatters her crown and attacks in fury!';
    setTimeout(() => { S.banner = ''; render(); }, 2400);
  }
  if (foe.hp <= 0) { foe.hp = 0; foe.dead = true; S.log = `${foe.name} is defeated!`; }
  return dealt;
}
function damageHero(raw) {
  const c = S.combat;
  let dmg = S.combat.vuln ? Math.floor(raw * 1.5) : raw;
  if (c.heroBlock > 0) { const absorbed = Math.min(c.heroBlock, dmg); c.heroBlock -= absorbed; dmg -= absorbed; }
  S.hp -= dmg;
  addFloat('hero', dmg > 0 ? `-${dmg}` : 'Blocked');
  if (dmg > 0) sfx.hurt(); else sfx.block();
  if (S.hp <= 0) { S.hp = 0; endRun(false); }
  return dmg;
}
function cardFx(card) { const b = cardById(card.id); return card.up ? b.upFx : b.fx; }
function cardCost(card) {
  const c = S.combat;
  if (c && hasRelic('tidebell') && c.cardsThisTurn === 2) return 0;
  return cardById(card.id).cost;
}
function needsTarget(card) {
  const fx = cardFx(card);
  return !fx.aoe && !fx.random && (fx.dmg || fx.brine || fx.weak || fx.vuln || fx.doubleBrine);
}
function playCard(handIdx, targetIdx) {
  const c = S.combat;
  if (!c || c.busy) return;
  const card = c.hand[handIdx];
  if (!card) return;
  const base = cardById(card.id), fx = cardFx(card), cost = cardCost(card);
  if (fx.unplayable) { S.log = `${base.name} is unplayable — it just clogs your hand.`; render(); return; }
  if (cost > c.energy) { S.log = `Not enough energy for ${base.name} (needs ${cost}).`; render(); return; }
  if (needsTarget(card) && (targetIdx === undefined || c.foes[targetIdx]?.dead)) {
    c.selected = handIdx; S.log = `Choose a target for ${base.name} — click a foe or use arrow keys.`; sfx.card(); render(); return;
  }
  c.energy -= cost; c.cardsThisTurn++; S.stats.cardsPlayed++;
  c.hand.splice(handIdx, 1); c.selected = -1;
  if (fx.exhaust || base.type === 'Power') c.exhaust.push(card); else c.discard.push(card);
  const target = c.foes[targetIdx ?? c.target] && !c.foes[targetIdx ?? c.target].dead
    ? c.foes[targetIdx ?? c.target] : c.foes.find(f => !f.dead);
  sfx.card();
  if (fx.power) { c.powers.push(fx.power); S.log = `${base.name} takes root for the rest of the fight.`; }
  if (fx.block) { c.heroBlock += fx.block; sfx.block(); }
  if (fx.blockPerCard) c.heroBlock += fx.blockPerCard * (c.hand.length + 1);
  if (fx.bloom) c.bloom += fx.bloom;
  if (fx.str) c.str += fx.str;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.heal) { healHero(fx.heal); addFloat('hero', `+${fx.heal}`, 'heal'); sfx.heal(); }
  if (fx.gold) { S.gold += fx.gold; S.stats.goldEarned += fx.gold; sfx.gold(); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.brineAll) c.foes.filter(f => !f.dead).forEach(f => f.brine += fx.brineAll);
  if (fx.vulnAll) c.foes.filter(f => !f.dead).forEach(f => f.vuln += fx.vulnAll);
  if (fx.weakAll) c.foes.filter(f => !f.dead).forEach(f => f.weak += fx.weakAll);
  if (target) {
    if (fx.brine) target.brine += fx.brine;
    if (fx.weak) target.weak += fx.weak;
    if (fx.vuln) target.vuln += fx.vuln;
    if (fx.doubleBrine) target.brine *= 2;
  }
  if (fx.dmg) {
    let per = fx.dmg + c.str + (fx.dmgPerBloom ? fx.dmgPerBloom * c.bloom : 0);
    if (c.weak) per = Math.floor(per * 0.75);
    if (base.type === 'Attack' && hasRelic('glassslipper') && !c.firstAttackDone) per *= 2;
    if (base.type === 'Attack') c.firstAttackDone = true;
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (fx.aoe) c.foes.filter(f => !f.dead).forEach(f => damageFoe(f, per));
      else if (fx.random) { const alive = c.foes.filter(f => !f.dead); if (alive.length) damageFoe(pick(alive), per); }
      else if (target && !target.dead) {
        let d = per;
        if (fx.execute && target.brine > 0) d *= 2;
        damageFoe(target, d);
        if (target.thorns) damageHero(target.thorns);
      }
    }
    sfx.hit();
  }
  if (fx.draw) drawCards(fx.draw);
  if (fx.drawIfBrine && target && target.brine > 0) drawCards(1);
  if (!fx.dmg && !fx.power) S.log = `You play ${base.name}${card.up ? '+' : ''}.`;
  else if (fx.dmg && target) S.log = `${base.name} strikes ${fx.aoe ? 'every foe' : target.name}!`;
  checkCombatEnd();
  render();
}
function checkCombatEnd() {
  const c = S.combat;
  if (!c || S.screen !== 'combat') return false;
  if (c.foes.every(f => f.dead)) {
    const kind = c.kind;
    S.stats.battles++; if (kind === 'elite') S.stats.elites++;
    if (hasRelic('snackpack')) healHero(4);
    if (kind === 'boss') { endRun(true); return true; }
    let gold = kind === 'elite' ? ri(38, 55) : ri(14, 26);
    if (hasRelic('goldscale')) gold = Math.round(gold * 1.25);
    S.gold += gold; S.stats.goldEarned += gold;
    let potion = null;
    if (rng() < 0.4 && S.potions.length < 3) { potion = pick(POTIONS).id; S.potions.push(potion); }
    S.reward = { gold, potion, choices: draftChoices(hasRelic('luckyconch') ? 4 : 3), elite: kind === 'elite' };
    if (kind === 'elite') { const r = randomRelic(); if (r) { gainRelic(r); S.reward.relic = r; } }
    S.combat = null; S.screen = 'reward'; sfx.gold();
    return true;
  }
  return false;
}
function endTurn() {
  const c = S.combat;
  if (!c || c.busy) return;
  c.busy = true; c.selected = -1;
  // barnacles exhaust themselves, the rest discard
  c.hand.forEach(card => (card.id === 'barnacle' ? c.exhaust : c.discard).push(card));
  c.hand = [];
  S.log = 'The Court strikes back…';
  render();
  let i = 0;
  const step = () => {
    if (S.screen !== 'combat' || !S.combat) return;
    while (i < c.foes.length && c.foes[i].dead) i++;
    if (i >= c.foes.length) {
      // statuses tick down
      c.foes.forEach(f => { f.weak = Math.max(0, f.weak - 1); f.vuln = Math.max(0, f.vuln - 1); });
      c.weak = Math.max(0, c.weak - 1); c.vuln = Math.max(0, c.vuln - 1);
      c.busy = false;
      if (!checkCombatEnd()) { startTurn(); render(); }
      return;
    }
    const foe = c.foes[i++];
    foe.block = 0;
    if (foe.brine > 0) {
      const tick = foe.brine; foe.brine = Math.max(0, foe.brine - 1);
      damageFoe(foe, tick, true);
      S.log = `Brine melts ${foe.name} for ${tick}.`;
      render();
      if (checkCombatEnd()) return;
      if (foe.dead) { setTimeout(step, 380); return; }
    }
    const m = foeIntent(foe);
    foe.moveIdx++;
    const dmg = Math.max(0, Math.floor((m.v + foe.str) * (foe.weak ? 0.75 : 1)));
    if (m.k === 'atk') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) { damageHero(dmg); if (c.thorns) damageFoe(foe, c.thorns, true); }
      if (m.steal) { const stolen = Math.min(S.gold, m.steal); S.gold -= stolen; S.log = `${foe.name} hits for ${dmg} and steals ${stolen} Gold!`; }
      else S.log = `${foe.name} attacks for ${dmg}${hits > 1 ? ` x${hits}` : ''}.`;
    } else if (m.k === 'block') { foe.block += m.v; S.log = `${foe.name} gains ${m.v} Block.`; }
    else if (m.k === 'brine') { c.weak += 0; damageHero(0); S.log = `${foe.name} splashes Brine — your next attacks weaken!`; c.weak += 1; }
    else if (m.k === 'weak') { c.weak += m.v; S.log = `${foe.name} applies ${m.v} Weak to you.`; }
    else if (m.k === 'vuln') { c.vuln += m.v; S.log = `${foe.name} makes you Vulnerable for ${m.v} turns.`; }
    else if (m.k === 'buff') { foe.str += m.v; S.log = `${foe.name} gains ${m.v} Strength.`; }
    else if (m.k === 'buffAll') { c.foes.filter(f => !f.dead).forEach(f => f.str += m.v); S.log = `${foe.name} rallies the Court: +${m.v} Strength to all foes.`; }
    else if (m.k === 'heal') { foe.hp = Math.min(foe.maxhp, foe.hp + m.v); addFloat(foe.name, `+${m.v}`, 'heal'); S.log = `${foe.name} heals ${m.v} HP.`; }
    else if (m.k === 'thorns') { foe.thorns += m.v; S.log = `${foe.name} grows ${m.v} Thorns.`; }
    else if (m.k === 'silt') { for (let s = 0; s < m.v; s++) c.discard.push({ id: 'silt', up: false }); S.log = `${foe.name} silts up your deck with ${m.v} Silt.`; }
    render();
    if (S.screen === 'combat' && !checkCombatEnd()) setTimeout(step, 560);
  };
  setTimeout(step, 420);
}
function usePotion(idx) {
  const id = S.potions[idx];
  if (!id) return;
  const c = S.combat;
  if (id === 'healp') { healHero(15); sfx.heal(); }
  else if (!c) { S.log = 'Save that potion for combat!'; render(); return; }
  else if (id === 'blockp') c.heroBlock += 15;
  else if (id === 'energyp') c.energy += 2;
  else if (id === 'brinep') c.foes.filter(f => !f.dead).forEach(f => f.brine += 8);
  else if (id === 'strp') c.str += 3;
  else if (id === 'drawp') drawCards(3);
  S.potions.splice(idx, 1);
  S.log = `You drink the ${potionById(id).name}.`;
  render();
}
function endRun(won) {
  S.screen = 'end';
  S.endTitle = won ? 'THE COURT IS YOURS!' : 'THE TIDE TAKES YOU';
  S.endText = won
    ? 'The Drowned Queen bows beneath the sunlit arches. The reef-garden blooms again, and every card in your deck sings.'
    : 'Your deck drifts down through the sunbeams. The garden will remember the Tidewarden who almost bloomed.';
  if (won) sfx.win();
  S.combat = null;
}

// ---------- node entry ----------
function enterNode(id) {
  const node = nodeById(id);
  S.cur = id; S.floor = node.floor; S.visited.add(id);
  blip(700, .08);
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(node.type);
  else if (node.type === 'shop') {
    S.shop = { cards: draftChoices(3).map(cid => ({ id: cid, price: ri(45, 85) })),
               relic: randomRelic(), relicPrice: ri(130, 170), potion: pick(POTIONS).id, potionPrice: 35, removePrice: 60, removed: false };
    S.screen = 'shop';
  } else if (node.type === 'rest') S.screen = 'rest';
  else if (node.type === 'event') { S.event = pick(EVENTS); S.screen = 'event'; }
  else if (node.type === 'treasure') {
    const r = randomRelic(); const gold = ri(30, 60);
    S.gold += gold; S.stats.goldEarned += gold;
    if (r) gainRelic(r);
    S.reward = { treasure: true, gold, relic: r, choices: [] };
    S.screen = 'treasure'; sfx.gold();
  }
  render();
}
function toMap() { S.screen = 'map'; S.reward = null; S.shop = null; S.event = null; render(); }

// ---------- rendering helpers ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function richText(t) {
  return esc(t).replace(/(\d+)/g, '<b>$1</b>')
    .replace(/\b(Brine|Bloom|Block|Weak|Vulnerable|Strength|Thorns|Energy|Exhaust)\b/g, '<span class="kw">$1</span>');
}
function cardHTML(card, opts = {}) {
  const b = cardById(card.id);
  const text = card.up ? b.up : b.text;
  const cost = opts.cost !== undefined ? opts.cost : b.cost;
  const gem = { Common: '#b8c4ce', Uncommon: '#48cae4', Rare: '#ffd60a', Status: '#6c757d' }[b.rarity];
  return `<div class="card ${opts.cls || ''}" ${opts.attrs || ''} title="${esc(b.name)}">
    <div class="cost">${cost}</div><div class="gem" style="background:${gem}"></div>
    <div class="cname">${esc(b.name)}${card.up ? '+' : ''}</div>
    <div class="art">${cardArtSVG(b)}</div>
    <div class="ribbon ${b.type}">${b.type.toUpperCase()} · ${b.rarity.toUpperCase()}</div>
    <div class="ctext">${richText(text)}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}</div>`;
}
function chipsHTML(list) {
  return `<div class="chips">${list.filter(Boolean).map(([t, cls]) => `<span class="chip ${cls}">${t}</span>`).join('')}</div>`;
}
function topBarHTML() {
  const hpPct = Math.max(0, S.hp / S.maxhp * 100);
  const relics = [0, 1, 2, 3, 4].map(i => {
    const r = S.relics[i] ? relicById(S.relics[i]) : null;
    return r ? `<div class="relicSlot" title="${esc(r.name)} — ${esc(r.text)}">${iconSVG(r.art)}</div>`
             : '<div class="relicSlot empty"></div>';
  }).join('');
  const pots = [0, 1, 2].map(i => {
    const p = S.potions[i] ? potionById(S.potions[i]) : null;
    return p ? `<div class="potSlot" data-act="potion" data-i="${i}" title="${esc(p.name)} — ${esc(p.text)}">${iconSVG(p.art)}</div>`
             : '<div class="potSlot empty"></div>';
  }).join('');
  return `<div id="topbar">
    <div id="title">CORAL <b>COURT</b></div>
    <div class="pill"><span style="color:#ff8fab">&#10084;</span><div class="hpbar"><i style="width:${hpPct}%"></i><span>${S.hp} / ${S.maxhp} HP</span></div></div>
    <div class="pill"><span style="color:#ffd166">&#9679;</span> ${S.gold} Gold</div>
    <div class="pill">Floor ${Math.max(1, S.floor)} / 12</div>
    <div class="pill">Seed ${S.seed}</div>
    <div class="relicRow">${relics}${pots}</div>
    <button id="deckBtn" data-act="deck">Deck (${S.deck.length}) [D]</button>
  </div>`;
}
function fighterHTML(foe, x, scale = 1) {
  const c = S.combat;
  const intent = foe.dead ? null : intentText(foe);
  const floats = c.floats.filter(f => f.who === foe.name)
    .map(f => `<div class="floatNum ${f.cls}" style="left:88px;top:96px;${f.static ? 'animation:none;opacity:1' : ''}">${f.text}</div>`).join('');
  const targetable = c.selected >= 0 && !foe.dead;
  return `<div class="fighter ${foe.dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-act="foe" data-name="${esc(foe.name)}"
      style="left:${x}px;transform:scale(${scale});transform-origin:bottom center">
    ${intent ? `<div class="intentLabel">INTENT</div><div class="intent ${intent.cls}"><span class="ic">${iconSVG(intent.icon)}</span>${intent.text}</div>` : '<div style="height:74px"></div>'}
    ${foeSVG(foe.art)}${floats}
    <div class="namePlate"><div class="nm">${esc(foe.name)}${foe.boss && foe.phase === 2 ? ' · Phase 2' : ''}</div>
      <div class="hpbar"><i style="width:${foe.hp / foe.maxhp * 100}%"></i><span>${foe.hp} / ${foe.maxhp} HP</span></div></div>
    ${chipsHTML([
      foe.block ? [`Block ${foe.block}`, 'block'] : null,
      foe.brine ? [`Brine ${foe.brine}`, 'brine'] : null,
      foe.vuln ? [`Vulnerable ${foe.vuln}`, 'bad'] : null,
      foe.weak ? [`Weak ${foe.weak}`, 'bad'] : null,
      foe.str ? [`Strength +${foe.str}`, 'str'] : null,
      foe.thorns ? [`Thorns ${foe.thorns}`, 'brine'] : null,
    ])}
  </div>`;
}
function combatHTML() {
  const c = S.combat;
  const xs = c.foes.length === 1 ? [760] : c.foes.length === 2 ? [560, 920] : [392, 668, 944];
  const heroFloats = c.floats.filter(f => f.who === 'hero')
    .map(f => `<div class="floatNum ${f.cls}" style="left:92px;top:110px">${f.text}</div>`).join('');
  const orbs = [0, 1, 2].map(i => `<div class="orb ${i < c.energy ? '' : 'off'}">&#10022;</div>`).join('')
    + (c.energy > 3 ? `<div class="orb">+${c.energy - 3}</div>` : '');
  const hand = c.hand.map((card, i) => {
    const cost = cardCost(card);
    const dead = cost > c.energy || cardFx(card).unplayable;
    return cardHTML(card, { cost, key: i + 1, cls: `${c.selected === i ? 'selected' : ''} ${dead ? 'unplayableCard' : ''}`,
      attrs: `data-act="card" data-i="${i}"` });
  }).join('');
  return `<div id="arena">
    <div class="fighter" style="left:36px">
      <div style="height:74px"></div>${heroSVG()}${heroFloats}
      <div class="namePlate"><div class="nm">You — Tidewarden</div>
        <div class="hpbar"><i style="width:${S.hp / S.maxhp * 100}%"></i><span>${S.hp} / ${S.maxhp} HP</span></div></div>
      ${chipsHTML([
        c.heroBlock ? [`Block ${c.heroBlock}`, 'block'] : null,
        c.bloom ? [`Bloom ${c.bloom}`, 'bloom'] : null,
        c.str ? [`Strength +${c.str}`, 'str'] : null,
        c.thorns ? [`Thorns ${c.thorns}`, 'brine'] : null,
        c.weak ? [`Weak ${c.weak}`, 'bad'] : null,
        c.vuln ? [`Vulnerable ${c.vuln}`, 'bad'] : null,
        c.powers.length ? [`Powers ${c.powers.length}`, 'sun'] : null,
      ])}
    </div>
    ${c.foes.map((f, i) => fighterHTML(f, xs[i], f.boss ? 0.97 : 1)).join('')}
    <div id="logStrip">${esc(S.log)}</div>
  </div>
  <div id="handZone">
    <div id="energyBox"><div class="orbs">${orbs}</div>
      <div id="energyTxt">${c.energy}/${c.maxEnergy} ENERGY</div>
      <div id="turnHint">Turn ${c.turn} · click a card,<br>then a target. Keys 1–9, E ends.</div></div>
    <div id="hand">${hand}</div>
    <div id="piles">
      <div class="pile"><b>${c.drawPile.length}</b><span>DRAW<br>PILE</span></div>
      <div class="pile"><b>${c.discard.length}</b><span>DISCARD</span></div>
      <div class="pile"><b>${c.exhaust.length}</b><span>EXHAUST</span></div>
    </div>
    <button id="endTurn" data-act="endTurn">END TURN<small>press E or Space</small></button>
  </div>`;
}
function mapHTML() {
  const reach = reachableIds();
  const pos = n => {
    const x = 86 + (n.floor - 1) * 100;
    const count = S.map[n.floor - 1].length;
    const y = count === 1 ? 400 : 196 + n.idx * (408 / (count - 1));
    return { x, y };
  };
  let lines = '';
  S.map.flat().forEach(n => n.edges.forEach(eid => {
    const a = pos(n), b = pos(nodeById(eid));
    const hot = reach.includes(eid) && (S.cur === n.id || !S.cur);
    lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#ffe45e' : '#e6f7ff'}" stroke-width="${hot ? 6 : 4}" stroke-dasharray="10 8" opacity="${hot ? 1 : 0.55}"/>`;
  }));
  const nodes = S.map.flat().map(n => {
    const p = pos(n);
    const cls = S.cur === n.id ? 'current' : reach.includes(n.id) ? 'reachable' : S.visited.has(n.id) ? 'done' : 'locked';
    return `<div class="mapNode ${cls}" style="left:${p.x}px;top:${p.y - 46}px" ${cls === 'reachable' ? `data-act="node" data-id="${n.id}"` : ''}>
      <div class="disc">${nodeIcon(n.type)}</div><span class="lbl">${NODE_LABEL[n.type]}</span></div>`;
  }).join('');
  return `<div class="screen">
    <svg id="mapSvg" viewBox="0 0 1280 738">${lines}</svg>${nodes}
    <div style="position:absolute;top:14px;left:0;right:0">
      <div class="screenHead">THE REEF-GARDEN MAP</div>
      <div class="screenSub">12 floors to the Drowned Queen — glowing rooms are reachable. Elites drop relics; rest before the boss.</div>
    </div>
  </div>`;
}
function rewardHTML() {
  const r = S.reward;
  const cards = r.choices.map((id, i) =>
    `<div class="shopItem">${cardHTML({ id, up: false }, { cls: 'draftCard', attrs: `data-act="draft" data-id="${id}"`, key: i + 1 })}</div>`).join('');
  return `<div class="screen" style="padding-top:34px">
    <div class="screenHead">${r.elite ? 'ELITE DEFEATED!' : 'VICTORY!'}</div>
    <div class="screenSub">+${r.gold} Gold${r.potion ? ` · found a ${potionById(r.potion).name}` : ''}${r.relic ? ` · relic: ${relicById(r.relic).name}` : ''} — choose 1 card for your deck, or skip.</div>
    <div class="choiceRow">${cards}</div>
    <div style="text-align:center"><button class="btn teal" data-act="skipDraft">Skip — take nothing</button></div>
  </div>`;
}
function shopHTML() {
  const sh = S.shop;
  const items = sh.cards.map((it, i) => it
    ? `<div class="shopItem">${cardHTML({ id: it.id, up: false }, { cls: 'draftCard', attrs: `data-act="buyCard" data-i="${i}"` })}
       <span class="priceTag">${it.price} Gold</span></div>`
    : '<div class="shopItem" style="width:210px"><div class="panel" style="text-align:center;font-weight:900">SOLD</div></div>').join('');
  const relic = sh.relic ? relicById(sh.relic) : null;
  return `<div class="screen" style="padding-top:26px">
    <div class="screenHead">THE PEARL BAZAAR</div>
    <div class="screenSub">A cheerful clam merchant polishes her wares. You have ${S.gold} Gold.</div>
    <div class="choiceRow">${items}</div>
    <div style="display:flex;gap:16px;justify-content:center;align-items:center">
      ${relic ? `<button class="btn" data-act="buyRelic" ${S.gold < sh.relicPrice ? 'disabled' : ''}>Relic: ${esc(relic.name)} — ${sh.relicPrice}g</button>` : ''}
      ${sh.potion ? `<button class="btn teal" data-act="buyPotion" ${S.gold < sh.potionPrice || S.potions.length >= 3 ? 'disabled' : ''}>${esc(potionById(sh.potion).name)} — ${sh.potionPrice}g</button>` : ''}
      <button class="btn coral" data-act="removeCard" ${S.gold < sh.removePrice || sh.removed ? 'disabled' : ''}>Remove a card — ${sh.removePrice}g</button>
      <button class="btn" data-act="leave">Leave shop</button>
    </div>
    ${relic ? `<div class="screenSub" style="margin-top:12px">${esc(relic.name)}: ${esc(relic.text)}</div>` : ''}
  </div>`;
}
function restHTML() {
  return `<div class="screen" style="display:grid;place-items:center">
    <div class="panel" style="width:720px;text-align:center">
      <div style="font-size:44px;font-weight:900">A SUNLIT REST COVE</div>
      <p style="font-size:20px;font-weight:700;margin:12px 0 22px">Warm water, soft sand, and a smith-crab sharpening shells on a coral anvil.
      Heal 30% of max HP (${Math.round(S.maxhp * 0.3)}), or upgrade one card forever.</p>
      <div style="display:flex;gap:18px;justify-content:center">
        <button class="btn teal" data-act="restHeal">Rest — heal ${Math.round(S.maxhp * 0.3)} HP</button>
        <button class="btn coral" data-act="restSmith">Smith — upgrade a card</button>
      </div>
    </div></div>`;
}
function eventHTML() {
  const ev = S.event;
  return `<div class="screen" style="display:grid;place-items:center">
    <div class="panel" style="width:760px;text-align:center">
      <div style="font-size:42px;font-weight:900">${esc(ev.title)}</div>
      <p style="font-size:20px;font-weight:700;margin:14px 0 24px;line-height:1.45">${esc(ev.body)}</p>
      <div style="display:flex;flex-direction:column;gap:12px;align-items:center">
        ${ev.choices.map((ch, i) => `<button class="btn ${i === 0 ? 'coral' : 'teal'}" data-act="eventChoice" data-i="${i}" style="min-width:520px">${esc(ch.label)}</button>`).join('')}
      </div>
    </div></div>`;
}
function treasureHTML() {
  const r = S.reward;
  const relic = r.relic ? relicById(r.relic) : null;
  return `<div class="screen" style="display:grid;place-items:center">
    <div class="panel" style="width:680px;text-align:center">
      <div style="font-size:46px;font-weight:900">TREASURE!</div>
      <div style="width:150px;margin:14px auto">${iconSVG('pearl')}</div>
      <p style="font-size:21px;font-weight:800;line-height:1.5">A pearl chest bursts open: +${r.gold} Gold
      ${relic ? `<br>and the relic <b>${esc(relic.name)}</b> — ${esc(relic.text)}` : ''}</p>
      <button class="btn coral" data-act="leave" style="margin-top:20px">Take it all</button>
    </div></div>`;
}
function titleHTML() {
  return `<div class="screen">
    <div style="position:absolute;left:70px;bottom:70px;width:250px">${heroSVG()}</div>
    <div style="position:absolute;right:70px;bottom:70px;width:250px">${foeSVG('queen')}</div>
    <div style="padding-top:52px">
      <div class="bigTitle">CORAL <b>COURT</b></div>
      <div class="subtitle">A sunlit reef-garden roguelike deckbuilder — draft, bloom, and dethrone the Drowned Queen.</div>
      <div class="panel" style="width:640px;margin:28px auto 0;text-align:center">
        <p style="font-size:19px;font-weight:700;line-height:1.5">
          <b>${CARDS.length} cards</b> · <b>${FOES.length} foes</b> · <b>${RELICS.length} relics</b> · branching <b>12-floor map</b><br>
          Read enemy intents, stack <span style="color:#5a8a00">Brine</span>, grow <span style="color:#d6336c">Bloom</span>,
          draft 1-of-3 after every battle.<br>
          Mouse or keyboard: <b>1–9</b> play cards · <b>←/→</b> target · <b>E/Space</b> end turn · <b>D</b> deck.</p>
        <div style="display:flex;gap:16px;justify-content:center;margin-top:20px;align-items:center">
          <button class="btn coral" data-act="start" style="font-size:28px;padding:16px 46px">START RUN</button>
          <label style="font-weight:900;font-size:17px">Seed <input id="seedInput" value="${S.seed}"
            style="width:82px;font-size:18px;font-weight:900;text-align:center;border:3px solid #173f4a;border-radius:10px;padding:8px"></label>
        </div>
      </div>
    </div></div>`;
}
function endHTML() {
  const st = S.stats;
  return `<div class="screen" style="display:grid;place-items:center">
    <div class="panel" style="width:720px;text-align:center">
      <div style="font-size:48px;font-weight:900">${S.endTitle}</div>
      <p style="font-size:20px;font-weight:700;margin:12px 0;line-height:1.45">${S.endText}</p>
      <div class="statGrid">
        <span>Floor reached</span><span>${S.floor} / 12</span>
        <span>Battles won</span><span>${st.battles} (${st.elites} elites)</span>
        <span>Cards played</span><span>${st.cardsPlayed} in ${st.turns} turns</span>
        <span>Damage dealt</span><span>${st.damageDealt}</span>
        <span>Gold earned</span><span>${st.goldEarned}</span>
        <span>Final deck</span><span>${S.deck.length} cards · ${S.relics.length} relics</span>
      </div>
      <button class="btn coral" data-act="newRun" style="font-size:26px">NEW RUN</button>
    </div></div>`;
}
function overlayHTML() {
  if (!S.overlay) return '<div id="overlay"></div>';
  const mode = S.overlayMode;
  const head = mode === 'smith' ? 'Choose a card to upgrade' : mode === 'remove' ? 'Choose a card to remove forever' : `Your deck (${S.deck.length} cards)`;
  const sorted = S.deck.map((c, i) => ({ c, i })).sort((a, b) => cardById(a.c.id).cost - cardById(b.c.id).cost);
  const cards = sorted.map(({ c, i }) => {
    const canPick = (mode === 'smith' && !c.up && cardById(c.id).rarity !== 'Status') || mode === 'remove';
    return cardHTML(c, { cls: canPick ? '' : 'unplayableCard', attrs: canPick ? `data-act="overlayPick" data-i="${i}"` : '' });
  }).join('');
  return `<div id="overlay" class="open"><div class="panel">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <div style="font-size:34px;font-weight:900">${head}</div>
      <button class="btn teal" data-act="closeOverlay">Close [Esc]</button></div>
    <div class="deckGrid">${cards}</div></div></div>`;
}
function render() {
  const screens = { title: titleHTML, map: mapHTML, combat: combatHTML, reward: rewardHTML,
                    shop: shopHTML, rest: restHTML, event: eventHTML, treasure: treasureHTML, end: endHTML };
  $stage.innerHTML = backdropSVG() + `<div id="ui">${topBarHTML()}${screens[S.screen]()}${overlayHTML()}
    ${S.banner ? `<div class="banner">${esc(S.banner)}</div>` : ''}</div>`;
  $stage.querySelectorAll('[data-act]').forEach(el => {
    el.addEventListener('click', ev => { ev.stopPropagation(); handle(el.dataset.act, el.dataset); });
  });
}

// ---------- actions ----------
function handle(act, d) {
  if (act === 'start') {
    const v = parseInt(document.getElementById('seedInput')?.value, 10);
    newRun(Number.isFinite(v) ? v : S.seed);
    S.screen = 'map'; sfx.win(); render();
  }
  else if (act === 'newRun') { newRun(ri(1, 99999)); S.screen = 'title'; render(); }
  else if (act === 'node') enterNode(d.id);
  else if (act === 'card') playCard(+d.i);
  else if (act === 'foe') {
    const c = S.combat; if (!c) return;
    const idx = c.foes.findIndex(f => f.name === d.name && !f.dead);
    if (idx < 0) return;
    c.target = idx;
    if (c.selected >= 0) playCard(c.selected, idx); else render();
  }
  else if (act === 'endTurn') endTurn();
  else if (act === 'potion') usePotion(+d.i);
  else if (act === 'deck') { S.overlay = true; S.overlayMode = 'view'; render(); }
  else if (act === 'closeOverlay') { S.overlay = false; S.overlayMode = null; render(); }
  else if (act === 'overlayPick') {
    const i = +d.i;
    if (S.overlayMode === 'smith') { S.deck[i].up = true; S.overlay = false; toMap(); }
    else if (S.overlayMode === 'remove') {
      S.deck.splice(i, 1); S.overlay = false;
      if (S.screen === 'shop' && S.shop) { S.gold -= S.shop.removePrice; S.shop.removed = true; render(); }
      else toMap();
    }
  }
  else if (act === 'draft') { S.deck.push({ id: d.id, up: false }); sfx.card(); toMap(); }
  else if (act === 'skipDraft') toMap();
  else if (act === 'leave') toMap();
  else if (act === 'buyCard') {
    const it = S.shop.cards[+d.i];
    if (it && S.gold >= it.price) { S.gold -= it.price; S.deck.push({ id: it.id, up: false }); S.shop.cards[+d.i] = null; sfx.gold(); }
    render();
  }
  else if (act === 'buyRelic') {
    if (S.shop.relic && S.gold >= S.shop.relicPrice) { S.gold -= S.shop.relicPrice; gainRelic(S.shop.relic); S.shop.relic = null; sfx.gold(); }
    render();
  }
  else if (act === 'buyPotion') {
    if (S.shop.potion && S.gold >= S.shop.potionPrice && S.potions.length < 3) {
      S.gold -= S.shop.potionPrice; S.potions.push(S.shop.potion); S.shop.potion = null; sfx.gold();
    }
    render();
  }
  else if (act === 'removeCard') { S.overlay = true; S.overlayMode = 'remove'; render(); }
  else if (act === 'restHeal') { healHero(Math.round(S.maxhp * 0.3)); sfx.heal(); toMap(); }
  else if (act === 'restSmith') { S.overlay = true; S.overlayMode = 'smith'; render(); }
  else if (act === 'eventChoice') {
    const fx = S.event.choices[+d.i].fx;
    if (fx === 'relicForGold' && S.gold >= 40) { S.gold -= 40; const r = randomRelic(); if (r) gainRelic(r); }
    else if (fx === 'heal18') healHero(18);
    else if (fx === 'upgradeRandom') { const pool = S.deck.filter(c => !c.up); if (pool.length) pick(pool).up = true; }
    else if (fx === 'goldBarnacle') { S.gold += 60; S.deck.push({ id: 'barnacle', up: false }); }
    else if (fx === 'rareCard') S.deck.push({ id: pick(CARDS.filter(c => c.rarity === 'Rare')).id, up: false });
    else if (fx === 'healGold') { healHero(12); S.gold += 20; }
    else if (fx === 'potionForGold' && S.gold >= 25 && S.potions.length < 3) { S.gold -= 25; S.potions.push(pick(POTIONS).id); }
    else if (fx === 'removeForGold' && S.gold >= 30) { S.gold -= 30; S.overlay = true; S.overlayMode = 'remove'; S.event = null; render(); return; }
    else if (fx === 'relicForHp') { S.hp = Math.max(1, S.hp - 8); const r = randomRelic(); if (r) gainRelic(r); }
    else if (fx === 'heal25') healHero(25);
    sfx.heal(); toMap();
  }
}
document.addEventListener('keydown', e => {
  if (!S) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') {
    if (S.overlay) { S.overlay = false; render(); }
    else if (S.combat) { S.combat.selected = -1; render(); }
    return;
  }
  if (k === 'd' && S.screen !== 'title') { S.overlay = !S.overlay; S.overlayMode = 'view'; render(); return; }
  if (S.screen === 'combat' && S.combat) {
    const c = S.combat;
    if (/^[1-9]$/.test(k)) {
      const i = +k - 1;
      if (c.hand[i]) { if (c.selected === i) playCard(i, c.target); else playCard(i); }
    } else if (k === 'arrowleft' || k === 'arrowright') {
      const alive = c.foes.map((f, i) => f.dead ? -1 : i).filter(i => i >= 0);
      const pos = alive.indexOf(c.target);
      c.target = alive[(pos + (k === 'arrowright' ? 1 : alive.length - 1)) % alive.length];
      S.log = `Targeting ${c.foes[c.target].name}. Press the card number again to strike.`;
      render();
    } else if (k === 'e' || k === ' ') { e.preventDefault(); endTurn(); }
  } else if (S.screen === 'reward' && /^[1-9]$/.test(k)) {
    const id = S.reward.choices[+k - 1];
    if (id) handle('draft', { id });
  } else if (S.screen === 'title' && (k === 'enter' || k === ' ')) handle('start', {});
});

// ---------- deterministic screenshot scenes (?shot=...&seed=7) ----------
function shotScene(name, seed) {
  newRun(seed);
  S.relics = ['suncoin', 'brinevial', 'bloomseed', 'coralshield'];
  S.potions = ['healp', 'brinep'];
  if (name === 'combat') {
    S.floor = 5; S.hp = 61; S.gold = 187;
    S.deck = [...STARTER_DECK, 'scythe', 'thorns2', 'sprout', 'veil', 'crack', 'current'].map(id => ({ id, up: id === 'scythe' }));
    startCombat('battle');
    const c = S.combat;
    const mk = (id, hp, extra) => Object.assign({
      id, name: foeById(id).name, art: foeById(id).art, hp, maxhp: foeById(id).hp, block: 0, brine: 0,
      weak: 0, vuln: 0, str: 0, thorns: 0, dead: false, boss: false, elite: false, phase: 1, moveIdx: 0 }, extra);
    c.foes = [mk('kelpbrute', 31, { brine: 4, moveIdx: 0 }), mk('glassjelly', 24, { moveIdx: 0 }), mk('rustcrab', 40, { block: 12, vuln: 2, moveIdx: 0 })];
    c.turn = 3; c.energy = 3; c.heroBlock = 8; c.bloom = 2; c.str = 0; c.thorns = 0;
    c.hand = [{ id: 'scythe', up: true }, { id: 'splash', up: false }, { id: 'guard', up: false }, { id: 'thorns2', up: false }, { id: 'sprout', up: false }];
    c.drawPile = Array(7).fill({ id: 'jab', up: false });
    c.discard = Array(4).fill({ id: 'guard', up: false });
    c.exhaust = [{ id: 'snack', up: false }];
    c.selected = 0; c.target = 0;
    c.floats = [{ who: 'Kelp Brute', text: '-14', cls: '', static: true }];
    S.log = 'Kelp Brute intends to attack for 10 — block, melt it with Brine, or burst it down!';
  } else if (name === 'map') {
    S.floor = 5; S.hp = 61; S.gold = 187;
    S.deck = Array(16).fill(0).map((_, i) => ({ id: STARTER_DECK[i % 10], up: false }));
    // walk a plausible path so done/current/reachable states all show
    let cur = S.map[0][1];
    for (let f = 0; f < 4; f++) { S.visited.add(cur.id); cur = nodeById(cur.edges[0]); }
    S.cur = cur.id; S.floor = cur.floor; S.visited.add(cur.id);
    S.screen = 'map';
  } else if (name === 'reward') {
    S.floor = 5; S.hp = 54; S.gold = 214;
    S.deck = Array(15).fill(0).map((_, i) => ({ id: STARTER_DECK[i % 10], up: false }));
    S.reward = { gold: 27, potion: 'energyp', choices: ['scythe', 'tsunami', 'garden'], elite: false };
    S.screen = 'reward';
  } else if (name === 'boss') {
    S.floor = 12; S.hp = 38; S.gold = 263;
    S.deck = Array(22).fill(0).map((_, i) => ({ id: STARTER_DECK[i % 10], up: i % 5 === 0 }));
    startCombat('boss');
    const c = S.combat;
    const queen = c.foes[0];
    queen.hp = 84; queen.phase = 2; queen.str = 3; queen.block = 15; queen.brine = 6; queen.moveIdx = 0;
    const jellyBase = foeById('glassjelly');
    c.foes.push({ id: 'glassjelly', name: jellyBase.name, art: jellyBase.art, hp: 39, maxhp: 39, block: 0, brine: 0,
                  weak: 0, vuln: 1, str: 0, thorns: 0, moveIdx: 0, phase: 1, dead: false, boss: false, elite: false });
    c.turn = 6; c.energy = 3; c.heroBlock = 12; c.bloom = 4; c.str = 2;
    c.hand = [{ id: 'bloomnova', up: true }, { id: 'aegis', up: false }, { id: 'execution', up: false }, { id: 'dart', up: false }, { id: 'surge', up: false }];
    c.drawPile = Array(9).fill({ id: 'jab', up: false });
    c.discard = Array(6).fill({ id: 'guard', up: false });
    c.exhaust = Array(2).fill({ id: 'snack', up: false });
    c.selected = 0; c.target = 0;
    S.banner = 'PHASE 2 — THE QUEEN UNLEASHED!';
    S.log = 'Phase 2: she attacks twice for 15 — your Bloom Nova is ready. Finish her!';
  }
  render();
}

// ---------- boot ----------
const seedParam = parseInt(params.get('seed'), 10);
const bootSeed = Number.isFinite(seedParam) ? seedParam : 7;
if (params.get('shot')) shotScene(params.get('shot'), bootSeed);
else { newRun(bootSeed); render(); }
