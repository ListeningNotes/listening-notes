// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
'use client';
// The screensaver (2026-11-25), drawn from the place that was the keeper's
// home on a phone for four days, 2026-11-21 to 25 (DECISIONS-ARCHIVE): album
// art that never stops moving, full screen, with nothing on it but the LN.
// mark. It is the opening screen while the journal loads and comes back after
// a while untouched (HomeNav); a tap scatters it off the page.
//
// Rooms, a different one each time it comes up: the salon, the covers hung
// frame to frame across the screen; and Echo's old screensavers brought back
// (Miyel, 2026-12-02/03): DVD, Pong, Solitaire, Split screen, Rain, Fizzy, Gallery, Snake. The listening room (one album
// turning like a record, the rest circling it) was dropped the same day; it
// is in git.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { sizedAlbumArt } from '../../library/music_data_api';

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

// The screensaver and the wall are one set of albums (Miyel, 2026-11-25: "the
// albums on the screensaver [are] the same live entity as the wall behind
// it… they should move into place, or get into formation, like it's coming
// awake and resting"; 2026-12-02: "your music is alive here and it just
// resorts itself with whatever you click"). Every room is drawn the same
// way: a list of covers, each where it is at a moment, so any room — the
// salon, a bouncing DVD cover, a game — can turn into the wall. Tapped, each
// cover on the wall's screen is taken by the nearest cover in the room, which
// glides into its place and settles there as it; a place with no cover near
// enough to take it is poured out of the nearest one, so one bouncing cover
// becomes the whole wall; the covers with no place drift off past the nearest
// edge. Coming back, the covers lift off the wall into the room the same way
// in reverse. The ground is the page's own colour, Day or Night, so nothing
// changes colour on the way in (Miyel, 2026-12-02: "even the background is
// black… then my screen is white. Like that needs to match").
export const SCATTER_MS = 1250;
const MOVE_S = 1.2;

const smooth = p => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const between = (a, b, k) => a + (b - a) * k;
const clamp01 = v => Math.max(0, Math.min(1, v));
const luckOf = key => { let h = 0; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(Math.sin(h)) % 1; };
// Back and forth along a line `span` long, at `v` a second: where it is, and
// how many times it has turned.
const bounce = (dist, span) => {
  const lap = Math.max(1, span);
  const turns = Math.floor(dist / lap);
  const along = dist - turns * lap;
  return { at: turns % 2 ? lap - along : along, turns };
};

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

// The salon: the covers hung frame to frame across the whole screen, the wall
// panning slowly past, one now and then breathing larger.
function salon(covers, W, H, when, breathe = true) {
  const cell = Math.round(W / 3.1), gap = 10, unit = cell + gap;
  const n = covers.length;
  const shift = when * 14, past = Math.floor(shift / unit), frac = shift - past * unit;
  const beat = Math.floor(when / 3), swell = Math.sin(((when % 3) / 3) * Math.PI) * 0.12;
  const out = [];
  for (let r = -1; r * unit < H + unit; r++) {
    const lean = r % 2 ? unit / 2 : 0;
    for (let c = -1; c * unit - frac + lean < W + unit; c++) {
      const k = c + past;
      const near = breathe && ((r * 5 + k) % 9 + 9) % 9 === beat % 9;
      const s = cell * (1 + (near ? swell : 0));
      out.push({
        key: `${r},${k}`, img: covers[((r * 7 + k * 3) % n + n) % n], s, round: 3, glow: near ? 30 : 16,
        x: c * unit - frac + lean - (s - cell) / 2,
        y: r * unit + 6 + Math.sin(when * 0.4 + k) * 2 - (s - cell) / 2,
      });
    }
  }
  return out;
}

// The DVD logo (Echo's, 2026-09): one cover drifting corner to corner,
// turning into the next album each time it touches an edge.
function dvd(covers, W, H, when) {
  const s = Math.round(Math.min(W, H) * 0.56);
  const across = bounce(when * 62 + W * 0.2, W - s), down = bounce(when * 47 + H * 0.15, H - s);
  // Only the albums at the top of the wall, so the one it is showing when
  // tapped is always on the wall's first screen and flies home to its place.
  const n = Math.min(covers.length, 12);
  return [{ key: 'dvd', img: covers[(across.turns + down.turns) % n], x: across.at, y: down.at, s, round: 14, glow: 34 }];
}

