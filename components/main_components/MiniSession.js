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

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Eject, Fingerprint, Heart, PaperPlaneTilt, PencilSimple, SketchLogo, X } from '@phosphor-icons/react';
import AlbumPicker from '../session_components/AlbumPicker';
import StarRating from '../session_components/StarRating';
import SessionPreview from '../session_components/steps/SessionPreview';
import Trouble from '../session_components/Trouble';
import { useListeningSession, PENDING_KEY, TRACK_NOTE_KEY, saidSoAboutTheDesk, saidSoAboutTheEntry } from '../../hooks/useListeningSession';
import { announce, refreshBeacon } from '../../hooks/useListeningBeacon';
import { sizedAlbumArt } from '../../library/music_data_api';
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
          />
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
  // A sheet up from the foot of the screen, for a song (its number) or the
  // album ('album'); written straight into the listen as it is typed.
  const [noting, setNoting] = useState(null);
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
                    <button type="button" className="msl-key" aria-label={s.trackNotes[i] ? 'Edit note' : 'Add a note'} onClick={() => { putOnAir(i); setNoting(i); }}>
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
                    <StarRating value={s.Masterpiece ? 5 : s.rating} onChange={s.setRating} size={23} roomy locked={s.Masterpiece} />
                  </span>
                  <span className="msl-gap" />
                  <button type="button" className="msl-key" aria-label={s.overallNotes ? 'Edit note' : 'Add a note'} onClick={() => setNoting('album')}>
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
        art={art}
        title={noting === 'album' ? (s.albumInput || record.album) : tracks[noting]?.title || ''}
        under={noting === 'album' ? 'The album' : noting !== null ? `Song ${noting + 1}` : ''}
        value={noting === 'album' ? s.overallNotes : (s.trackNotes[noting] || '')}
        onChange={text => (noting === 'album' ? s.setOverallNotes(text) : s.setTrackNotes(p => ({ ...p, [noting]: text })))}
        onDone={() => setNoting(null)}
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

// ── The note, joined to the player ──────────────────────────────────────────
// Miyel, 2026-11-29: "The place where you type album notes should be connected
// to the player. It can be big. No gap." The field hangs from the square's
// foot, in the player's own dark, down to the keyboard (the visual viewport
// says where that is), so nothing of the wall shows between them. Opening,
// the wall moves so the player keeps its top part on screen and the field
// takes the rest. It slides; nothing fades.
const FIELD_LEAST = 180;
function NoteSheet({ open, player, art, title, under, value, onChange, onDone }) {
  const [host] = useState(() => (typeof document === 'undefined' ? null : document.body));
  const [lift, setLift] = useState(0);
  const [box, setBox] = useState(null);
  const field = useRef(null);
  useEffect(() => {
    const vv = window.visualViewport;
    const square = player?.current?.closest('.ms');
    if (!open || !square) return undefined;
    let port = square.parentElement;
    while (port && port !== document.body && !/(auto|scroll)/.test(getComputedStyle(port).overflowY)) port = port.parentElement;
    const scroller = port && port !== document.body ? port : window;
    square.classList.add('ms--noting');
    let frame = 0;
    const read = () => {
      frame = 0;
      const vTop = vv ? vv.offsetTop : 0;
      const vH = vv ? vv.height : window.innerHeight;
      const under = Math.max(0, window.innerHeight - vH - vTop);
      setLift(under);
      const r = square.getBoundingClientRect();
      setBox({ top: r.bottom, left: r.left, width: r.width });
    };
    const soon = () => { if (!frame) frame = requestAnimationFrame(read); };
    // The player's foot set where the field is big and the player still shows.
    const settle = () => {
      const vTop = vv ? vv.offsetTop : 0;
      const vH = vv ? vv.height : window.innerHeight;
      const want = vTop + Math.min(vH * 0.45, vH - FIELD_LEAST);
      const by = square.getBoundingClientRect().bottom - want;
      if (Math.abs(by) > 4) scroller.scrollBy({ top: by, behavior: 'auto' });
      soon();
    };
    settle();
    vv?.addEventListener('resize', settle);
    vv?.addEventListener('scroll', soon);
    scroller.addEventListener('scroll', soon, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      square.classList.remove('ms--noting');
      vv?.removeEventListener('resize', settle);
      vv?.removeEventListener('scroll', soon);
      scroller.removeEventListener('scroll', soon);
    };
  }, [open, player]);
  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => field.current?.focus(), 320);
    return () => clearTimeout(t);
  }, [open]);
  if (!host) return null;
  return createPortal(
    <div
      className={'msl-sheet' + (open ? ' msl-sheet--open' : '')}
      style={open && box ? { top: Math.max(0, box.top), left: box.left, width: box.width, bottom: lift } : { bottom: lift }}
      aria-hidden={!open}
    >
      <div className="msl-sheet-head">
        {art && <img src={sizedAlbumArt(art, 120)} alt="" />}
        <div className="msl-sheet-for">
          <b>{title}</b>
          <span className="ses-label">{under}</span>
        </div>
        <button type="button" className="ln-word msl-sheet-done" onClick={onDone} tabIndex={open ? 0 : -1}>Done</button>
      </div>
      <textarea
        ref={field}
        className="msl-sheet-field"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="What it did, where you were, what you noticed…"
        tabIndex={open ? 0 : -1}
      />
    </div>,
    host,
  );
}
