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
// (Miyel, 2026-12-02), the DVD logo first. The listening room (one album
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

const ROOMS = { salon, dvd };
// One room after another, a different one each time the screensaver comes
// up, in this order.
const TURN = ['dvd', 'salon'];
const TURN_KEY = 'ln_saver_room';
// Asked twice for one opening (React does in development), it answers once.
let picked = null, pickedAt = -1e9;
function nextRoom() {
  if (picked && performance.now() - pickedAt < 1000) return picked;
  let i = 0;
  try { const was = localStorage.getItem(TURN_KEY); i = was == null ? 0 : ((Number(was) || 0) + 1) % TURN.length; localStorage.setItem(TURN_KEY, String(i)); } catch { /* storage off: the first room */ }
  picked = TURN[i]; pickedAt = performance.now();
  return picked;
}

// The page's own ground, Day or Night.
const groundNow = () => getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim() || '#16140f';

function Living({ entries, still, scatter = false, arrive = false }) {
  const covers = useCovers(entries, HUNG, 360);
  const [room] = useState(nextRoom);
  const plan = useRef(null);
  useEffect(() => () => document.documentElement.removeAttribute('data-settling'), []);
  const draw = (pen, W, H, t) => {
    const n = covers.length;
    const lay = ROOMS[room] || salon;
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
      for (const c of live) paint(c.x, c.y, c.s, c.round, c.img, c.glow, 1);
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
  return (
    <div className={'saver' + (arriving ? ' saver--arriving' : '') + (leaving ? ' saver--leaving' : '') + (children ? ' saver--profile' : '')} onClick={onEnter} role="presentation">
      <Living entries={shown} still={false} scatter={leaving} arrive={arriving} />
      {children}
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
