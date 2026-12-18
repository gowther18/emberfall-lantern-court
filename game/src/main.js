// EMBERFALL — The Lantern Court · main UI module
// Screens: title hall, campaign map (40 nodes), draft arena, puzzle list,
// battle table (both hands face-up — the Lantern Court scouts openly),
// victory/defeat, collection browser, help. Mouse + full keyboard play.
import { FACTIONS, MODES, OPPONENTS, CAMPAIGN, ACTS, PUZZLES, KEYWORD_TEXT, allCards, cardByName, factionById, buildDeck } from './data.js';
import { newBattle, playCard, attack, heroPower, endPlayerTurn, legalTargets, makeCourtier, mulberry32, log } from './engine.js';
import { icon, portrait, hallBackdrop, cardBack } from './art.js';
import { sfx, setMuted, isMuted, startAmbience } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedBase = parseInt(params.get('seed') || '20261218', 10);

const S = {
  screen: 'title', faction: 'ember', battle: null, opp: null, skill: 3,
  selected: null, hoverCard: null, help: false, collection: false,
  progress: loadProgress(), draft: null, chain: null, puzzle: null,
  banner: '', mode: 'quick', node: null,
};
function loadProgress() {
  try { return JSON.parse(localStorage.getItem('emberfall-progress') || '{"unlocked":1,"wins":0,"puzzles":[]}'); }
  catch { return { unlocked: 1, wins: 0, puzzles: [] }; }
}
function saveProgress() { try { localStorage.setItem('emberfall-progress', JSON.stringify(S.progress)); } catch {} }

const CSS = `
#stage{position:absolute;left:50%;top:50%;width:1280px;height:480px;transform-origin:center;overflow:hidden;border-radius:10px;box-shadow:0 0 60px #000}
.fill{position:absolute;inset:0}
h1.title{font-size:64px;letter-spacing:10px;color:#ffdf9e;text-shadow:0 0 26px #e8a33d,0 3px 0 #6b3a00;text-align:center;font-weight:900}
.subtitle{text-align:center;font-size:19px;letter-spacing:6px;color:#e9d8ff;text-shadow:0 2px 8px #000}
.counts{display:flex;gap:8px;justify-content:center;margin:10px 0}
.count{background:rgba(20,10,36,.78);border:1.5px solid #e8a33d;border-radius:8px;padding:5px 12px;font-size:14.5px;color:#ffe9bb}
.count b{color:#ffcf7a;font-size:17px}
.modes{display:grid;grid-template-columns:repeat(4,1fr);gap:9px;width:880px;margin:8px auto 0}
.mode{background:linear-gradient(160deg,rgba(58,32,92,.92),rgba(26,14,46,.94));border:2px solid #8a63c9;border-radius:12px;color:#f3e9d2;padding:9px 12px;text-align:left;display:flex;gap:10px;align-items:center;transition:transform .08s,border-color .08s}
.mode:hover{border-color:#ffcf7a;transform:translateY(-2px)}
.mode .mn{font-size:17.5px;font-weight:bold;color:#ffe9bb}
.mode .md{font-size:12px;color:#cdb8ee}
.factions{display:flex;gap:6px;justify-content:center;margin-top:10px;align-items:center}
.fac{width:52px;height:52px;border-radius:50%;border:2.5px solid #5a4370;background:rgba(20,10,36,.8);display:flex;align-items:center;justify-content:center}
.fac.sel{border-color:#ffcf7a;box-shadow:0 0 14px #e8a33d}
.faclabel{font-size:14px;color:#ffe9bb;width:300px;text-align:left}
.btn{background:linear-gradient(180deg,#b96a1e,#8a4a0e);border:2px solid #ffcf7a;color:#fff3d6;border-radius:10px;padding:9px 20px;font-size:16.5px;font-weight:bold;box-shadow:0 3px 0 #4d2703}
.btn:hover{filter:brightness(1.15)} .btn:disabled{opacity:.45;cursor:default}
.btn.ghost{background:rgba(30,16,52,.9);border-color:#8a63c9;color:#e9d8ff;box-shadow:none}
.card{position:relative;border-radius:9px;border:2.5px solid;padding:4px 5px;color:#20142e;flex:none;user-select:none}
.card .cost{position:absolute;top:-7px;left:-7px;width:25px;height:25px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e8a33d 70%);border:2px solid #7a4a08;color:#4d2703;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;z-index:3}
.card .nm{font-size:11.5px;font-weight:bold;line-height:1.05;min-height:24px;text-align:center}
.card .art{border-radius:5px;overflow:hidden;display:flex;justify-content:center}
.card .tx{font-size:9.3px;line-height:1.12;text-align:center;color:#33204a}
.card .stats{position:absolute;bottom:-8px;left:0;right:0;display:flex;justify-content:space-between;padding:0 1px}
.atk,.hp{width:24px;height:24px;border-radius:50%;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;border:2px solid #20142e;color:#fff}
.atk{background:#c0392b}.hp{background:#27713b}.hp.hurt{background:#a93226}
.kw{display:inline-block;background:#3a2060;color:#ffe9bb;border-radius:6px;padding:0 5px;font-size:8.6px;margin:1px;text-transform:uppercase;letter-spacing:.4px}
.playable{cursor:pointer}.playable:hover{transform:translateY(-10px) scale(1.06);z-index:9}
.unafford{filter:grayscale(.75) brightness(.72)}
.tile{position:relative;width:86px;height:90px;border-radius:10px;border:2.5px solid;padding:3px;color:#20142e;flex:none;text-align:center}
.tile .nm{font-size:10.5px;font-weight:bold;line-height:1.05;min-height:22px}
.tile.ready{box-shadow:0 0 0 2.5px #7ee787,0 0 16px #3fae5a;cursor:pointer}
.tile.sel{box-shadow:0 0 0 3px #ffcf7a,0 0 20px #e8a33d}
.tile.target{box-shadow:0 0 0 3px #ff6b5e,0 0 18px #c0392b;cursor:pointer}
.tile.frozen{filter:hue-rotate(160deg) brightness(1.15)}
.hero{display:flex;align-items:center;gap:9px;background:rgba(18,9,34,.82);border:2px solid #8a63c9;border-radius:12px;padding:5px 11px 5px 5px}
.hero .hname{font-size:15.5px;font-weight:bold;color:#ffe9bb;line-height:1.1}
.hero .htitle{font-size:11px;color:#cdb8ee}
.hpbadge{font-size:19px;font-weight:900;color:#fff;background:#a93226;border:2.5px solid #ffd9d2;border-radius:50%;width:38px;height:38px;display:flex;align-items:center;justify-content:center}
.lanterns{font-size:15px;letter-spacing:1px;color:#ffcf7a}
.row{display:flex;gap:9px;justify-content:center;align-items:center;min-height:92px}
.empty{width:86px;height:90px;border:2px dashed rgba(205,184,238,.28);border-radius:10px;flex:none}
.logline{text-align:center;font-size:14px;color:#ffe9bb;text-shadow:0 1px 4px #000;min-height:19px}
.overlay{position:absolute;inset:0;background:rgba(8,4,18,.88);z-index:40;padding:22px 40px;overflow:hidden}
.node{width:104px;height:64px;border-radius:10px;border:2px solid #5a4370;background:rgba(30,16,52,.9);color:#cdb8ee;padding:4px 7px;text-align:left}
.node.open{border-color:#e8a33d;color:#ffe9bb;cursor:pointer}.node.done{border-color:#3fae5a;color:#b9f2c6}
.node .nn{font-size:12.5px;font-weight:bold;line-height:1.1}.node .nr{font-size:10.5px;color:#a98fd0}
`;
const styleEl = document.createElement('style'); styleEl.textContent = CSS; document.head.appendChild(styleEl);

