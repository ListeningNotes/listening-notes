// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
'use client';
// The screensaver: album art that never stops moving, full screen, with
// nothing on it but the LN. mark. It is the profile, the first page on a
// phone, and the row comes back to it after a while untouched (HomeNav).
//
// Rooms, a new one each time the app opens (roomNow): Fizzy, Clouds,
// Columns, Pan and Pile. Each is a field, not a show: many whole, square
// albums spread evenly over the screen, moving steadily one way, nothing
// happening (DECISIONS). Fizzy is redrawn from the parked screensavers in
// session_components/backgrounds/ ("Echo's" below); the games and the rest
// that were tried are in git.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { readArtColor, sizedAlbumArt } from '../../library/music_data_api';

const HUNG = 40;

// The covers a room is made of: the newest first, each loaded once.
function useCovers(entries, count, firstSize) {
  const [covers, setCovers] = useState([]);
  const key = entries.slice(0, count).map(e => e.album_art).join('|');
  useEffect(() => {
    const list = entries.filter(e => e.album_art).slice(0, count);
    setCovers(list.map((e, i) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = sizedAlbumArt(e.album_art, i === 0 ? firstSize : 240);
      return img;
    }));
    // The list is keyed on the addresses, not the array, which is new on every fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return covers;
}

function drawCover(pen, img, x, y, s, r) {
  pen.save();
  pen.beginPath(); pen.roundRect(x, y, s, s, r); pen.clip();
  if (img.complete && img.naturalWidth) pen.drawImage(img, x, y, s, s);
  else { pen.fillStyle = 'rgba(255,255,255,0.12)'; pen.fillRect(x, y, s, s); }
  pen.restore();
}

// A room's canvas: sized to the screen, drawn every frame while it shows,
// held on one frame under reduced motion, and idle at a desk's width.
function Canvas({ draw, still }) {
  const ref = useRef(null);
  const paint = useRef(draw);
  useEffect(() => { paint.current = draw; }, [draw]);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const pen = canvas.getContext('2d');
    let raf = 0, idle = 0, W = 0, H = 0;
    const size = () => {
      const d = window.devicePixelRatio || 1;
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d;
      pen.setTransform(d, 0, 0, d, 0, 0);
    };
    size();
    const start = performance.now();
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const frame = now => {
      // Not drawn at this width (a desk): look again in a second rather than paint nothing sixty times one.
      if (!canvas.clientWidth) { idle = window.setTimeout(() => { size(); raf = requestAnimationFrame(frame); }, 1000); return; }
      if (!W) size();
      paint.current(pen, W, H, quiet ? 0 : (now - start) / 1000);
      if (!quiet && !still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', size);
    return () => { cancelAnimationFrame(raf); window.clearTimeout(idle); window.removeEventListener('resize', size); };
  }, [still]);
  return <canvas className="pl-art" ref={ref} aria-hidden="true" />;
}

// The screensaver and the wall are one set of albums, so a room can settle
// into the wall and lift off it again. Every room is drawn the same way: a
// list of covers, each where it is at a moment, so any room — the bubbles, a
// game — can turn into the wall. With `scatter`, each cover on the wall's
// screen is taken by the nearest cover in the room, which glides into its
// place and settles there as it; a place with no cover near enough to take
// it is poured out of the nearest one, so one bouncing cover becomes the
// whole wall; the covers with no place drift off past the nearest edge.
// `arrive` is the same in reverse. Nothing passes either while the
// screensaver is a page of its own (Screensaver, inPane). The ground is the
// page's own colour, Day or Night, so nothing changes colour on the way in.
export const SCATTER_MS = 1250;
const MOVE_S = 1.2;

const smooth = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const between = (a, b, k) => a + (b - a) * k;
const clamp01 = v => Math.max(0, Math.min(1, v));
const luckOf = key => { let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(Math.sin(h)) % 1; };
// The wall's covers on the screen just now: where each is, its picture and
// its corners.
function wallCovers(W, H) {
  return [...document.querySelectorAll('.hn-pane--home [data-tile-slug] .ft-art')]
    .map(img => ({ img, r: img.getBoundingClientRect() }))
    .filter(({ r }) => r.width > 0 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W)
    .map(({ img, r }) => ({
      img, x: r.left, y: r.top, s: r.width,
      round: parseFloat(getComputedStyle(img.closest('.ft-face') || img).borderTopLeftRadius) || 9,
    }));
}

// ── The rooms ────────────────────────────────────────────────────────────
// Each takes the covers, the screen and the moment, and gives back the
// covers as they stand: { key, img, x, y, s, round, glow }. `glow` is how far
// a cover lifts off the ground.

// Where the screen is open: under the top row, and above and below the
// profile's card, so a room can keep what matters where it can be seen.
// Measured off the page; a screen with no card gets thirds.
function openings(W, H) {
  const at = el => el?.getBoundingClientRect();
  const art = at(document.querySelector('.saver--pane .pl-art')), card = at(document.querySelector('.saver--pane .ld'));
  const bar = at(document.querySelector('.hdr'));
  const y0 = art?.top || 0, x0 = art?.left || 0, has = card && card.width;
  // The bio bubble stands over the card and comes and goes, so its room is
  // kept whether it is up or not: measured unscaled, off the row it rises from.
  const bubble = document.querySelector('.saver--pane .ld-bubble');
  const row = bubble && at(bubble.parentElement);
  const over = row ? row.top - 4 - bubble.offsetHeight : Infinity;
  return {
    top: bar && bar.height ? bar.bottom - y0 : H * 0.1,
    cardTop: has ? Math.min(card.top, over) - y0 : H * 0.35, cardBottom: has ? card.bottom - y0 : H * 0.7,
    cardLeft: has ? card.left - x0 : W * 0.06, cardRight: has ? card.right - x0 : W * 0.94,
  };
}

// Covers at three depths: the far ones small, slow and hazed into the wash,
// the near ones large, quick and sharp. Each depth's covers are spread
// across the screen by the golden ratio, so no side is heavier than the
// other.
const DEPTHS = [
  { n: 9, size: [0.06, 0.1], speed: [14, 20], haze: 0.55, glow: 4, sway: 8 },
  { n: 7, size: [0.13, 0.19], speed: [26, 34], haze: 0.25, glow: 12, sway: 14 },
  { n: 4, size: [0.26, 0.33], speed: [44, 56], haze: 0, glow: 28, sway: 20 },
];
// Fizzy (Echo's): covers rising like bubbles, each swaying as it goes up.
function fizzy(covers, W, H, when) {
  const n = covers.length, out = [];
  let k = 0;
  DEPTHS.forEach((d, li) => {
    for (let i = 0; i < d.n; i++, k++) {
      const a = luckOf(`dz${li}.${i}`), b = luckOf(`db${li}.${i}`);
      const s = Math.round(W * between(d.size[0], d.size[1], a));
      const speed = between(d.speed[0], d.speed[1], b), span = H + s * 2;
      const run = when * speed + ((i + a * 0.6) / d.n) * span, lap = Math.floor(run / span), into = run - lap * span;
      const lane = (i * 0.618034 + li * 0.37) % 1;
      out.push({
        key: `dz${li}.${i}`, img: covers[(k * 7 + lap * 5) % n],
        x: lane * (W - s) + Math.sin(when * (0.3 + a * 0.4) + i) * d.sway, y: H - into,
        s, round: Math.max(4, s * 0.06), glow: d.glow, haze: d.haze,
      });
    }
  });
  return out;
}

// Clouds: the three depths drifting sideways across the screen, the far ones
// slow and high in the haze, like weather going over.
function clouds(covers, W, H, when) {
  const n = covers.length, out = [];
  let k = 0;
  DEPTHS.forEach((d, li) => {
    for (let i = 0; i < d.n; i++, k++) {
      const a = luckOf(`cl${li}.${i}`), b = luckOf(`cb${li}.${i}`);
      const s = Math.round(W * between(d.size[0], d.size[1], a));
      const speed = between(d.speed[0], d.speed[1], b) * 0.7, span = W + s * 2;
      const run = when * speed + ((i + a * 0.6) / d.n) * span, lap = Math.floor(run / span), into = run - lap * span;
      const lane = (i * 0.618034 + li * 0.29) % 1;
      out.push({
        key: `cl${li}.${i}`, img: covers[(k * 7 + lap * 5) % n],
        x: into - s, y: lane * (H - s) + Math.sin(when * (0.25 + a * 0.3) + i) * d.sway,
        s, round: Math.max(4, s * 0.06), glow: d.glow, haze: d.haze,
      });
    }
  });
  return out;
}

// Pan: a wall of albums wider than any screen, in single and double
// squares, the view gliding slowly across it on a diagonal. The wall is one
// six-by-six pattern laid over and over, each copy hung with other albums.
const PAN_SIDE = 6;
const PAN_BLOCKS = (() => {
  const taken = Array.from({ length: PAN_SIDE }, () => Array(PAN_SIDE).fill(false)), out = [];
  for (let r = 0; r < PAN_SIDE; r++) for (let c = 0; c < PAN_SIDE; c++) {
    if (taken[r][c]) continue;
    const k = r + 1 < PAN_SIDE && c + 1 < PAN_SIDE && !taken[r][c + 1] && luckOf(`pn${r}.${c}`) < 0.4 ? 2 : 1;
    for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) taken[r + j][c + i] = true;
    out.push({ r, c, k });
  }
  return out;
})();
function pan(covers, W, H, when) {
  const n = covers.length, out = [], cell = W / 3.6, gap = 8, span = PAN_SIDE * cell;
  const ox = when * 11, oy = when * 7;
  for (let py = Math.floor(oy / span) - 1; py * span - oy < H; py++) {
    for (let px = Math.floor(ox / span) - 1; px * span - ox < W; px++) {
      PAN_BLOCKS.forEach((b, bi) => {
        const x = px * span + b.c * cell - ox, y = py * span + b.r * cell - oy, s = b.k * cell - gap;
        if (x > W || y > H || x + s < 0 || y + s < 0) return;
        const pick = Math.floor(luckOf(`pp${px}.${py}.${bi}`) * 997);
        out.push({ key: `pn${px}.${py}.${bi}`, img: covers[pick % n], x: x + gap / 2, y: y + gap / 2, s, round: Math.max(5, s * 0.05), glow: 6 + b.k * 4 });
      });
    }
  }
  return out;
}

