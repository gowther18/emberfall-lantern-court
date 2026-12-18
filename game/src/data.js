// EMBERFALL — The Lantern Court · data module
// 12 factions, 84 unique cards (72 faction + 12 neutral), 16 opponents,
// 8 modes, 40 campaign nodes, 12 puzzle trials. All names/art original.
// Card tuple: [name, cost, type m=minion s=spell, atk, hp, keywords, onPlay effect, rules text]
// Keywords: guard swift shield siphon ember bloom frost venom
// Effects: dmg:N dmgAll:N heal:N draw:N buff:N freeze summon:A/H mana:N shieldAll

export const FACTIONS = [
  { id:'ember',  name:'Ember Court',     hue:18,  icon:'flame',   motto:'We burn so the night remembers.', power:'Kindle: deal 1 damage' },
  { id:'frost',  name:'Frostveil',       hue:205, icon:'snow',    motto:'Silence, kept at freezing point.', power:'Rime: freeze a foe' },
  { id:'thorn',  name:'Thornwild',       hue:130, icon:'thorn',   motto:'Every path here bites back.', power:'Snare: summon a 1/2 Briar' },
  { id:'tide',   name:'Tidecallers',     hue:190, icon:'wave',    motto:'The deep always answers twice.', power:'Surge: draw a card' },
  { id:'gilded', name:'Gilded Syndicate',hue:45,  icon:'coin',    motto:'Everything has a price. Especially you.', power:'Bribe: gain 1 lantern' },
  { id:'umbral', name:'Umbral Veil',     hue:275, icon:'moon',    motto:'You saw nothing. That was us.', power:'Veil: your court gains Shield' },
  { id:'storm',  name:'Stormforge',      hue:55,  icon:'bolt',    motto:'Hammered out of thunder.', power:'Spark: deal 1 to all foes' },
  { id:'bloom',  name:'Bloomwardens',    hue:330, icon:'bloom',   motto:'We guard the first flower of spring.', power:'Mend: heal 3' },
  { id:'ashen',  name:'Ashen Legion',    hue:0,   icon:'skull',   motto:'Death is merely a promotion.', power:'Raise: summon a 2/1 Ashling' },
  { id:'crystal',name:'Crystal Choir',   hue:175, icon:'gem',     motto:'Ten thousand voices, one chord.', power:'Resonate: buff a friend +1/+1' },
  { id:'mire',   name:'Mire Coven',      hue:95,  icon:'frog',    motto:'The swamp keeps our secrets wet.', power:'Hex: poison a foe' },
  { id:'star',   name:'Starbound',       hue:240, icon:'star',    motto:'We fell upward, and kept falling.', power:'Wish: gain Shield, draw' },
];