function fit() {
  const st = document.getElementById('stage'); if (!st) return;
  const s = Math.min(innerWidth / 1280, innerHeight / 480);
  st.style.transform = `translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', fit);

function facColor(fid) { const f = factionById(fid); return f ? `hsl(${f.hue},68%,46%)` : '#888'; }
function cardBg(fid) { const f = factionById(fid); return f ? `linear-gradient(165deg,hsl(${f.hue},72%,86%),hsl(${f.hue},58%,64%))` : '#ddd'; }
function esc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }

// ---------- card & tile rendering ----------
function cardHTML(card, opts = {}) {
  const f = factionById(card.faction);
  const w = opts.w || 94, h = opts.h || 118;
  const seedNum = [...card.name].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const kws = card.kw.map(k => `<span class="kw">${k}</span>`).join('');
  const stats = card.type === 'm'
    ? `<div class="stats"><span class="atk">${card.atk}</span><span class="hp">${card.hp}</span></div>`
    : `<div class="stats"><span class="kw" style="font-size:10px;padding:2px 8px">SPELL</span><span></span></div>`;
  return `<div class="card ${opts.cls || ''}" data-action="${opts.action || ''}" data-i="${opts.i ?? ''}"
    style="width:${w}px;height:${h}px;background:${cardBg(card.faction)};border-color:${facColor(card.faction)}" title="${esc(card.name)} — ${esc(card.text)}">
    <span class="cost">${card.cost}</span>
    <div class="nm">${esc(card.name)}</div>
    <div class="art">${portrait(f || FACTIONS[0], seedNum, opts.art || 42)}</div>
    <div style="text-align:center">${kws}</div>
    <div class="tx">${esc(card.text)}</div>${stats}</div>`;
}
function tileHTML(m, opts = {}) {
  const f = factionById(m.faction);
  const seedNum = [...m.name].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const cls = ['tile', opts.ready ? 'ready' : '', opts.sel ? 'sel' : '', opts.target ? 'target' : '', m.frozen ? 'frozen' : ''].join(' ');
  const badges = `${m.shield ? '<span class="kw" style="background:#2471a3">shield</span>' : ''}${m.frozen ? '<span class="kw" style="background:#2e86c1">frozen</span>' : ''}` +
    m.kw.filter(k => k !== 'shield').map(k => `<span class="kw">${k}</span>`).join('');
  return `<div class="${cls}" data-action="${opts.action || ''}" data-uid="${m.uid}"
    style="background:${cardBg(m.faction)};border-color:${facColor(m.faction)}" title="${esc(m.name)} — ${esc(m.text || '')}">
    <div class="nm">${esc(m.name)}</div>
    <div class="art" style="display:flex;justify-content:center">${portrait(f || FACTIONS[0], seedNum, 40)}</div>
    <div>${badges}</div>
    <div class="stats" style="position:absolute;bottom:-8px;left:0;right:0;display:flex;justify-content:space-between">
      <span class="atk">${m.atk}</span><span class="hp ${m.hp < m.maxHp ? 'hurt' : ''}">${m.hp}</span></div></div>`;
}
function heroHTML(side, isFoe) {
  const f = factionById(side.faction);
  const targetable = isFoe && S.selected && legalTargets(S.battle, S.battle.player).some(t => t.hero);
  return `<div class="hero" data-action="${isFoe ? 'attack-hero' : ''}" style="${targetable ? 'border-color:#ff6b5e;box-shadow:0 0 18px #c0392b;cursor:pointer' : ''}">
    <div style="border-radius:9px;overflow:hidden">${portrait(f, isFoe ? 7 : 3, 54)}</div>
    <div><div class="hname">${esc(side.name)}</div><div class="htitle">${f.name} · deck ${side.deck.length} · hand ${side.hand.length}</div>
    <div class="lanterns" title="Lanterns (mana)">${'◆'.repeat(side.mana)}<span style="color:#5a4370">${'◆'.repeat(Math.max(0, side.maxMana - side.mana))}</span> ${side.mana}/${side.maxMana}</div></div>
    <span class="hpbadge" title="Life total">${side.hp}</span></div>`;
}

// ---------- title screen ----------
function renderTitle() {
  const f = factionById(S.faction);
  const modes = MODES.map(m => `<button class="mode" data-action="mode" data-id="${m.id}">
    <span style="color:#ffcf7a">${icon(m.icon, 34)}</span>
    <span><span class="mn">${m.name}</span><br><span class="md">${m.desc}</span></span></button>`).join('');
  const facs = FACTIONS.map(x => `<button class="fac ${x.id === S.faction ? 'sel' : ''}" data-action="faction" data-id="${x.id}"
    title="${x.name} — ${x.motto}" style="color:hsl(${x.hue},85%,72%)">${icon(x.icon, 30)}</button>`).join('');
  return `<div class="fill">${hallBackdrop()}</div>
  <div style="position:relative;padding-top:16px">
    <h1 class="title">EMBERFALL</h1>
    <div class="subtitle">— THE LANTERN COURT —</div>
    <div class="counts">
      <span class="count"><b>8</b> modes</span><span class="count"><b>12</b> factions</span>
      <span class="count"><b>84</b> unique cards</span><span class="count"><b>16</b> rival courts</span>
      <span class="count"><b>40</b> campaign nodes</span><span class="count"><b>12</b> puzzles</span>
      <span class="count">both hands face-up</span>
    </div>
    <div class="modes">${modes}</div>
    <div class="factions">${facs}
      <div class="faclabel"><b style="color:hsl(${f.hue},85%,76%)">${f.name}</b> — “${f.motto}”<br>
      <span style="color:#cdb8ee;font-size:12.5px">Hero power (2◆): ${f.power} · Wins: ${S.progress.wins}</span></div>
    </div>
    <div style="text-align:center;margin-top:9px;font-size:13px;color:#cdb8ee">
      Mouse or keys <b>1–9</b> play cards · <b>←→</b> choose attacker · <b>Enter</b> attack · <b>E</b> end turn · <b>P</b> power · <b>H</b> help · <b>M</b> ${isMuted() ? 'unmute' : 'mute'}
      &nbsp; <button class="btn ghost" data-action="collection" style="padding:3px 12px;font-size:13px">84-card collection</button>
      <button class="btn ghost" data-action="help" style="padding:3px 12px;font-size:13px">How to play</button>
    </div>
  </div>${S.help ? helpHTML() : ''}${S.collection ? collectionHTML() : ''}`;
}

function helpHTML() {
  const kws = Object.values(KEYWORD_TEXT).map(t => `<div style="margin:3px 0">• ${t}</div>`).join('');
  return `<div class="overlay"><h2 style="color:#ffdf9e;font-size:30px;letter-spacing:3px">HOW TO PLAY</h2>
  <div style="display:flex;gap:36px;margin-top:12px;font-size:15.5px;line-height:1.45">
    <div style="flex:1">The Lantern Court scouts openly: <b>both hands are face-up</b>. Spend lanterns ◆ to play courtiers and spells.
    Courtiers attack the turn after they arrive (Swift: immediately). Reduce the rival hero's life to 0.
    <div style="margin-top:10px"><b>Mouse:</b> click a card to play it · click a glowing courtier, then a red target.<br>
    <b>Keys:</b> 1–9 play · ←→ attacker · ↑↓ target · Enter attack · E end turn · P hero power · Esc back.</div>
    <div style="margin-top:10px">8 modes: Campaign (40 nodes), Quick Duel, Draft Arena, Puzzle Trials, Endless Siege, Boss Rush, Mirror Match, Daily Lantern.</div></div>
    <div style="flex:1"><b style="color:#ffcf7a">Keywords</b>${kws}</div>
  </div>
  <div style="text-align:center;margin-top:16px"><button class="btn" data-action="close-overlay">Back to the Court</button></div></div>`;
}

function collectionHTML() {
  const groups = FACTIONS.concat([{ id: 'neutral', name: 'Neutral Court', hue: 40, icon: 'lantern' }]).map(f => {
    const cards = allCards().filter(c => c.faction === f.id);
    return `<div style="margin-bottom:7px"><span style="color:hsl(${f.hue},85%,74%);font-weight:bold">${f.name}</span>
      <span style="color:#e9d8ff;font-size:13px"> — ${cards.map(c => `${c.name} (${c.cost}◆${c.type === 'm' ? ` ${c.atk}/${c.hp}` : ' spell'})`).join(' · ')}</span></div>`;
  }).join('');
  return `<div class="overlay"><h2 style="color:#ffdf9e;font-size:28px;letter-spacing:3px">THE 84-CARD COLLECTION</h2>
  <div style="margin-top:10px">${groups}</div>
  <div style="text-align:center;margin-top:8px"><button class="btn" data-action="close-overlay">Back</button></div></div>`;
}

// ---------- campaign map / draft / puzzle list ----------
function renderCampaign() {
  const acts = ACTS.map((act, ai) => {
    const nodes = CAMPAIGN.filter(n => n.act === ai).map(n => {
      const opp = OPPONENTS[n.opp];
      const cls = n.node < S.progress.unlocked ? 'done' : (n.node === S.progress.unlocked ? 'open' : '');
      const mark = n.node < S.progress.unlocked ? '✓ lit' : (n.node === S.progress.unlocked ? '▶ challenge' : '🔒 dark');
      return `<button class="node ${cls}" data-action="node" data-i="${n.node}" ${n.node > S.progress.unlocked ? 'disabled' : ''}>
        <div class="nn">${n.node}. ${n.name}</div><div class="nr">${opp[0]} · ${opp[3] + n.hpBonus} HP</div>
        <div class="nr">${mark} · ${n.reward}</div></button>`;
    }).join('');
    return `<div style="margin-bottom:8px"><div style="color:#ffdf9e;font-size:16px;letter-spacing:2px;margin-bottom:4px">${act}</div>
      <div style="display:flex;gap:7px">${nodes}</div></div>`;
  }).join('');
  return `<div class="fill">${hallBackdrop()}</div><div style="position:relative;padding:14px 26px">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <h2 style="color:#ffdf9e;font-size:30px;letter-spacing:4px">CAMPAIGN — 40 NODES</h2>
      <span style="color:#cdb8ee">Your court: <b style="color:#ffe9bb">${factionById(S.faction).name}</b> · lanterns lit: ${Math.min(40, S.progress.unlocked - 1)}/40</span>
      <button class="btn ghost" data-action="menu">← Menu</button></div>
    <div style="margin-top:8px">${acts}</div></div>`;
}

function renderDraft() {
  const d = S.draft;
  const picks = d.offer.map((c, i) => cardHTML(c, { w: 150, h: 208, art: 84, cls: 'playable', action: 'draft-pick', i })).join('');
  const mine = Object.entries(d.counts).map(([n, c]) => `${n}${c > 1 ? ' ×' + c : ''}`).join(' · ');
  return `<div class="fill">${hallBackdrop()}</div><div style="position:relative;padding:18px 40px;text-align:center">
    <h2 style="color:#ffdf9e;font-size:32px;letter-spacing:4px">DRAFT ARENA — PICK ${d.picked + 1} OF 15</h2>
    <div style="color:#cdb8ee;margin:4px 0 12px">Choose one card. Your 15 picks become a 30-card deck (×2 each), then you duel a rival court.</div>
    <div style="display:flex;gap:26px;justify-content:center">${picks}</div>
    <div style="margin-top:16px;color:#ffe9bb;font-size:13.5px;max-width:1000px;margin-left:auto;margin-right:auto">${mine || 'No picks yet — the court watches.'}</div>
  </div>`;
}

function renderPuzzles() {
  const items = PUZZLES.map((p, i) => `<button class="node ${S.progress.puzzles.includes(i) ? 'done' : 'open'}" data-action="puzzle" data-i="${i}" style="width:272px;height:72px">
    <div class="nn">${i + 1}. ${p.name} ${S.progress.puzzles.includes(i) ? '✓' : ''}</div>
    <div class="nr">Win this turn · rival ${p.enemyHp} HP · ${p.mana}◆ · hand: ${p.hand.join(', ') || '—'}</div></button>`).join('');
  return `<div class="fill">${hallBackdrop()}</div><div style="position:relative;padding:16px 30px">
    <div style="display:flex;justify-content:space-between;align-items:center">
      <h2 style="color:#ffdf9e;font-size:30px;letter-spacing:4px">PUZZLE TRIALS — 12 LETHALS</h2>
      <button class="btn ghost" data-action="menu">← Menu</button></div>
    <div style="color:#cdb8ee;margin:6px 0 12px">Each trial: find lethal <b>this turn</b>. Ending your turn fails the trial. Solved: ${S.progress.puzzles.length}/12</div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${items}</div></div>`;
}

// ---------- battle table ----------
function renderBattle() {
  const b = S.battle, p = b.player, foe = b.foe;
  const targets = S.selected ? legalTargets(b, p) : [];
  const targetUids = new Set(targets.filter(t => t.courtier).map(t => t.courtier.uid));
  const foeHand = foe.hand.map(c => cardHTML(c, { w: 64, h: 74, art: 24 })).join('');
  const foeBoard = foe.board.map(m => tileHTML(m, { target: targetUids.has(m.uid), action: 'attack-tile' })).join('') ||
    '<div class="empty"></div>'.repeat(3);
  const myBoard = p.board.map(m => tileHTML(m, { ready: m.ready && m.atk > 0, sel: S.selected === m.uid, action: 'select-tile' })).join('') ||
    '<div class="empty"></div>'.repeat(3);
  const hand = p.hand.map((c, i) => {
    const afford = c.cost <= p.mana && (c.type === 's' || p.board.length < 7);
    return cardHTML(c, { cls: afford ? 'playable' : 'unafford', action: 'play', i });
  }).join('');
  const lastLog = b.log[b.log.length - 1] || '';
  const modeLabel = { campaign: `Campaign node ${S.node?.node || ''} · ${S.node?.name || ''}`, quick: 'Quick Duel',
    draft: 'Draft Arena duel', puzzle: `Puzzle: ${S.puzzle?.name || ''} — lethal this turn!`,
    siege: `Endless Siege · wave ${S.chain?.wave || 1} · score ${S.chain?.score || 0}`,
    bossrush: `Boss Rush · rival ${(S.chain?.idx || 0) + 1}/16`, mirror: 'Mirror Match', daily: 'Daily Lantern' }[S.mode] || '';
  return `<div class="fill">${hallBackdrop()}</div>
  <div style="position:relative;padding:5px 16px 9px;height:480px;display:flex;flex-direction:column">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
      ${heroHTML(foe, true)}
      <div style="text-align:center;color:#cdb8ee;font-size:12.5px;padding-top:2px">
        <div style="color:#ffdf9e;font-size:15px;letter-spacing:2px">EMBERFALL</div>${modeLabel}<br>
        Turn ${b.turn} · score: ${b.stats.damage} dmg · ${b.stats.kills} kills<br>
        <span title="Rival hand is face-up: the Lantern Court scouts openly">rival hand — scouted openly ↓</span></div>
      <div style="display:flex;gap:5px">${foeHand}</div>
    </div>
    <div class="row" style="margin-top:9px">${foeBoard}</div>
    <div style="display:flex;align-items:center;gap:12px;margin:2px 0">
      <button class="btn ghost" data-action="menu" style="padding:5px 13px;font-size:13.5px">← Menu</button>
      <button class="btn ghost" data-action="power" ${p.powerUsed || p.mana < 2 ? 'disabled' : ''} style="padding:5px 13px;font-size:13.5px" title="${factionById(p.faction).power}">
        ${icon(factionById(p.faction).icon, 16)} Power 2◆</button>
      <div class="logline" style="flex:1">${esc(S.banner || lastLog)}</div>
      <button class="btn" data-action="end-turn" style="padding:7px 22px">${S.mode === 'puzzle' ? 'Give Up (E)' : 'End Turn (E)'}</button>
    </div>
    <div class="row">${myBoard}</div>
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-top:auto">
      ${heroHTML(p, false)}
      <div style="display:flex;gap:7px;align-items:flex-end">${hand || '<span style="color:#cdb8ee">Hand empty</span>'}</div>
      <div style="text-align:center;color:#cdb8ee;font-size:12px">${cardBack(44)}<br>deck ${p.deck.length}</div>
    </div>
  </div>${S.help ? helpHTML() : ''}`;
}

// ---------- victory / defeat ----------
function renderEnd() {
  const b = S.battle, won = b.over === 'win';
  const opp = S.opp;
  const strip = CAMPAIGN.map(n => `<span title="Node ${n.node}" style="display:inline-block;width:17px;height:17px;border-radius:50%;margin:1.5px;
    background:${n.node < S.progress.unlocked ? '#e8a33d' : '#3a2060'};border:1.5px solid ${n.node === S.progress.unlocked ? '#ffcf7a' : '#5a4370'}"></span>`).join('');
  const nextLabel = !won ? 'Rematch' : S.mode === 'campaign' ? 'Next node ▶' : S.mode === 'siege' ? 'Next wave ▶'
    : S.mode === 'bossrush' ? (S.chain && S.chain.idx >= 15 ? 'Champion!' : 'Next rival ▶')
    : S.mode === 'puzzle' ? 'Next puzzle ▶' : 'Duel again';
  return `<div class="fill">${hallBackdrop()}</div>
  <div style="position:relative;text-align:center;padding-top:34px">
    <div style="color:${won ? '#ffcf7a' : '#9d8fc4'}">${icon(won ? 'crown' : 'moon', 74)}</div>
    <h1 class="title" style="font-size:58px;color:${won ? '#ffdf9e' : '#b9a8dd'}">${won ? 'VICTORY' : 'DEFEAT'}</h1>
    <div class="subtitle" style="font-size:16px">${won
      ? `The lanterns of ${esc(opp ? opp[0] : 'the rival court')} dim before yours.`
      : `${esc(opp ? opp[0] : 'The rival court')} keeps the hall lit — this time.`}</div>
    <div class="counts" style="margin-top:16px">
      <span class="count">turns <b>${b.stats.turns}</b></span>
      <span class="count">cards played <b>${b.stats.played}</b></span>
      <span class="count">damage dealt <b>${b.stats.damage}</b></span>
      <span class="count">courtiers felled <b>${b.stats.kills}</b></span>
      <span class="count">your life <b>${Math.max(0, b.player.hp)}/${b.player.maxHp}</b></span>
      <span class="count">rival life <b>${Math.max(0, b.foe.hp)}/${b.foe.maxHp}</b></span>
    </div>
    <div style="color:#cdb8ee;font-size:13.5px;margin:8px 0 2px">Campaign lanterns lit: ${Math.min(40, S.progress.unlocked - 1)}/40 · total wins ${S.progress.wins} · puzzles ${S.progress.puzzles.length}/12</div>
    <div>${strip}</div>
    <div style="margin-top:18px;display:flex;gap:14px;justify-content:center">
      <button class="btn" data-action="next">${nextLabel}</button>
      <button class="btn ghost" data-action="menu">Back to the Court</button>
    </div>
    <div style="color:#a98fd0;font-size:13px;margin-top:12px">EMBERFALL — 8 modes · 12 factions · 84 cards · 16 rival courts · 40 campaign nodes</div>
  </div>`;
}