// Columns: the whole screen covered, edge to edge, in columns of albums set
// at a slight slant; each column glides up or down at its own slow pace, the
// next one the other way, so the wall is always moving and never empty.
function columns(covers, W, H, when) {
  const n = covers.length, out = [], tilt = -0.16, cos = Math.cos(tilt), sin = Math.sin(tilt);
  const s = Math.round(W * 0.3), step = s + 8, reach = Math.hypot(W, H);
  const across = Math.ceil(reach / step) + 1, down = Math.ceil(reach / step) + 2;
  for (let c = 0; c < across; c++) {
    const dir = c % 2 ? 1 : -1, speed = 9 + 9 * luckOf(`co${c}`);
    const run = when * speed * dir + c * 53, shift = ((run % step) + step) % step, lap = Math.floor(run / step);
    const x0 = (c - (across - 1) / 2) * step;
    for (let r = 0; r < down; r++) {
      const y0 = (r - down / 2) * step + shift;
      const X = W / 2 + x0 * cos - y0 * sin, Y = H / 2 + x0 * sin + y0 * cos;
      if (X < -s || X > W + s || Y < -s || Y > H + s) continue;
      out.push({
        key: `co${c}.${r}`, img: covers[(((c * 13 + r - lap) % n) + n) % n],
        x: X - s / 2, y: Y - s / 2, s, round: Math.max(5, s * 0.05), glow: 8, rot: tilt,
      });
    }
  }
  return out;
}