export const CARDS = {
ember: [
 ['Cinder Page',1,'m',2,1,'ember','', 'Ember: deal 1 to the enemy hero when this falls.'],
 ['Lantern Lancer',2,'m',3,2,'swift','', 'Swift: may attack the turn it arrives.'],
 ['Pyre Herald',3,'m',3,3,'','dmg:2','Arrival: deal 2 damage to a random foe.'],
 ['Ashmane Knight',4,'m',4,5,'guard','', 'Guard: enemies must attack this first.'],
 ['Kindle the Court',3,'s',0,0,'','dmgAll:2','Deal 2 damage to all enemy courtiers.'],
 ['Sovereign of Coals',7,'m',7,7,'guard,ember','dmgAll:1','Guard. Ember. Arrival: 1 damage to all foes.'],
],
frost: [
 ['Rime Sprite',1,'m',1,2,'frost','', 'Frost: freezes whatever it damages.'],
 ['Veil Archer',2,'m',2,3,'','freeze','Arrival: freeze a random enemy courtier.'],
 ['Glacier Warden',3,'m',2,6,'guard','', 'Guard. A wall that hums in winter.'],
 ['Shatterglass Fox',4,'m',4,3,'swift,frost','', 'Swift. Frost.'],
 ['Whiteout',4,'s',0,0,'','dmgAll:2','Deal 2 damage to all enemy courtiers.'],
 ['The Patient Avalanche',8,'m',8,9,'guard,frost','freeze','Guard. Frost. Arrival: freeze a foe.'],
],
thorn: [
 ['Briar Pup',1,'m',1,2,'venom','', 'Venom: destroys any courtier it damages.'],
 ['Thorn Archer',2,'m',3,1,'','dmg:1','Arrival: deal 1 damage to a random foe.'],
 ['Hedge Matron',3,'m',2,4,'guard,bloom','', 'Guard. Bloom: heal your hero 2 on arrival.'],
 ['Stag of the Deepwood',5,'m',5,6,'','summon:2/2','Arrival: summon a 2/2 Briar Wolf.'],
 ['Wildgrowth',2,'s',0,0,'','buff:2','Give all your courtiers +2/+2.'],
 ['Old Mother Bramble',7,'m',6,9,'guard,venom','summon:1/2','Guard. Venom. Arrival: summon a 1/2 Briar.'],
],
tide: [
 ['Puddle Oracle',1,'m',1,1,'','draw:1','Arrival: draw a card.'],
 ['Tidecaller Adept',2,'m',2,3,'','mana:1','Arrival: gain 1 lantern this turn.'],
 ['Wavebreaker',4,'m',4,4,'swift','', 'Swift. It rides the seventh wave in.'],
 ['Deep Archivist',4,'m',3,5,'','draw:2','Arrival: draw 2 cards.'],
 ['Undertow',3,'s',0,0,'','dmg:4','Deal 4 damage to a random foe.'],
 ['Leviathan of Bells',8,'m',8,8,'guard','draw:2','Guard. Arrival: draw 2 cards.'],
],
gilded: [
 ['Coin Runner',1,'m',2,1,'swift','', 'Swift. Paid by the mile, tipped in secrets.'],
 ['Ledger Golem',3,'m',3,4,'shield','', 'Shield: ignores the first damage it takes.'],
 ['Vault Breaker',4,'m',5,3,'','mana:2','Arrival: gain 2 lanterns this turn.'],
 ['Silk Glove Duelist',3,'m',4,2,'siphon','', 'Siphon: heals your hero for damage dealt.'],
 ['Hostile Takeover',5,'s',0,0,'','dmg:6','Deal 6 damage to a random foe.'],
 ['The Gilded Matriarch',7,'m',6,7,'shield,siphon','draw:1','Shield. Siphon. Arrival: draw a card.'],
],
umbral: [
 ['Shade Moth',1,'m',2,1,'shield','', 'Shield. It eats candlelight, politely.'],
 ['Veil Assassin',3,'m',4,2,'venom','', 'Venom. You will not see the invoice.'],
 ['Night Librarian',3,'m',2,4,'','draw:1','Arrival: draw a card from the dark.'],
 ['Umbral Revenant',5,'m',5,5,'siphon','', 'Siphon. It remembers being you.'],
 ['Eclipse Edict',4,'s',0,0,'','dmgAll:3','Deal 3 damage to all enemy courtiers.'],
 ['Queen of the Unlit',8,'m',7,8,'shield,venom','shieldAll','Shield. Venom. Arrival: your court gains Shield.'],
],
};

