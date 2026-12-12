// The card pool of Cinderveil. Every card is plain data; combat.js reads
// the effect fields (dmg, block, draw, energy, poison, weak, vulnerable,
// strength, heal, hits, all, exhaust, selfDmg) and applies them.
export const CARDS = {
  // ---- starter deck ----
  strike:   { name: 'Ember Strike', type: 'attack', cost: 1, art: '🗡️', rarity: 'starter',
              text: 'Deal <b>6</b> damage.', dmg: 6 },
  guard:    { name: 'Veil Guard', type: 'skill', cost: 1, art: '🛡️', rarity: 'starter',
              text: 'Gain <b>5</b> Block.', block: 5 },
  kindle:   { name: 'Kindle', type: 'skill', cost: 0, art: '🔥', rarity: 'starter',
              text: 'Gain <b>1</b> Energy. Draw <b>1</b> card. Exhaust.', energy: 1, draw: 1, exhaust: true },
  // ---- common attacks ----
  cleave:   { name: 'Cinder Cleave', type: 'attack', cost: 1, art: '🪓', rarity: 'common',
              text: 'Deal <b>8</b> damage to <b>ALL</b> enemies.', dmg: 8, all: true },
  twin:     { name: 'Twin Fangs', type: 'attack', cost: 1, art: '🐍', rarity: 'common',
              text: 'Deal <b>4</b> damage <b>twice</b>.', dmg: 4, hits: 2 },
  venom:    { name: 'Venom Dart', type: 'attack', cost: 1, art: '🎯', rarity: 'common',
              text: 'Deal <b>4</b> damage. Apply <b>3</b> Poison.', dmg: 4, poison: 3 },
  pommel:   { name: 'Pommel Blow', type: 'attack', cost: 1, art: '🔨', rarity: 'common',
              text: 'Deal <b>7</b> damage. Draw <b>1</b> card.', dmg: 7, draw: 1 },
  sunder:   { name: 'Sunder', type: 'attack', cost: 2, art: '⚔️', rarity: 'common',
              text: 'Deal <b>14</b> damage. Apply <b>2</b> Vulnerable.', dmg: 14, vulnerable: 2 },
  reckless: { name: 'Reckless Charge', type: 'attack', cost: 0, art: '🐗', rarity: 'common',
              text: 'Deal <b>9</b> damage. Lose <b>3</b> HP.', dmg: 9, selfDmg: 3 },
  // ---- common skills ----
  bulwark:  { name: 'Bulwark', type: 'skill', cost: 2, art: '🧱', rarity: 'common',
              text: 'Gain <b>13</b> Block.', block: 13 },
  insight:  { name: 'Ashen Insight', type: 'skill', cost: 1, art: '👁️', rarity: 'common',
              text: 'Draw <b>2</b> cards.', draw: 2 },
  trip:     { name: 'Tripwire', type: 'skill', cost: 1, art: '🪤', rarity: 'common',
              text: 'Apply <b>2</b> Weak and <b>2</b> Vulnerable.', weak: 2, vulnerable: 2 },
  cloak:    { name: 'Smoke Cloak', type: 'skill', cost: 1, art: '🌫️', rarity: 'common',
              text: 'Gain <b>7</b> Block. Apply <b>1</b> Weak to ALL.', block: 7, weak: 1, all: true },
  bandage:  { name: 'Field Dressing', type: 'skill', cost: 1, art: '🩹', rarity: 'common',
              text: 'Heal <b>6</b> HP. Exhaust.', heal: 6, exhaust: true },
  toxin:    { name: 'Toxin Flask', type: 'skill', cost: 1, art: '🧪', rarity: 'common',
              text: 'Apply <b>6</b> Poison.', poison: 6 },
  // ---- uncommon ----
  whirl:    { name: 'Ember Whirl', type: 'attack', cost: 2, art: '🌪️', rarity: 'uncommon',
              text: 'Deal <b>6</b> damage to ALL enemies <b>twice</b>.', dmg: 6, hits: 2, all: true },
  execute:  { name: 'Executioner', type: 'attack', cost: 2, art: '🪦', rarity: 'uncommon',
              text: 'Deal <b>18</b> damage. If it kills, gain <b>2</b> Energy.', dmg: 18, killEnergy: 2 },
  leech:    { name: 'Soul Leech', type: 'attack', cost: 1, art: '🦇', rarity: 'uncommon',
              text: 'Deal <b>7</b> damage. Heal <b>3</b> HP.', dmg: 7, heal: 3 },
  barrage:  { name: 'Shard Barrage', type: 'attack', cost: 2, art: '💎', rarity: 'uncommon',
              text: 'Deal <b>3</b> damage <b>4 times</b>.', dmg: 3, hits: 4 },
  aegis:    { name: 'Aegis of Dawn', type: 'skill', cost: 2, art: '🌅', rarity: 'uncommon',
              text: 'Gain <b>10</b> Block and <b>1</b> Strength.', block: 10, strength: 1 },
  surge:    { name: 'Adrenal Surge', type: 'skill', cost: 0, art: '⚡', rarity: 'uncommon',
              text: 'Gain <b>2</b> Energy. Exhaust.', energy: 2, exhaust: true },
  plague:   { name: 'Plague Cloud', type: 'skill', cost: 2, art: '☠️', rarity: 'uncommon',
              text: 'Apply <b>5</b> Poison to <b>ALL</b> enemies.', poison: 5, all: true },
  rally:    { name: 'Rallying Cry', type: 'skill', cost: 1, art: '📯', rarity: 'uncommon',
              text: 'Gain <b>2</b> Strength. Draw <b>1</b> card.', strength: 2, draw: 1 },
  ward:     { name: 'Runic Ward', type: 'skill', cost: 1, art: '🔮', rarity: 'uncommon',
              text: 'Gain <b>9</b> Block. Draw <b>1</b> card.', block: 9, draw: 1 },
  riposte:  { name: 'Ember Riposte', type: 'attack', cost: 1, art: '🤺', rarity: 'uncommon',
              text: 'Gain <b>6</b> Block. Deal <b>8</b> damage.', block: 6, dmg: 8 },
  // ---- rare & powers ----
  nova:     { name: 'Cinder Nova', type: 'attack', cost: 3, art: '☄️', rarity: 'rare',
              text: 'Deal <b>24</b> damage to <b>ALL</b> enemies.', dmg: 24, all: true },
  doom:     { name: 'Doombrand', type: 'attack', cost: 2, art: '🌋', rarity: 'rare',
              text: 'Deal <b>16</b> damage. Apply <b>3</b> Vulnerable and <b>3</b> Weak.',
              dmg: 16, vulnerable: 3, weak: 3 },
  phoenix:  { name: 'Phoenix Heart', type: 'power', cost: 2, art: '🦅', rarity: 'rare',
              text: 'At the start of your turn, heal <b>2</b> HP and gain <b>3</b> Block.',
              power: 'phoenix' },
  inferno:  { name: 'Living Inferno', type: 'power', cost: 2, art: '🌋', rarity: 'rare',
              text: 'At the start of your turn, deal <b>4</b> damage to ALL enemies.',
              power: 'inferno' },
  venomlord:{ name: 'Venom Sovereign', type: 'power', cost: 1, art: '👑', rarity: 'uncommon',
              text: 'Your Poison deals <b>+2</b> damage each tick.', power: 'venomlord' },
  fortress: { name: 'Walking Fortress', type: 'power', cost: 2, art: '🏰', rarity: 'uncommon',
              text: 'At the end of your turn, gain <b>6</b> Block.', power: 'fortress' },
  bloodpact:{ name: 'Blood Pact', type: 'power', cost: 1, art: '🩸', rarity: 'rare',
              text: 'Draw <b>1</b> extra card each turn. Lose <b>1</b> HP each turn.',
              power: 'bloodpact' },
};

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard',
  'kindle', 'venom',
];

const POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// Weighted reward draw: commons often, rares as a treat. `rng` is the
// run's seeded generator so a seed always offers the same choices.
export function rollRewardCards(rng, count = 3, rareBoost = 0) {
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng();
    const want = roll < 0.07 + rareBoost ? 'rare' : roll < 0.42 ? 'uncommon' : 'common';
    const ofRarity = POOL.filter((id) => CARDS[id].rarity === want && !picks.includes(id));
    if (!ofRarity.length) continue;
    picks.push(ofRarity[Math.floor(rng() * ofRarity.length)]);
  }
  return picks;
}

export function cardPrice(id) {
  const rarity = CARDS[id].rarity;
  return rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
}