// Split screen (Echo's): two rows of covers sliding past each other, the
// top one left and the bottom one right, never the same album in both.
function split(covers, W, H, when) {
  const n = covers.length, gap = 10, s = Math.round(Math.min((H - gap * 3) / 2, W * 0.56)), unit = s + gap;
  const half = Math.max(1, Math.ceil(n / 2)), out = [];
  const top = (H - s * 2 - gap) / 2;
  [0, 1].forEach(row => {
    const shift = when * 26 * (row ? -1 : 1), past = Math.floor(shift / unit), frac = shift - past * unit;
    for (let c = -1; c * unit - frac < W + unit; c++) {
      const k = c + past, pick = ((k % half) + half) % half;
      out.push({ key: `${row},${k}`, img: covers[row ? Math.min(n - 1, half + pick) : pick], x: c * unit - frac, y: top + row * unit, s, round: 10, glow: 18 });
    }
  });
  return out;
}

// Rain (Echo's): covers of every size falling down the screen, each one a
// new album every time it comes round again.
function rain(covers, W, H, when) {
  const n = covers.length, out = [];
  for (let i = 0; i < 9; i++) {
    const l = luckOf(`rain${i}`), m = luckOf(`rainy${i}`);
    const s = Math.round(W * (0.2 + l * 0.32)), fall = 40 + m * 50, span = H + s * 2;
    const run = when * fall + m * span, lap = Math.floor(run / span);
    out.push({ key: `rain${i}`, img: covers[(i * 5 + lap * 3) % n], x: ((i * 0.37 + l * 0.2) % 1) * (W - s * 0.6) - s * 0.2, y: run - lap * span - s, s, round: 8, glow: 12 + l * 24 });
  }
  return out.sort((a, b) => a.s - b.s);
}

// Fizzy (Echo's): covers rising like bubbles, the far ones small and slow,
// the near ones large and quick, each swaying as it goes up.
function fizzy(covers, W, H, when) {
  const n = covers.length, out = [];
  for (let i = 0; i < 14; i++) {
    const depth = luckOf(`fizz${i}`), m = luckOf(`fizzy${i}`);
    const s = Math.round(W * (0.08 + depth * 0.34)), rise = 18 + depth * 46, span = H + s * 2;
    const run = when * rise + m * span, lap = Math.floor(run / span);
    out.push({ key: `fizz${i}`, img: covers[(i * 7 + lap * 5) % n], x: m * (W - s) + Math.sin(when * (0.4 + depth * 0.5) + i) * 18, y: H + s - (run - lap * span) - s, s, round: s / 2, glow: 8 + depth * 26 });
  }
  return out.sort((a, b) => a.s - b.s);
}

// The rooms with a game in them keep their own state from frame to frame:
// `init` makes it, `step` moves it on by `dt` seconds, `sprites` gives its
// covers as the others do, and `under` and `over` draw what is not a cover
// (trails, paddles) while it is at rest.
const FRAME = 1 / 60;
const inkOf = night => (night ? 'rgba(244,241,234,' : 'rgba(26,25,22,');
// The albums a game plays with: the top of the wall, so the one in play
// when tapped flies home to a place on its first screen.
const atTop = n => Math.max(1, Math.min(n, 12));

