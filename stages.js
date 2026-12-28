/* 184 campaign: the 30 matches and their special rules. Data only; std-core.js applies `mod`, campaign.html and the match screen read the texts.
   mod: hp [you, boss] · survive N rounds · limit N rounds · rain n HP to both after each round · armor n less damage to the boss each round ·
        chain (one random suit banned for you every N rounds) · show (one boss card is face up) · wave n (a second opponent with n HP) · wild (random rule each round) · phase {at, hit | chain | drop} */
(function (root) {
const T = {
  short:  { name: 'SHORT DUEL',  text: m => 'A quick duel. Both sides start with ' + m.hp[0] + ' HP.' },
  duel:   { name: 'DUEL',        text: () => 'No special rule. Bring the boss to 0 HP.' },
  limit:  { name: 'TIME LIMIT',  text: m => 'Beat the boss within ' + m.limit + ' rounds, or you lose.' },
  armor:  { name: 'ARMOR',       text: m => 'The boss takes ' + m.armor + ' less damage each round. Go for big rounds.' },
  survive:{ name: 'SURVIVE',     text: m => 'Stay alive for ' + m.survive + ' rounds and you win.' },
  chain:  { name: 'CHAINED',     text: m => (m.chain === 1 ? 'Each round' : 'Every 2nd round') + ', one random suit is locked for you.' },
  wave:   { name: 'TWO WAVES',   text: m => 'Two enemies in a row. The second one has ' + m.wave + ' HP. You do not heal in between.' },
  last:   { name: 'LAST STAND',  text: m => 'You start with only ' + m.hp[0] + ' HP. The boss has ' + m.hp[1] + '.' },
  rain:   { name: 'RED RAIN',    text: m => 'Both sides lose ' + m.rain + ' HP after every round. The rain never takes your last HP.' },
  show:   { name: 'OPEN CARD',   text: m => 'You see 1 boss card each round. The boss has ' + m.hp[1] + ' HP.' },
  wild:   { name: 'WILD RULE',   text: () => 'A random rule every round, the same for both sides.' },
  phase:  { name: 'BOSS FIGHT',  text: m => 'At ' + m.phase.at + ' HP the boss gets angry: ' + (m.phase.hit ? 'its attacks deal +' + m.phase.hit + ' damage each round.' : m.phase.chain ? 'every 2nd round one random suit is locked for you.' : 'you discard 1 random hand card each round.') },
};
const S = (kind, mod) => ({ kind, mod });
const STAGES = {   // HP values tuned by simulation (work target: about 75% / 60% / 50% wins in tier 1 / 2 / 3 with an average deck)
  rock: [
    S('short', { hp: [100, 70] }), S('duel', { hp: [150, 130] }), S('limit', { hp: [150, 55], limit: 9 }), S('armor', { hp: [150, 85], armor: 3 }),
    S('survive', { hp: [80, 150], survive: 8 }), S('chain', { hp: [150, 55], chain: 2 }), S('wave', { hp: [150, 60], wave: 40 }),
    S('last', { hp: [90, 60] }), S('rain', { hp: [150, 115], rain: 8 }), S('phase', { hp: [150, 80], phase: { at: 40, hit: 5 } }) ],
  paper: [
    S('short', { hp: [100, 80] }), S('show', { hp: [100, 170], show: true }), S('chain', { hp: [150, 95], chain: 1 }), S('limit', { hp: [150, 55], limit: 9 }),
    S('armor', { hp: [150, 65], armor: 3 }), S('show', { hp: [120, 170], show: true }), S('survive', { hp: [80, 150], survive: 8 }),
    S('chain', { hp: [150, 60], chain: 2 }), S('last', { hp: [80, 60] }), S('phase', { hp: [150, 80], phase: { at: 40, chain: 2 } }) ],
  scissors: [
    S('short', { hp: [100, 80] }), S('wild', { hp: [150, 140], wild: true }), S('limit', { hp: [150, 55], limit: 9 }), S('wave', { hp: [150, 80], wave: 60 }),
    S('last', { hp: [80, 60] }), S('wild', { hp: [150, 110], wild: true }), S('wave', { hp: [150, 65], wave: 45 }),
    S('rain', { hp: [150, 140], rain: 8 }), S('survive', { hp: [80, 150], survive: 8 }), S('phase', { hp: [150, 85], phase: { at: 45, drop: true } }) ],
};
const WILD = ['RAIN: both sides lose 8 HP after this round', 'LOCKED SUIT: nobody can play %s this round', 'LOCKED SLOT: slot %s is closed for both sides', 'DOUBLE: all damage × 2 this round'];
const START = [0, 4, 7];
/* key "rock-2-3" = boss, tier 1-3, match 1-4 */
function get(key) { const [b, t, m] = key.split('-'), s = STAGES[b] && STAGES[b][START[t - 1] + (+m - 1)]; return s ? { kind: s.kind, mod: s.mod, name: T[s.kind].name, text: T[s.kind].text(s.mod) } : null; }
const api = { STAGES, WILD, get };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Stages184 = api;
})(typeof window !== 'undefined' ? window : globalThis);
