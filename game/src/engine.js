// The rules of Cinderveil: run state, turn-based combat with telegraphed
// intents, and everything a room can do to you. The UI only renders this
// state and forwards clicks; every number lives here.
import { CARDS, STARTER_DECK, rollRewardCards, cardPrice } from './cards.js';
import { ENEMIES, ENCOUNTERS, ELITES, RELICS, POTIONS, buildMap } from './world.js';
import { makeRng, shuffle, pick, randInt } from './rng.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen: 'title',
    hp: 72, maxHp: 72, gold: 99,
    deck: [...STARTER_DECK],
    relics: ['emberheart'],
    potions: ['fire', null, null],
    map: buildMap(rng), floor: -1, node: null,
    combat: null, reward: null, shop: null, event: null,
    log: [], kills: 0, cardsPlayed: 0,
  };
}

export function actOf(floor) { return floor < 5 ? 1 : floor < 10 ? 2 : 3; }
export function hasRelic(run, id) { return run.relics.includes(id); }

function say(run, line) {
  run.log.push(line);
  if (run.log.length > 6) run.log.shift();
}

// ---------- combat ----------
export function startCombat(run, kind) {
  const act = actOf(run.floor);
  const group = kind === 'boss' ? ['warden']
    : kind === 'elite' ? pick(run.rng, ELITES)
    : pick(run.rng, ENCOUNTERS[act]);
  const foes = group.map((id) => {
    const def = ENEMIES[id];
    const hp = randInt(run.rng, def.hp[0], def.hp[1]) + (def.boss ? 0 : (act - 1) * 3);
    return { id, ...def, hp, maxHp: hp, block: 0, str: 0,
             poison: 0, weak: 0, vuln: 0, moveIdx: 0 };
  });
  run.combat = {
    kind, foes, turn: 0, energy: 0,
    maxEnergy: 3 + (hasRelic(run, 'crown') ? 1 : 0),
    drawPile: shuffle(run.rng, run.deck), hand: [], discard: [], exhaust: [],
    block: hasRelic(run, 'ironbark') ? 8 : 0,
    str: hasRelic(run, 'warbanner') ? 1 : 0,
    powers: [], selected: -1, over: false,
  };
  run.log = [];
  say(run, kind === 'boss' ? 'The Veil Warden opens its eye.'
    : kind === 'elite' ? 'An elite bars the way!' : 'Enemies approach!');
  run.screen = 'combat';
  startTurn(run, true);
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = shuffle(run.rng, c.discard);
      c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function startTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.energy = c.maxEnergy;
  if (!first) c.block = 0;
  for (const power of c.powers) {
    if (power === 'phoenix') { heal(run, 2); c.block += 3; say(run, 'Phoenix Heart mends you.'); }
    if (power === 'inferno') for (const foe of living(run)) hurtFoe(run, foe, 4, true);
    if (power === 'bloodpact') { run.hp = Math.max(1, run.hp - 1); }
  }
  const extra = (first && hasRelic(run, 'scholar') ? 1 : 0) +
                (c.powers.includes('bloodpact') ? 1 : 0);
  drawCards(run, 5 + extra);
  checkCombatEnd(run);
}

export function living(run) { return run.combat.foes.filter((f) => f.hp > 0); }

function heal(run, n) { run.hp = Math.min(run.maxHp, run.hp + n); }