Object.assign(CARDS, {
storm: [
 ['Spark Imp',1,'m',2,1,'swift','', 'Swift. It giggles in static.'],
 ['Forge Acolyte',2,'m',2,2,'','buff:1','Arrival: your courtiers gain +1/+1.'],
 ['Thunder Lancer',4,'m',5,3,'swift','', 'Swift. First the flash, then the paperwork.'],
 ['Anvil Titan',6,'m',6,7,'guard,shield','', 'Guard. Shield.'],
 ['Chain Lightning',4,'s',0,0,'','dmgAll:3','Deal 3 damage to all enemy courtiers.'],
 ['The Stormforge Colossus',9,'m',9,9,'guard,swift','dmgAll:2','Guard. Swift. Arrival: 2 damage to all foes.'],
],
bloom: [
 ['Petal Squire',1,'m',1,3,'bloom','', 'Bloom: heal your hero 2 on arrival.'],
 ['Rose Duelist',2,'m',3,2,'siphon','', 'Siphon. Every thorn is a signature.'],
 ['Garden Guardian',3,'m',2,5,'guard,bloom','', 'Guard. Bloom.'],
 ['Sunpetal Knight',5,'m',4,6,'shield,bloom','heal:4','Shield. Bloom. Arrival: heal 4.'],
 ['Spring Renewal',2,'s',0,0,'','heal:8','Heal your hero for 8.'],
 ['The First Gardener',7,'m',6,8,'guard,bloom','buff:1','Guard. Bloom. Arrival: your court +1/+1.'],
],
ashen: [
 ['Ashling',1,'m',2,1,'ember','', 'Ember: 1 damage to the enemy hero when it falls.'],
 ['Grave Usher',2,'m',2,2,'','summon:2/1','Arrival: summon a 2/1 Ashling.'],
 ['Coffin Knight',4,'m',4,4,'guard,ember','', 'Guard. Ember.'],
 ['Widow of Cinders',4,'m',3,4,'siphon','dmg:2','Siphon. Arrival: deal 2 to a random foe.'],
 ['Funeral Pyre',3,'s',0,0,'','dmgAll:2','Deal 2 damage to all enemy courtiers.'],
 ['The Ashen Emperor',8,'m',8,7,'guard,ember','summon:2/1','Guard. Ember. Arrival: summon a 2/1 Ashling.'],
],
crystal: [
 ['Chime Sprite',1,'m',1,2,'shield','', 'Shield. It rings when it is happy.'],
 ['Prism Archer',2,'m',3,2,'','dmg:1','Arrival: deal 1 damage to a random foe.'],
 ['Choir Cantor',3,'m',2,4,'','buff:1','Arrival: your courtiers gain +1/+1.'],
 ['Mirror Knight',5,'m',4,6,'guard,shield','', 'Guard. Shield.'],
 ['Perfect Chord',3,'s',0,0,'','buff:2','Give all your courtiers +2/+2.'],
 ['The Crystal Conductor',7,'m',6,8,'shield','buff:2','Shield. Arrival: your court +2/+2.'],
],
mire: [
 ['Bog Toad',1,'m',1,3,'venom','', 'Venom. Do not lick the courtier.'],
 ['Hexwife',2,'m',2,3,'','freeze','Arrival: freeze a random enemy courtier.'],
 ['Mire Brute',4,'m',5,5,'','', 'It is mostly swamp and opinions.'],
 ['Plague Gardener',4,'m',3,4,'venom,bloom','', 'Venom. Bloom.'],
 ['Swamp Gas',2,'s',0,0,'','dmgAll:1','Deal 1 damage to all enemy courtiers.'],
 ['Grandmother Mire',7,'m',7,8,'guard,venom','dmgAll:1','Guard. Venom. Arrival: 1 damage to all foes.'],
],
star: [
 ['Falling Starling',1,'m',2,1,'swift','', 'Swift. It fell upward.'],
 ['Comet Rider',3,'m',4,3,'swift,shield','', 'Swift. Shield.'],
 ['Astrologer Prime',3,'m',2,4,'','draw:1','Arrival: draw a card written in stars.'],
 ['Nebula Guardian',5,'m',4,7,'guard,shield','', 'Guard. Shield.'],
 ['Supernova',6,'s',0,0,'','dmgAll:4','Deal 4 damage to all enemy courtiers.'],
 ['The Starbound Sovereign',9,'m',9,9,'guard,shield','draw:2','Guard. Shield. Arrival: draw 2 cards.'],
],
neutral: [
 ['Lantern Bearer',1,'m',1,2,'bloom','', 'Bloom: heal your hero 2 on arrival.'],
 ['Court Jester',2,'m',3,2,'','', 'The joke is always on the other court.'],
 ['Wandering Bard',2,'m',2,2,'','draw:1','Arrival: draw a card.'],
 ['Shieldbearer',2,'m',1,4,'guard','', 'Guard.'],
 ['Duelist of the Ninth Bell',3,'m',4,3,'','', 'Nine bells. Eight were warnings.'],
 ['Mercenary Captain',4,'m',5,4,'','', 'Loyalty, invoiced monthly.'],
 ['Court Alchemist',3,'m',3,3,'','mana:1','Arrival: gain 1 lantern this turn.'],
 ['Banner Knight',4,'m',3,5,'','buff:1','Arrival: your courtiers gain +1/+1.'],
 ['Second Wind',1,'s',0,0,'','heal:5','Heal your hero for 5.'],
 ['Lantern Oil',0,'s',0,0,'','mana:2','Gain 2 lanterns this turn.'],
 ['Grand Ballroom',5,'s',0,0,'','draw:3','Draw 3 cards. Everyone dances.'],
 ['The Last Lantern',6,'m',6,6,'guard,shield','heal:4','Guard. Shield. Arrival: heal 4.'],
],
});

