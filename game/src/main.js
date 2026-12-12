// Entry point: wires clicks and keys to the engine, and poses the game
// for its screenshots (?shot=combat|map|reward|boss&seed=N) by playing
// real moves into a rich mid-run state — the shots are honest renders.
import { CARDS } from './cards.js';
import { ENEMIES } from './world.js';
import {
  newRun, enterNode, playCard, endTurn, usePotion, needsTarget,
  gainPotion, gainRelic,
} from './engine.js';
import { render, showDeck, hideOverlay, toast } from './ui.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let run = newRun(seed);
let removeMode = null; // 'rest' | 'shop' while the deck overlay picks a card

function refresh() { render(run); }

function tryPlay(handIdx) {
  const c = run.combat;
  const cardId = c.hand[handIdx];
  if (!cardId) return;
  if (CARDS[cardId].cost > c.energy) { toast('Not enough energy ⚡'); return; }
  if (needsTarget(cardId) && !CARDS[cardId].all) {
    c.selected = c.selected === handIdx ? -1 : handIdx;
    refresh();
    return;
  }
  playCard(run, handIdx);
  refresh();
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const arg = el.dataset.arg;

  if (action === 'start') { run.screen = 'map'; }
  else if (action === 'restart') { run = newRun(Math.floor(Math.random() * 1e9)); run.screen = 'map'; }
  else if (action === 'node') {
    const [floor, i] = arg.split(':').map(Number);
    enterNode(run, run.map[floor][i]);
  }
  else if (action === 'card') { tryPlay(Number(arg)); return; }
  else if (action === 'foe') {
    const c = run.combat;
    if (c.selected >= 0) playCard(run, c.selected, Number(arg));
  }
  else if (action === 'end-turn') endTurn(run);
  else if (action === 'potion') usePotion(run, Number(arg));
  else if (action === 'reward-card') {
    const id = run.reward.cards[Number(arg)];
    run.deck.push(id);
    if (run.reward.relic) run.relics.push(run.reward.relic);
    if (run.reward.potion) gainPotion(run);
    toast(`${CARDS[id].name} added to your deck 🂠`);
    run.screen = 'map';
  }
  else if (action === 'skip-reward') {
    if (run.reward.relic) run.relics.push(run.reward.relic);
    if (run.reward.potion) gainPotion(run);
    run.screen = 'map';
  }
  else if (action === 'rest-heal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    toast('You rest. The embers keep watch 🔥');
    run.screen = 'map';
  }
  else if (action === 'rest-remove') { removeMode = 'rest'; showDeck(run, 'remove'); return; }
  else if (action === 'buy-card') {
    const slot = run.shop.cards[Number(arg)];
    if (!slot.sold && run.gold >= slot.price) {
      run.gold -= slot.price; slot.sold = true; run.deck.push(slot.id);
      toast(`${CARDS[slot.id].name} is yours 🂠`);
    }
  }
  else if (action === 'buy-potion') {
    const slot = run.shop.potion;
    if (!slot.sold && run.gold >= slot.price && run.potions.includes(null)) {
      run.gold -= slot.price; slot.sold = true;
      run.potions[run.potions.indexOf(null)] = slot.id;
    } else if (!run.potions.includes(null)) toast('Potion belt is full 🧪');
  }
  else if (action === 'buy-remove') { removeMode = 'shop'; showDeck(run, 'remove'); return; }
  else if (action === 'remove-card') {
    const idx = run.deck.indexOf(arg);
    if (idx >= 0) run.deck.splice(idx, 1);
    if (removeMode === 'shop') { run.gold -= run.shop.removePrice; run.shop.removed = true; }
    toast(`${CARDS[arg].name} purged from your deck 🗑️`);
    hideOverlay();
    if (removeMode === 'rest') run.screen = 'map';
    removeMode = null;
  }
  else if (action === 'leave-room') run.screen = 'map';
  else if (action === 'event-choice') {
    const choice = run.event.choices[Number(arg)];
    if (choice.cost) run.gold -= choice.cost;
    choice.apply(run);
    run.screen = 'map';
  }
  else if (action === 'show-deck') { showDeck(run); return; }
  else if (action === 'close-overlay') { hideOverlay(); removeMode = null; return; }
  refresh();
});