// Pong (Echo's, 2026-09): two paddles rallying an album between them, the
// album turning into the next one at every hit.
const pong = {
  init(W, H) {
    const ball = Math.round(W * 0.4), ph = Math.round(H * 0.18), speed = 4.2;
    const paddle = (x, reaction, friction, most) => ({ x, y: H / 2 - ph / 2, vy: 0, reaction, friction, most, aim: 0, idle: H / 2 - ph / 2, wait: 0 });
    const s = { ball, pw: 10, ph, speed, idx: 0, run: 0 };
    s.serve = () => {
      const angle = Math.random() * 1.1 - 0.55, dir = Math.random() < 0.5 ? 1 : -1;
      s.b = { x: W / 2 - ball / 2, y: H / 2 - ball / 2, vx: speed * dir * Math.cos(angle), vy: speed * Math.sin(angle) };
    };
    s.left = paddle(14, 0.18, 0.78, 4.5);
    s.right = paddle(W - 14 - s.pw, 0.1, 0.85, 3.4);
    s.serve();
    return s;
  },
  step(s, dt, W, H) {
    s.run += dt;
    while (s.run >= FRAME) {
      s.run -= FRAME;
      const { b, ball, pw, ph } = s;
      b.x += b.vx; b.y += b.vy;
      if (b.y <= 0) { b.y = 0; b.vy = Math.abs(b.vy); }
      if (b.y >= H - ball) { b.y = H - ball; b.vy = -Math.abs(b.vy); }
      const hit = (p, fromLeft) => {
        b.x = fromLeft ? p.x + pw : p.x - ball;
        b.vx = (fromLeft ? 1 : -1) * Math.abs(b.vx);
        b.vy = ((b.y + ball / 2 - p.y) / ph - 0.5) * 8 + p.vy * 0.65;
        s.idx += 1;
        s.left.aim = (Math.random() - 0.5) * 80; s.right.aim = (Math.random() - 0.5) * 90;
      };
      const L = s.left, R = s.right;
      if (b.vx < 0 && b.x <= L.x + pw && b.x + ball >= L.x && b.y + ball >= L.y && b.y <= L.y + ph) hit(L, true);
      if (b.vx > 0 && b.x + ball >= R.x && b.x <= R.x + pw && b.y + ball >= R.y && b.y <= R.y + ph) hit(R, false);
      const sp = Math.hypot(b.vx, b.vy), most = s.speed * 1.9;
      if (sp > most) { b.vx = b.vx / sp * most; b.vy = b.vy / sp * most; }
      if (b.x < -ball * 2 || b.x > W + ball * 2) s.serve();
      for (const [p, fromLeft] of [[L, true], [R, false]]) {
        let target;
        if (fromLeft ? b.vx < 0 : b.vx > 0) {
          const away = Math.abs((fromLeft ? b.x - (p.x + pw) : p.x - (b.x + ball)) / b.vx);
          target = Math.max(0, Math.min(H - ph, b.y + b.vy * away + ball / 2 - ph / 2)) + p.aim;
        } else {
          if (--p.wait <= 0) { p.idle = Math.random() * (H - ph); p.wait = 60 + Math.random() * 80; }
          target = p.idle;
        }
        p.vy = Math.max(-p.most, Math.min(p.most, (p.vy + (target - p.y) * p.reaction) * p.friction));
        p.y = Math.max(0, Math.min(H - ph, p.y + p.vy));
      }
    }
  },
  sprites(s, covers) {
    return [{ key: 'pong', img: covers[s.idx % atTop(covers.length)], x: s.b.x, y: s.b.y, s: s.ball, round: 14, glow: 30 }];
  },
  under(pen, s, W, H, night) {
    pen.save(); pen.setLineDash([10, 14]); pen.strokeStyle = inkOf(night) + '0.1)'; pen.lineWidth = 3;
    pen.beginPath(); pen.moveTo(W / 2, 0); pen.lineTo(W / 2, H); pen.stroke(); pen.restore();
  },
  over(pen, s, W, H, night) {
    pen.fillStyle = inkOf(night) + '0.75)';
    for (const p of [s.left, s.right]) { pen.beginPath(); pen.roundRect(p.x, p.y, s.pw, s.ph, 5); pen.fill(); }
  },
};

