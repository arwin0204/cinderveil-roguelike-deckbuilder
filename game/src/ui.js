// Rendering only: every screen is a pure function of run state, and
// clicks are reported through data-action attributes for main.js.
import { CARDS, cardPrice } from './cards.js';
import { RELICS, POTIONS, NODE_ART, NODE_LABEL } from './world.js';
import { actOf, living, needsTarget } from './engine.js';

const $ = (sel) => document.querySelector(sel);

export function cardHtml(id, opts = {}) {
  const card = CARDS[id];
  const cls = ['card', card.type, card.rarity,
    opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  const style = opts.tilt !== undefined
    ? ` style="transform:rotate(${opts.tilt}deg) translateY(${Math.abs(opts.tilt) * 2.2}px)"` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-arg="${opts.arg}"` : '';
  return `<div class="${cls}"${style}${action} title="${card.name}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${card.name}</div>
    <div class="art">${card.art}</div>
    <div class="ctype">${card.type}</div>
    <div class="ctext">${card.text}</div>
    <div class="rarity">${card.rarity}</div>
  </div>`;
}

function chipsFor(foe) {
  const chips = [];
  if (foe.block) chips.push(`<span class="chip block">🛡️ ${foe.block} Block</span>`);
  if (foe.str) chips.push(`<span class="chip bad">💪 +${foe.str} Strength</span>`);
  if (foe.poison) chips.push(`<span class="chip good">☠️ ${foe.poison} Poison</span>`);
  if (foe.weak) chips.push(`<span class="chip good">🌀 ${foe.weak} Weak</span>`);
  if (foe.vuln) chips.push(`<span class="chip good">🎯 ${foe.vuln} Vulnerable</span>`);
  return chips.join('') || '<span class="chip">—</span>';
}

function intentHtml(foe) {
  if (foe.hp <= 0) return '<span class="intent">💀 slain</span>';
  const move = foe.moves[foe.moveIdx % foe.moves.length];
  if (move.kind === 'atk') {
    let dmg = move.dmg + foe.str;
    if (foe.weak > 0) dmg = Math.floor(dmg * 0.75);
    const hits = move.hits > 1 ? ` ×${move.hits}` : '';
    return `<span class="intent atk">⚔️ intends ${dmg}${hits}</span>`;
  }
  if (move.kind === 'def') return `<span class="intent def">🛡️ intends to guard</span>`;
  if (move.kind === 'buf') return `<span class="intent buf">⬆️ intends to empower</span>`;
  return `<span class="intent buf">🌀 intends to curse</span>`;
}

export function renderTopbar(run) {
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const floor = run.floor < 0 ? 'The threshold' : `Act ${actOf(run.floor)} · Floor ${run.floor + 1}/15`;
  $('#topbar').innerHTML = `
    <div class="logo">CINDERVEIL<small>A ROGUELIKE DECKBUILDER</small></div>
    <div class="stat">❤️ <b>${run.hp}/${run.maxHp}</b>
      <span class="hpbar"><i style="width:${hpPct}%"></i></span></div>
    <div class="stat">🪙 <b>${run.gold}</b> gold</div>
    <div class="stat">🗺️ ${floor}</div>
    <div class="stat"><button class="btn ghost" style="padding:6px 16px;font-size:15px"
      data-action="show-deck">🂠 Deck (${run.deck.length})</button></div>
    <div class="potions">${run.potions.map((id, i) => id
      ? `<div class="potion" data-action="potion" data-arg="${i}" title="${POTIONS[id].name}: ${POTIONS[id].text}">${POTIONS[id].art}</div>`
      : '<div class="potion empty">·</div>').join('')}</div>
    <div class="relics">${run.relics.map((id) =>
      `<div class="relic" title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].art}</div>`).join('')}</div>`;
}

function renderHand(run) {
  const bar = $('#handbar');
  if (run.screen !== 'combat' || !run.combat) { bar.innerHTML = ''; return; }
  const c = run.combat;
  const mid = (c.hand.length - 1) / 2;
  bar.innerHTML = `<div class="handwrap">
    <div class="pile"><div class="stack">🂠</div><div class="n">${c.drawPile.length}</div>
      <div class="lbl">DRAW PILE</div></div>
    <div class="energy"><div class="orb">${c.energy}/${c.maxEnergy}</div>
      <div class="lbl">ENERGY</div></div>
    <div class="hand">${c.hand.map((id, i) => cardHtml(id, {
      tilt: (i - mid) * 4, selected: c.selected === i,
      unplayable: CARDS[id].cost > c.energy, action: 'card', arg: i,
    })).join('')}</div>
    <div class="pile"><div class="stack">🗑️</div><div class="n">${c.discard.length}</div>
      <div class="lbl">DISCARD</div></div>
    <div class="endturn"><button class="btn" data-action="end-turn">End Turn ⏭</button></div>
  </div>`;
}

function combatHtml(run) {
  const c = run.combat;
  const selected = c.selected >= 0 ? c.hand[c.selected] : null;
  const targeting = selected && needsTarget(selected) && !CARDS[selected].all;
  const heroChips = [
    c.block ? `<span class="chip block">🛡️ ${c.block} Block</span>` : '',
    c.str ? `<span class="chip good">💪 +${c.str} Strength</span>` : '',
    ...c.powers.map((p) => `<span class="chip good">✨ ${p}</span>`),
  ].join('') || '<span class="chip">—</span>';
  return `<div class="arena"><div class="floor"></div>
    <div class="combat-log"><b>THE FIGHT</b>${run.log.map((l) => `<div>${l}</div>`).join('')}</div>
    <div class="turn-banner">
      <div class="floor-name">${c.kind === 'boss' ? '👁️ THE VEIL WARDEN' : `Floor ${run.floor + 1} · Turn ${c.turn}`}</div>
      <div class="hint">${targeting ? 'Choose a target 🎯'
        : 'Click a card, then a foe · keys <span class="kbd">1</span>–<span class="kbd">5</span> play, <span class="kbd">E</span> ends turn'}</div>
    </div>
    <div class="hero">
      <div class="sprite">🧝</div>
      <div class="name">THE EMBER KNIGHT</div>
      <div class="bar hero-hp"><i style="width:${Math.max(0, run.hp / run.maxHp * 100)}%"></i>
        <span>${run.hp} / ${run.maxHp} HP</span></div>
      <div class="chips">${heroChips}</div>
    </div>
    <div class="foes">${c.foes.map((foe, i) => `
      <div class="enemy ${foe.boss ? 'boss' : ''} ${foe.hp <= 0 ? 'dead' : ''} ${targeting && foe.hp > 0 ? 'targetable' : ''}"
           ${targeting && foe.hp > 0 ? `data-action="foe" data-arg="${i}"` : ''}>
        ${intentHtml(foe)}
        <div class="sprite">${foe.art}</div>
        <div class="name">${foe.name}</div>
        <div class="bar"><i style="width:${Math.max(0, foe.hp / foe.maxHp * 100)}%"></i>
          <span>${Math.max(0, foe.hp)} / ${foe.maxHp} HP</span></div>
        <div class="chips">${chipsFor(foe)}</div>
      </div>`).join('')}
    </div>
  </div>`;
}

function mapHtml(run) {
  const W = 1060, H = 660, top = 40, rowH = (H - top - 26) / 14;
  const pos = (node) => {
    const row = run.map[node.floor];
    const x = W / 2 + (node.i - (row.length - 1) / 2) * 340;
    const y = H - 34 - node.floor * rowH;
    return [x, y];
  };
  const open = openNodes(run);
  let edges = '', nodes = '';
  for (const row of run.map) for (const node of row) {
    const [x, y] = pos(node);
    for (const nextIdx of node.next) {
      const [nx, ny] = pos(run.map[node.floor + 1][nextIdx]);
      const walked = node.done && run.map[node.floor + 1][nextIdx].done;
      edges += `<line class="map-edge ${walked ? 'walked' : ''}" x1="${x}" y1="${y}" x2="${nx}" y2="${ny}"/>`;
    }
  }
  for (const row of run.map) for (const node of row) {
    const [x, y] = pos(node);
    const isOpen = open.includes(node);
    const isNow = run.node === node;
    const cls = ['map-node', node.done ? 'done' : '', isNow ? 'now' : '',
      isOpen ? 'open' : 'locked'].join(' ');
    const r = node.kind === 'boss' ? 27 : node.kind === 'elite' ? 21 : 19;
    nodes += `<g class="${cls}" ${isOpen ? `data-action="node" data-arg="${node.floor}:${node.i}"` : ''}>
      <circle cx="${x}" cy="${y}" r="${r}"/>
      <text x="${x}" y="${y + 1}" font-size="${node.kind === 'boss' ? 26 : 20}">${NODE_ART[node.kind]}</text>
      ${isOpen || node.kind === 'boss'
        ? `<text x="${x + r + 8}" y="${y + 1}" font-size="16" fill="#f3e9d2" style="text-anchor:start">${NODE_LABEL[node.kind]}</text>` : ''}
    </g>`;
  }
  return `<div class="mapwrap">
    <h2>🗺️ THE HOLLOW DEEP</h2>
    <div class="sub">Choose your path — every room is a gamble. The Warden waits at the top.</div>
    <svg class="map" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
    <div class="legend"><span>⚔️ Battle</span><span>💀 Elite (relic!)</span><span>🔥 Campfire</span>
      <span>🛒 Shop</span><span>❓ Mystery</span><span>🎁 Treasure</span><span>👁️ Boss</span></div>
  </div>`;
}

export function openNodes(run) {
  if (run.floor < 0) return run.map[0];
  if (!run.node || run.floor >= 14) return [];
  return run.node.next.map((i) => run.map[run.floor + 1][i]);
}

function rewardHtml(run) {
  const r = run.reward;
  const extras = [
    r.gold ? `🪙 +${r.gold} gold` : '',
    r.relic ? `${RELICS[r.relic].art} Relic: <b>${RELICS[r.relic].name}</b> — ${RELICS[r.relic].text}` : '',
    r.potion ? `${POTIONS[r.potion].art} Potion: <b>${POTIONS[r.potion].name}</b>` : '',
  ].filter(Boolean).join(' &nbsp;·&nbsp; ');
  return `<div class="center-col">
    <h1 class="title" style="font-size:46px">🏆 VICTORY</h1>
    <div class="subtitle">${extras}</div>
    ${r.cards.length ? `<div class="subtitle">Add one card to your deck (${run.deck.length} cards):</div>
    <div class="choices">${r.cards.map((id, i) =>
      cardHtml(id, { action: 'reward-card', arg: i })).join('')}</div>` : ''}
    <button class="btn ghost" data-action="skip-reward">${r.cards.length ? 'Skip — keep the deck lean' : 'Onward →'}</button>
  </div>`;
}

function restHtml(run) {
  const healAmt = Math.round(run.maxHp * 0.3);
  return `<div class="center-col"><div class="panel" style="text-align:center">
    <div class="big-emoji">🔥</div>
    <h2>The Campfire</h2>
    <p>Embers crackle in the dark. Rest, and mend — or sharpen your deck
       by removing its weakest card forever.</p>
    <div class="choices" style="margin-top:22px">
      <button class="btn" data-action="rest-heal">😴 Rest — heal ${healAmt} HP</button>
      <button class="btn ghost" data-action="rest-remove">🗑️ Purge a card</button>
    </div></div></div>`;
}

function shopHtml(run) {
  const s = run.shop;
  return `<div class="center-col">
    <h1 class="title" style="font-size:42px">🛒 THE ASH MERCHANT</h1>
    <div class="subtitle">“Fine cards, knight. No refunds in the Deep.” &nbsp;·&nbsp; You hold 🪙 ${run.gold}</div>
    <div class="choices">${s.cards.map((slot, i) => `<div>
      ${cardHtml(slot.id, { action: slot.sold ? '' : 'buy-card', arg: i,
                            unplayable: slot.sold || run.gold < slot.price })}
      <div class="price">${slot.sold ? 'SOLD' : `🪙 ${slot.price}`}</div></div>`).join('')}
      <div><div class="card skill" ${s.potion.sold ? '' : 'data-action="buy-potion"'}
             style="${s.potion.sold ? 'filter:grayscale(1);opacity:.5' : ''}">
        <div class="cname">${POTIONS[s.potion.id].name}</div>
        <div class="art">${POTIONS[s.potion.id].art}</div>
        <div class="ctype">potion</div>
        <div class="ctext">${POTIONS[s.potion.id].text}</div>
        <div class="rarity">consumable</div></div>
      <div class="price">${s.potion.sold ? 'SOLD' : `🪙 ${s.potion.price}`}</div></div>
    </div>
    <div class="choices">
      <button class="btn ghost" data-action="buy-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>
        🗑️ Remove a card — 🪙 ${s.removePrice}</button>
      <button class="btn" data-action="leave-room">Leave →</button>
    </div></div>`;
}

function eventHtml(run) {
  const ev = run.event;
  return `<div class="center-col"><div class="panel" style="text-align:center">
    <div class="big-emoji">${ev.art}</div>
    <h2>${ev.title}</h2><p>${ev.text}</p>
    <div class="choices" style="margin-top:24px; flex-direction:column; align-items:center; gap:13px">
      ${ev.choices.map((choice, i) => `<button class="btn ${i ? 'ghost' : ''}"
        data-action="event-choice" data-arg="${i}"
        ${choice.cost && run.gold < choice.cost ? 'disabled' : ''}>${choice.label}</button>`).join('')}
    </div></div></div>`;
}

function titleHtml(run) {
  return `<div class="center-col">
    <div class="big-emoji">🃏</div>
    <h1 class="title">CINDERVEIL</h1>
    <div class="subtitle">A ROGUELIKE DECKBUILDER · FIFTEEN FLOORS · ONE WARDEN</div>
    <div class="panel" style="padding:20px 28px">
      <p>Climb the Hollow Deep with a deck that grows every fight. Read each
      foe's <b>intent</b>, spend your <b>energy</b> wisely, and build a machine
      of poison, block and ember before the Veil Warden opens its eye.</p>
      <div class="howto">
        <div><b>⚔️ FIGHT</b>Click a card, then its target. Block fades each turn; poison does not.</div>
        <div><b>🂠 BUILD</b>Win cards, relics and potions. A lean deck beats a fat one — purge your Strikes.</div>
        <div><b>🗺️ CHOOSE</b>Elites guard relics. Campfires heal. Every path up is a different run.</div>
      </div>
    </div>
    <button class="btn" data-action="start" style="font-size:24px;padding:16px 52px">▶ Begin the climb</button>
    <div class="subtitle" style="font-size:14px">seed ${run.seed} · keyboard &amp; mouse · no two runs alike</div>
  </div>`;
}

function endHtml(run, won) {
  return `<div class="center-col">
    <div class="big-emoji">${won ? '👑' : '💀'}</div>
    <h1 class="title" style="font-size:52px">${won ? 'THE VEIL LIFTS' : 'THE DEEP CLAIMS YOU'}</h1>
    <div class="subtitle">${won
      ? 'The Warden crumbles to ash. Dawn, at last, over the Hollow Deep.'
      : `You fell on floor ${run.floor + 1}. The embers remember your name.`}</div>
    <div class="panel" style="text-align:center">
      <p>🗺️ Floors climbed <b>${run.floor + 1}/15</b> &nbsp;·&nbsp; ⚔️ Foes slain <b>${run.kills}</b>
      &nbsp;·&nbsp; 🂠 Cards played <b>${run.cardsPlayed}</b> &nbsp;·&nbsp; 🃏 Final deck <b>${run.deck.length}</b>
      &nbsp;·&nbsp; ${run.relics.map((id) => RELICS[id].art).join(' ')}</p>
    </div>
    <button class="btn" data-action="restart" style="font-size:22px">↻ New run</button>
  </div>`;
}

export function render(run) {
  renderTopbar(run);
  const stage = $('#stage');
  stage.innerHTML =
    run.screen === 'title' ? titleHtml(run)
    : run.screen === 'map' ? mapHtml(run)
    : run.screen === 'combat' ? combatHtml(run)
    : run.screen === 'reward' ? rewardHtml(run)
    : run.screen === 'rest' ? restHtml(run)
    : run.screen === 'shop' ? shopHtml(run)
    : run.screen === 'event' ? eventHtml(run)
    : run.screen === 'victory' ? endHtml(run, true)
    : run.screen === 'defeat' ? endHtml(run, false)
    : '';
  renderHand(run);
}

export function showDeck(run, pickMode = null) {
  const overlay = $('#overlay');
  const sorted = [...run.deck].sort((a, b) => CARDS[a].cost - CARDS[b].cost);
  overlay.innerHTML = `<div class="panel" style="max-width:1120px">
    <h2 style="text-align:center">${pickMode ? '🗑️ Choose a card to remove forever' : `🂠 Your deck (${run.deck.length})`}</h2>
    <div class="deckgrid">${sorted.map((id) => cardHtml(id, pickMode
      ? { action: 'remove-card', arg: id } : {})).join('')}</div>
    <div style="text-align:center;margin-top:16px">
      <button class="btn ghost" data-action="close-overlay">Close</button></div></div>`;
  overlay.hidden = false;
}

export function hideOverlay() { $('#overlay').hidden = true; }

let toastTimer = null;
export function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}
