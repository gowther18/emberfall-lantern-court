// EMBERFALL art module: every image is drawn in code (inline SVG).
// Faction sigils, courtier portraits, hero portraits, card-back pattern,
// and the title-screen lantern hall backdrop. No external assets.

const PATHS = {
  flame: 'M32 4 C38 16 48 22 48 36 a16 16 0 1 1 -32 0 C16 24 26 16 32 4 Z M32 26 c4 6 8 8 8 14 a8 8 0 1 1 -16 0 c0-6 4-8 8-14Z',
  snow: 'M32 4 v56 M8 18 l48 28 M56 18 L8 46 M32 4 l-7 9 M32 4 l7 9 M32 60 l-7-9 M32 60 l7-9',
  thorn: 'M32 60 C32 40 30 22 18 8 M32 44 C40 36 48 34 56 36 M32 32 C24 26 16 25 9 28 M18 8 l-3 10 M56 36 l-10 1 M9 28 l9 4',
  wave: 'M4 24 q10-12 20 0 t20 0 t16 0 M4 40 q10-12 20 0 t20 0 t16 0 M4 54 q10-10 20 0 t20 0',
  coin: 'M32 6 a26 26 0 1 0 0 52 a26 26 0 1 0 0-52 M32 18 v28 M24 24 q8-6 16 0 q-2 8-16 8 q14 2 16 8 q-8 6-16 0',
  moon: 'M44 6 a26 26 0 1 0 14 38 A30 30 0 0 1 44 6Z',
  bolt: 'M36 2 L14 36 h14 L24 62 L52 26 H36 Z',
  bloom: 'M32 32 m-6 0 a6 6 0 1 0 12 0 a6 6 0 1 0-12 0 M32 8 c6 8 6 14 0 18 c-6-4-6-10 0-18 M56 32 c-8 6-14 6-18 0 c4-6 10-6 18 0 M32 56 c-6-8-6-14 0-18 c6 4 6 10 0 18 M8 32 c8-6 14-6 18 0 c-4 6-10 6-18 0',
  skull: 'M16 28 a16 15 0 1 1 32 0 c0 8-4 10-4 16 h-24 c0-6-4-8-4-16 M24 30 a4 5 0 1 0 0 .1 M40 30 a4 5 0 1 0 0 .1 M28 52 v6 M36 52 v6',
  gem: 'M18 10 h28 l10 16 L32 58 L8 26 Z M8 26 h48 M32 58 L22 26 l6-16 M32 58 l10-32 l-6-16',
  frog: 'M14 22 a7 7 0 1 0 0 .1 M50 22 a7 7 0 1 0 0 .1 M10 40 a22 16 0 0 0 44 0 a22 16 0 0 0-44 0 M22 46 q10 6 20 0',
  star: 'M32 4 l7 19 20 1-16 13 5 20-16-11-16 11 5-20L5 24l20-1Z',
  map: 'M8 14 l16-6 16 6 16-6 v42 l-16 6-16-6-16 6Z M24 8 v42 M40 14 v42',
  swords: 'M10 6 l34 34 M54 6 L20 40 M44 34 l10 10 M20 34 L10 44 M38 44 l6 6 M26 44 l-6 6',
  cards: 'M18 8 h28 v40 h-28Z M10 18 h8 v38 h28 v-8',
  puzzle: 'M24 8 h16 v10 a6 6 0 1 0 8 8 h8 v30 h-24 v-10 a6 6 0 1 1-8-8 h-8 v-30Z',
  shield: 'M32 4 l22 8 v18 c0 16-10 26-22 32 C20 56 10 46 10 30 V12Z M32 14 v36',
  crown: 'M8 48 L14 20 l14 14 L32 12 l4 22 14-14 6 28Z M10 56 h44',
  mirror: 'M32 6 a18 22 0 1 0 0 44 a18 22 0 1 0 0-44 M32 50 v10 M22 62 h20',
  calendar: 'M10 14 h44 v42 h-44Z M10 26 h44 M20 8 v12 M44 8 v12 M20 38 h6 M30 38 h6 M40 38 h6',
  lantern: 'M26 8 h12 M24 14 h16 l4 26 a14 10 0 0 1-24 0Z M32 24 c4 5 6 7 6 11 a6 6 0 1 1-12 0 c0-4 2-6 6-11Z M28 54 h8',
};

export function icon(name, size = 24, color = 'currentColor', width = 3.4) {
  const filled = ['flame','moon','bolt','star','coin'].includes(name);
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">` +
    `<path d="${PATHS[name] || PATHS.star}" fill="${filled ? color : 'none'}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" fill-rule="evenodd"/></svg>`;
}