// Solitaire (Echo's, 2026-09): an album now and then thrown off the deck,
// bouncing to the floor and leaving the trail of itself the game's win
// screen leaves. Nothing fades: once the trails cover the screen, the
// oldest album's trail goes, one at a time (Miyel, 2026-12-03).
const GRID = 16;
const solitaire = {
  init(W, H) {
    const card = Math.round(W * 0.4), k = card / 250;
    const trail = document.createElement('canvas'), d = window.devicePixelRatio || 1;
    trail.width = W * d; trail.height = H * d;
    const ink = trail.getContext('2d'); ink.setTransform(d, 0, 0, d, 0, 0);
    const cols = Math.ceil(W / GRID), rows = Math.ceil(H / GRID);
    return { card, k, trail, ink, cards: [], trails: [], cover: new Uint16Array(cols * rows), cols, rows, covered: 0, wait: 8, run: 0, made: 0 };
  },
  // How many stamps lie over each small square of the screen, to tell when it is full.
  mark(s, x, y, by) {
    const x0 = Math.max(0, Math.floor(x / GRID)), x1 = Math.min(s.cols - 1, Math.floor((x + s.card) / GRID));
    const y0 = Math.max(0, Math.floor(y / GRID)), y1 = Math.min(s.rows - 1, Math.floor((y + s.card) / GRID));
    for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) {
      const i = r * s.cols + c, was = s.cover[i];
      s.cover[i] = was + by;
      if (!was && by > 0) s.covered += 1;
      if (was && !s.cover[i]) s.covered -= 1;
    }
  },
  stamp(s, img, x, y) {
    s.ink.save(); s.ink.beginPath(); s.ink.roundRect(x, y, s.card, s.card, 8); s.ink.clip();
    if (img?.complete && img.naturalWidth) s.ink.drawImage(img, x, y, s.card, s.card);
    s.ink.restore();
  },
  step(s, dt, W, H, covers) {
    s.run += dt;
    while (s.run >= FRAME) {
      s.run -= FRAME;
      if (--s.wait <= 0) {
        const dir = Math.random() < 0.5 ? -1 : 1, id = s.made++;
        const c = {
          id, idx: Math.floor(Math.random() * atTop(covers.length)),
          x: W > s.card * 3 ? s.card + Math.random() * (W - s.card * 2) : Math.random() * (W - s.card),
          y: Math.random() * (H / 8), vx: dir * (3 + Math.random() * 8) * s.k, vy: (-2 - Math.random() * 4) * s.k, t: 0,
        };
        s.cards.push(c); s.trails.push({ id, idx: c.idx, stamps: [] });
        s.wait = 45 + Math.floor(Math.random() * 75);
      }
      for (const c of s.cards) {
        c.vy += 0.38 * s.k; c.x += c.vx; c.y += c.vy; c.t += 1;
        if (c.t % 2 === 0) {
          solitaire.stamp(s, covers[c.idx], c.x, c.y);
          s.trails.find(t => t.id === c.id)?.stamps.push(c.x, c.y);
          solitaire.mark(s, c.x, c.y, 1);
        }
        if (c.y + s.card >= H) { c.y = H - s.card; c.vy = -Math.abs(c.vy) * 0.7; if (Math.abs(c.vy) < 1.5 * s.k) c.dead = true; }
        if (c.x < -s.card * 2 || c.x > W + s.card * 2) c.dead = true;
      }
      s.cards = s.cards.filter(c => !c.dead);
      // Full: the oldest finished trail goes, and the rest are laid down again.
      if (s.covered > s.cols * s.rows * 0.9) {
        const live = new Set(s.cards.map(c => c.id));
        const old = s.trails.findIndex(t => !live.has(t.id));
        if (old >= 0) {
          const [gone] = s.trails.splice(old, 1);
          for (let i = 0; i < gone.stamps.length; i += 2) solitaire.mark(s, gone.stamps[i], gone.stamps[i + 1], -1);
          s.ink.clearRect(0, 0, W, H);
          for (const t of s.trails) for (let i = 0; i < t.stamps.length; i += 2) solitaire.stamp(s, covers[t.idx], t.stamps[i], t.stamps[i + 1]);
        }
      }
    }
  },
  sprites(s, covers) {
    return s.cards.map(c => ({ key: `card${c.id}`, img: covers[c.idx], x: c.x, y: c.y, s: s.card, round: 8, glow: 14 }));
  },
  under(pen, s, W, H) { pen.drawImage(s.trail, 0, 0, W, H); },
};

