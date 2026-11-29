// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/ListenBar.js
// The way into a listen: a bar at the foot of home. It is the session, closed.
//
// ── The one thing on the site that looks like a button ────────────────────
// Because it is the one thing that *starts* something (Miyel's brief, home and
// the session, 2026-10-21). That is a deliberate exception to "a control is
// the mark, not a mark in a container" (DECISIONS, 2026-09-17), and it
// licenses no second one anywhere else. A raised panel on the page colour,
// and a grip at the top, because the session rises out of it and is lowered
// back into it.
//
// ── Two states, one object ────────────────────────────────────────────────
// At rest it says Start a listen, and pressing it raises the session as a
// sheet over home, opening on the picker. It said Listen, the brief's word,
// until Miyel tried it on her phone, 2026-10-22: "Listen feels so odd" — her
// pick of four, over the beacon's glyph beside it and over the ring's Log a
// listen; the same words the desk's way in already says. With a listen put down — the sheet lowered
// rather than ended (Discard, Save draft and Post end it) — it carries that
// listen: the record's cover, the track that was lit, and the live dot while
// the beacon is saying so. Pressing it raises the listen again, words and
// all. Both are the same address, /session, so the route is the one way in
// and the sheet is the way it is shown over home.
//
// It replaced the ring on the beacon's rule and the chevron under it (Miyel,
// 2026-10-21: "everything leaves in exchange for this").
//
// Owner only, and drawn only once the lock has said so: a visitor has no
// listen to start, and the writing routes check the wristband for themselves
// whatever is drawn.
//
// ── The foot of every page, 2026-10-22 ────────────────────────────────────
// Part of the frame rather than of home (Miyel: "follow each page"): it
// stays at the foot of the screen on every pane and over an entry opened on
// the journal. And it steps down — one row at the foot at a time, her rule
// of 2026-09-20 — whenever something else owns the foot: a correction's
// Save and Cancel, a folder's tabs, the print bar, a sheet, the session it
// raises, or a keyboard.
//
// ── Not on a friend's page, 2026-10-26 ────────────────────────────────────
// A friend's page is laid out as their home (app/dashboard/people/[id]), so
// the bar under it read as starting a listen on their journal (Miyel: "why
// do i see start a listen on her page?"). And on their post read inside
// this journal, for the same reason (.pn-post, 2026-10-28). It steps down
// while one is open,
// the way it does for a sheet; the back arrow is the way home to it.
'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { TrackLength } from '../../library/session_timers';
import { useAddYours } from './Issue';
import { Eject } from '@phosphor-icons/react';
import { PENDING_KEY, saidSoAboutTheDesk } from '../../hooks/useListeningSession';
import { refreshBeacon } from '../../hooks/useListeningBeacon';
import MiniSession from './MiniSession';

// What owns the foot when it is on screen. A folder's tabs that have stepped
// aside for a keyboard (ff--away) do not. A friend's page (.pn-screen) owns
// the whole screen, and so does the card opened from the face (.hn--card,
// 2026-10-29).
const FOOT_ROWS = '.ln-editing-bar, .ff:not(.ff--away), .ln-print-bar, .sn-room, .sn-sheet, .lay--sheet, .lay.ses-preview, .pn-screen, .pn-post, .hn--card';

// Whether the foot is taken. Asked of the page whenever anything is added,
// taken away or re-classed, a beat late so a burst of changes is asked once;
// and of the focus, a tick after it moves, which is when activeElement is
// true (HomeNav's typing effect has the same trap).
function useFootTaken() {
  const [taken, setTaken] = useState(false);
  useEffect(() => {
    let soon = 0;
    const look = () => {
      clearTimeout(soon);
      soon = setTimeout(() => {
        const at = document.activeElement;
        const typing = !!at && (at.tagName === 'TEXTAREA' || at.isContentEditable
          || (at.tagName === 'INPUT' && !['button', 'checkbox', 'radio', 'range'].includes(at.type)));
        setTaken(typing || !!document.querySelector(FOOT_ROWS));
      }, 40);
    };
    const watch = new MutationObserver(look);
    watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    document.addEventListener('focusin', look);
    document.addEventListener('focusout', look);
    look();
    return () => {
      clearTimeout(soon);
      watch.disconnect();
      document.removeEventListener('focusin', look);
      document.removeEventListener('focusout', look);
    };
  }, []);
  return taken;
}

// ── Which page has it, 2026-11-14 ─────────────────────────────────────────
// Miyel: the bar is worth its place when it holds something, and "Start a
// listen" covering a friend's wall is not. So a listen in hand keeps the bar
// on every page, as before — always one press from going back to it — and
// with none: Home says Start a listen, Community says Add yours (the issue's
// one control, moved down from over the globe), and Friends has no bar.
// `on` is the pane: 'home', 'community' or anything else.
// ── No floating bar on a phone, 2026-11-20 ─────────────────────────────────
// Miyel, of the bar: it floats over the wall, takes the foot, and reads as a
// button from another app — all three. On a phone a listen starts from the
// first tile on the wall (ListenTile, below) and is gone back into by the
// live dot in the top row's mark (Header.js); only Community's Add yours
// keeps the bar. A desk keeps it as it was.
function usePhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const q = window.matchMedia('(max-width: 768px)');
    const read = () => setPhone(q.matches);
    read();
    q.addEventListener('change', read);
    return () => q.removeEventListener('change', read);
  }, []);
  return phone;
}

