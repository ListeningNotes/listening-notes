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
import { useRouter } from 'next/navigation';
import { CaretLeft, ClockCounterClockwise, Eject, Eye, EyeClosed, Fingerprint, Heart, MagnifyingGlass, PaperPlaneTilt, PencilSimple, Play, SketchLogo, X, XCircle } from '@phosphor-icons/react';
import AlbumPicker from '../session_components/AlbumPicker';
import StarRating from '../session_components/StarRating';
import SessionPreview from '../session_components/steps/SessionPreview';
import Trouble from '../session_components/Trouble';
import { useListeningSession, PENDING_KEY, TRACK_NOTE_KEY, saidSoAboutTheDesk, saidSoAboutTheEntry } from '../../hooks/useListeningSession';
import { announce, refreshBeacon } from '../../hooks/useListeningBeacon';
import { fetchTracklist, readArtColor, searchAlbums, searchSongs, sizedAlbumArt } from '../../library/music_data_api';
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

// ── The cover's colour, 2026-12-03 ──────────────────────────────────────────
// Miyel: "we are choosing a color like the same way when you open an album
// entry looks. lets follow that." So the box is coloured as an opened post
// is (AlbumTile, OpenPost; .ft-widget): one hue read from the cover, the
// ground light by day and deep by night, the words the same hue run dark
// (or light); a cover with hardly any colour, the plain grey.
function useCoverHue(art) {
  const [hue, setHue] = useState(null);
  useEffect(() => {
    if (!art) return undefined;
    let alive = true;
    readArtColor(art).then(c => { if (alive) setHue(c && !c.plain ? Math.round(c.hue) : null); });
    return () => { alive = false; };
  }, [art]);
  return art ? hue : null;
}
// The stars in that colour rather than gold (Miyel, the same day). Concrete
// colours, since the loupe is drawn on the page's body, outside the box.
function starTone(hue) {
  const night = typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark';
  const on = hue == null ? 'var(--ink)' : night ? `hsl(${hue} 45% 87%)` : `hsl(${hue} 55% 21%)`;
  return { on, off: `color-mix(in srgb, ${on} 24%, transparent)` };
}