// The rooms with a game in them keep their own state from frame to frame:
// `init` makes it, `step` moves it on by `dt` seconds, `sprites` gives its
// covers as the others do, and `under` and `over` draw what is not a cover
// while it is at rest.

// Pile: a mosaic building up from the floor. Albums drift straight down,
// each the size of one to five squares of a five-wide grid, and land flat
// on what is under them, so the wall fills with no holes; once the screen is
// full it holds a moment, then the floor opens and it all goes, to start
// again.
const PILE_COLS = 5;
const PILE_SIZES = [[1, 30], [2, 34], [3, 22], [4, 9], [5, 5]];
const pile = {
  init(W, H) {
    const cell = W / PILE_COLS;
    return { cell, rows: Math.ceil(H / cell), heights: Array(PILE_COLS).fill(0), pieces: [], gone: [], idx: 0, wait: 0.2, full: 0 };
  },
  // The next piece: on the lowest stretch of the pile, as wide as that
  // stretch allows, so it lands flat.
  next(st) {
    const low = Math.min(...st.heights);
    const runs = [];
    for (let c = 0; c < PILE_COLS;) {
      if (st.heights[c] !== low) { c++; continue; }
      let e = c; while (e < PILE_COLS && st.heights[e] === low) e++;
      runs.push([c, e - c]); c = e;
    }
    const [start, len] = runs[Math.floor(Math.random() * runs.length)];
    const most = Math.min(len, st.rows - low);
    const sizes = PILE_SIZES.filter(([k]) => k <= most);
    let roll = Math.random() * sizes.reduce((t, [, w]) => t + w, 0), k = 1;
    for (const [size, w] of sizes) { roll -= w; if (roll <= 0) { k = size; break; } }
    const col = start + Math.floor(Math.random() * (len - k + 1));
    for (let c = col; c < col + k; c++) st.heights[c] = low + k;
    return { col, k, row: low, y: -k * st.cell - Math.random() * 30, vy: 0, bounced: false, idx: st.idx++ };
  },
  step(st, dt, W, H) {
    // Gentle: a soft pull, a slow top speed, and a settle rather than a bounce.
    const g = 420, most = 240, { cell } = st;
    const full = st.heights.every(h => h >= st.rows);
    if (!full) {
      st.wait -= dt;
      if (st.wait <= 0) { st.pieces.push(pile.next(st)); st.wait = 1.1 + Math.random() * 0.8; }
    } else if (st.pieces.every(p => p.landed)) {
      st.full += dt;
      if (st.full > 2.5) {
        st.gone = st.pieces; st.pieces = []; st.full = 0;
        st.heights = Array(PILE_COLS).fill(0); st.wait = 1.2;
      }
    }
    for (const p of st.pieces) {
      if (p.landed) continue;
      const rest = H - (p.row + p.k) * cell;
      p.vy = Math.min(most, p.vy + g * dt); p.y += p.vy * dt;
      if (p.y < rest) continue;
      p.y = rest;
      if (!p.bounced && p.vy > 150) { p.vy = -p.vy * 0.12; p.bounced = true; continue; }
      p.vy = 0; p.landed = true;
    }
    for (const q of st.gone) { q.vy = Math.min(most * 1.6, Math.max(q.vy, 0) + g * dt); q.y += q.vy * dt; }
    st.gone = st.gone.filter(q => q.y < H + cell);
  },
  sprites(st, covers) {
    const n = covers.length, pad = 2;
    return [...st.gone, ...st.pieces].map(p => {
      const s = p.k * st.cell - pad * 2;
      return { key: `pile${p.idx}`, img: covers[p.idx % n], x: p.col * st.cell + pad, y: p.y + pad, s, round: Math.max(5, s * 0.04), glow: 6 + p.k * 4 };
    });
  },
};