function render() {
  const html = S.screen === 'title' ? renderTitle()
    : S.screen === 'campaign' ? renderCampaign()
    : S.screen === 'draft' ? renderDraft()
    : S.screen === 'puzzles' ? renderPuzzles()
    : S.screen === 'end' ? renderEnd()
    : renderBattle();
  app.innerHTML = `<div id="stage">${html}</div>`;
  fit();
  const st = document.getElementById('status');
  if (st) st.textContent = S.battle ? (S.battle.log[S.battle.log.length - 1] || '') : 'Emberfall title screen';
}

// ---------- game flow ----------
function startBattle({ opp, oppIdx, foeHp, playerHp = 30, playerDeck = null, foeDeck = null, foeFaction = null, seed }) {
  S.opp = opp; S.skill = opp[4]; S.selected = null; S.banner = `“${opp[5]}” — ${opp[0]}, ${opp[1]}`;
  S.battle = newBattle({ seed: seed ?? (seedBase + Math.floor(Math.random() * 1e6)),
    playerFaction: S.faction, foeFaction: foeFaction || opp[2], foeName: opp[0],
    foeHp: foeHp ?? opp[3], playerHp, playerDeck, foeDeck, mode: S.mode });
  S.screen = 'battle'; sfx.turn(); render();
}
function randomOpp(rng) { const i = Math.floor(rng() * OPPONENTS.length); return [OPPONENTS[i], i]; }