// ── From the profile, the whole screen, 2026-12-03 ───────────────────────
// `full`: started from the profile rather than the wall, the box is the whole
// screen and nothing else is on it (Miyel: "start the listen from profile
// instead of archive… it can take up a full screen and not fight for
// space"), so it neither grows down a page nor scrolls one.
export default function MiniSession({ onClose, boxRef, held = null, full = false }) {
  const router = useRouter();
  // The record in hand, if there is one: a listen put down and come back to
  // opens straight onto its cover.
  const [record, setRecord] = useState(held?.album ? held : null);
  // ── Back out of a listen, 2026-12-03 ───────────────────────────────────
  // Miyel: "is there no way to get back once you've started the listen?"
  // Back puts the listen down (kept in Recents if anything was written) and
  // opens its album again in the box, where another album is a search away.
  const [reopen, setReopen] = useState(null);
  const backFrom = useCallback(was => {
    setReopen({
      name: was.album,
      artist: was.artist || '',
      year: was.year || '',
      collectionId: was.collectionId || null,
      genre: was.genre || '',
      art: was.artUrl ? sizedAlbumArt(was.artUrl, 600) : '',
      artLarge: was.artUrl || '',
    });
    setRecord(null);
  }, []);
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
    if (!record || !box || full) return;
    const top = box.getBoundingClientRect().top;
    if (top >= 60) return;
    let port = box.parentElement;
    while (port && port !== document.body && !/(auto|scroll)/.test(getComputedStyle(port).overflowY)) port = port.parentElement;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    (port && port !== document.body ? port : window).scrollBy({ top: top - 72, behavior: still ? 'auto' : 'smooth' });
  }, [record, full]);
  const song = picked => {
    try { sessionStorage.setItem(MINI_PICK, JSON.stringify({ kind: 'song', song: picked })); } catch { /* the listen page opens on its picker */ }
    router.push('/session');
  };
  // ── Choosing, the box grows down the page, 2026-12-03 ─────────────────
  // Miyel: not a screen of its own ("I'm in a whole different place") and
  // not the wall's square either ("too tight"): choosing, the box grows
  // taller where it stands and pushes the wall down, its top coming up under
  // the header; a listen begun, it goes back to the square.
  useLayoutEffect(() => {
    const box = own.current;
    if (!box || full) return undefined;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ease = 'height 380ms cubic-bezier(0.22, 0.61, 0.36, 1)';
    let late = 0;
    let frame = 0;
    if (!record) {
      const tall = Math.max(box.offsetWidth, window.innerHeight - 72 - 16);
      box.style.transition = 'none';
      box.style.height = `${box.offsetWidth}px`;
      const grow = () => { box.style.transition = still ? 'none' : ease; box.style.height = `${tall}px`; };
      frame = requestAnimationFrame(() => requestAnimationFrame(grow));
      late = setTimeout(grow, 80);
      const top = box.getBoundingClientRect().top;
      if (Math.abs(top - 72) > 4) {
        let port = box.parentElement;
        while (port && port !== document.body && !/(auto|scroll)/.test(getComputedStyle(port).overflowY)) port = port.parentElement;
        (port && port !== document.body ? port : window).scrollBy({ top: top - 72, behavior: still ? 'auto' : 'smooth' });
      }
    } else if (box.style.height) {
      // Back to the square, then the square's own rule takes over again.
      box.style.transition = still ? 'none' : ease;
      box.style.height = `${box.offsetWidth}px`;
      late = setTimeout(() => { box.style.transition = ''; box.style.height = ''; }, still ? 0 : 400);
    }
    return () => { cancelAnimationFrame(frame); clearTimeout(late); };
  }, [record, full]);

  const hue = useCoverHue(record?.artUrl || '');
  return (
    <div
      className={'ms' + (full ? ' ms--full' : '') + (record ? ' ms--playing ms-tint' + (hue == null ? ' ms-tint--plain' : '') : ' ms--choosing')}
      style={record && hue != null ? { '--w-hue': hue } : undefined}
      ref={holdBox} role="region" aria-label={record ? `Listening to ${record.album}` : 'Start a listen'}>
      {record ? (
        <SquareListen key={record.album + '\u0000' + (record.artist || '')} record={record} onDone={onClose} onBack={() => backFrom(record)} />
      ) : (
        <SquareChoose
          reopen={reopen}
          onClose={onClose}
          onPick={take}
          onResume={draft => take(fromDraft(draft))}
          onPickSong={song}
        />
      )}
    </div>
  );
}