const ROOMS = { fizzy, clouds, columns, pan, pile };
const TURN = Object.keys(ROOMS);
// A new wallpaper each time the app opens from cold, never the one it had
// last time, and the same one until it is closed: chosen once per load of
// the page, so moving between pages keeps it. The last one is remembered in
// this browser only; with nothing remembered any of them will do.
const LAST_ROOM = 'ln_saver_room';
let openedOn = null;
function roomNow() {
  if (openedOn) return openedOn;
  let last = null;
  try { last = localStorage.getItem(LAST_ROOM); } catch { /* private window: any room will do */ }
  const choices = TURN.filter(name => name !== last);
  openedOn = choices[Math.floor(Math.random() * choices.length)];
  try { localStorage.setItem(LAST_ROOM, openedOn); } catch { /* not remembered, no harm */ }
  return openedOn;
}

// The page's own ground, Day or Night.
const groundNow = () => getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim() || '#16140f';

// ── The wash ──────────────────────────────────────────────────────────────
// Two soft glows drifting slowly over the ground, in the colour of the album
// logged last (the one playing, while live): pale by Day, deep by Night. It
// follows the Day/Night switch, never the clock (Miyel, 2026-12-03: "match
// the lightswitch… not the real day"). A cover with hardly any colour
// leaves the ground plain.
function washOver(pen, W, H, t, hue, night) {
  if (hue == null) return;
  const [light, strength] = night ? [32, 0.5] : [74, 0.62];
  [hue, (hue + 40) % 360].forEach((h, k) => {
    const x = W * (k ? 0.8 : 0.2) + Math.sin(t * 0.07 + k * 2) * 40;
    const y = H * (k ? 0.75 : 0.3) + Math.cos(t * 0.05 + k) * 50;
    const glow = pen.createRadialGradient(x, y, 0, x, y, W * 0.9);
    glow.addColorStop(0, `hsla(${h}, 60%, ${light}%, ${strength})`);
    glow.addColorStop(1, `hsla(${h}, 60%, ${light}%, 0)`);
    pen.fillStyle = glow;
    pen.fillRect(0, 0, W, H);
  });
}