// 16 opponents: name, title, faction, hero HP, AI skill 1-5, taunt line
export const OPPONENTS = [
 ['Pippa Candlewick','Apprentice of the First Lantern','ember',22,1,'I lit this myself. Mostly.'],
 ['Old Bram','Keeper of the Frozen Gate','frost',24,1,'Mind the ice. Mind me more.'],
 ['Sister Bramble','Voice of the Hedge','thorn',26,2,'The garden has voted. You lose.'],
 ['Captain Selene','Admiral of the Seventh Wave','tide',26,2,'All hands. All tides. All mine.'],
 ['Vittorio Gilt','Chief Executive of Everything','gilded',28,2,'Your defeat is already invoiced.'],
 ['The Unlit Duchess','She Who Dims the Hall','umbral',28,3,'Shall we lower the lights?'],
 ['Foreman Karg','First Hammer of the Stormforge','storm',30,3,'I forge. You fold.'],
 ['Mother Rosalind','Warden of the First Flower','bloom',30,3,'Even weeds get one warning.'],
 ['General Cinderfall','Last of the Ashen Legion','ashen',32,3,'My army is already dead. Yours is next.'],
 ['Cantor Ilya','Conductor of Ten Thousand Voices','crystal',32,4,'Listen. That chord is your funeral.'],
 ['Grandmother Mire','The Swamp Remembers','mire',34,4,'Come closer, dearie. The bog is warm.'],
 ['Prince Aurelion','Heir of the Falling Stars','star',34,4,'I fell upward into this throne.'],
 ['The Lantern Thief','Stealer of Every Light','umbral',36,4,'Nice lantern. I will be taking it.'],
 ['Empress Pyralis','Sovereign of Coals, Reborn','ember',38,5,'Kneel, or be kindling.'],
 ['The Patient Avalanche','It Has Waited Long Enough','frost',40,5,'...'],
 ['The Last Lantern','Final Keeper of the Court','star',45,5,'When I go out, the game ends.'],
];

export const MODES = [
 { id:'campaign', name:'Campaign', icon:'map', desc:'40 nodes · 4 acts · 16 rival courts' },
 { id:'quick', name:'Quick Duel', icon:'swords', desc:'One duel vs a rival court' },
 { id:'draft', name:'Draft Arena', icon:'cards', desc:'Draft 15 picks, then battle' },
 { id:'puzzle', name:'Puzzle Trials', icon:'puzzle', desc:'12 lethal-in-one puzzles' },
 { id:'siege', name:'Endless Siege', icon:'shield', desc:'Survive waves, chase score' },
 { id:'bossrush', name:'Boss Rush', icon:'crown', desc:'All 16 rivals, one health pool' },
 { id:'mirror', name:'Mirror Match', icon:'mirror', desc:'Same deck. Pure skill.' },
 { id:'daily', name:'Daily Lantern', icon:'calendar', desc:'Seeded duel, new every day' },
];

