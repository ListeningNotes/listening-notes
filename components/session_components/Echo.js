// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/session_components/Echo.js
// The wall let go: a listen's first screen, on a phone, opens with the
// covers that were on the wall drifting up into a round dot of covers.
//
// ── Why it is called Echo ─────────────────────────────────────────────────
// It is the first version of this site come back (Miyel, 2026-11-28). Echo
// was a cloud of album covers that floated, joined by faint lines, swapping
// covers at random — "the world of music" — and when a record was chosen
// its pieces gathered into that record's cover, like a puzzle. It went with
// the old flow on 2026-09-01 (EchoNetwork, EchoPuzzle). She asked for it
// back, as the way into a listen: "it kind of ties back to the original
// concept, which was always art first", and its shape is a circle because
// the dot is part of the site's design — the LN. mark's dot, the one that
// lights when you are listening.
//
// ── What it does ──────────────────────────────────────────────────────────
// At mount it reads the wall underneath the sheet: every cover on screen,
// where it is and how big. Each becomes a piece starting exactly there, so
// the first frame is the wall as it was; then, a few at a time, the pieces
// leave their squares and settle onto a slowly turning sphere in the `slot`
// this component draws in the page's flow, where it breathes. Pieces past what the screen showed come up from below, as
// the rest of the wall, and the catalogue's covers fill what the wall
// cannot.
//
// Slowly, and without a bounce (her words: "very slowly build into these
// scenes", the prototype "a little bit bouncy"): every piece eases toward
// where it is going and never past it. No fades anywhere (her rule): pieces
// move and change size, and none changes once it has arrived.
//
// The canvas is fixed over the sheet and draws nothing but the pieces; the
// slot is what the page lays out, so the dot scrolls with the picker. Phone
// only, and not for reduced motion — the session page decides (app/session).

'use client';

import { useEffect, useRef } from 'react';
import { sizedAlbumArt } from '../../library/music_data_api';

// The sphere: how many covers, how big, how wide. Far fewer than the first
// disc's hundred and sixty (Miyel, 2026-11-28: "many less nodes, it reads a
// bit a lot"), then more than fifty-four ("let me see more nodes").
const COUNT = 88;
const RADIUS_MOST = 112;
const PIECE = 26;
// It breathes: the whole sphere swells and settles, slowly (Miyel, the same
// day: lines tried and taken off, "more like a breathing thing").
const BREATH_S = 6.5;
const BREATH = 0.07;
// A slow turn, slightly tipped toward you, so the front faces you.
const TURN = 0.09;
const TIP = 0.38;
// How long each piece takes from the wall to the sphere: slow, easing out,
// and never past where it is going, so nothing bounces.
const TRAVEL_S = 2.8;
// Forming the picked album: squares across, how long each takes, and how
// long after the centre's the edge's set off.
const GRID = 9;
const FORM_S = 1.6;
const FORM_SPREAD_S = 1.1;
// Over how long the pieces set off, so the wall lets go a few at a time.
const LEAVING_S = 1.4;
// No cover changes once it is on the sphere: turning one over into another
// was tried and taken off the same day (Miyel: "I don't like the turning of
// the album into a new one").

// Points spread evenly over a sphere (the golden-angle spiral).
function sphereOf(count) {
  const points = [];
  const step = Math.PI * (3 - Math.sqrt(5));
  for (let k = 0; k < count; k += 1) {
    const y = 1 - (2 * (k + 0.5)) / count;
    const r = Math.sqrt(1 - y * y);
    points.push([Math.cos(step * k) * r, y, Math.sin(step * k) * r]);
  }
  return points;
}

// Genres to fish the catalogue with; three are picked each visit.
const GENRES = [
  'rock', 'jazz', 'pop', 'hip hop', 'electronic', 'indie', 'classical', 'r&b',
  'alternative', 'folk', 'soul', 'blues', 'punk', 'funk', 'ambient',
  'psychedelic', 'disco', 'latin', 'experimental', 'reggae', 'gospel', 'post-rock',
];
const MUSIC_KEY = 'ln_echo_music';