function Living({ entries, still, scatter = false, arrive = false }) {
  const covers = useCovers(entries, HUNG, 360);
  const washHue = useRef(null);
  const firstArt = entries.find(e => e.album_art)?.album_art || '';
  useEffect(() => {
    if (!firstArt) { washHue.current = null; return undefined; }
    let alive = true;
    readArtColor(firstArt).then(c => { if (alive) washHue.current = c && !c.plain ? Math.round(c.hue) : null; });
    return () => { alive = false; };
  }, [firstArt]);
  const plan = useRef(null);
  const game = useRef({});
  useEffect(() => () => document.documentElement.removeAttribute('data-settling'), []);
  // A room by name: its covers as they stand, each game room kept going in
  // its own box.
  const roomOf = (name, W, H, t, moveOn) => {
    const def = ROOMS[name] || fizzy;
    if (typeof def !== 'object') return { def, box: {}, lay: def };
    const box = game.current[name] || (game.current[name] = {});
    if (!box.state || box.W !== W || box.H !== H) { box.state = def.init(W, H); box.W = W; box.H = H; box.last = t; }
    const dt = Math.min(0.1, Math.max(0, t - box.last)); box.last = t;
    if (moveOn) def.step(box.state, dt, W, H, covers);
    return { def, box, lay: list => def.sprites(box.state, list, W, H) };
  };
  const draw = (pen, W, H, t) => {
    const n = covers.length;
    const name = roomNow();
    // Held where it was the moment it was tapped.
    const { def, box, lay } = roomOf(name, W, H, t, !scatter && n > 0);
    const moving = scatter ? 'settle' : arrive ? 'arrive' : null;
    if (moving && n && (!plan.current || plan.current.kind !== moving)) {
      const standing = lay(covers, W, H, t, false);
      const free = new Set(standing.map(c => c.key));
      const at = new Map(standing.map(c => [c.key, c]));
      const pairs = [], born = [];
      const tiles = wallCovers(W, H);
      // The nearest cover takes each place; a place with none left is poured
      // out of the nearest cover there is, so the covers multiply into the wall.
      // A cover showing the album a place holds goes home to it first.
      const album = img => (img?.currentSrc || img?.src || '').replace(/\/[^/]*$/, '');
      const offers = [];
      tiles.forEach((tile, ti) => standing.forEach(c => offers.push({
        ti, c, d: Math.hypot(c.x + c.s / 2 - tile.x - tile.s / 2, c.y + c.s / 2 - tile.y - tile.s / 2)
          - (album(c.img) === album(tile.img) ? W + H : 0),
      })));
      offers.sort((m, o) => m.d - o.d);
      const placed = new Set();
      for (const { ti, c } of offers) {
        if (placed.has(ti) || !free.has(c.key)) continue;
        placed.add(ti); free.delete(c.key); pairs.push({ key: c.key, tile: tiles[ti] });
      }
      const left = tiles.filter((_, ti) => !placed.has(ti));
      for (const tile of left) {
        let best = null, far = Infinity;
        for (const c of standing) {
          const d = (c.x + c.s / 2 - tile.x - tile.s / 2) ** 2 + (c.y + c.s / 2 - tile.y - tile.s / 2) ** 2;
          if (d < far) { far = d; best = c; }
        }
        if (best) born.push({ key: best.key, tile, d: Math.sqrt(far) });
      }
      // Poured in order of distance, the near places first.
      const reach = Math.max(1, ...born.map(b => b.d));
      born.forEach(b => { b.delay = (b.d / reach) * 0.35; });
      plan.current = { kind: moving, from: t, pairs, born, free, frozen: moving === 'settle' ? at : null };
      document.documentElement.setAttribute('data-settling', '');
    }
    if (!moving) plan.current = null;
    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const p = plan.current ? (quiet ? 1 : Math.min(1, (t - plan.current.from) / MOVE_S)) : 0;
    const kind = plan.current?.kind;
    const landed = kind === 'arrive' && p >= 1;
    if (landed) document.documentElement.removeAttribute('data-settling');
    // The ground is there at rest; while the covers move, the page under it —
    // the same colour — shows through.
    const night = document.documentElement.getAttribute('data-theme') === 'dark';
    if (!kind || landed) { pen.fillStyle = groundNow(); pen.fillRect(0, 0, W, H); washOver(pen, W, H, t, washHue.current, night); }
    else pen.clearRect(0, 0, W, H);
    if (!n) return;
    const live = lay(covers, W, H, t, !kind || landed);
    const byKey = new Map(live.map(c => [c.key, c]));
    // Where a room's cover is: held where it was tapped going in, moving on
    // its way coming out.
    const where = key => plan.current?.frozen?.get(key) || byKey.get(key);
    const paint = (x, y, s, round, img, glow, lift) => {
      if (lift > 0.02) {
        pen.shadowColor = `rgba(0,0,0,${(night ? 0.45 : 0.22) * lift})`; pen.shadowBlur = glow * lift; pen.shadowOffsetY = 6 * lift;
        pen.fillStyle = '#000'; pen.beginPath(); pen.roundRect(x, y, s, s, round); pen.fill();
        pen.shadowColor = 'transparent';
      }
      drawCover(pen, img, x, y, s, round);
    };
    if (!kind || landed) {
      def.under?.(pen, box.state, W, H, night);
      // A far cover is hazed toward the wash's colour, so depth reads as
      // colour too; with no wash, toward the ground.
      const haze = washHue.current != null ? `hsl(${washHue.current}, 45%, ${night ? 16 : 86}%)` : groundNow();
      for (const c of live) {
        const turned = c.rot ? 1 : 0;
        if (turned) { pen.save(); pen.translate(c.x + c.s / 2, c.y + c.s / 2); pen.rotate(c.rot); pen.translate(-(c.x + c.s / 2), -(c.y + c.s / 2)); }
        paint(c.x, c.y, c.s, c.round, c.img, c.glow, 1);
        if (c.haze) { pen.save(); pen.globalAlpha = c.haze; pen.fillStyle = haze; pen.beginPath(); pen.roundRect(c.x, c.y, c.s, c.s, c.round); pen.fill(); pen.restore(); }
        if (turned) pen.restore();
      }
      def.over?.(pen, box.state, W, H, night);
      return;
    }
    const { pairs, born, free } = plan.current;
    // The covers with no place go out past the nearest edge, or come in from it.
    for (const key of free) {
      const c = where(key);
      if (!c) continue;
      const luck = luckOf(key);
      const g = kind === 'settle' ? smooth(p) : 1 - smooth(p);
      const q = clamp01((g - luck * 0.3) / 0.7);
      let { x, y } = c;
      const ox = x + c.s / 2 - W / 2, oy = y + c.s / 2 - H / 2, far = Math.hypot(ox, oy) || 1;
      const out = q * q * Math.max(W, H) * 1.3;
      x += (ox / far) * out; y += (oy / far) * out;
      pen.save();
      pen.translate(x + c.s / 2, y + c.s / 2); pen.rotate((luck - 0.5) * q * 1.4); pen.translate(-(x + c.s / 2), -(y + c.s / 2));
      paint(x, y, c.s, c.round, c.img, c.glow, 1);
      pen.restore();
    }
    // A cover between its place in the room and its place on the wall.
    const glide = (c, tile, delay) => {
      const e = smooth(clamp01((p - delay) / (1 - delay)));
      const k = kind === 'settle' ? e : 1 - e;
      paint(between(c.x, tile.x, k), between(c.y, tile.y, k), between(c.s, tile.s, k), between(c.round, tile.round, k),
        tile.img, c.glow, 1 - k);
    };
    // The poured ones under the cover they come out of.
    for (const b of born) { const c = where(b.key); if (c) glide(c, b.tile, b.delay); }
    for (const pr of pairs) { const c = where(pr.key); if (c) glide(c, pr.tile, 0); }
  };
  return <Canvas draw={draw} still={still} />;
}