function startMode(id) {
  S.mode = id; S.chain = null; S.puzzle = null; S.node = null;
  startAmbience();
  const rng = mulberry32(seedBase + Date.now() % 100000);
  if (id === 'campaign') { S.screen = 'campaign'; render(); return; }
  if (id === 'puzzle') { S.screen = 'puzzles'; render(); return; }
  if (id === 'draft') {
    const pool = allCards();
    S.draft = { picked: 0, mine: [], counts: {}, rng, offer: draftOffer(pool, rng) };
    S.screen = 'draft'; render(); return;
  }
  if (id === 'quick') { const [opp] = randomOpp(rng); startBattle({ opp }); return; }
  if (id === 'mirror') {
    const opp = ['Your Mirror Self', 'Keeper of the Other Lantern', S.faction, 30, 3, 'I know every card you hold. So do you.'];
    const deckSeed = Math.floor(rng() * 1e9);
    startBattle({ opp, foeFaction: S.faction, seed: deckSeed,
      playerDeck: buildDeck(S.faction, mulberry32(deckSeed)),
      foeDeck: buildDeck(S.faction, mulberry32(deckSeed)) });
    return;
  }
  if (id === 'daily') {
    const d = new Date(); const daySeed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    const r = mulberry32(daySeed);
    const opp = OPPONENTS[Math.floor(r() * 16)];
    startBattle({ opp, seed: daySeed }); return;
  }
  if (id === 'siege') {
    S.chain = { wave: 1, score: 0, hp: 30 };
    const opp = OPPONENTS[0];
    startBattle({ opp, foeHp: 20, playerHp: 30 }); return;
  }
  if (id === 'bossrush') {
    S.chain = { idx: 0, hp: 34 };
    startBattle({ opp: OPPONENTS[0], playerHp: 34 }); return;
  }
}
function draftOffer(pool, rng) {
  const offer = [];
  while (offer.length < 3) {
    const c = pool[Math.floor(rng() * pool.length)];
    if (!offer.some(x => x.name === c.name)) offer.push(c);
  }
  return offer;
}