function hurtFoe(run, foe, raw, ignoreVuln = false) {
  let dmg = raw;
  if (!ignoreVuln && foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  foe.hp -= dmg - blocked;
  if (foe.hp <= 0 && !foe.counted) { foe.counted = true; run.kills++; }
  return dmg - blocked;
}

function hurtHero(run, raw) {
  const c = run.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  run.hp -= raw - blocked;
  return raw - blocked;
}

export function needsTarget(cardId) {
  const card = CARDS[cardId];
  return !card.all && (card.dmg || card.poison || card.weak || card.vulnerable);
}

export function playCard(run, handIdx, foeIdx = -1) {
  const c = run.combat;
  const cardId = c.hand[handIdx];
  if (!cardId || c.over) return false;
  const card = CARDS[cardId];
  if (card.cost > c.energy) return false;
  const targets = card.all ? living(run)
    : needsTarget(cardId) ? [c.foes[foeIdx]].filter((f) => f && f.hp > 0)
    : [];
  if (needsTarget(cardId) && !card.all && !targets.length) return false;

  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  c.selected = -1;
  run.cardsPlayed++;

  if (card.power) { c.powers.push(card.power); say(run, `${card.name} awakens.`); }
  if (card.block) c.block += card.block;
  if (card.strength) c.str += card.strength;
  if (card.energy) c.energy += card.energy;
  if (card.heal) heal(run, card.heal);
  if (card.selfDmg) run.hp -= card.selfDmg;

  let killed = false;
  for (const foe of targets) {
    if (card.poison) foe.poison += card.poison;
    if (card.weak) foe.weak += card.weak;
    if (card.vulnerable) foe.vuln += card.vulnerable;
    if (card.dmg) {
      const hits = card.hits || 1;
      for (let h = 0; h < hits && foe.hp > 0; h++) {
        hurtFoe(run, foe, card.dmg + c.str);
      }
      say(run, `${card.name} hits ${foe.name}.`);
      if (foe.hp <= 0) killed = true;
    }
  }
  if (killed && card.killEnergy) { c.energy += card.killEnergy; say(run, 'Executioner feeds your fire.'); }
  if (card.draw) drawCards(run, card.draw);

  if (card.exhaust || card.type === 'power') c.exhaust.push(cardId);
  else c.discard.push(cardId);

  if (run.hp <= 0) { run.hp = 0; run.screen = 'defeat'; return true; }
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  c.selected = -1;
  if (c.powers.includes('fortress')) c.block += 6;

  for (const foe of living(run)) {
    // poison ticks before the foe acts, then fades by one
    if (foe.poison > 0) {
      const tick = foe.poison + (c.powers.includes('venomlord') ? 2 : 0);
      foe.hp -= tick;
      foe.poison--;
      say(run, `Poison burns ${foe.name} for ${tick}.`);
      if (foe.hp <= 0) { if (!foe.counted) { foe.counted = true; run.kills++; } continue; }
    }
    foe.block = 0;
    const move = foe.moves[foe.moveIdx % foe.moves.length];
    foe.moveIdx++;
    if (move.kind === 'atk') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = move.dmg + foe.str;
        if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
        const dealt = hurtHero(run, dmg);
        if (hasRelic(run, 'thornmail') && dealt > 0) foe.hp -= 3;
        say(run, `${foe.name} strikes for ${dmg}.`);
        if (run.hp <= 0) { run.hp = 0; run.screen = 'defeat'; return; }
      }
    } else if (move.kind === 'def') {
      foe.block += move.block;
      say(run, `${foe.name} braces behind ${move.block} Block.`);
    } else if (move.kind === 'buf') {
      foe.str += move.str;
      say(run, `${foe.name} grows stronger (+${move.str} Strength).`);
    } else if (move.kind === 'debuf') {
      if (move.weak) { c.heroWeak = (c.heroWeak || 0) + move.weak; }
      if (move.vuln) { c.heroVuln = (c.heroVuln || 0) + move.vuln; }
      say(run, `${foe.name} weaves a curse over you.`);
    }
    if (foe.weak > 0) foe.weak--;
    if (foe.vuln > 0) foe.vuln--;
  }
  if (checkCombatEnd(run)) return;
  startTurn(run);
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || living(run).length) return false;
  c.over = true;
  if (c.kind === 'boss') { run.screen = 'victory'; return true; }
  if (hasRelic(run, 'emberheart')) heal(run, 4);
  const base = c.kind === 'elite' ? randInt(run.rng, 55, 80) : randInt(run.rng, 18, 34);
  const gold = Math.round(base * (hasRelic(run, 'luckycoin') ? 1.25 : 1));
  run.gold += gold;
  const relicPool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  run.reward = {
    gold,
    cards: rollRewardCards(run.rng, 3, c.kind === 'elite' ? 0.18 : 0),
    relic: c.kind === 'elite' && relicPool.length ? pick(run.rng, relicPool) : null,
    potion: run.rng() < 0.4 ? pick(run.rng, Object.keys(POTIONS)) : null,
  };
  run.screen = 'reward';
  return true;
}