// ── The screensaver ──────────────────────────────────────────────────────
// A room, full screen and nothing else on it but the LN. mark. It is on
// screen while the journal opens, and the sleeping database takes a few
// seconds to wake: a still page in that time looks broken. It cannot wait
// for the albums, which are the slow part, so it draws the covers this
// browser remembers from the last time the journal was open. A browser that
// remembers none — a new phone, a visitor — has nothing to draw until the
// albums come.
const REMEMBERED = 'ln_saver_covers';
export function rememberCovers(entries) {
  const list = entries.filter(e => e.album_art).slice(0, HUNG).map(e => e.album_art);
  if (!list.length) return;
  try { localStorage.setItem(REMEMBERED, JSON.stringify(list)); } catch { /* storage off: no loading screen */ }
}
let rememberedRaw = null, rememberedList = [];
function rememberedNow() {
  let raw = null;
  try { raw = localStorage.getItem(REMEMBERED); } catch { /* storage off */ }
  if (raw !== rememberedRaw) {
    rememberedRaw = raw;
    try { rememberedList = (JSON.parse(raw) || []).map(album_art => ({ album_art })); } catch { rememberedList = []; }
  }
  return rememberedList;
}
const NONE = [];
// Whether this browser has covers to open on, read once the page is the
// browser's (a server never does).
export function useRemembered() {
  return useSyncExternalStore(() => () => {}, rememberedNow, () => NONE);
}