// Gallery (Echo's): the albums in a row like a record shop's rack, the one
// in front large, the others smaller to either side, the row moving along
// one album every few seconds.
function gallery(covers, W, H, when) {
  const m = atTop(covers.length), beat = 4.5, glide = 0.9;
  const t = when / beat, whole = Math.floor(t), into = (t - whole) * beat;
  const at = whole + smooth(clamp01((into - (beat - glide)) / glide));
  const card = Math.round(Math.min(W * 0.66, H * 0.5)), apart = card * 0.62, out = [];
  for (let d = -3; d <= 4; d++) {
    const slot = Math.floor(at) + d, pos = slot - at, near = Math.abs(pos);
    const s = card * Math.max(0.42, 1 - near * 0.24);
    out.push({
      key: `gal${slot}`, img: covers[((slot % m) + m) % m],
      x: W / 2 + pos * apart * (1 + near * 0.12) - s / 2, y: H / 2 - s / 2 - (1 - Math.min(1, near)) * 12,
      s, round: 12, glow: 12 + (1 - Math.min(1, near)) * 26,
    });
  }
  return out.sort((a, b) => a.s - b.s);
}

// Snake (Echo's): a snake steering itself round the screen after an album,
// each one it eats joining its body; grown long, it starts again.
const SNAKE_TICK = 0.24;
const snake = {
  init(W, H) {
    const cell = Math.floor(W / 6), cols = Math.floor(W / cell), rows = Math.floor(H / cell);
    const s = { cell, cols, rows, left: (W - cols * cell) / 2, top: (H - rows * cell) / 2, run: 0 };
    s.reset = () => {
      s.body = [{ x: Math.floor(cols / 2), y: Math.floor(rows / 2) }]; s.was = s.body.map(p => ({ ...p }));
      s.arts = []; s.dir = { x: 1, y: 0 }; s.foodIdx = 0; s.place();
    };
    s.place = () => {
      const taken = new Set(s.body.map(p => `${p.x},${p.y}`)), head = s.body[0];
      let best = null, far = -1;
      for (let a = 0; a < 40; a++) {
        const f = { x: Math.floor(Math.random() * cols), y: Math.floor(Math.random() * rows) };
        if (taken.has(`${f.x},${f.y}`)) continue;
        const d = Math.abs(f.x - head.x) + Math.abs(f.y - head.y) + Math.random() * 3;
        if (d > far) { far = d; best = f; }
      }
      s.food = best || { x: 0, y: 0 };
    };
    s.reset();
    return s;
  },
  step(s, dt, W, H, covers) {
    s.run += dt;
    while (s.run >= SNAKE_TICK) {
      s.run -= SNAKE_TICK;
      const { cols, rows } = s, head = s.body[0], tail = s.body[s.body.length - 1];
      const body = new Set(s.body.slice(1).map(p => `${p.x},${p.y}`));
      const room = (sx, sy) => {
        const seen = new Set([`${sx},${sy}`]), q = [[sx, sy]];
        while (q.length) {
          const [x, y] = q.shift();
          for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + ax, ny = y + ay, k = `${nx},${ny}`;
            if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || body.has(k) || seen.has(k)) continue;
            seen.add(k); q.push([nx, ny]);
          }
        }
        return seen.size;
      };
      const ways = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }].filter(d => {
        if (d.x === -s.dir.x && d.y === -s.dir.y) return false;
        const nx = head.x + d.x, ny = head.y + d.y;
        return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !body.has(`${nx},${ny}`);
      });
      if (!ways.length) { s.reset(); continue; }
      const enough = Math.max(Math.floor(cols * rows * 0.35), s.body.length * 2);
      const scored = ways.map(d => {
        const nx = head.x + d.x, ny = head.y + d.y;
        return { d, space: room(nx, ny), food: Math.abs(nx - s.food.x) + Math.abs(ny - s.food.y),
          tail: Math.abs(nx - tail.x) + Math.abs(ny - tail.y), straight: d.x === s.dir.x && d.y === s.dir.y ? 3 : 0 };
      });
      const roomy = scored.filter(o => o.space >= enough);
      if (roomy.length) {
        roomy.sort((a, b) => (b.straight - b.food * 3) - (a.straight - a.food * 3));
        s.dir = Math.random() < 0.9 ? roomy[0].d : roomy[Math.min(1, roomy.length - 1)].d;
      } else {
        scored.sort((a, b) => a.tail - b.tail || b.space - a.space);
        s.dir = scored[0].d;
      }
      const nx = head.x + s.dir.x, ny = head.y + s.dir.y;
      s.was = s.body.map(p => ({ ...p }));
      if (nx === s.food.x && ny === s.food.y) {
        s.arts.unshift(s.foodIdx);
        s.body.push({ ...tail }); s.was.push({ ...tail });
        s.foodIdx += 1;
        s.place();
      }
      for (let i = s.body.length - 1; i > 0; i--) s.body[i] = { ...s.body[i - 1] };
      s.body[0] = { x: nx, y: ny };
      if (s.body.length > Math.min(18, cols * rows / 3)) s.reset();
    }
  },
  // Each square slides from where it was to where it is between steps.
  at(s, i) {
    const k = smooth(clamp01(s.run / SNAKE_TICK)), a = s.was[i] || s.body[i], b = s.body[i];
    return { x: s.left + between(a.x, b.x, k) * s.cell, y: s.top + between(a.y, b.y, k) * s.cell };
  },
  sprites(s, covers) {
    const m = atTop(covers.length), pad = 3, size = s.cell - pad * 2, out = [];
    out.push({ key: 'food', img: covers[s.foodIdx % m], x: s.left + s.food.x * s.cell + pad, y: s.top + s.food.y * s.cell + pad, s: size, round: 10, glow: 20 });
    for (let i = s.body.length - 1; i > 0; i--) {
      const { x, y } = snake.at(s, i);
      out.push({ key: `seg${i}`, img: covers[s.arts[i - 1] % m], x: x + pad, y: y + pad, s: size, round: 10, glow: 10 });
    }
    return out;
  },
  over(pen, s, W, H, night) {
    const pad = 3, size = s.cell - pad * 2, { x, y } = snake.at(s, 0);
    pen.fillStyle = inkOf(night) + '0.92)';
    pen.beginPath(); pen.roundRect(x + pad, y + pad, size, size, 10); pen.fill();
    pen.fillStyle = night ? '#0e0e0e' : '#f4f4f2';
    const eyes = s.dir.x ? [[0.66, 0.3], [0.66, 0.7]] : [[0.3, 0.66], [0.7, 0.66]];
    for (const [ex, ey] of eyes) {
      const fx = s.dir.x < 0 ? 1 - ex : ex, fy = s.dir.y < 0 ? 1 - ey : ey;
      pen.beginPath(); pen.arc(x + s.cell * fx, y + s.cell * fy, 4, 0, Math.PI * 2); pen.fill();
    }
    // The album it is after, ringed.
    pen.strokeStyle = inkOf(night) + '0.85)'; pen.lineWidth = 2.5;
    pen.beginPath(); pen.roundRect(s.left + s.food.x * s.cell + pad, s.top + s.food.y * s.cell + pad, size, size, 10); pen.stroke();
  },
};