// 40 campaign nodes across 4 acts; opponent index cycles with rising HP bonus
export const ACTS = ['Act I · The Lighting','Act II · The Dimming','Act III · The Long Night','Act IV · The Last Lantern'];
export const CAMPAIGN = Array.from({ length: 40 }, (_, i) => ({
  node: i + 1,
  act: Math.floor(i / 10),
  opp: Math.min(15, Math.floor(i * 16 / 40)),
  hpBonus: Math.floor(i / 4),
  name: ['Candlelit Steps','The Wax Market','Frostgate Toll','Hedge Maze','Tide Stairs','Gilded Arcade','Unlit Gallery','Thunder Foundry','Rose Cloister','Ashen Parade'][i % 10] + (i >= 10 ? ' ' + ['II','III','IV'][Math.floor(i / 10) - 1] : ''),
  reward: i % 10 === 9 ? 'Act Banner' : (i % 5 === 4 ? 'Golden Lantern' : 'Ember Shards'),
}));

// 12 puzzle trials: win this turn. board = your courtiers [atk,hp,kw], hand = card names, enemyHp, mana
export const PUZZLES = [
 { name:'First Spark', enemyHp:5, mana:3, board:[[3,2,'']], hand:['Lantern Lancer'], foeBoard:[] },
 { name:'Guard Duty', enemyHp:4, mana:4, board:[[2,2,''],[2,3,'']], hand:['Kindle the Court'], foeBoard:[[1,1,'guard']] },
 { name:'Venom Kiss', enemyHp:3, mana:2, board:[[4,2,'venom']], hand:['Lantern Lancer'], foeBoard:[[8,8,'guard']] },
 { name:'Oil and Flame', enemyHp:5, mana:1, board:[[2,2,'']], hand:['Lantern Oil','Lantern Lancer'], foeBoard:[] },
 { name:'The Bard Sings', enemyHp:6, mana:5, board:[[3,3,'']], hand:['Wandering Bard','Lantern Lancer'], foeBoard:[] },
 { name:'Kindled Gate', enemyHp:6, mana:6, board:[[4,4,''],[2,2,'']], hand:['Kindle the Court'], foeBoard:[[2,2,'guard']] },
 { name:'Ballroom Blitz', enemyHp:6, mana:8, board:[[3,2,'swift']], hand:['Grand Ballroom'], foeBoard:[] },
 { name:'Siphon Waltz', enemyHp:5, mana:3, board:[[5,2,'siphon']], hand:['Kindle the Court'], foeBoard:[[2,2,'guard']] },
 { name:'Ember Funeral', enemyHp:4, mana:4, board:[[4,1,'ember']], hand:['Kindle the Court'], foeBoard:[[1,1,'guard']] },
 { name:'Perfect Chord', enemyHp:10, mana:3, board:[[2,2,''],[2,2,''],[2,2,'']], hand:['Perfect Chord'], foeBoard:[] },
 { name:'Takeover Bid', enemyHp:7, mana:5, board:[[1,1,'']], hand:['Hostile Takeover'], foeBoard:[] },
 { name:'Last Lantern', enemyHp:12, mana:6, board:[[6,6,'guard,shield'],[2,2,'']], hand:['Comet Rider'], foeBoard:[] },
];

export const KEYWORD_TEXT = {
  guard:'Guard — enemies must attack this first',
  swift:'Swift — may attack the turn it arrives',
  shield:'Shield — ignores the first damage it takes',
  siphon:'Siphon — heals your hero for damage dealt',
  ember:'Ember — 1 damage to the enemy hero when it falls',
  bloom:'Bloom — heal your hero 2 when it arrives',
  frost:'Frost — freezes whatever it damages',
  venom:'Venom — destroys any courtier it damages',
};

export function allCards() {
  const out = [];
  for (const [faction, list] of Object.entries(CARDS))
    for (const c of list) out.push({ faction, name:c[0], cost:c[1], type:c[2], atk:c[3], hp:c[4], kw:c[5]?c[5].split(','):[], effect:c[6], text:c[7] });
  return out;
}
export function cardByName(name) { return allCards().find(c => c.name === name); }
export function factionById(id) { return FACTIONS.find(f => f.id === id); }

// A 30-card deck: faction uniques x3 (18) + 12 neutrals
export function buildDeck(factionId, rng) {
  const deck = [];
  for (const c of allCards().filter(c => c.faction === factionId))
    for (let i = 0; i < 3; i++) deck.push({ ...c });
  for (const c of allCards().filter(c => c.faction === 'neutral')) deck.push({ ...c });
  for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}