// It is also the profile (Landing.js), handed in as children and set at its
// foot, with the mark moved to the top: one screen that anybody opens a
// journal to, the keeper and a visitor alike.
// While the keeper is logging, every cover in it is the album playing, moving
// as the covers always do — the screensaver broadcasting the listen until a saver of its own
// is thought of. `live` is that album's art.
// `inPane` draws it as a page of its own, the first on a phone's row of
// pages (HomeNav), swiped from to the archive; the mark then goes to the
// archive, and a tap on the wallpaper does nothing.
export function Screensaver({ entries, arriving, leaving, logo, onEnter, children = null, live = null, inPane = false, dots = null }) {
  const remembered = useRemembered();
  const own = entries.some(e => e.album_art) ? entries : remembered;
  const shown = live ? [{ album_art: live }] : own;
  return (
    <div className={'saver' + (inPane ? ' saver--pane' : '') + (arriving ? ' saver--arriving' : '') + (leaving ? ' saver--leaving' : '') + (children ? ' saver--profile' : '')} onClick={inPane ? undefined : onEnter} role="presentation">
      <Living entries={shown} still={false} scatter={leaving} arrive={arriving} />
      {children}
      {dots}
      <button
        type="button"
        className="saver-mark"
        onClick={e => { e.stopPropagation(); onEnter(); }}
        aria-label={inPane ? 'Your archive' : 'Open your journal'}
      >
        {logo}
      </button>
    </div>
  );
}
