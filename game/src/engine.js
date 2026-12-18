// EMBERFALL battle engine: turns, mana lanterns, combat, keywords,
// spell effects, hero powers, and the rival-court AI (skill 1-5).
import { buildDeck, factionById } from './data.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let uid = 1;
export function makeCourtier(card) {
  return { uid: uid++, name: card.name, faction: card.faction, cost: card.cost,
    atk: card.atk, hp: card.hp, maxHp: card.hp, kw: [...card.kw], text: card.text,
    shield: card.kw.includes('shield'), frozen: false, ready: card.kw.includes('swift'),
    summonedTurn: -1 };
}

export function newSide(name, factionId, hp, deck) {
  return { name, faction: factionId, hp, maxHp: hp, mana: 0, maxMana: 0,
    deck, hand: [], board: [], fatigue: 0, powerUsed: false };
}

export function newBattle(opts) {
  const rng = mulberry32(opts.seed ?? 1);
  const player = newSide(opts.playerName || 'You, Keeper of Lanterns', opts.playerFaction, opts.playerHp ?? 30,
    opts.playerDeck || buildDeck(opts.playerFaction, rng));
  const foe = newSide(opts.foeName, opts.foeFaction, opts.foeHp ?? 30,
    opts.foeDeck || buildDeck(opts.foeFaction, rng));
  const state = { rng, player, foe, turn: 0, active: 'player', over: null,
    log: [], stats: { played: 0, damage: 0, kills: 0, turns: 0 }, mode: opts.mode || 'quick' };
  draw(state, player, 4); draw(state, foe, 4);
  startTurn(state, player);
  return state;
}

export function draw(state, side, n) {
  for (let i = 0; i < n; i++) {
    if (!side.deck.length) { side.fatigue++; hurtHero(state, side, side.fatigue); log(state, `${side.name} draws from an empty deck — ${side.fatigue} fatigue.`); continue; }
    if (side.hand.length < 10) side.hand.push(side.deck.pop());
  }
}
export function log(state, msg) { state.log.push(msg); if (state.log.length > 60) state.log.shift(); }
export function other(state, side) { return side === state.player ? state.foe : state.player; }

export function startTurn(state, side) {
  state.active = side === state.player ? 'player' : 'foe';
  if (side === state.player) { state.turn++; state.stats.turns = state.turn; }
  side.maxMana = Math.min(10, side.maxMana + 1);
  side.mana = side.maxMana;
  side.powerUsed = false;
  for (const m of side.board) { m.ready = !m.frozen; m.frozen = false; }
  draw(state, side, 1);
  log(state, `— ${side.name}'s turn (${side.mana} lanterns) —`);
}

export function hurtHero(state, side, dmg) {
  side.hp -= dmg;
  if (side === state.foe) state.stats.damage += dmg;
  if (side.hp <= 0 && !state.over) state.over = side === state.foe ? 'win' : 'loss';
}

function damageCourtier(state, owner, m, dmg, sourceKw = []) {
  if (dmg <= 0) return;
  if (m.shield) { m.shield = false; log(state, `${m.name}'s Shield absorbs the blow.`); }
  else m.hp -= dmg;
  if (sourceKw.includes('frost')) { m.frozen = true; m.ready = false; }
  if (sourceKw.includes('venom') && dmg > 0) m.hp = Math.min(m.hp, 0);
  if (m.hp <= 0) killCourtier(state, owner, m);
}
function killCourtier(state, owner, m) {
  const i = owner.board.indexOf(m); if (i < 0) return;
  owner.board.splice(i, 1);
  if (owner === state.foe) state.stats.kills++;
  log(state, `${m.name} falls.`);
  if (m.kw.includes('ember')) { hurtHero(state, other(state, owner), 1); log(state, `Ember: 1 damage to ${other(state, owner).name}.`); }
}

export function playCard(state, side, handIndex) {
  const card = side.hand[handIndex];
  if (!card || card.cost > side.mana || state.over) return false;
  if (card.type === 'm' && side.board.length >= 7) return false;
  side.hand.splice(handIndex, 1);
  side.mana -= card.cost;
  if (side === state.player) state.stats.played++;
  log(state, `${side.name} plays ${card.name} (${card.cost}).`);
  let summoned = null;
  if (card.type === 'm') {
    summoned = makeCourtier(card);
    summoned.summonedTurn = state.turn;
    side.board.push(summoned);
    if (card.kw.includes('bloom')) { side.hp = Math.min(side.maxHp, side.hp + 2); log(state, `Bloom: ${side.name} heals 2.`); }
  }
  if (card.effect) applyEffect(state, side, card.effect, card);
  return true;
}

