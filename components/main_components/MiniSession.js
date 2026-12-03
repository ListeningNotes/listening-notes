// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/MiniSession.js
// The Mini session: the square + Listen opens where it is on the wall.
//
// ── The living wall, 2026-11-29 ────────────────────────────────────────────
// Miyel's direction of 2026-11-28 ("everything grows to the size it needs on
// your wall"; DECISIONS, The wall is alive): + Listen no longer lays a screen
// over the wall. It opens here, a square as wide as the wall, with three
// pages to swipe under three dots — Search, Drafts, Submissions — the
// session's own picker (AlbumPicker, `squared`). Her name for it, the same
// day: "Mini session".
//
// ── The listen, in the square, 2026-11-29 ─────────────────────────────────
// The second piece (her Living Wall prototype): a record chosen, its cover
// fills the square and the listen happens on it — Listening at the top
// left, End at the top right, and along the foot the record's horizon over
// a strip of pages to swipe: one per song (its stars, a heart, a pencil for
// its note) and the album last (its stars, Favorite and Formative — her pick
// the same day: "on the album page" — a pencil and Post). Post shows the
// print, as the session's Preview always has, and saving puts it on the
// wall (her pick). The listen is the session's own (useListeningSession),
// so drafts, the beacon and the save are exactly the session's.
//
// A song picked (a track note) still opens today's listen page, through
// this tab's storage (MINI_PICK); `takeMiniPick` is its half of that.
'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { CaretLeft, ClockCounterClockwise, Eject, Eye, EyeClosed, Fingerprint, Heart, MagnifyingGlass, PaperPlaneTilt, PencilSimple, SketchLogo, VinylRecord, X, XCircle } from '@phosphor-icons/react';
import AlbumPicker from '../session_components/AlbumPicker';
import StarRating from '../session_components/StarRating';
import SessionPreview from '../session_components/steps/SessionPreview';
import Trouble from '../session_components/Trouble';
import { useListeningSession, PENDING_KEY, TRACK_NOTE_KEY, saidSoAboutTheDesk, saidSoAboutTheEntry } from '../../hooks/useListeningSession';
import { announce, refreshBeacon } from '../../hooks/useListeningBeacon';
import { fetchTracklist, searchAlbums, searchSongs, sizedAlbumArt } from '../../library/music_data_api';
import { lookup_key } from '../../library/entry_formatter';
import { TrackLength } from '../../library/session_timers';

const MINI_PICK = 'ln_mini_pick';

// The session page reads what the square chose, once, and forgets it.
export function takeMiniPick() {
  try {
    const handed = JSON.parse(sessionStorage.getItem(MINI_PICK) || 'null');
    sessionStorage.removeItem(MINI_PICK);
    return handed?.kind ? handed : null;
  } catch {
    return null;
  }
}

// A draft as the session opens one: the record, with the draft riding along.
const fromDraft = draft => ({
  album: draft.album,
  artist: draft.artist || '',
  year: draft.year || '',
  artUrl: draft.album_art || '',
  collectionId: draft.collection_id || null,
  genre: draft.genre || '',
  entryType: draft.entry_type || '',
  submissionId: draft.submission_id ?? null,
  draft,
});

