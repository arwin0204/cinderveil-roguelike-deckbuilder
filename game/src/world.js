// The Hollow Deep: its creatures, treasures and the branching map of
// rooms a run climbs. Enemy moves are a fixed intent cycle, telegraphed
// above each foe so every turn is a decision, never a guess.
export const ENEMIES = {
  slime:   { name: 'Cinder Slime', art: '🟠', hp: [28, 34],
             moves: [{ kind: 'atk', dmg: 7 }, { kind: 'atk', dmg: 7 }, { kind: 'buf', str: 2 }] },
  cultist: { name: 'Veil Cultist', art: '🧙', hp: [34, 40],
             moves: [{ kind: 'buf', str: 3 }, { kind: 'atk', dmg: 8 }, { kind: 'atk', dmg: 8 }] },
  bat:     { name: 'Gloom Bat', art: '🦇', hp: [22, 27],
             moves: [{ kind: 'atk', dmg: 5, hits: 2 }, { kind: 'def', block: 8 }, { kind: 'atk', dmg: 9 }] },
  imp:     { name: 'Spark Imp', art: '👺', hp: [26, 32],
             moves: [{ kind: 'atk', dmg: 10 }, { kind: 'debuf', weak: 1 }, { kind: 'atk', dmg: 6, hits: 2 }] },
  golem:   { name: 'Ash Golem', art: '🗿', hp: [52, 60],
             moves: [{ kind: 'def', block: 12 }, { kind: 'atk', dmg: 13 }, { kind: 'atk', dmg: 9 }, { kind: 'buf', str: 2 }] },
  wraith:  { name: 'Hollow Wraith', art: '👻', hp: [38, 44],
             moves: [{ kind: 'debuf', vuln: 2 }, { kind: 'atk', dmg: 11 }, { kind: 'atk', dmg: 7, hits: 2 }] },
  spider:  { name: 'Widow of the Deep', art: '🕷️', hp: [44, 50],
             moves: [{ kind: 'atk', dmg: 8 }, { kind: 'debuf', weak: 2 }, { kind: 'atk', dmg: 12 }] },
  // elites guard the best loot
  knight:  { name: 'Cinder Knight', art: '♞', hp: [78, 86], elite: true,
             moves: [{ kind: 'atk', dmg: 12 }, { kind: 'def', block: 14 }, { kind: 'atk', dmg: 8, hits: 2 }, { kind: 'buf', str: 2 }] },
  hydra:   { name: 'Three-Maw Hydra', art: '🐉', hp: [88, 96], elite: true,
             moves: [{ kind: 'atk', dmg: 6, hits: 3 }, { kind: 'buf', str: 2 }, { kind: 'atk', dmg: 16 }] },
  // the run ends here, one way or the other
  warden:  { name: 'THE VEIL WARDEN', art: '👁️', hp: [156, 156], boss: true,
             moves: [{ kind: 'atk', dmg: 14 }, { kind: 'debuf', vuln: 2, weak: 1 },
                     { kind: 'atk', dmg: 9, hits: 2 }, { kind: 'def', block: 18 },
                     { kind: 'buf', str: 3 }, { kind: 'atk', dmg: 22 }] },
};

export const ENCOUNTERS = {
  1: [['slime'], ['cultist'], ['bat', 'bat'], ['imp']],
  2: [['slime', 'imp'], ['cultist', 'bat'], ['golem'], ['wraith'], ['spider']],
  3: [['golem', 'imp'], ['wraith', 'cultist'], ['spider', 'bat'], ['golem', 'wraith']],
};
export const ELITES = [['knight'], ['hydra']];

export const RELICS = {
  emberheart: { name: 'Ember Heart', art: '❤️‍🔥', text: 'Heal 4 HP after every fight.' },
  warbanner:  { name: 'War Banner', art: '🚩', text: 'Start each fight with 1 Strength.' },
  ironbark:   { name: 'Ironbark Charm', art: '🪵', text: 'Start each fight with 8 Block.' },
  luckycoin:  { name: 'Lucky Coin', art: '🪙', text: 'Gain 25% more gold.' },
  vial:       { name: 'Bottomless Vial', art: '⚗️', text: 'Potions also heal 8 HP.' },
  scholar:    { name: "Scholar's Lens", art: '🔍', text: 'Draw 1 extra card on turn 1.' },
  thornmail:  { name: 'Thornmail', art: '🌵', text: 'Attackers take 3 damage.' },
  crown:      { name: 'Crown of Cinders', art: '👑', text: '+1 Energy every turn.' },
};

export const POTIONS = {
  fire:    { name: 'Fire Potion', art: '🧨', text: 'Deal 20 damage to a random enemy.' },
  block:   { name: 'Stone Potion', art: '🪨', text: 'Gain 14 Block.' },
  energy:  { name: 'Spark Potion', art: '🔋', text: 'Gain 2 Energy.' },
  heal:    { name: 'Dawn Potion', art: '🌞', text: 'Heal 16 HP.' },
  poison:  { name: 'Venom Potion', art: '🧪', text: 'Apply 10 Poison to a random enemy.' },
};

// A run is 15 floors: three acts of branching rooms, a campfire before
// the boss, and the Warden waiting at the top. Node kinds: battle,
// elite, rest, shop, event, treasure, boss.
export function buildMap(rng) {
  const rows = [];
  const width = [2, 3, 3, 2, 3, 3, 2, 3, 3, 2, 3, 3, 2, 1, 1];
  for (let floor = 0; floor < 15; floor++) {
    const row = [];
    for (let i = 0; i < width[floor]; i++) {
      let kind = 'battle';
      if (floor === 14) kind = 'boss';
      else if (floor === 13) kind = 'rest';
      else if (floor === 7) kind = 'treasure';
      else if (floor > 0) {
        const roll = rng();
        if (floor >= 4 && roll < 0.16) kind = 'elite';
        else if (roll < 0.30) kind = 'rest';
        else if (roll < 0.44) kind = 'shop';
        else if (roll < 0.62) kind = 'event';
      }
      row.push({ floor, i, kind, next: [], done: false });
    }
    rows.push(row);
  }
  // Link every room upward to its nearest neighbours on the next floor,
  // then make sure every room above has at least one way in.
  for (let floor = 0; floor < 14; floor++) {
    const here = rows[floor], above = rows[floor + 1];
    for (const node of here) {
      const span = (node.i + 0.5) / here.length;
      const sorted = [...above].sort((a, b) =>
        Math.abs((a.i + 0.5) / above.length - span) - Math.abs((b.i + 0.5) / above.length - span));
      node.next = [sorted[0].i];
      if (above.length > 1 && rng() < 0.55) node.next.push(sorted[1].i);
      node.next = [...new Set(node.next)].sort((a, b) => a - b);
    }
    for (const up of above) {
      if (!here.some((node) => node.next.includes(up.i))) {
        const nearest = [...here].sort((a, b) =>
          Math.abs((a.i + 0.5) / here.length - (up.i + 0.5) / above.length) -
          Math.abs((b.i + 0.5) / here.length - (up.i + 0.5) / above.length))[0];
        nearest.next = [...new Set([...nearest.next, up.i])].sort((a, b) => a - b);
      }
    }
  }
  return rows;
}

export const NODE_ART = {
  battle: '⚔️', elite: '💀', rest: '🔥', shop: '🛒',
  event: '❓', treasure: '🎁', boss: '👁️',
};
export const NODE_LABEL = {
  battle: 'Battle', elite: 'Elite', rest: 'Campfire', shop: 'Shop',
  event: 'Mystery', treasure: 'Treasure', boss: 'THE VEIL WARDEN',
};