// ── The listen on its cover ─────────────────────────────────────────────────
function SquareListen({ record, onDone, onBack }) {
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
  // Back: as End, without the second press, and to the album rather than
  // away. Nothing written, nothing is kept.
  const [leavingBack, setLeavingBack] = useState(false);
  async function back() {
    if (leavingBack || ending) return;
    setLeavingBack(true);
    if (s.hasWriting && !(await s.saveDraft())) { setLeavingBack(false); return; }
    s.pickUp();
    offTheDesk();
    onBack();
  }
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
  const tone = starTone(useCoverHue(record.artUrl || ''));
  const bar = v => `${Math.max(12, ((v || 0) / 5) * 100)}%`;

  return (
    <>
      <div className="msl" ref={player} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {/* ── Like a player, 2026-12-03 ──────────────────────────────────
            Miyel's reference: the album's colour as the ground (read as an
            opened post reads it, MiniSession's .ms-tint), the cover at the
            left with what is on beside it, the horizon, the stars, and the
            buttons along the foot — "it technically is a player", and may
            one day play. */}
        <div className="msl-top">
          <button type="button" className={'msl-end' + (asking ? ' msl-end--asking' : '')} onClick={end} disabled={ending}>
            <Eject size={20} weight="regular" aria-hidden="true" />
            <span className="ses-label">{asking ? 'End?' : 'End'}</span>
          </button>
        </div>

        <div className="msl-head">
          {art ? <img className="msl-cover" src={sizedAlbumArt(art, 600)} alt="" draggable={false} /> : <span className="msl-cover" />}
          <div className="msl-now">
            <span className="ses-label msl-at"><i className="msl-live" aria-label="Listening" />
              {here === T
                ? (!T && s.tracksLoading ? 'Finding the songs…' : 'The album')
                : `${here + 1} of ${T}${tracks[here]?.duration ? ` · ${TrackLength(tracks[here].duration)}` : ''}`}
            </span>
            <h3 className="msl-name">{here === T ? (s.albumInput || record.album) : tracks[here]?.title}</h3>
            <span className="msl-by">
              {here === T
                ? [s.artistName || record.artist, s.year].filter(Boolean).join(' · ')
                : [s.albumInput || record.album, s.artistName || record.artist].filter(Boolean).join(' · ')}
            </span>
          </div>
        </div>

        <div className="msl-panel">
          {/* The record's horizon: a bar a song, its stars its height, a
              heart a dot over it; the album last, a little wider. A bar pressed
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
                  <div className="msl-row">
                    <span className="msl-stars">
                      <StarRating value={s.trackRatings[i] || 0} onChange={v => { putOnAir(i); s.setTrackRatings(p => ({ ...p, [i]: v })); }} size={25} roomy tone={tone} />
                    </span>
                  </div>
                  {s.trackNotes[i]?.trim() && <p className="msl-said">{s.trackNotes[i]}</p>}
                </div>
              ))}

              <div className="msl-page" aria-hidden={here !== T}>
                <div className={'msl-row' + (refused ? ' msl-row--asked' : '')}>
                  <span className="msl-stars">
                    <StarRating value={s.Masterpiece ? 5 : s.rating} onChange={s.setRating} size={25} roomy ghost={avgShown && avg ? Number(avg) : 0} locked={s.Masterpiece} tone={tone} />
                  </span>
                  {avgShown && avg && <span className="ses-label msl-eye-n">{avg}</span>}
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

          {/* ── The buttons along the foot, 2026-12-03 ────────────────────
              Miyel: back, favorite a song and writing at the bottom, as the
              reference's bar; the horizon is how you get to the next song.
              A glyph over one word each. On a song: Back, Favorite, Note; on
              the album: Back, the average (when there is one), Note, Post. */}
          <div className="msl-bar-row">
            <button type="button" className="msl-door" onClick={back} disabled={leavingBack || ending}>
              <CaretLeft size={22} aria-hidden="true" />
              <span className="ses-label">Back</span>
            </button>
            {here < T ? (
              <>
                <button
                  type="button" className={'msl-door' + (s.trackFavorites[here] ? ' msl-door--loved' : '')}
                  aria-pressed={!!s.trackFavorites[here]}
                  onClick={() => { const i = here; putOnAir(i); s.setTrackFavorites(p => ({ ...p, [i]: !p[i] })); }}
                >
                  <Heart size={22} weight={s.trackFavorites[here] ? 'fill' : 'regular'} aria-hidden="true" />
                  <span className="ses-label">Favorite</span>
                </button>
                <button type="button" className="msl-door" onClick={() => setWriting(true)} aria-label={s.trackNotes[here] ? 'Edit note' : 'Add a note'}>
                  <PencilSimple size={22} aria-hidden="true" />
                  <span className="ses-label">Note</span>
                </button>
              </>
            ) : (
              <>
                {avg && (
                  <button
                    type="button" className={'msl-door' + (avgShown ? ' msl-door--on' : '')}
                    onClick={() => setAvgShown(v => !v)} aria-pressed={avgShown}
                    aria-label={avgShown ? `Hide the songs' average, ${avg}` : "Reveal the songs' average"}
                  >
                    {avgShown ? <Eye size={22} aria-hidden="true" /> : <EyeClosed size={22} aria-hidden="true" />}
                    <span className="ses-label">Average</span>
                  </button>
                )}
                <button type="button" className="msl-door" onClick={() => setWriting(true)} aria-label={s.overallNotes ? 'Edit note' : 'Add a note'}>
                  <PencilSimple size={22} aria-hidden="true" />
                  <span className="ses-label">Note</span>
                </button>
                <button type="button" className={'msl-door' + (s.rating || s.Masterpiece ? ' msl-door--ready' : '')} onClick={post}>
                  <PaperPlaneTilt size={22} aria-hidden="true" />
                  <span className="ses-label">Post</span>
                </button>
              </>
            )}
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

// ── Choosing: one field, and under it what you started ────────────────────
// Miyel, 2026-12-03, logging on her phone: one search, not Albums over
// Tracks ("shuffling through two layers"); under the field, the listens you
// began, always kept and waiting, and what was sent, swiped sideways as
// before; an album pressed opens in the box (OpenAlbum). A song's name finds
// the album it is on too, after the albums the words named, and that song is
// lit when the album opens.
const SETTLE_MS = 420;
const RECENT_KEY = 'ln_recent_searches';   // AlbumPicker keeps the same list
const RECENT_KEPT = 6;
const fold = x => (x || '').trim().toLowerCase();
// The words over the two pages under the field (Miyel, 2026-12-03: Recents).
const SHELF_NAMES = { drafts: 'Recents', sent: 'Submissions' };

function readRecent() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter(t => typeof t === 'string').slice(0, RECENT_KEPT);
  } catch { return []; }
}