export function applyEffect(state, side, effect, card) {
  const foe = other(state, side);
  const [kind, arg] = effect.split(':');
  const n = parseInt(arg, 10) || 0;
  if (kind === 'dmg') {
    const targets = [...foe.board.map(m => ({ m })), { hero: foe }];
    const t = targets[Math.floor(state.rng() * targets.length)];
    if (t.hero) { hurtHero(state, foe, n); log(state, `${card.name} deals ${n} to ${foe.name}.`); }
    else { log(state, `${card.name} deals ${n} to ${t.m.name}.`); damageCourtier(state, foe, t.m, n); }
  } else if (kind === 'dmgAll') {
    log(state, `${card.name} deals ${n} to all enemy courtiers.`);
    for (const m of [...foe.board]) damageCourtier(state, foe, m, n);
  } else if (kind === 'heal') { side.hp = Math.min(side.maxHp, side.hp + n); log(state, `${side.name} heals ${n}.`); }
  else if (kind === 'draw') draw(state, side, n);
  else if (kind === 'buff') { for (const m of side.board) { m.atk += n; m.hp += n; m.maxHp += n; } log(state, `${side.name}'s court gains +${n}/+${n}.`); }
  else if (kind === 'freeze') {
    const ready = foe.board.filter(m => !m.frozen);
    if (ready.length) { const m = ready[Math.floor(state.rng() * ready.length)]; m.frozen = true; m.ready = false; log(state, `${m.name} is frozen.`); }
  } else if (kind === 'summon' && side.board.length < 7) {
    const [a, h] = arg.split('/').map(Number);
    const tok = makeCourtier({ name: a >= 2 && h >= 2 ? 'Briar Wolf' : (h === 1 ? 'Ashling' : 'Briar'),
      faction: side.faction, cost: 0, atk: a, hp: h, kw: h === 1 ? ['ember'] : [], text: 'Summoned courtier.' });
    side.board.push(tok); log(state, `${side.name} summons a ${a}/${h} ${tok.name}.`);
  } else if (kind === 'mana') { side.mana += n; log(state, `${side.name} gains ${n} lantern(s).`); }
  else if (kind === 'shieldAll') { for (const m of side.board) m.shield = true; log(state, `${side.name}'s court gains Shield.`); }
}

export function legalTargets(state, attackerSide) {
  const foe = other(state, attackerSide);
  const guards = foe.board.filter(m => m.kw.includes('guard'));
  return guards.length ? guards.map(m => ({ courtier: m })) : [...foe.board.map(m => ({ courtier: m })), { hero: foe }];
}

export function attack(state, side, attacker, target) {
  if (!attacker.ready || attacker.atk <= 0 || state.over) return false;
  const foe = other(state, side);
  attacker.ready = false;
  if (target.hero) {
    hurtHero(state, foe, attacker.atk);
    log(state, `${attacker.name} strikes ${foe.name} for ${attacker.atk}.`);
    if (attacker.kw.includes('siphon')) side.hp = Math.min(side.maxHp, side.hp + attacker.atk);
  } else {
    const defender = target.courtier;
    log(state, `${attacker.name} attacks ${defender.name}.`);
    const dealt = attacker.atk, taken = defender.atk;
    if (attacker.kw.includes('siphon')) side.hp = Math.min(side.maxHp, side.hp + dealt);
    damageCourtier(state, foe, defender, dealt, attacker.kw);
    if (side.board.includes(attacker)) damageCourtier(state, side, attacker, taken, defender.kw);
  }
  return true;
}

export function heroPower(state, side) {
  if (side.powerUsed || side.mana < 2 || state.over) return false;
  side.mana -= 2; side.powerUsed = true;
  const f = factionById(side.faction), foe = other(state, side);
  log(state, `${side.name} uses ${f.power}.`);
  const id = side.faction;
  if (id === 'ember') hurtHero(state, foe, 1);
  else if (id === 'frost' || id === 'mire') applyEffect(state, side, id === 'frost' ? 'freeze' : 'dmg:1', { name: f.power });
  else if (id === 'thorn') applyEffect(state, side, 'summon:1/2', { name: f.power });
  else if (id === 'ashen') applyEffect(state, side, 'summon:2/1', { name: f.power });
  else if (id === 'tide') draw(state, side, 1);
  else if (id === 'gilded') side.mana += 1;
  else if (id === 'umbral') applyEffect(state, side, 'shieldAll', { name: f.power });
  else if (id === 'storm') applyEffect(state, side, 'dmgAll:1', { name: f.power });
  else if (id === 'bloom') side.hp = Math.min(side.maxHp, side.hp + 3);
  else if (id === 'crystal') applyEffect(state, side, 'buff:1', { name: f.power });
  else if (id === 'star') { draw(state, side, 1); for (const m of side.board) m.shield = true; }
  return true;
}