const ROOMS = { fizzy, dvd, pong, solitaire, snake, gallery, split, rain, salon };
const TURN = Object.keys(ROOMS);
const TURN_KEY = 'ln_saver_room';
// On a released copy the rooms take turns, a different one each time the
// screensaver comes up, in this order.
// Asked twice for one opening (React does in development), it answers once.
let picked = null, pickedAt = -1e9;
function nextRoom() {
  if (picked && performance.now() - pickedAt < 1000) return picked;
  let i = 0;
  try { const was = TURN.indexOf(localStorage.getItem(TURN_KEY)); i = (was + 1) % TURN.length; localStorage.setItem(TURN_KEY, TURN[i]); } catch { /* storage off: the first room */ }
  picked = TURN[i]; pickedAt = performance.now();
  return picked;
}
// On the dev server only, a viewer for the keeper building them: swiped
// sideways from one room to the next, round and round, with a dot for each,
// and the one left showing comes up again (Miyel, 2026-12-03: "make them
// clickable i can scroll through… not for everyone just for me to see them").
const VIEWER = process.env.NODE_ENV !== 'production';
const roomListeners = new Set();
function savedRoom() {
  let was = null;
  try { was = localStorage.getItem(TURN_KEY); } catch { /* storage off: the first room */ }
  return TURN.includes(was) ? was : TURN[0];
}
function keepRoom(name) {
  try { localStorage.setItem(TURN_KEY, name); } catch { /* storage off: not remembered */ }
  roomListeners.forEach(f => f());
}
// What the viewer's canvas reads every frame: the room, and how far a
// finger has carried it. One screensaver is up at a time.
const viewer = { room: null, dx: 0, slide: null };
function pickRoom(name) { viewer.room = name; viewer.dx = 0; viewer.slide = null; keepRoom(name); }
function useViewerRoom() {
  return useSyncExternalStore(f => { roomListeners.add(f); return () => roomListeners.delete(f); }, savedRoom, () => TURN[0]);
}
const roomBeside = (name, step) => TURN[(TURN.indexOf(name) + step + TURN.length) % TURN.length];