function finishIfOver() {
  const b = S.battle;
  if (!b || !b.over) return false;
  if (b.over === 'win') {
    sfx.win(); S.progress.wins++;
    if (S.mode === 'campaign' && S.node && S.node.node === S.progress.unlocked && S.progress.unlocked < 41) S.progress.unlocked++;
    if (S.mode === 'puzzle' && S.puzzle && !S.progress.puzzles.includes(S.puzzle.idx)) S.progress.puzzles.push(S.puzzle.idx);
    if (S.mode === 'siege' && S.chain) S.chain.score += 100 + b.player.hp * 5 + b.stats.kills * 10;
  } else sfx.loss();
  saveProgress();
  S.screen = 'end'; render();
  return true;
}

function doEndTurn() {
  const b = S.battle;
  if (S.mode === 'puzzle') { b.over = 'loss'; log(b, 'The trial lantern goes dark.'); finishIfOver(); return; }
  S.selected = null; S.banner = '';
  endPlayerTurn(b, S.skill);
  sfx.turn();
  if (!finishIfOver()) render();
}

function startPuzzle(i) {
  const p = PUZZLES[i];
  S.mode = 'puzzle'; S.puzzle = { ...p, idx: i };
  const opp = ['The Trial Keeper', 'Judge of One Turn', 'crystal', p.enemyHp, 3, 'One turn. Make it count.'];
  S.opp = opp; S.skill = 3; S.selected = null;
  S.banner = `Puzzle ${i + 1}: ${p.name} — find lethal this turn!`;
  const deckNames = ['Shieldbearer', 'Court Jester', 'Lantern Oil', 'Cinder Page', 'Lantern Lancer'];
  S.battle = newBattle({ seed: 777 + i, playerFaction: S.faction, foeFaction: 'crystal',
    foeName: opp[0], foeHp: p.enemyHp, playerHp: 20, mode: 'puzzle',
    playerDeck: deckNames.map(n => ({ ...cardByName(n) })),
    foeDeck: buildDeck('crystal', mulberry32(99)) });
  const b = S.battle;
  b.player.hand = p.hand.map(n => ({ ...cardByName(n) }));
  b.player.board = p.board.map(([a, h, kw]) => {
    const m = makeCourtier({ name: 'Trial Courtier', faction: S.faction, cost: 0, atk: a, hp: h, kw: kw ? kw.split(',') : [], text: 'Puzzle courtier.' });
    m.ready = true; return m;
  });
  b.foe.board = p.foeBoard.map(([a, h, kw]) => makeCourtier({ name: 'Trial Guard', faction: 'crystal', cost: 0, atk: a, hp: h, kw: kw ? kw.split(',') : [], text: 'Puzzle guard.' }));
  b.foe.hand = [{ ...cardByName('Chime Sprite') }, { ...cardByName('Prism Archer') }];
  b.player.mana = p.mana; b.player.maxMana = Math.max(p.mana, 1);
  b.turn = 1; b.stats.turns = 1;
  S.screen = 'battle'; render();
}