export function usePotion(run, slot) {
  const id = run.potions[slot];
  if (!id || run.screen !== 'combat' || run.combat.over) return;
  run.potions[slot] = null;
  const c = run.combat;
  const foe = living(run)[0];
  if (id === 'fire' && foe) hurtFoe(run, foe, 20, true);
  if (id === 'poison' && foe) foe.poison += 10;
  if (id === 'block') c.block += 14;
  if (id === 'energy') c.energy += 2;
  if (id === 'heal') heal(run, 16);
  if (hasRelic(run, 'vial')) heal(run, 8);
  say(run, `You quaff the ${POTIONS[id].name}.`);
  checkCombatEnd(run);
}

// ---------- rooms ----------
export function enterNode(run, node) {
  run.floor = node.floor;
  run.node = node;
  node.done = true;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind);
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'shop') {
    const cards = rollRewardCards(run.rng, 4, 0.05);
    run.shop = {
      cards: cards.map((id) => ({ id, price: cardPrice(id), sold: false })),
      potion: { id: pick(run.rng, Object.keys(POTIONS)), price: 45, sold: false },
      removePrice: 75, removed: false,
    };
    run.screen = 'shop';
  } else if (node.kind === 'treasure') {
    const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
    run.reward = { gold: 60, cards: [], relic: pool.length ? pick(run.rng, pool) : null, potion: null };
    run.gold += 60;
    run.screen = 'reward';
  } else {
    run.event = rollEvent(run);
    run.screen = 'event';
  }
}

const EVENTS = [
  { art: '⛲', title: 'The Ember Fountain',
    text: 'Warm water steams in a cracked basin. It smells of cinnamon and old victories.',
    choices: [
      { label: 'Drink deep — heal 18 HP', apply: (run) => heal(run, 18) },
      { label: 'Fill a vial — gain a random potion', apply: (run) => gainPotion(run) },
      { label: 'Leave it be', apply: () => {} },
    ] },
  { art: '🗿', title: 'The Weeping Statue',
    text: 'A stone knight weeps molten gold. Its sword arm trembles, waiting for an offering.',
    choices: [
      { label: 'Offer 40 gold — gain a relic', cost: 40, apply: (run) => gainRelic(run) },
      { label: 'Pry out a gem — gain 70 gold, lose 6 HP',
        apply: (run) => { run.gold += 70; run.hp = Math.max(1, run.hp - 6); } },
      { label: 'Walk away', apply: () => {} },
    ] },
  { art: '📚', title: 'The Ash Library',
    text: 'Burned books whisper their last pages. One technique survives, if you dare to learn it.',
    choices: [
      { label: 'Study — add a rare card to your deck',
        apply: (run) => run.deck.push(rollRewardCards(run.rng, 1, 1)[0]) },
      { label: 'Burn the rest — gain 50 gold', apply: (run) => { run.gold += 50; } },
      { label: 'Leave the whispers', apply: () => {} },
    ] },
];

function rollEvent(run) { return pick(run.rng, EVENTS); }
export function gainPotion(run) {
  const slot = run.potions.indexOf(null);
  if (slot >= 0) run.potions[slot] = pick(run.rng, Object.keys(POTIONS));
}
export function gainRelic(run) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (pool.length) run.relics.push(pick(run.rng, pool));
}