function SquareChoose({ reopen = null, onClose, onPick, onResume, onPickSong }) {
  const [typed, setTyped] = useState('');
  const [albums, setAlbums] = useState([]);
  const [looking, setLooking] = useState(false);
  const [asked, setAsked] = useState(false);
  const [recent, setRecent] = useState(readRecent);
  const [fieldOn, setFieldOn] = useState(false);
  const [open, setOpen] = useState(() => (reopen ? { album: reopen, from: null } : null));   // { album, from }
  const [drafts, setDrafts] = useState([]);
  const askedFor = useRef('');
  const field = useRef(null);
  const scroller = useRef(null);
  const kept = useRef(0);

  // Song drafts, so a song begun before opens with its words.
  useEffect(() => {
    let alive = true;
    fetch('/api/drafts').then(r => r.json()).then(d => { if (alive) setDrafts(d.drafts || []); }).catch(() => {});
    return () => { alive = false; };
  }, []);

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
      const list = found.map(a => ({ ...a }));
      // A song is lit only where the words were its name, not merely
      // somewhere in what the song search matched.
      const named = t => (fold(t.title).includes(fold(query)) ? t.title : '');
      for (const t of heard) {
        const same = list.find(b => (t.collectionId && b.collectionId === t.collectionId)
          || (fold(b.name) === fold(t.name) && fold(b.artist) === fold(t.artist)));
        if (same) { if (!same.song) same.song = named(t); continue; }
        list.push({ name: t.name, artist: t.artist, year: t.year, collectionId: t.collectionId, genre: t.genre, art: t.art, artLarge: t.artLarge, song: named(t) });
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
    const box = e.currentTarget.closest('.ms')?.getBoundingClientRect();
    const art = e.currentTarget.querySelector('.ses-tile-art')?.getBoundingClientRect();
    kept.current = scroller.current?.scrollTop || 0;
    field.current?.blur();
    setOpen({ album, from: box && art ? { top: art.top - box.top, left: art.left - box.left, right: box.right - art.right, bottom: box.bottom - art.bottom } : null });
  }
  function back() {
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

  const searching = typed.trim().length > 0;
  const nothing = asked && !looking && !albums.length && searching;
  const showRecent = !searching && fieldOn && recent.length > 0;

  return (
    <>
      <div className="msc" inert={open ? true : undefined}>
        <div className="msc-top">
          <label className="ses-search msc-field">
            <MagnifyingGlass size={18} weight="regular" aria-hidden="true" />
            <input
              ref={field}
              className="ses-input"
              value={typed}
              onChange={e => type(e.target.value)}
              onFocus={() => setFieldOn(true)}
              onBlur={() => setTimeout(() => setFieldOn(false), 200)}
              placeholder="Search an artist, album, or song"
              autoComplete="off"
              enterKeyHint="search"
            />
            {typed && (
              <button type="button" className="ses-clear" onClick={() => { type(''); field.current?.focus(); }} aria-label="Clear the search">
                <XCircle size={18} weight="fill" aria-hidden="true" />
              </button>
            )}
          </label>
          <button type="button" className="msc-x" onClick={onClose} aria-label="Close">
            <X size={15} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {(searching || showRecent) && (
          <div className="msc-body" ref={scroller}>
            {showRecent && (
              <div className="msc-recent" onMouseDown={e => e.preventDefault()}>
                {recent.map(term => (
                  <button key={term} type="button" className="ses-recent-row" onClick={() => type(term)}>
                    <ClockCounterClockwise size={16} weight="regular" aria-hidden="true" />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            )}
            {looking && !albums.length && <p className="ses-label msc-said">Looking…</p>}
            {nothing && <p className="ses-label msc-said">Nothing found for that.</p>}
            {searching && albums.length > 0 && (
              <div className="msc-grid">
                {albums.map(album => (
                  <button type="button" key={(album.collectionId || album.name) + album.artist} className="ses-tile msc-tile" onClick={e => openAlbum(album, e)}>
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
        )}

        {/* What you started and what was sent, swiped sideways: kept drawn
            under a search so nothing is asked for twice. */}
        <div className="msc-shelf" hidden={searching || showRecent}>
          <AlbumPicker
            squared
            inline
            sheet
            noSearch
            shelfNames={SHELF_NAMES}
            onPick={onPick}
            onResume={onResume}
            onPickSong={onPickSong}
          />
        </div>
      </div>

      {open && (
        <OpenAlbum
          key={(open.album.collectionId || '') + open.album.name}
          album={open.album}
          from={open.from}
          onBack={back}
          onListen={() => listen(open.album)}
          onSong={title => oneSong(open.album, title)}
        />
      )}
    </>
  );
}

// ── An album, opened in the box, 2026-12-03 ────────────────────────────────
// Miyel's reference: a widget. The album's own colour fills the box (read as
// an opened post reads it, .ms-tint), the cover at the left with its name, artist and year
// beside it, a round play button for the whole album, and the songs under
// it, any one a note on just that song. It grows out of the square that
// was pressed and folds back into it; nothing fades.
function OpenAlbum({ album, from, onBack, onListen, onSong }) {
  const [tracks, setTracks] = useState(null);
  const [still] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const clipFrom = from ? `inset(${from.top}px ${from.right}px ${from.bottom}px ${from.left}px round 6px)` : null;
  const [clip, setClip] = useState(() => (clipFrom && !still ? clipFrom : 'inset(0px round 18px)'));
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchTracklist(album.name, album.artist, album.collectionId || null, album.year || null)
      .then(found => { if (alive) setTracks(found?.tracks || []); })
      .catch(() => { if (alive) setTracks([]); });
    return () => { alive = false; };
  }, [album]);

  useEffect(() => {
    if (!clipFrom || still) return undefined;
    const grow = () => setClip('inset(0px round 18px)');
    const f = requestAnimationFrame(() => requestAnimationFrame(grow));
    const late = setTimeout(grow, 80);
    return () => { cancelAnimationFrame(f); clearTimeout(late); };
  }, [clipFrom, still]);

  function goBack() {
    if (leaving) return;
    if (!clipFrom || still) { onBack(); return; }
    setLeaving(true);
    setClip(clipFrom);
    setTimeout(onBack, 340);
  }

  const art = album.art || sizedAlbumArt(album.artLarge, 600);
  const hue = useCoverHue(art);
  const lit = fold(album.song);
  const facts = [album.year, tracks?.length ? `${tracks.length} songs` : ''].filter(Boolean).join(' · ');
  return (
    <div
      className={'msa ms-tint' + (hue == null ? ' ms-tint--plain' : '') + (leaving ? ' msa--leaving' : '')}
      style={{ clipPath: clip, WebkitClipPath: clip, ...(hue != null ? { '--w-hue': hue } : {}) }}
    >
      <div className="msa-in">
        <button type="button" className="msa-back" onClick={goBack}>
          <CaretLeft size={14} weight="bold" aria-hidden="true" />
          <span className="ses-label">Back</span>
        </button>
        <div className="msa-head">
          <img className="msa-cover" src={art} alt="" />
          <div className="msa-said">
            <h3 className="msa-name">{album.name}</h3>
            <span className="msa-by">{album.artist}</span>
            {facts && <span className="ses-label msa-facts">{facts}</span>}
          </div>
          <button type="button" className="msa-play" onClick={onListen} aria-label={`Listen to ${album.name}`}>
            <Play size={24} weight="fill" aria-hidden="true" />
          </button>
        </div>
        {tracks === null && <p className="ses-label msa-quiet">Finding the songs…</p>}
        {tracks && !tracks.length && <p className="ses-label msa-quiet">No songs found for this one.</p>}
        {tracks && tracks.length > 0 && (
          <ol className="msa-songs">
            {tracks.map((t, i) => (
              <li key={i}>
                <button type="button" className={'msa-song' + (lit && fold(t.title) === lit ? ' msa-song--lit' : '')} onClick={() => onSong(t.title)} aria-label={`Write about ${t.title}`}>
                  <span className="msa-song-n">{i + 1}</span>
                  <span className="msa-song-title">{t.title}</span>
                  {t.duration ? <span className="msa-song-len">{TrackLength(t.duration)}</span> : null}
                  <PencilSimple size={15} aria-hidden="true" className="msa-song-pen" />
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