// ---------- input: mouse ----------
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const a = el.dataset.action, b = S.battle;
  startAmbience();
  if (a === 'faction') { S.faction = el.dataset.id; sfx.flip(); render(); }
  else if (a === 'mode') { sfx.play(); startMode(el.dataset.id); }
  else if (a === 'menu') { S.screen = 'title'; S.help = S.collection = false; render(); }
  else if (a === 'help') { S.help = true; render(); }
  else if (a === 'collection') { S.collection = true; render(); }
  else if (a === 'close-overlay') { S.help = S.collection = false; render(); }
  else if (a === 'node') {
    const n = CAMPAIGN[parseInt(el.dataset.i, 10) - 1];
    S.mode = 'campaign'; S.node = n;
    startBattle({ opp: OPPONENTS[n.opp], foeHp: OPPONENTS[n.opp][3] + n.hpBonus });
  }
  else if (a === 'puzzle') startPuzzle(parseInt(el.dataset.i, 10));
  else if (a === 'draft-pick') {
    const d = S.draft, c = d.offer[parseInt(el.dataset.i, 10)];
    d.mine.push(c); d.counts[c.name] = (d.counts[c.name] || 0) + 1; d.picked++;
    sfx.draft();
    if (d.picked >= 15) {
      const deck = [];
      for (const card of d.mine) { deck.push({ ...card }, { ...card }); }
      const rng = mulberry32(seedBase + 4242);
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      const [opp] = randomOpp(rng);
      S.mode = 'draft';
      startBattle({ opp, playerDeck: deck });
    } else { d.offer = draftOffer(allCards(), d.rng); render(); }
  }
  else if (a === 'play') {
    const i = parseInt(el.dataset.i, 10), card = b.player.hand[i];
    if (playCard(b, b.player, i)) { card.type === 's' ? sfx.spell() : sfx.play(); S.banner = ''; if (!finishIfOver()) render(); }
    else sfx.error();
  }
  else if (a === 'select-tile') {
    const uid = parseInt(el.dataset.uid, 10);
    const m = b.player.board.find(x => x.uid === uid);
    if (m && m.ready && m.atk > 0) { S.selected = S.selected === uid ? null : uid; sfx.flip(); render(); }
  }
  else if (a === 'attack-tile' || a === 'attack-hero') {
    const attacker = b.player.board.find(x => x.uid === S.selected);
    if (!attacker) return;
    const target = a === 'attack-hero' ? { hero: b.foe }
      : { courtier: b.foe.board.find(x => x.uid === parseInt(el.dataset.uid, 10)) };
    if (target.courtier === undefined && a === 'attack-tile') return;
    const legal = legalTargets(b, b.player).some(t => t.hero ? a === 'attack-hero' : t.courtier === target.courtier);
    if (!legal) { sfx.error(); S.banner = 'A Guard courtier blocks the way!'; render(); return; }
    attack(b, b.player, attacker, target);
    sfx.attack(); S.selected = null; S.banner = '';
    if (!finishIfOver()) render();
  }
  else if (a === 'power') {
    if (heroPower(b, b.player)) { sfx.power(); if (!finishIfOver()) render(); } else sfx.error();
  }
  else if (a === 'end-turn') doEndTurn();
  else if (a === 'next') nextAfterEnd();
});