export default function MiniSession({ onClose, boxRef, held = null }) {
  const router = useRouter();
  // The record in hand, if there is one: a listen put down and come back to
  // opens straight onto its cover.
  const [record, setRecord] = useState(held?.album ? held : null);
  const take = useCallback(next => {
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(next)); } catch { /* the listen still opens */ }
    try { sessionStorage.removeItem(TRACK_NOTE_KEY); } catch { /* nothing to clear */ }
    announce({ album: next.album, artist: next.artist, art: next.artUrl });
    saidSoAboutTheDesk();
    setRecord(next);
  }, []);
  // ── The wall's square, choosing too, 2026-11-29 ──────────────────────────
  // Grown to the page on screen, the square was "way too big" choosing an
  // album (Miyel, the same day). It stays the wall's square throughout, and
  // Search, Drafts and Submissions each scroll inside it.
  const own = useRef(null);
  const holdBox = el => {
    own.current = el;
    boxRef?.(el);
  };
  // A record chosen far down a long search: the square, shrinking, comes
  // up to meet the top of the screen rather than folding away above it.
  useEffect(() => {
    const box = own.current;
    if (!record || !box) return;
    const top = box.getBoundingClientRect().top;
    if (top >= 60) return;
    let port = box.parentElement;
    while (port && port !== document.body && !/(auto|scroll)/.test(getComputedStyle(port).overflowY)) port = port.parentElement;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    (port && port !== document.body ? port : window).scrollBy({ top: top - 72, behavior: still ? 'auto' : 'smooth' });
  }, [record]);
  const song = picked => {
    try { sessionStorage.setItem(MINI_PICK, JSON.stringify({ kind: 'song', song: picked })); } catch { /* the listen page opens on its picker */ }
    router.push('/session');
  };
  // The whole-screen search, open, and the square it grew from.
  const [finding, setFinding] = useState(null);
  return (
    <div className={'ms' + (record ? ' ms--playing' : '')} ref={holdBox} role="region" aria-label={record ? `Listening to ${record.album}` : 'Start a listen'}>
      {record ? (
        <SquareListen key={record.album + '\u0000' + (record.artist || '')} record={record} onDone={onClose} />
      ) : (
        <>
          <button type="button" className="ms-close" onClick={onClose} aria-label="Close">
            <X size={15} weight="bold" aria-hidden="true" />
          </button>
          <AlbumPicker
            squared
            inline
            sheet
            onPick={take}
            onResume={draft => take(fromDraft(draft))}
            onPickSong={song}
            onFind={from => setFinding({ from })}
          />
          {finding && (
            <FullSearch
              from={finding.from}
              onClose={() => setFinding(null)}
              onPick={next => { setFinding(null); take(next); }}
              onPickSong={picked => song(picked)}
            />
          )}
        </>
      )}
    </div>
  );
}