// Rival-court AI. Skill 1: random-ish. Skill 5: lethal-aware, trades up,
// holds removal, prioritises Guard walls and face damage when ahead.
export function aiTurn(state, skill = 3) {
  const foe = state.foe, player = state.player;
  const rng = state.rng;
  // Play cards: highest cost first, spells when they clear or kill.
  let guard = 0;
  while (!state.over && guard++ < 12) {
    const playable = foe.hand.map((c, i) => ({ c, i })).filter(x => x.c.cost <= foe.mana && (x.c.type === 's' || foe.board.length < 7));
    if (!playable.length) break;
    playable.sort((a, b) => scorePlay(state, b.c, skill) - scorePlay(state, a.c, skill));
    const pick = skill <= 1 && rng() < 0.4 ? playable[Math.floor(rng() * playable.length)] : playable[0];
    if (pick.c.type === 's' && skill >= 3 && pick.c.effect?.startsWith('dmgAll') && player.board.length < 2 && player.hp > 8) {
      const alt = playable.find(x => x.c.type === 'm');
      if (alt) { playCard(state, foe, alt.i); continue; }
    }
    playCard(state, foe, pick.i);
  }
  if (foe.mana >= 2 && !foe.powerUsed && skill >= 2) heroPower(state, foe);
  // Attacks
  for (const m of [...foe.board]) {
    if (state.over) break;
    if (!m.ready || m.atk <= 0 || !foe.board.includes(m)) continue;
    const targets = legalTargets(state, foe);
    const lethal = targets.some(t => t.hero) &&
      foe.board.filter(x => x.ready).reduce((s, x) => s + x.atk, 0) >= player.hp;
    let target;
    if (lethal) target = { hero: player };
    else if (skill <= 1 && rng() < 0.5) target = targets[Math.floor(rng() * targets.length)];
    else {
      const scored = targets.map(t => ({ t, s: scoreAttack(state, m, t, skill) })).sort((a, b) => b.s - a.s);
      target = scored[0].t;
    }
    attack(state, foe, m, target);
  }
  // Second play phase with leftover mana (skill 3+)
  if (skill >= 3) {
    guard = 0;
    while (!state.over && guard++ < 6) {
      const i = foe.hand.findIndex(c => c.cost <= foe.mana && (c.type === 's' || foe.board.length < 7));
      if (i < 0) break;
      playCard(state, foe, i);
    }
  }
}

function scorePlay(state, card, skill) {
  let s = card.cost * 2 + (card.atk || 0) + (card.hp || 0);
  if (card.kw.includes('guard') && state.foe.hp < 15) s += 6;
  if (card.kw.includes('swift')) s += 3;
  if (card.type === 's') s += state.player.board.length * 2;
  if (skill >= 4 && card.effect?.startsWith('draw')) s += 4;
  return s;
}
function scoreAttack(state, m, t, skill) {
  if (t.hero) {
    let s = m.atk * 1.6;
    if (state.player.hp <= 12) s += 8;
    if (m.kw.includes('siphon') && state.foe.hp < state.foe.maxHp - 4) s += 4;
    return s;
  }
  const d = t.courtier;
  let s = 0;
  if (m.atk >= d.hp && !d.shield) s += d.atk * 2 + 4;          // clean kill
  if (d.atk >= m.hp && m.hp > 2) s -= 5;                        // bad trade
  if (d.kw.includes('venom')) s -= 3;
  if (skill >= 3 && d.atk >= 4) s += 5;                         // remove threats
  if (m.kw.includes('venom')) s += d.hp;                        // venom eats big walls
  return s;
}

export function endPlayerTurn(state, skill) {
  if (state.over) return;
  startTurn(state, state.foe);
  aiTurn(state, skill);
  if (!state.over) startTurn(state, state.player);
}

// Deterministic exhibition state for screenshots: a rich mid-game table.
export function exhibitionState() {
  const state = newBattle({ seed: 20261218, playerFaction: 'ember', foeFaction: 'umbral',
    foeName: 'The Unlit Duchess', foeHp: 28, playerHp: 30, mode: 'campaign' });
  state.turn = 7; state.stats = { played: 9, damage: 14, kills: 5, turns: 7 };
  state.player.hp = 24; state.player.mana = 5; state.player.maxMana = 7;
  state.foe.hp = 17; state.foe.mana = 0; state.foe.maxMana = 7;
  return state;
}