// The page's own ground, Day or Night.
const groundNow = () => getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim() || '#16140f';

// How long a swiped room takes to slide the rest of the way.
const SLIDE_MS = 320;

function Living({ entries, still, scatter = false, arrive = false, room: chosen, swiped = false }) {
  const covers = useCovers(entries, HUNG, 360);
  const [turn] = useState(() => (swiped ? null : nextRoom()));
  const plan = useRef(null);
  const game = useRef({});
  useEffect(() => () => document.documentElement.removeAttribute('data-settling'), []);
  // A room by name: its covers as they stand, each game room kept going in
  // its own box so a swipe away and back finds it where it was.
  const roomOf = (name, W, H, t, moveOn) => {
    const def = ROOMS[name] || salon;
    if (typeof def !== 'object') return { def, box: {}, lay: def };
    const box = game.current[name] || (game.current[name] = {});
    if (!box.state || box.W !== W || box.H !== H) { box.state = def.init(W, H); box.W = W; box.H = H; box.last = t; }
    const dt = Math.min(0.1, Math.max(0, t - box.last)); box.last = t;
    if (moveOn) def.step(box.state, dt, W, H, covers);
    return { def, box, lay: list => def.sprites(box.state, list, W, H) };
  };
  const draw = (pen, W, H, t) => {
    const n = covers.length;
    const v = swiped ? viewer : null;
    if (v && !v.room) v.room = savedRoom();
    // Where the swipe stands: under a finger, or sliding home after it.
    if (v?.slide) {
      const k = smooth(clamp01((performance.now() - v.slide.from) / SLIDE_MS));
      v.dx = between(v.slide.start, v.slide.to, k);
      if (k >= 1) {
        if (v.slide.to) { v.room = roomBeside(v.room, v.slide.to < 0 ? 1 : -1); keepRoom(v.room); }
        v.dx = 0; v.slide = null;
      }
    }
    const name = v?.room || chosen || turn;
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
    if (!kind || landed) { pen.fillStyle = groundNow(); pen.fillRect(0, 0, W, H); }
    else pen.clearRect(0, 0, W, H);
    if (!n) return;
    const night = document.documentElement.getAttribute('data-theme') === 'dark';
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
      const dx = v?.dx || 0;
      const room = (d, b, list, off) => {
        pen.save(); pen.translate(off, 0);
        if (off) { pen.beginPath(); pen.rect(0, 0, W, H); pen.clip(); }
        d.under?.(pen, b.state, W, H, night);
        for (const c of list) paint(c.x, c.y, c.s, c.round, c.img, c.glow, 1);
        d.over?.(pen, b.state, W, H, night);
        pen.restore();
      };
      room(def, box, live, dx);
      if (dx) {
        const other = roomOf(roomBeside(name, dx < 0 ? 1 : -1), W, H, t, true);
        room(other.def, other.box, other.lay(covers, W, H, t, true), dx < 0 ? dx + W : dx - W);
      }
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

// ── The screensaver, 2026-11-25 (Miyel's blend of the place and her brief) ──
// The salon, full screen and nothing else on it but the LN. mark: the loading
// screen while the journal opens (the sleeping database takes a few seconds to
// wake, and a still page in that time "feels like it's actually broken"), and
// after a while untouched it comes back over whatever was open. A tap — the
// mark, or anywhere — lifts it away onto exactly where you were. Never during
// a listen (HomeNav). The keeper's phone only.
//
// It cannot wait for the albums, which are the slow part, so it draws the
// covers this browser remembers from the last time the journal was open.
// A browser that remembers none — a new phone, a visitor — gets no loading
// screen at all.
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

// Since 2026-11-27 it is also the profile (Landing.js), handed in as
// children and set at its foot, with the mark moved to the top: one screen
// that anybody opens a journal to, the keeper and a visitor alike (Miyel:
// "should it just be the same whether it's your profile or not").
// While the keeper is logging, every cover in it is the album playing, moving
// as the covers always do (Miyel, 2026-11-27: "they all become that one
// album") — the screensaver broadcasting the listen until a saver of its own
// is thought of. `live` is that album's art.
export function Screensaver({ entries, arriving, leaving, logo, onEnter, children = null, live = null }) {
  const remembered = useRemembered();
  const own = entries.some(e => e.album_art) ? entries : remembered;
  const shown = live ? [{ album_art: live }] : own;
  const room = useViewerRoom();
  const finger = useRef(null);
  // The viewer's finger: a sideways drag carries the room with it, and let
  // go past a fifth of the screen it slides on to the next; a drag is never
  // a tap, so it does not open the journal.
  const swipe = VIEWER && !leaving && !arriving ? {
    onPointerDown: e => { finger.current = { x: e.clientX, y: e.clientY, at: performance.now(), sideways: false, moved: false }; },
    onPointerMove: e => {
      const f = finger.current, v = viewer;
      if (!f || v.slide) return;
      const dx = e.clientX - f.x, dy = e.clientY - f.y;
      if (!f.sideways && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) f.sideways = true;
      if (Math.hypot(dx, dy) > 8) f.moved = true;
      if (f.sideways) v.dx = dx;
    },
    onPointerUp: e => {
      const f = finger.current, v = viewer;
      if (!f?.sideways) return;
      const W = window.innerWidth, dx = e.clientX - f.x, quick = Math.abs(dx) / Math.max(1, performance.now() - f.at) > 0.5;
      const go = Math.abs(dx) > W / 5 || (quick && Math.abs(dx) > 30);
      v.slide = { start: v.dx, to: go ? Math.sign(dx) * W : 0, from: performance.now() };
    },
    onPointerCancel: () => { const v = viewer; finger.current = null; if (v.dx) v.slide = { start: v.dx, to: 0, from: performance.now() }; },
  } : {};
  const enter = () => {
    const f = finger.current; finger.current = null;
    if (f?.moved) return;
    onEnter();
  };
  const showing = room;
  return (
    <div className={'saver' + (arriving ? ' saver--arriving' : '') + (leaving ? ' saver--leaving' : '') + (children ? ' saver--profile' : '') + (VIEWER ? ' saver--viewer' : '')} onClick={enter} role="presentation" {...swipe}>
      <Living entries={shown} still={false} scatter={leaving} arrive={arriving} room={VIEWER ? showing : null} swiped={VIEWER} />
      {children}
      {VIEWER && !leaving && (
        <div className="saver-dots" onClick={e => e.stopPropagation()} role="presentation">
          {TURN.map(name => (
            <button key={name} type="button" className={'saver-dot' + (name === showing ? ' is-on' : '')} onClick={() => pickRoom(name)} aria-label={name} />
          ))}
        </div>
      )}
      <button
        type="button"
        className="saver-mark"
        onClick={e => { e.stopPropagation(); onEnter(); }}
        aria-label="Open your journal"
      >
        {logo}
      </button>
    </div>
  );
}