function nextAfterEnd() {
  const won = S.battle.over === 'win';
  if (won && S.mode === 'campaign' && S.node && S.node.node < 40) {
    const n = CAMPAIGN[S.node.node]; S.node = n;
    startBattle({ opp: OPPONENTS[n.opp], foeHp: OPPONENTS[n.opp][3] + n.hpBonus }); return;
  }
  if (won && S.mode === 'siege' && S.chain) {
    S.chain.wave++; S.chain.hp = Math.min(30, S.battle.player.hp + 6);
    const opp = OPPONENTS[Math.min(15, S.chain.wave - 1)];
    startBattle({ opp, foeHp: 18 + S.chain.wave * 3, playerHp: S.chain.hp }); return;
  }
  if (won && S.mode === 'bossrush' && S.chain) {
    if (S.chain.idx >= 15) { S.screen = 'title'; render(); return; }
    S.chain.idx++; S.chain.hp = Math.min(34, S.battle.player.hp + 5);
    startBattle({ opp: OPPONENTS[S.chain.idx], playerHp: S.chain.hp }); return;
  }
  if (S.mode === 'puzzle' && S.puzzle) { startPuzzle(won ? (S.puzzle.idx + 1) % 12 : S.puzzle.idx); return; }
  if (S.mode === 'campaign' && S.node) {
    startBattle({ opp: OPPONENTS[S.node.opp], foeHp: OPPONENTS[S.node.opp][3] + S.node.hpBonus }); return;
  }
  startMode(S.mode === 'draft' ? 'quick' : S.mode);
}