export default function ListenBar({ held, live = false, on = 'home' }) {
  const taken = useFootTaken();
  const phone = usePhone();
  const [addable, addYours] = useAddYours();
  const shown = phone
    ? !held && on === 'community' && addable
    : !!held || on === 'home' || (on === 'community' && addable);
  // Said on the document while the bar is up, so a page laid over the
  // journal can keep its last lines clear of it (nav.css, html[data-listen]).
  useEffect(() => {
    if (taken || !shown) return undefined;
    document.documentElement.setAttribute('data-listen', '');
    return () => document.documentElement.removeAttribute('data-listen');
  }, [taken, shown]);
  // A line and nothing else; the bar is what you press, not the grip.
  const grip = <span className="lb-grip" aria-hidden="true" />;
  const down = taken ? ' lb--down' : '';

  if (!shown) return null;

  if (!held && on === 'community') {
    return (
      <button type="button" className={'lb lb--add' + down} onClick={addYours} aria-hidden={taken || undefined} tabIndex={taken ? -1 : undefined}>
        {grip}
        Add yours
      </button>
    );
  }

  if (!held) {
    return (
      <Link href="/session" className={'lb' + down} aria-hidden={taken || undefined} tabIndex={taken ? -1 : undefined}>
        {grip}
        Start a listen
      </Link>
    );
  }

  // The track that was lit when the sheet went down, or the record's own
  // name before any track has been pressed. Under it, which track and how
  // long — the moment, where the beacon above says the record.
  const lit = held.lit?.title ? held.lit : null;
  const length = lit ? TrackLength(lit.duration) : '';
  return (
    <Link
      href="/session"
      className={'lb lb--held' + down}
      aria-hidden={taken || undefined}
      tabIndex={taken ? -1 : undefined}
      title={`Back to ${held.album}`}
      aria-label={`Back to ${held.album}${lit ? `, ${lit.title}` : ''}`}
    >
      {grip}
      {held.artUrl
        ? <img className="lb-art" src={held.artUrl} alt="" aria-hidden="true" />
        : <span className="lb-art lb-art--none" aria-hidden="true">♪</span>}
      <span className="lb-says">
        <span className="lb-title">{lit ? lit.title : held.album}</span>
        <span className="lb-under">
          {lit ? `Track ${lit.number}${length ? ` · ${length}` : ''}` : held.artist}
        </span>
      </span>
      {/* Only while the beacon says so. A listen put down and left goes
          quiet after twenty minutes (library/needle.js), and the bar never
          claims what the beacon has stopped claiming. */}
      {live && (
        <span className="lb-live">
          <i aria-hidden="true" />
          Live
        </span>
      )}
    </Link>
  );
}

// ── The Listen tile, 2026-11-20 ─────────────────────────────────────────────
// The wall's first tile on a phone, the keeper's alone: the album not logged
// yet. Pressed, it raises the listen, as the bar did. While a listen is in
// hand it is that album, its cover, with the live dot while the beacon says
// so, and pressed it brings the listen back up (Miyel's pick of three,
// 2026-11-20: "the tile, and the live dot").
// Since 2026-11-29 pressing it opens the Mini session where it stands, a
// square across the wall (MiniSession.js), rather than a screen over it.
//
// It grows and folds the way a post does (Miyel, 2026-11-29: "grows and
// condenses slowly and smooth… moves the albums and everything similar to
// when an entry opens"): every cover on the wall, and the tile itself, is
// measured before the change and glides from where it was, one scale from
// the corner, over the post's own time and curve (Journal.js, toggleOpen).
const GROW_MS = 700;
const GROW_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
export function ListenTile({ held, live = false }) {
  const [mini, setMini] = useState(false);
  const self = useRef(null);
  const glide = useRef(null);
  const change = next => {
    const me = self.current;
    const wall = me?.parentElement;
    if (me && wall) {
      const rects = new Map();
      for (const el of wall.querySelectorAll('[data-tile-key]')) rects.set(el.dataset.tileKey, el.getBoundingClientRect());
      glide.current = { wall, rects, me: me.getBoundingClientRect() };
    }
    setMini(next);
  };
  useLayoutEffect(() => {
    const from = glide.current;
    glide.current = null;
    if (!from || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const moving = [];
    const place = (el, was) => {
      const now = el.getBoundingClientRect();
      if (!was || !now.width || !now.height) return;
      const s = was.width / now.width;
      if (Math.abs(was.left - now.left) < 0.5 && Math.abs(was.top - now.top) < 0.5 && Math.abs(s - 1) < 0.01) return;
      el.style.transition = 'none';
      el.style.transformOrigin = '0 0';
      el.style.transform = `translate(${was.left - now.left}px, ${was.top - now.top}px) scale(${s})`;
      if (s < 0.99) el.style.clipPath = `inset(0 0 ${Math.max(0, now.height - was.height / s)}px 0)`;
      moving.push(el);
    };
    if (self.current) place(self.current, from.me);
    for (const el of from.wall.querySelectorAll('[data-tile-key]')) place(el, from.rects.get(el.dataset.tileKey));
    if (!moving.length) return undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        for (const el of moving) {
          el.style.transition = `transform ${GROW_MS}ms ${GROW_EASE}, clip-path ${GROW_MS}ms ${GROW_EASE}`;
          el.style.transform = '';
          if (el.style.clipPath) el.style.clipPath = 'inset(0 0 0 0)';
        }
      });
    });
    const settle = () => {
      for (const el of moving) { el.style.transition = ''; el.style.transformOrigin = ''; el.style.clipPath = ''; el.style.transform = ''; }
    };
    const done = setTimeout(settle, GROW_MS + 40);
    return () => { cancelAnimationFrame(frame); clearTimeout(done); settle(); };
  }, [mini]);
  if (mini) return <MiniSession boxRef={el => { self.current = el; }} held={held} onClose={() => change(false)} />;
  if (!held) {
    return (
      <button type="button" ref={self} className="lt" onClick={() => change(true)} aria-label="Start a listen">
        <span className="lt-plus" aria-hidden="true">+</span>
        <span className="lt-word">Listen</span>
      </button>
    );
  }
  return <HeldScreen held={held} live={live} boxRef={self} onOpen={() => change(true)} />;
}