// ── The listen on its cover ─────────────────────────────────────────────────
function SquareListen({ record, onDone }) {
  const [step, setStep] = useState(0);
  const s = useListeningSession({ step });
  const { beginListen, putDown, putOnAir } = s;

  // The record goes on the desk once, as the square opens on it. Put down
  // from the start: the square folding away (the wall left for Friends, a
  // reload) leaves the listen in hand and the beacon lit, as lowering the
  // session's sheet does; End and Post are what end it.
  useEffect(() => {
    beginListen(record);
    putDown();
  // Once per record: the square is keyed on it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tracks = s.tracks || [];
  const T = tracks.length;
  const [at, setAt] = useState(0);
  const here = Math.min(at, T);
  const go = useCallback(i => {
    const next = Math.max(0, Math.min(T, i));
    setAt(next);
    if (next < T) putOnAir(next);
  }, [T, putOnAir]);

  // ── Ending ───────────────────────────────────────────────────────────────
  // End asks twice, as the screen on the wall does: the listen is kept as a
  // draft, the record comes off the desk and the needle lifts.
  const [asking, setAsking] = useState(false);
  const [ending, setEnding] = useState(false);
  useEffect(() => {
    if (!asking) return undefined;
    const t = setTimeout(() => setAsking(false), 3200);
    return () => clearTimeout(t);
  }, [asking]);
  const offTheDesk = () => {
    try { localStorage.removeItem(PENDING_KEY); } catch { /* nothing to clear */ }
    saidSoAboutTheDesk();
    fetch('/api/needle', { method: 'DELETE' }).catch(() => {}).finally(refreshBeacon);
  };
  async function end() {
    if (!asking) { setAsking(true); return; }
    setAsking(false);
    setEnding(true);
    // A draft that will not save keeps the listen here, its words with it
    // (AGENTS, Never: nothing a person typed is lost).
    if (!(await s.saveDraft())) { setEnding(false); return; }
    s.pickUp();
    offTheDesk();
    onDone();
  }

  // ── Posting ──────────────────────────────────────────────────────────────
  // Post shows the print (the session's Preview); with no stars on the album
  // it goes to the album's page instead, where the stars are.
  const [refused, setRefused] = useState(false);
  function post() {
    if (s.rating || s.Masterpiece) { setStep(1); return; }
    setAt(T);
    setRefused(true);
    setTimeout(() => setRefused(false), 700);
  }
  useEffect(() => {
    if (!s.saved) return undefined;
    s.pickUp();
    offTheDesk();
    saidSoAboutTheEntry({ slug: s.savedEntry?.slug || '', album: s.albumInput, artist: s.artistName, art: s.albumArt });
    const t = setTimeout(onDone, 900);
    return () => clearTimeout(t);
  // The save is what this waits on.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.saved]);

  // ── A note ───────────────────────────────────────────────────────────────
  // Written straight into the listen as it is typed, and always to what is
  // on screen: the song the pager is on, or the album on its last page. There
  // is no other number to fall out of step with it (Miyel, 2026-11-29: "the
  // note on the incorrect song"): swipe while writing and the field moves to
  // that song's own note.
  const [writing, setWriting] = useState(false);
  const noting = !writing ? null : here === T ? 'album' : here;
  const player = useRef(null);

  // ── The swipe ────────────────────────────────────────────────────────────
  const drag = useRef(null);
  const [pull, setPull] = useState(0);
  const down = e => {
    if (e.target.closest('button, .msl-stars, .msl-line')) return;
    drag.current = { x: e.clientX, y: e.clientY, sideways: null };
  };
  const move = e => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.sideways === null && Math.abs(dx) + Math.abs(dy) > 8) {
      d.sideways = Math.abs(dx) > Math.abs(dy);
      if (d.sideways) e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    if (d.sideways) setPull(dx);
  };
  const up = e => {
    const d = drag.current;
    drag.current = null;
    if (!d?.sideways) { setPull(0); return; }
    const w = e.currentTarget.clientWidth || 1;
    if (pull < -w * 0.18) go(here + 1);
    else if (pull > w * 0.18) go(here - 1);
    setPull(0);
  };

  // The songs' average, behind the eye on the album's page and drawn into
  // its stars once asked, as the listen page has it (AlbumNotes.js): she
  // rates blind on purpose, so nothing shows until pressed (Miyel,
  // 2026-11-29: "Viewing average should come back").
  const [avgShown, setAvgShown] = useState(false);
  const ratedSoFar = Object.values(s.trackRatings || {}).filter(v => v > 0);
  const avg = ratedSoFar.length ? (ratedSoFar.reduce((a, b) => a + b, 0) / ratedSoFar.length).toFixed(2) : null;

  const art = s.albumArt || record.artUrl || '';
  const bar = v => `${Math.max(12, ((v || 0) / 5) * 100)}%`;

  return (
    <>
      <div className="msl" ref={player} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {art ? <img className="msl-art" src={sizedAlbumArt(art, 600)} alt="" draggable={false} /> : <div className="msl-art msl-art--none" />}
        <div className="msl-wash" aria-hidden="true" />
        <span className="msl-state ses-label"><i aria-hidden="true" />Listening</span>
        <button type="button" className={'msl-end' + (asking ? ' msl-end--asking' : '')} onClick={end} disabled={ending}>
          <Eject size={20} weight="regular" aria-hidden="true" />
          <span className="ses-label">{asking ? 'End?' : 'End'}</span>
        </button>

        <div className="msl-panel">
          {/* The record's horizon: a bar a song, its stars its height, a
              heart a dot over it; the album last, in gold. A bar pressed
              goes to its page. */}
          <div className="msl-line" role="tablist" aria-label="Songs">
            {tracks.map((t, i) => (
              <button
                type="button" key={i} role="tab" aria-selected={here === i} aria-label={t.title}
                className={'msl-bar' + (here === i ? ' msl-bar--on' : '') + (s.trackFavorites[i] ? ' msl-bar--loved' : '')}
                style={{ height: bar(s.trackRatings[i]) }}
                onClick={() => go(i)}
              />
            ))}
            <button
              type="button" role="tab" aria-selected={here === T} aria-label="The album"
              className={'msl-bar msl-bar--album' + (here === T ? ' msl-bar--on' : '')}
              style={{ height: bar(s.Masterpiece ? 5 : s.rating) }}
              onClick={() => go(T)}
            />
          </div>

          <div className="msl-pages">
            <div
              className={'msl-strip' + (pull ? ' msl-strip--held' : '')}
              style={{ transform: `translateX(calc(${-here * 100}% + ${pull}px))` }}
            >
              {tracks.map((t, i) => (
                <div className="msl-page" key={i} aria-hidden={here !== i}>
                  <span className="ses-label msl-at">{i + 1} of {T}{t.duration ? ` · ${TrackLength(t.duration)}` : ''}</span>
                  <h3 className="msl-name">{t.title}</h3>
                  <div className="msl-row">
                    <span className="msl-stars">
                      <StarRating value={s.trackRatings[i] || 0} onChange={v => { putOnAir(i); s.setTrackRatings(p => ({ ...p, [i]: v })); }} size={23} roomy />
                    </span>
                    <span className="msl-gap" />
                    <button
                      type="button" className={'msl-key' + (s.trackFavorites[i] ? ' msl-key--loved' : '')}
                      aria-pressed={!!s.trackFavorites[i]} aria-label="Favorite"
                      onClick={() => { putOnAir(i); s.setTrackFavorites(p => ({ ...p, [i]: !p[i] })); }}
                    >
                      <Heart size={22} weight={s.trackFavorites[i] ? 'fill' : 'regular'} aria-hidden="true" />
                    </button>
                    <button type="button" className="msl-key" aria-label={s.trackNotes[i] ? 'Edit note' : 'Add a note'} onClick={() => { go(i); setWriting(true); }}>
                      <PencilSimple size={22} aria-hidden="true" />
                    </button>
                  </div>
                  {s.trackNotes[i]?.trim() && <p className="msl-said">{s.trackNotes[i]}</p>}
                </div>
              ))}

              <div className="msl-page" aria-hidden={here !== T}>
                <span className="ses-label msl-at">{!T && s.tracksLoading ? 'Finding the songs…' : 'The album'}</span>
                <h3 className="msl-name">{s.albumInput || record.album}</h3>
                <span className="ses-label msl-by">{[s.artistName || record.artist, s.year].filter(Boolean).join(' · ')}</span>
                <div className={'msl-row' + (refused ? ' msl-row--asked' : '')}>
                  <span className="msl-stars">
                    <StarRating value={s.Masterpiece ? 5 : s.rating} onChange={s.setRating} size={23} roomy ghost={avgShown && avg ? Number(avg) : 0} locked={s.Masterpiece} />
                  </span>
                  {avg && (
                    <button
                      type="button"
                      className={'msl-key msl-eye' + (avgShown ? ' msl-eye--open' : '')}
                      onClick={() => setAvgShown(v => !v)}
                      aria-pressed={avgShown}
                      aria-label={avgShown ? `Hide the songs' average, ${avg}` : "Reveal the songs' average"}
                    >
                      {avgShown ? <Eye size={18} aria-hidden="true" /> : <EyeClosed size={18} aria-hidden="true" />}
                      {avgShown && <span className="ses-label msl-eye-n">{avg}</span>}
                    </button>
                  )}
                  <span className="msl-gap" />
                  <button type="button" className="msl-key" aria-label={s.overallNotes ? 'Edit note' : 'Add a note'} onClick={() => { go(T); setWriting(true); }}>
                    <PencilSimple size={22} aria-hidden="true" />
                  </button>
                  <button type="button" className={'msl-post' + (s.rating || s.Masterpiece ? ' msl-post--ready' : '')} onClick={post}>
                    <PaperPlaneTilt size={22} aria-hidden="true" />
                    <span className="ses-label">Post</span>
                  </button>
                </div>
                <div className="msl-tags">
                  {s.Masterpiece && (
                    <span className="msl-tag msl-tag--on msl-tag--mp"><SketchLogo size={13} weight="fill" aria-hidden="true" />Masterpiece</span>
                  )}
                  <button type="button" className={'msl-tag msl-tag--fav' + (s.Favorite ? ' msl-tag--on' : '')} aria-pressed={s.Favorite} onClick={() => s.setFavorite(!s.Favorite)}>
                    <Heart size={13} weight={s.Favorite ? 'fill' : 'regular'} aria-hidden="true" />Favorite
                  </button>
                  <button type="button" className={'msl-tag msl-tag--formative' + (s.Formative ? ' msl-tag--on' : '')} aria-pressed={s.Formative} onClick={() => s.setFormative(!s.Formative)}>
                    <Fingerprint size={13} weight={s.Formative ? 'bold' : 'regular'} aria-hidden="true" />Formative
                  </button>
                </div>
                {s.overallNotes?.trim() && <p className="msl-said">{s.overallNotes}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <NoteSheet
        open={noting !== null}
        player={player}
        title={noting === 'album' ? (s.albumInput || record.album) : tracks[noting]?.title || ''}
        under={noting === 'album' ? 'The album' : noting !== null ? `Song ${noting + 1}` : ''}
        value={noting === 'album' ? s.overallNotes : (s.trackNotes[noting] || '')}
        onChange={text => {
          if (noting === 'album') { s.setOverallNotes(text); return; }
          const i = noting;
          if (!Number.isInteger(i) || i < 0 || i >= T) return;
          s.setTrackNotes(p => ({ ...p, [i]: text }));
        }}
        onDone={() => setWriting(false)}
      />

      {step === 1 && (
        <SessionPreview
          album={s.albumInput} artist={s.artistName} year={s.year} albumArt={s.albumArt} genre={s.genre}
          overallNotes={s.overallNotes} hasWriting={s.hasWriting}
          rating={s.rating} Masterpiece={s.Masterpiece} Favorite={s.Favorite} Formative={s.Formative}
          entryType={s.entryType} receivedFrom={s.receivedFrom} receivedFromUrl={s.receivedFromUrl}
          tracks={s.tracks} trackRatings={s.trackRatings} trackFavorites={s.trackFavorites} trackNotes={s.trackNotes}
          saving={s.saving} saved={s.saved} savedEntry={s.savedEntry}
          doSave={s.doSave}
          unrated={!s.rating && !s.Masterpiece}
          onUnrated={() => { setStep(0); post(); }}
          onBack={() => setStep(0)}
          onAnother={onDone}
        />
      )}

      <Trouble says={s.trouble?.says} because={s.trouble?.because} onClose={() => s.setTrouble(null)} />
    </>
  );
}

// ── The note, one piece with the player ─────────────────────────────────────
// Miyel, 2026-11-29: "connected to the player. It can be big. No gap", then
// "Why can't it be the whole thing as one widget?" So the note is the lower
// part of the square itself: writing, the square grows taller, the cover a
// square at its top and the field under it, one box, one dark, one set of
// corners. Then, of the keyboard handling stacked on it: "too many rules
// stacked, making it unnatural." So there is none: an ordinary field, focused
// as it appears, and the phone brings it into view the way it does any other.
function NoteSheet({ open, player, title, under, value, onChange, onDone }) {
  useLayoutEffect(() => {
    const square = player?.current?.closest('.ms');
    if (!open || !square) return undefined;
    square.classList.add('ms--noting');
    return () => square.classList.remove('ms--noting');
  }, [open, player]);
  if (!open) return null;
  return (
    // Every touch that starts in here is the field's: selecting, the
    // magnifier, copy and paste. Nothing on the wall or the page above it
    // (a swipe, a pull, a pinch) hears it (Miyel, 2026-11-29: "Selecting
    // text isn't working when editing").
    <div
      className="msl-sheet"
      onPointerDown={e => e.stopPropagation()}
      onTouchStart={e => e.stopPropagation()}
      onTouchMove={e => e.stopPropagation()}
      onContextMenu={e => e.stopPropagation()}
    >
      <div className="msl-sheet-head">
        <div className="msl-sheet-for">
          <b>{title}</b>
          <span className="ses-label">{under}</span>
        </div>
        <button type="button" className="ln-word msl-sheet-done" onClick={onDone}>Done</button>
      </div>
      <textarea
        autoFocus
        className="msl-sheet-field"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="What it did, where you were, what you noticed…"
      />
    </div>
  );
}

// ── The search, over the whole screen, 2026-12-03 ──────────────────────────
// Miyel, logging on her phone: the search inside the square was "too tight…
// I can't tell what is what", and Albums over Tracks was "shuffling through
// two layers". So: one field, the whole screen, one grid of albums. A song's
// name finds the album it is on too (after the albums the words named), and
// pressing an album opens it, the cover growing from its square: the whole
// album to listen to, the biggest thing there, and its songs under it, any
// one of which is a note on just that song. "You just search, you find the
// album, and you decide what you're writing about."
//
// Grown from the square (a clip from its box to the screen) and folded back
// into it; nothing fades (Miyel's rule).
const SETTLE_MS = 420;
const RECENT_KEY = 'ln_recent_searches';   // AlbumPicker keeps the same list
const RECENT_KEPT = 6;
const GROW_MS = 360;
const fold = x => (x || '').trim().toLowerCase();

function readRecent() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter(t => typeof t === 'string').slice(0, RECENT_KEPT);
  } catch { return []; }
}

function clipOf(box) {
  if (!box) return 'inset(0px round 0px)';
  const w = window.innerWidth;
  const h = window.innerHeight;
  return `inset(${Math.max(0, box.top)}px ${Math.max(0, w - box.right)}px ${Math.max(0, h - box.bottom)}px ${Math.max(0, box.left)}px round 18px)`;
}

function FullSearch({ from, onClose, onPick, onPickSong }) {
  const [typed, setTyped] = useState('');
  const [albums, setAlbums] = useState([]);
  const [looking, setLooking] = useState(false);
  const [asked, setAsked] = useState(false);
  const [recent, setRecent] = useState(readRecent);
  const [open, setOpen] = useState(null);          // { album, from }
  const [drafts, setDrafts] = useState([]);
  const askedFor = useRef('');
  const layer = useRef(null);
  const field = useRef(null);
  const scroller = useRef(null);
  const kept = useRef(0);                          // the results' scroll, kept while an album is open

  // Song drafts, so a song begun before opens with its words (as the
  // picker's Tracks did).
  useEffect(() => {
    let alive = true;
    fetch('/api/drafts').then(r => r.json()).then(d => { if (alive) setDrafts(d.drafts || []); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  // Growing out of the square, and folding back into it.
  const [shape, setShape] = useState(() => (!from || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? clipOf(null) : clipOf(from)));
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (!from) return undefined;
    // On the next frame, or on a timer where no frame comes (a page not
    // being painted runs no rAF).
    const grow = () => setShape(clipOf(null));
    const f = requestAnimationFrame(() => requestAnimationFrame(grow));
    const late = setTimeout(grow, 80);
    return () => { cancelAnimationFrame(f); clearTimeout(late); };
  }, [from]);
  useEffect(() => { field.current?.focus({ preventScroll: true }); }, []);
  // Nothing under the layer moves while it is up.
  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = was; };
  }, []);
  function close() {
    if (leaving) return;
    field.current?.blur();
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still || !from) { onClose(); return; }
    setLeaving(true);
    setShape(clipOf(from));
    setTimeout(onClose, GROW_MS);
  }

  function type(value) {
    setTyped(value);
    if (!value.trim()) { setAlbums([]); setLooking(false); setAsked(false); }
    else setLooking(true);
  }

  useEffect(() => {
    const query = typed.trim();
    if (!query) return undefined;
    const id = setTimeout(async () => {
      askedFor.current = query;
      const [found, heard] = await Promise.all([searchAlbums(query), searchSongs(query)]);
      if (askedFor.current !== query) return;
      // The albums the words named, then the albums the songs it found are
      // on, each once; such an album remembers the song, which is lit when
      // it opens.
      const list = found.map(a => ({ ...a }));
      const has = a => list.some(b => (a.collectionId && b.collectionId === a.collectionId)
        || (fold(b.name) === fold(a.name) && fold(b.artist) === fold(a.artist)));
      for (const t of heard) {
        const same = list.find(b => (t.collectionId && b.collectionId === t.collectionId)
          || (fold(b.name) === fold(t.name) && fold(b.artist) === fold(t.artist)));
        if (same) { if (!same.song) same.song = t.title; continue; }
        if (has(t)) continue;
        list.push({ name: t.name, artist: t.artist, year: t.year, collectionId: t.collectionId, genre: t.genre, art: t.art, artLarge: t.artLarge, song: t.title });
      }
      scroller.current?.scrollTo({ top: 0 });
      setAlbums(list);
      setLooking(false);
      setAsked(true);
    }, SETTLE_MS);
    return () => clearTimeout(id);
  }, [typed]);

  // A search that found what was taken is kept (the picker's Recent).
  function keep() {
    const term = typed.trim();
    if (!term) return;
    const next = [term, ...recent.filter(t => t.toLowerCase() !== term.toLowerCase())].slice(0, RECENT_KEPT);
    setRecent(next);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(next)); } catch { /* kept for this visit only */ }
  }

  function openAlbum(album, e) {
    const img = e.currentTarget.querySelector('img');
    kept.current = scroller.current?.scrollTop || 0;
    field.current?.blur();
    setOpen({ album, from: img ? img.getBoundingClientRect() : null });
  }
  function backToResults() {
    setOpen(null);
    requestAnimationFrame(() => scroller.current?.scrollTo({ top: kept.current }));
  }

  function listen(album) {
    keep();
    onPick({
      album: album.name,
      artist: album.artist,
      year: album.year || '',
      artUrl: album.artLarge || album.art || '',
      collectionId: album.collectionId || null,
      genre: album.genre || '',
      entryType: '',
    });
  }
  function oneSong(album, title) {
    keep();
    const draft = drafts.find(d => d.song && d.lookup_key === lookup_key(album.name, album.artist, title));
    onPickSong({
      song: title,
      album: album.name,
      artist: album.artist,
      year: album.year || '',
      artUrl: album.artLarge || album.art || '',
      collectionId: album.collectionId || null,
      genre: album.genre || '',
      written: draft ? { rating: draft.rating, note: draft.notes || '', favorite: draft.favorite === true, formative: draft.formative === true } : null,
    });
  }

  const nothing = asked && !looking && !albums.length && typed.trim();
  const showRecent = !typed.trim() && recent.length > 0 && !open;

  return createPortal(
    <div
      ref={layer}
      className={'fs' + (leaving ? ' fs--leaving' : '')}
      style={{ clipPath: shape, WebkitClipPath: shape }}
      role="dialog"
      aria-label="Search"
    >
      <div className="fs-top">
        {open ? (
          <button type="button" className="fs-key" onClick={backToResults} aria-label="Back to the search">
            <CaretLeft size={20} weight="bold" aria-hidden="true" />
          </button>
        ) : null}
        <label className={'ses-search fs-field' + (open ? ' fs-field--quiet' : '')} onClick={() => { if (open) backToResults(); }}>
          <MagnifyingGlass size={18} weight="regular" aria-hidden="true" />
          <input
            ref={field}
            className="ses-input"
            value={typed}
            onChange={e => type(e.target.value)}
            placeholder="Search an artist, album, or song"
            autoComplete="off"
            enterKeyHint="search"
            readOnly={!!open}
          />
          {typed && !open && (
            <button type="button" className="ses-clear" onClick={() => { type(''); field.current?.focus(); }} aria-label="Clear the search">
              <XCircle size={18} weight="fill" aria-hidden="true" />
            </button>
          )}
        </label>
        <button type="button" className="fs-key" onClick={close} aria-label="Close">
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div className="fs-body" ref={scroller} hidden={!!open}>
        {showRecent && (
          <div className="fs-recent">
            <span className="ses-label">Recent</span>
            {recent.map(term => (
              <button key={term} type="button" className="ses-recent-row" onClick={() => type(term)}>
                <ClockCounterClockwise size={16} weight="regular" aria-hidden="true" />
                <span>{term}</span>
              </button>
            ))}
          </div>
        )}
        {looking && !albums.length && <p className="ses-label fs-said">Looking…</p>}
        {nothing && <p className="ses-label fs-said">Nothing found for that.</p>}
        {albums.length > 0 && (
          <div className="fs-grid">
            {albums.map(album => (
              <button type="button" key={(album.collectionId || album.name) + album.artist} className="ses-tile fs-tile" onClick={e => openAlbum(album, e)}>
                <span className="ses-tile-art"><img src={album.art} alt="" loading="lazy" /></span>
                <span className="ses-tile-name">{album.name}</span>
                <span className="ses-tile-year ses-split">
                  <span className="ses-split-by">{album.artist}</span>
                  {album.year && <span className="ses-split-end">{' · '}{album.year}</span>}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {open && (
        <OpenAlbum
          key={(open.album.collectionId || '') + open.album.name}
          album={open.album}
          from={open.from}
          onListen={() => listen(open.album)}
          onSong={title => oneSong(open.album, title)}
        />
      )}
    </div>,
    document.body,
  );
}

// ── An album, opened from the search ───────────────────────────────────────
// Its cover grows from the square that was pressed. The whole album is the
// big door; its songs are under it, each a note on that one song.
function OpenAlbum({ album, from, onListen, onSong }) {
  const [tracks, setTracks] = useState(null);
  const cover = useRef(null);
  useEffect(() => {
    let alive = true;
    fetchTracklist(album.name, album.artist, album.collectionId || null, album.year || null)
      .then(found => { if (alive) setTracks(found?.tracks || []); })
      .catch(() => { if (alive) setTracks([]); });
    return () => { alive = false; };
  }, [album]);

  // The cover, from the pressed square to its place (FLIP).
  useLayoutEffect(() => {
    const el = cover.current;
    if (!el || !from || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const to = el.getBoundingClientRect();
    if (!to.width) return undefined;
    el.style.transition = 'none';
    el.style.transformOrigin = 'top left';
    el.style.transform = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      el.style.transition = 'transform 380ms cubic-bezier(0.22, 0.61, 0.36, 1)';
      el.style.transform = '';
    };
    const f = requestAnimationFrame(() => requestAnimationFrame(go));
    const late = setTimeout(go, 120);
    return () => { cancelAnimationFrame(f); clearTimeout(late); };
  }, [from]);

  const lit = fold(album.song);
  return (
    <div className="fs-body fs-album">
      <img ref={cover} className="fs-cover" src={album.art || sizedAlbumArt(album.artLarge, 600)} alt="" />
      <h2 className="fs-name">{album.name}</h2>
      <p className="ses-label fs-by">{[album.artist, album.year].filter(Boolean).join(' · ')}</p>
      <button type="button" className="fs-listen" onClick={onListen}>
        <VinylRecord size={30} weight="regular" aria-hidden="true" />
        <span className="ses-label">Listen to the album</span>
      </button>
      <p className="ses-label fs-or">Or write about one song</p>
      {tracks === null && <p className="ses-label fs-said">Finding the songs…</p>}
      {tracks && !tracks.length && <p className="ses-label fs-said">No songs found for this one.</p>}
      {tracks && tracks.length > 0 && (
        <ol className="fs-songs">
          {tracks.map((t, i) => (
            <li key={i}>
              <button type="button" className={'fs-song' + (lit && fold(t.title) === lit ? ' fs-song--lit' : '')} onClick={() => onSong(t.title)}>
                <span className="ses-label fs-song-n">{i + 1}</span>
                <span className="fs-song-title">{t.title}</span>
                {t.duration ? <span className="ses-label fs-song-len">{TrackLength(t.duration)}</span> : null}
                <PencilSimple size={16} aria-hidden="true" className="fs-song-pen" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