// ---------- input: keyboard ----------
let kbTarget = 0;
document.addEventListener('keydown', (e) => {
  const b = S.battle, k = e.key;
  if (k === 'm' || k === 'M') { setMuted(!isMuted()); render(); return; }
  if (k === 'h' || k === 'H') { S.help = !S.help; render(); return; }
  if (k === 'Escape') {
    if (S.help || S.collection) { S.help = S.collection = false; render(); }
    else if (S.selected) { S.selected = null; render(); }
    else { S.screen = 'title'; render(); }
    return;
  }
  if (S.screen !== 'battle' || !b || b.over) {
    if (k === 'Enter' && S.screen === 'end') nextAfterEnd();
    return;
  }
  if (k >= '1' && k <= '9') {
    const i = parseInt(k, 10) - 1, card = b.player.hand[i];
    if (card && playCard(b, b.player, i)) { card.type === 's' ? sfx.spell() : sfx.play(); if (!finishIfOver()) render(); }
    else sfx.error();
  } else if (k === 'e' || k === 'E') doEndTurn();
  else if (k === 'p' || k === 'P') { if (heroPower(b, b.player)) { sfx.power(); if (!finishIfOver()) render(); } else sfx.error(); }
  else if (k === 'ArrowLeft' || k === 'ArrowRight') {
    const ready = b.player.board.filter(m => m.ready && m.atk > 0);
    if (!ready.length) { sfx.error(); return; }
    let idx = ready.findIndex(m => m.uid === S.selected);
    idx = (idx + (k === 'ArrowRight' ? 1 : -1) + ready.length) % ready.length;
    S.selected = ready[idx].uid; kbTarget = 0; sfx.flip(); render();
  } else if (k === 'ArrowUp' || k === 'ArrowDown') {
    const targets = legalTargets(b, b.player);
    kbTarget = (kbTarget + (k === 'ArrowDown' ? 1 : -1) + targets.length) % targets.length;
    const t = targets[kbTarget];
    S.banner = `Target: ${t.hero ? b.foe.name + ' (hero)' : t.courtier.name} — Enter to attack`;
    render();
  } else if (k === 'Enter' && S.selected) {
    const attacker = b.player.board.find(x => x.uid === S.selected);
    const targets = legalTargets(b, b.player);
    const target = targets[Math.min(kbTarget, targets.length - 1)];
    if (attacker && target) {
      attack(b, b.player, attacker, target);
      sfx.attack(); S.selected = null; S.banner = '';
      if (!finishIfOver()) render();
    }
  }
});

// ---------- screenshot presets (?shot=title|battle|win|loss) ----------
// Real renders of the game's own screens with a seeded exhibition state.
function presetBattle() {
  S.mode = 'campaign'; S.node = CAMPAIGN[16]; S.faction = 'ember';
  S.opp = OPPONENTS[5]; S.skill = 3;
  S.battle = newBattle({ seed: 20261218, playerFaction: 'ember', foeFaction: 'umbral',
    foeName: OPPONENTS[5][0], foeHp: 28, playerHp: 30, mode: 'campaign' });
  const b = S.battle;
  const mk = (name, ready, hpDelta = 0) => {
    const c = cardByName(name), m = makeCourtier(c);
    m.ready = ready; m.hp += hpDelta; return m;
  };
  b.turn = 7; b.stats = { played: 9, damage: 14, kills: 5, turns: 7 };
  b.player.hp = 24; b.player.mana = 5; b.player.maxMana = 7;
  b.foe.hp = 17; b.foe.mana = 0; b.foe.maxMana = 7;
  b.player.board = [mk('Ashmane Knight', true), mk('Lantern Lancer', true), mk('Pyre Herald', true, -1), mk('Shieldbearer', false)];
  b.foe.board = [mk('Umbral Revenant', false), mk('Veil Assassin', false), mk('Shade Moth', false), mk('Night Librarian', false, -2)];
  b.player.hand = ['Sovereign of Coals', 'Kindle the Court', 'Cinder Page', 'Lantern Oil', 'Court Jester'].map(n => ({ ...cardByName(n) }));
  b.foe.hand = ['Queen of the Unlit', 'Eclipse Edict', 'Veil Assassin', 'Shade Moth'].map(n => ({ ...cardByName(n) }));
  b.player.deck = b.player.deck.slice(0, 17); b.foe.deck = b.foe.deck.slice(0, 15);
  S.selected = b.player.board[1].uid;
  S.banner = 'Your Lantern Lancer is ready — choose a target. Rival hand scouted openly.';
  log(b, 'Pyre Herald deals 2 to Night Librarian.');
  S.screen = 'battle';
}
function presetEnd(won) {
  presetBattle();
  const b = S.battle;
  b.over = won ? 'win' : 'loss';
  b.player.hp = won ? 14 : 0; b.foe.hp = won ? 0 : 9;
  b.stats = { played: 16, damage: won ? 28 : 19, kills: won ? 9 : 6, turns: 11 };
  S.progress = { unlocked: 18, wins: 23, puzzles: [0, 1, 2, 3, 4, 5, 6] };
  S.screen = 'end';
}

const shot = params.get('shot');
if (shot === 'battle') presetBattle();
else if (shot === 'win') presetEnd(true);
else if (shot === 'loss') presetEnd(false);
else if (shot === 'campaign') { S.screen = 'campaign'; S.progress.unlocked = 18; }
render();