async function worldOfMusic() {
  try {
    const kept = JSON.parse(sessionStorage.getItem(MUSIC_KEY) || 'null');
    if (Array.isArray(kept) && kept.length) return kept.sort(() => Math.random() - 0.5);
  } catch { /* asked again */ }
  const terms = [...GENRES].sort(() => Math.random() - 0.5).slice(0, 3);
  const found = await Promise.all(terms.map(term =>
    fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=album&limit=50`)
      .then(r => (r.ok ? r.json() : { results: [] }))
      .then(d => (d.results || []).map(a => a.artworkUrl100).filter(Boolean))
      .catch(() => []),
  ));
  const list = [...new Set(found.flat())].sort(() => Math.random() - 0.5);
  try { if (list.length) sessionStorage.setItem(MUSIC_KEY, JSON.stringify(list)); } catch { /* asked again next time */ }
  return list;
}

// Every cover on the wall, in the order the wall draws them, with the box
// each is in now. Off-screen ones are kept for their pictures only.
function readWall() {
  const seen = [];
  for (const tile of document.querySelectorAll('[data-tile-key]')) {
    const img = tile.querySelector('img');
    const src = img?.currentSrc || img?.src;
    if (!src) continue;
    const box = img.getBoundingClientRect();
    const onScreen = box.width > 0 && box.bottom > 0 && box.top < window.innerHeight;
    seen.push({ src, box: onScreen ? box : null });
  }
  return seen;
}

// Where the sphere sits in the picker's flow, so it scrolls with it. The
// picker draws it (its `lead`); Echo finds it.
export function EchoSlot() {
  return <div className="echo-slot" aria-hidden="true" />;
}

// `album` is the cover of the record picked, once one is: the pieces leave
// the sphere and become that cover, a square of it each, centre first, in
// the box the listen keeps its cover in (`.ses-record-cover`, AlbumNotes).
// `onFormed` is told when the last piece is in, and the cover is the page's.
export default function Echo({ album = null, onFormed = null }) {
  const canvasRef = useRef(null);
  const albumRef = useRef(album);
  const formedRef = useRef(onFormed);
  useEffect(() => { albumRef.current = album; formedRef.current = onFormed; });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const slotNow = () => document.querySelector('.ses .echo-slot');
    const slot0 = slotNow();

    // One picture per record: the same cover at two sizes, or a record
    // logged twice, is one cover, and none is ever on the sphere twice.
    const keyOf = src => src.replace(/\/\d+x\d+bb\.\w+$/, '');
    const images = new Map();
    const pictureOf = src => {
      const key = keyOf(src);
      if (!images.has(key)) { const i = new Image(); i.src = sizedAlbumArt(src, 200); images.set(key, i); }
      return images.get(key);
    };
    const used = new Set();
    const wall = [];
    for (const w of readWall()) {
      const key = keyOf(w.src);
      if (wall.some(x => x.key === key)) continue;
      wall.push({ ...w, key });
    }
    // Covers not on the sphere yet: the wall's own that did not fit, and the
    // catalogue's once it answers, for the pieces still without one.
    const spares = [];

    let W = 0;
    let H = 0;
    const size = () => {
      const d = window.devicePixelRatio || 1;
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * d;
      canvas.height = H * d;
    };
    size();
    window.addEventListener('resize', size);

    const radius = Math.min(RADIUS_MOST, (slot0?.offsetWidth || W) * 0.3);
    const points = sphereOf(COUNT);
    const shown = wall.filter(w => w.box);
    const below = wall.filter(w => !w.box);

    // A piece for every point. The first are the covers that were on
    // screen, starting where they were; the rest come up from below, with
    // the wall's other covers, then the catalogue's.
    const pieces = points.map((point, k) => {
      const from = shown[k];
      const source = from || below[k - shown.length] || null;
      if (source) used.add(source.key);
      const start = from
        ? { x: from.box.left + from.box.width / 2, y: from.box.top + from.box.height / 2, s: from.box.width }
        : { x: Math.random() * W, y: H + 40 + Math.random() * H * 0.5, s: (W - 48) / 3 };
      return {
        picture: source ? pictureOf(source.src) : null,
        key: source?.key || null,
        point,
        x: start.x, y: start.y, s: start.s, z: 0,
        from: start, travel: 0,
        leaves: (from ? 0 : 0.4) + Math.random() * LEAVING_S,
        home: false,
      };
    });
    for (const w of below) if (!used.has(w.key)) spares.push(w.src);

    // The world of music, the way Echo was: a few searches of Apple's
    // catalogue across genres picked at random, straight from this browser
    // (the same free catalogue the search uses; nothing of the journal goes
    // with it). Pieces still without a cover take these — so a journal with nothing logged yet has a sphere
    // too (Miyel: "this is more random music"). Kept for the visit, so
    // opening listen after listen asks once.
    let alive = true;
    const take = list => {
      for (const src of list) {
        const key = keyOf(src);
        if (used.has(key) || spares.some(s => keyOf(s) === key)) continue;
        spares.push(src);
      }
      for (const p of pieces) {
        if (p.picture || !spares.length) continue;
        const src = spares.splice(Math.floor(Math.random() * spares.length), 1)[0];
        p.picture = pictureOf(src);
        p.key = keyOf(src);
        used.add(p.key);
      }
    };
    worldOfMusic().then(list => { if (alive) take(list); });


    // Where the sphere was last seen, kept for when its slot has gone.
    let cx = W / 2;
    let cy = 200;

    // ── Forming the album ─────────────────────────────────────────────────
    // A grid of the picked cover, GRID across; a piece for each square, the
    // pieces left over gathered into the middle and gone. Each sets off when
    // its square's turn comes, centre first and the edges last, as Echo's
    // puzzle did, and lands exactly.
    let forming = null;
    const begin = (src, t) => {
      const art = new Image();
      art.src = sizedAlbumArt(src, 600);
      const order = [...pieces].sort(() => Math.random() - 0.5);
      order.forEach((p, k) => {
        const cell = k < GRID * GRID ? k : null;
        const col = cell === null ? 0 : cell % GRID;
        const row = cell === null ? 0 : Math.floor(cell / GRID);
        const off = cell === null ? 0 : Math.hypot(col - (GRID - 1) / 2, row - (GRID - 1) / 2) / (GRID * 0.71);
        p.cell = cell === null ? null : { col, row };
        p.from = { x: p.x, y: p.y, s: p.s };
        p.travel = 0;
        p.leaves = t + off * FORM_SPREAD_S + Math.random() * 0.15;
      });
      forming = { art, told: false };
    };

    const tipCos = Math.cos(TIP);
    const tipSin = Math.sin(TIP);
    const began = performance.now();
    let last = began;
    let frame = 0;
    const draw = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - began) / 1000;
      // The canvas is fixed inside the sheet, so its corner is the sheet's,
      // not the window's; everything here is measured in the window's.
      const at = canvas.getBoundingClientRect();
      const d = window.devicePixelRatio || 1;
      ctx.setTransform(d, 0, 0, d, -at.left * d, -at.top * d);
      ctx.clearRect(at.left, at.top, W, H);
      const slot = slotNow();
      if (slot) {
        const box = slot.getBoundingClientRect();
        cx = box.left + box.width / 2;
        cy = box.top + box.height / 2;
      }
      if (albumRef.current && !forming) begin(albumRef.current, t);
      const breath = 1 + BREATH * Math.sin((t / BREATH_S) * Math.PI * 2);
      const turnCos = Math.cos(t * TURN);
      const turnSin = Math.sin(t * TURN);

      if (forming) {
        // The box the cover will stand in; the sphere's own square until the
        // listen has drawn it.
        const cover = document.querySelector('.ses .ses-record-cover');
        const r = cover?.getBoundingClientRect();
        const side = r && r.width ? r.width : radius * 2;
        const left = r && r.width ? r.left : cx - side / 2;
        const top = r && r.width ? r.top : cy - side / 2;
        const cell = side / GRID;
        let done = true;
        for (const p of pieces) {
          const tx = p.cell ? left + (p.cell.col + 0.5) * cell : left + side / 2;
          const ty = p.cell ? top + (p.cell.row + 0.5) * cell : top + side / 2;
          const ts = p.cell ? cell + 0.6 : 0;
          if (t >= p.leaves) p.travel = Math.min(1, p.travel + dt / FORM_S);
          if (p.travel < 1) done = false;
          const e = 1 - (1 - p.travel) ** 3;
          p.x = p.from.x + (tx - p.from.x) * e;
          p.y = p.from.y + (ty - p.from.y) * e;
          p.s = p.from.s + (ts - p.from.s) * e;
          p.z = p.travel;
        }
        if (done && !forming.told) {
          forming.told = true;
          formedRef.current?.();
        }
      } else for (const p of pieces) {
        // Turned about the upright, then tipped toward the viewer.
        const [px, py, pz] = p.point;
        const x1 = px * turnCos + pz * turnSin;
        const z1 = -px * turnSin + pz * turnCos;
        const y2 = py * tipCos - z1 * tipSin;
        const z2 = py * tipSin + z1 * tipCos;
        p.z = z2;
        // Nearer is bigger: the front of the sphere at full size, the back
        // at a little over half.
        const near = (z2 + 1) / 2;
        const tx = cx + x1 * radius * breath;
        const ty = cy + y2 * radius * breath;
        const ts = PIECE * (0.55 + 0.45 * near);
        if (t < p.leaves) continue;
        // Each piece is on its own clock from where it was to where its
        // point is now, easing out and landing exactly: a piece chasing a
        // turning sphere never quite catches it, and one that overshoots
        // bounces. Arrived, it rides the sphere.
        p.travel = Math.min(1, p.travel + dt / TRAVEL_S);
        const e = 1 - (1 - p.travel) ** 3;
        p.x = p.from.x + (tx - p.from.x) * e;
        p.y = p.from.y + (ty - p.from.y) * e;
        p.s = p.from.s + (ts - p.from.s) * e;
        if (p.travel >= 1) p.home = true;
      }

      // Back to front.
      const order = [...pieces].sort((a, b) => a.z - b.z);
      for (const p of order) {
        if (p.s < 0.5) continue;
        // Forming, a piece is its square of the picked cover from the moment
        // that cover has loaded; until then, and on the sphere, its own.
        const art = forming?.art;
        const slice = p.cell && art?.complete && art.naturalWidth;
        if (!slice && (!p.picture || !p.picture.complete || !p.picture.naturalWidth)) continue;
        const h = p.s / 2;
        const round = Math.min(10, Math.max(3, p.s * 0.12), h) * (forming ? 1 - p.travel : 1);
        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(p.x - h, p.y - h, p.s, p.s, round);
        else ctx.rect(p.x - h, p.y - h, p.s, p.s);
        ctx.clip();
        if (slice) {
          const side = art.naturalWidth / GRID;
          ctx.drawImage(art, p.cell.col * side, p.cell.row * side, side, side, p.x - h, p.y - h, p.s, p.s);
        } else {
          ctx.drawImage(p.picture, p.x - h, p.y - h, p.s, p.s);
        }
        ctx.restore();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', size);
    };
  }, []);

  return <canvas className="echo" ref={canvasRef} aria-hidden="true" />;
}