// ── A listen in hand, as a screen, 2026-11-28 ─────────────────────────────
// Miyel: while a listen is going, the Listen tile "becomes like a screen"
// across the whole top row of the wall; a press on it goes back into the
// listen, and End puts it down as a draft. End asks twice — the first press
// says End?, the second ends — "so people know". Ending keeps everything:
// the draft row was written when the listen was lowered, and one is made
// for the record here only if none is there, so nothing written is ever
// overwritten (AGENTS, Never: nothing a person typed is lost). Then the
// record comes off the desk and the needle lifts.
const fold = text => String(text || '').trim().toLowerCase();
async function endHeld(held) {
  try {
    const listed = await fetch('/api/drafts').then(r => (r.ok ? r.json() : null));
    if (!listed) return false;
    const kept = (listed.drafts || []).some(d => !d.song && fold(d.album) === fold(held.album) && fold(d.artist) === fold(held.artist));
    if (!kept) {
      const made = await fetch('/api/drafts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ album: held.album, artist: held.artist || '', album_art: held.artUrl || '', collection_id: held.collectionId || '' }),
      });
      if (!made.ok) return false;
    }
  } catch {
    return false;
  }
  try { localStorage.removeItem(PENDING_KEY); } catch { /* nothing to clear */ }
  saidSoAboutTheDesk();
  await fetch('/api/needle', { method: 'DELETE' }).catch(() => {});
  refreshBeacon();
  return true;
}

function HeldScreen({ held, live, boxRef, onOpen }) {
  const [asking, setAsking] = useState(false);
  const [ending, setEnding] = useState(false);
  const [trouble, setTrouble] = useState(false);
  useEffect(() => {
    if (!asking) return undefined;
    const t = window.setTimeout(() => setAsking(false), 3200);
    return () => window.clearTimeout(t);
  }, [asking]);
  async function end(event) {
    event.preventDefault();
    event.stopPropagation();
    if (ending) return;
    if (!asking) { setAsking(true); setTrouble(false); return; }
    setEnding(true);
    const done = await endHeld(held);
    setEnding(false);
    setAsking(false);
    if (!done) setTrouble(true);
  }
  // One big square of the album, the width of the wall, and a fade at its
  // foot with the track playing (Miyel, 2026-11-28).
  return (
    <div className="lt lt--held lt--screen" ref={boxRef}>
      {/* Pressed, the listen opens again in the square, on its cover
          (MiniSession.js, 2026-11-29); it went to the listen page until then. */}
      <button type="button" className="lt-screen-in" onClick={onOpen} aria-label={`Back to ${held.album}`}>
        {held.artUrl ? <img className="lt-screen-art" src={held.artUrl} alt="" aria-hidden="true" /> : <span className="lt-screen-art" />}
        <span className="lt-screen-said">
          <span className="lt-screen-state">
            {live && <i className="lt-live" aria-hidden="true" />}
            Listening
          </span>
          {held.lit?.title
            ? <span className="lt-screen-album">{held.lit.title}</span>
            : <span className="lt-screen-album">{held.album}</span>}
          <span className="lt-screen-artist">{held.lit?.title ? [held.album, held.artist].filter(Boolean).join(' · ') : held.artist}</span>
        </span>
      </button>
      <button type="button" className={'lt-screen-end' + (asking ? ' lt-screen-end--asking' : '')} onClick={end} disabled={ending}>
        <Eject size={20} weight="regular" aria-hidden="true" />
        {ending ? 'Ending' : trouble ? 'Try again' : asking ? 'End?' : 'End'}
      </button>
    </div>
  );
}