// Deterministic courtier portrait: hooded silhouette, faction sigil, lantern glow.
export function portrait(faction, seedNum, size = 64) {
  const h = faction.hue, v = seedNum % 5;
  const hood = ['M32 8 C18 8 12 22 13 34 L10 62 h44 L51 34 C52 22 46 8 32 8Z',
    'M32 6 L50 30 L54 62 H10 L14 30Z',
    'M32 10 a17 17 0 1 1 0 34 a17 17 0 1 1 0-34 M14 62 c2-12 9-17 18-17 s16 5 18 17Z',
    'M20 62 L24 24 a12 14 0 1 1 16 0 L44 62Z',
    'M32 4 l6 12 14-4-6 14 12 8-14 4 2 24 H18 l2-24-14-4 12-8-6-14 14 4Z'][v];
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <defs><radialGradient id="g${h}-${seedNum}" cx="50%" cy="38%"><stop offset="0%" stop-color="hsl(${h},85%,72%)"/><stop offset="55%" stop-color="hsl(${h},70%,42%)"/><stop offset="100%" stop-color="hsl(${h},65%,18%)"/></radialGradient></defs>
    <rect width="64" height="64" fill="url(#g${h}-${seedNum})"/>
    <circle cx="32" cy="26" r="17" fill="hsla(${h},90%,82%,.35)"/>
    <path d="${hood}" fill="hsl(${h},45%,13%)"/>
    <ellipse cx="32" cy="27" rx="8.5" ry="10" fill="hsl(${h},60%,78%)"/>
    <circle cx="28.6" cy="26" r="1.5" fill="#1a1024"/><circle cx="35.4" cy="26" r="1.5" fill="#1a1024"/>
    <path d="M28 33 q4 3 8 0" stroke="#1a1024" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <g transform="translate(21,40) scale(.34)"><path d="${PATHS[faction.icon]}" fill="hsl(${h},90%,78%)" stroke="hsl(${h},90%,78%)" stroke-width="4" fill-rule="evenodd"/></g>
  </svg>`;
}

// Title backdrop: the Lantern Court hall — arches, hanging lanterns, embers.
export function hallBackdrop(w = 1280, h = 480) {
  let lanterns = '', embers = '', arches = '';
  for (let i = 0; i < 9; i++) {
    const x = 70 + i * 143, y = 46 + (i % 3) * 34, s = 0.8 + (i % 3) * 0.28;
    lanterns += `<g transform="translate(${x},${y}) scale(${s})"><line x1="0" y1="${-y}" x2="0" y2="-14" stroke="#5a4370" stroke-width="2"/>` +
      `<circle r="30" fill="hsla(38,95%,62%,.20)"/><path d="M-13,-14 h26 l6,30 a16,11 0 0 1-38,0Z" fill="#2a1838" stroke="#e8a33d" stroke-width="2.4"/>` +
      `<path d="M0,-4 c6,7 8,10 8,15 a8,8 0 1 1-16,0 c0,-5 2,-8 8,-15Z" fill="#ffcf7a"/></g>`;
  }
  for (let i = 0; i < 7; i++) {
    const x = i * 200 - 40;
    arches += `<path d="M${x},${h} V190 Q${x + 100},70 ${x + 200},190 V${h}" fill="none" stroke="hsla(270,40%,55%,.30)" stroke-width="14"/>`;
  }
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % w, y = (i * 97) % h, r = 1 + (i % 3);
    embers += `<circle cx="${x}" cy="${y}" r="${r}" fill="hsla(${28 + (i % 4) * 8},95%,66%,${0.35 + (i % 5) * 0.13})"/>`;
  }
  return `<svg width="100%" height="100%" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="hall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1d1033"/><stop offset="55%" stop-color="#2b1745"/><stop offset="100%" stop-color="#120a20"/></linearGradient>
    <radialGradient id="floor" cx="50%" cy="88%"><stop offset="0%" stop-color="hsla(36,90%,55%,.34)"/><stop offset="100%" stop-color="transparent"/></radialGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#hall)"/>${arches}
    <rect width="${w}" height="${h}" fill="url(#floor)"/>${lanterns}${embers}</svg>`;
}

export function cardBack(size = 64) {
  return `<svg width="${size}" height="${size * 1.4}" viewBox="0 0 64 90" aria-hidden="true">
    <rect x="2" y="2" width="60" height="86" rx="7" fill="#241239" stroke="#e8a33d" stroke-width="2.4"/>
    <rect x="8" y="8" width="48" height="74" rx="5" fill="none" stroke="hsla(38,85%,60%,.55)" stroke-width="1.4"/>
    <g transform="translate(14,24) scale(.56)"><path d="${PATHS.lantern}" fill="none" stroke="#ffcf7a" stroke-width="4" stroke-linecap="round"/></g>
    <text x="32" y="80" text-anchor="middle" font-size="7.5" fill="#ffcf7a" letter-spacing="1.5">EMBERFALL</text></svg>`;
}