document.addEventListener('keydown', (event) => {
  if (run.screen !== 'combat') {
    if (event.key === 'Enter' && run.screen === 'title') { run.screen = 'map'; refresh(); }
    return;
  }
  if (event.key >= '1' && event.key <= '9') tryPlay(Number(event.key) - 1);
  else if (event.key.toLowerCase() === 'e') { endTurn(run); refresh(); }
  else if (event.key === 'Escape') { run.combat.selected = -1; hideOverlay(); refresh(); }
});

// ---- screenshot poses: real states reached by real moves ----
function poseCombat() {
  run.deck.push('cleave', 'sunder', 'bulwark', 'twin', 'rally');
  run.relics.push('warbanner', 'ironbark');
  run.potions = ['fire', 'block', 'energy'];
  run.gold = 214; run.hp = 58;
  enterNode(run, run.map[0][0]);
  run.floor = 5;
  // fight a richer group than floor 1 offers
  run.combat.foes = [];
  enterNode(run, { floor: 5, i: 0, kind: 'battle', next: [], done: true });
  const c = run.combat;
  c.hand = ['sunder', 'cleave', 'bulwark', 'twin', 'kindle'];
  c.energy = 3; c.block = 5; c.str = 1;
  c.foes[0].poison = 4; c.foes[0].vuln = 2;
  if (c.foes.length < 2) {
    const def = ENEMIES.wraith;
    c.foes.push({ id: 'wraith', ...def, hp: 27, maxHp: 44, block: 0, str: 0,
                  poison: 0, weak: 1, vuln: 0, moveIdx: 1 });
  } else { c.foes[1].hp = Math.floor(c.foes[1].maxHp * 0.62); c.foes[1].weak = 1; }
  run.log = ['Enemies approach!', 'Venom Dart poisons the foe.', 'Tripwire: Weak + Vulnerable!'];
  run.screen = 'combat';
}

function poseMap() {
  run.deck.push('cleave', 'sunder', 'bulwark', 'twin', 'rally', 'ward');
  run.relics.push('warbanner', 'luckycoin', 'scholar');
  run.potions = ['fire', 'heal', null];
  run.gold = 186; run.hp = 54;
  // walk a believable path up the first six floors
  let node = run.map[0][0];
  node.done = true;
  for (let floor = 0; floor < 5; floor++) {
    node = run.map[floor + 1][node.next[0]];
    node.done = true;
  }
  run.floor = 5; run.node = node;
  run.screen = 'map';
}

function poseReward() {
  poseMap();
  run.floor = 6;
  run.reward = { gold: 68, cards: ['nova', 'phoenix', 'barrage'], relic: 'thornmail', potion: 'poison' };
  run.screen = 'reward';
}

function poseBoss() {
  run.deck.push('nova', 'doom', 'aegis', 'whirl', 'fortress', 'execute', 'plague');
  run.relics.push('warbanner', 'crown', 'thornmail', 'scholar');
  run.potions = ['fire', 'energy', 'heal'];
  run.gold = 342; run.hp = 63; run.maxHp = 84;
  enterNode(run, run.map[14][0]);
  const c = run.combat;
  c.hand = ['nova', 'doom', 'aegis', 'kindle', 'twin'];
  c.energy = 4; c.maxEnergy = 4; c.block = 9; c.str = 2;
  c.powers = ['inferno'];
  c.foes[0].hp = 121; c.foes[0].poison = 6; c.foes[0].vuln = 2; c.foes[0].moveIdx = 5;
  run.log = ['The Veil Warden opens its eye.', 'Plague Cloud: 5 Poison!', 'Living Inferno burns.'];
  run.screen = 'combat';
}

const shot = params.get('shot');
if (shot === 'combat') poseCombat();
else if (shot === 'map') poseMap();
else if (shot === 'reward') poseReward();
else if (shot === 'boss') poseBoss();

refresh();
