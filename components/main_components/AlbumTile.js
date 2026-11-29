// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/AlbumTile.js
// An album on the journal wall. A cover, and a link to the record it is of.
//
// This replaced FlipTile, which did two different things depending on the
// screen: on a desktop, hovering washed the album and artist over the art and
// clicking opened EntryModal; on a phone, the tile turned over to a blurred
// copy of its own art with a metadata card on top, and the way through to the
// entry was a second tap on the back of the card.
//
// Both were answers to the same question — how do you find out more about a
// record without leaving the wall — and the layer answers it better than
// either. One tap opens the entry over the journal and it slides back off, so
// a card of metadata standing in for the entry has nothing left to do, and a
// second tap to reach the real thing is a step that no longer buys anything.
//
// The hover wash stays. It is the one part that was not standing in for the
// entry: it says which record your cursor is on, which a wall of art alone
// cannot, and it costs nothing on a phone because there is no hover there.
//
// A real <Link>, not a click handler that pushes. The layer is an intercepted
// route — see app/@layer — so the interception only happens on a client-side
// navigation the router makes itself. A hand-rolled push would land on the
// standalone page and the journal would unmount underneath it.
//
// ── A record, not an entry, 2026-09-24 ───────────────────────────────────
// One tile per record (gatherAlbums in Journal.js), and the tile says what
// kind of thing is inside it, the way Finder's icons do — two shapes since
// 2026-10-13 and nothing else encoded in them: a card is a record with an
// album listen behind it, however many entries it holds; a page, its corner
// folded over, is a record known only by its track notes, however many. Flat,
// and the page's flap is the album's own colour: the cover, blurred down
// (.ln-fold-flap in base.css).
//
// The folder — a third shape for more than one entry, a tab standing up
// behind a lowered cover, 2026-09-24/25 — is gone (Miyel, 2026-10-13: "no
// more folder"): a record with any listen is the full card, and only a
// record that is nothing but track notes keeps the bent flap. The tabs at
// the foot still say what else is in a record. A page in a folder had gone
// before it, for saying two things at once. The argument is in the archive.
//
// Every tile opens an entry, growing out of the cover as an entry always
// has. A record with more than one opens its earliest — you are looking at
// history, so you start at the beginning — and the rest are a swipe away,
// with a tab for each at the foot of the screen (FolderFooter, useFolder).
// There is no page listing a record's entries.

'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Fingerprint, Heart, Pause, Play, SkipBack, SkipForward, SketchLogo, X } from '@phosphor-icons/react';
import { handOff } from '../../library/handoff';
import { entryTracks, splitNotes } from '../../library/entry_formatter';
import { readArtColor } from '../../library/music_data_api';
import { useSnippet, useSnippetState, useSnippetNow, toggleSnippet, useQuiet } from '../../hooks/useSnippet';
import StarRating from './StarRating';
import MarqueeTitle from './MarqueeTitle';
import { Marks } from '../../app/directory/Directory';

// The post itself, for one opened on the wall: loaded the first time a post
// is opened, so the wall does not carry it.
const Post = dynamic(() => import('../../app/entries/[slug]/FullPostPage'), { ssr: false });


export default function AlbumTile({ album, going = false, density = null, open = false, onOpen = null, keeper = false }) {
  const face = album.face;
  const alone = album.all.length === 1;
  // A page is a record known only by its songs, however many; anything with
  // a listen behind it is a card, however many entries (2026-10-13).
  const folded = album.listens.length === 0;
  // The entry the tile opens: its only one, or a folder's earliest.
  const opens = album.all[album.all.length - 1];
  const href = `/entries/${opens.slug}`;

  // ── List, 2026-10-29 ──────────────────────────────────────────────────
  // Miyel: "list view might be nice on personal album wall. it could have
  // art on left but instead of friend on right stars and tags." The Friends
  // wall's rows (PeopleScreen.js), with the record's own stars and its marks
  // — her tags, the icons and not their names — where a friend's faces are.
  // The same press, the same hand-off, and the entry grows out of the cover
  // (data-tile-slug on the art), not the row.
  if (density === 'list') {
    const song = folded && face.song;
    const title = song ? face.song : face.album;
    const under = song ? `${face.album} · ${face.artist}` : [face.artist, face.year].filter(Boolean).join(' · ');
    return (
      <Link
        href={href}
        className={'ps-list ft-list' + (going ? ' ft--going' : '')}
        aria-label={title + (face.artist ? ' by ' + face.artist : '')}
        data-tile-key={album.key}
        data-tile-slugs={album.all.map(e => e.slug).join(' ')}
        onClick={() => handOff(opens)}
      >
        <span className={'ps-list-art' + (folded ? ' ln-fold' : '')} data-tile-slug={opens.slug}>
          {face.album_art
            ? <img src={face.album_art} alt="" loading="lazy" draggable={false} />
            : <span className="ft-placeholder">{(face.album || '?')[0]}</span>}
          {folded && (
            <span className="ln-fold-flap" aria-hidden="true">
              {face.album_art && <img src={face.album_art} alt="" loading="lazy" draggable={false} />}
            </span>
          )}
        </span>
        <span className="ps-list-words">
          <span className="ps-list-title">{title}</span>
          <span className="ps-list-meta">{under}</span>
        </span>
        <span className="ft-list-marks">
          {Number(face.rating_value) > 0 && <StarRating rating={Number(face.rating_value)} size={11} />}
          <Marks entry={face} size={13} />
        </span>
      </Link>
    );
  }

  const cover = (
    <Link
      href={href}
      /* `going` is this record being taken down: it shrinks where it stands
         for a third of a second and then the tiles after it file across into
         the space (closeTheGap in Journal.js). */
      className={'ft' + (going ? ' ft--going' : '') + (folded ? ' ft--page' : '')}
      aria-label={face.album + (face.artist ? ' by ' + face.artist : '')
        + (alone && !folded ? '' : ', ' + [
          album.listens.length ? (album.listens.length === 1 ? '1 listen' : `${album.listens.length} listens`) : '',
          album.notes.length ? (album.notes.length === 1 ? '1 song' : `${album.notes.length} songs`) : '',
        ].filter(Boolean).join(' and '))}
      /* The entry it opens from, for the layer to grow out of (tileBoxOf);
         the record, for the wall to follow it by when it moves; and every
         entry behind it, so a listen or a note just saved finds the tile it
         landed on. */
      data-tile-slug={open ? undefined : opens.slug}
      data-tile-key={open ? undefined : album.key}
      data-tile-slugs={album.all.map(e => e.slug).join(' ')}
      /* On the way past, this leaves the cover and the two lines under it
         where the layer can pick them up — see library/handoff.js. The entry
         still has to be read from the database; this is only so the layer has
         something true to draw while that happens, instead of a grey square. */
      onClick={e => {
        // On a phone's own wall the post opens where it is (Journal.js,
        // toggleOpen); the link stays the way in everywhere else.
        if (onOpen) { e.preventDefault(); onOpen(album.key); return; }
        handOff(opens);
      }}
    >
      <div className="ft-inner">
        {/* Nothing sat on top of the art at rest until 2026-11-12 — the
            favourite and masterpiece marks had floated here and were moved
            off, to the entry, not over somebody's artwork. The new look
            brings the marks back as small emblems in the corner (Miyel: "lets
            do marks on walls covers small emblems"), the record's own three
            and nothing else — no words, no counts. Off again 2026-11-14
            (Miyel: "lets remove icons from personal wall"): the wall is
            covers, and the marks are on the entry. The fold is not a mark on
            the art: it is the corner of the page, turned over. */}
        <div className={'ft-face ft-face--front' + (folded ? ' ln-fold' : '')}>
          {face.album_art
            ? <img src={face.album_art} alt="" className="ft-art" loading="lazy" draggable={false} />
            : <div className="ft-placeholder">{(face.album || '?')[0]}</div>}
          {folded && (
            <span className="ln-fold-flap" aria-hidden="true">
              {face.album_art && <img src={face.album_art} alt="" loading="lazy" draggable={false} />}
            </span>
          )}
          <div className="ft-hover">
            <div className="ft-hover-album">{face.album}</div>
            <div className="ft-hover-artist">{face.artist}</div>
          </div>
        </div>
      </div>
    </Link>
  );

  if (!open) return cover;
  // Open: across the wall, the cover and then the post. The tile's marks
  // move to the wrapper, so the wall follows the record by the same key.
  return (
    <div className="ft-open" data-tile-key={album.key} data-tile-slug={opens.slug}>
      <OpenPost cover={cover} opens={opens} keeper={keeper} onFold={() => onOpen?.(album.key)} />
    </div>
  );
}

// ── The post, open on the wall, as a story, 2026-11-28 ─────────────────────
// Miyel's pick of the prototypes ("Album Story"): the post is a journey you
// tap through, not a page you read down. It starts on the album — the art,
// its name and marks, the artist and year, and what she said about it — and
// a tap on the art goes to the next song, a tap on its left edge back; a
// hold pauses. Each song plays as it arrives unless the header's sound is
// off (the switch beside the moon, useQuiet), and when its preview ends the
// story moves on by itself. Under the art the horizon is the map: a tiny
// cover for the album and a bar a song, as tall as its stars, a heart over
// the loved ones, a dot under the written-about; the song you are on lit,
// the rest pale; a drag along it jumps. The song's own playing line shows
// how far in it is. Under that, only the moment: the song's name and
// marks, then her words in a bubble, or nothing. The box takes the cover's
// colour, as home's wash does. No face by her own words: hers is in the
// header. It folds when it is scrolled away or another cover is opened.
// ── A short note as a headline, 2026-11-29 ────────────────────────────────
// Miyel: "if I just have one word, for example Binasu by Kate NV, it can
// pick up on that and make the words I do have bigger, almost like a
// newspaper cover… like mini ads for these albums" — her note, not the
// album's name. A note short enough is set as large as fits its line (one
// word, a few), up to NOTE_MOST; a few lines' worth is set large; anything
// longer reads at the usual size. Measured, not guessed from the letters.
const NOTE_LEAST = 15.5;
const NOTE_MOST = 64;
const NOTE_FIT = 28;      // characters or fewer: fitted to one line
const NOTE_LARGE = 90;    // characters or fewer: large, wrapping
function NoteText({ text }) {
  const ref = useRef(null);
  const short = text.length <= NOTE_FIT;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!short) { el.style.fontSize = ''; el.style.whiteSpace = ''; return undefined; }
    const fit = () => {
      el.style.fontSize = '100px';
      el.style.whiteSpace = 'nowrap';
      const wide = el.scrollWidth;
      const room = el.clientWidth;
      const size = wide > 0 ? Math.floor((100 * room) / wide) : NOTE_LEAST;
      el.style.fontSize = `${Math.max(22, Math.min(NOTE_MOST, size))}px`;
      el.style.whiteSpace = size >= 22 ? 'nowrap' : '';
    };
    fit();
    if (typeof ResizeObserver !== 'function') return undefined;
    const watch = new ResizeObserver(fit);
    watch.observe(el.parentElement);
    return () => watch.disconnect();
  }, [text, short]);
  const cls = 'ft-story-say' + (short ? ' ft-say--headline' : text.length <= NOTE_LARGE ? ' ft-say--large' : '');
  return <p ref={ref} className={cls}>{text}</p>;
}

const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function OpenPost({ cover, opens, keeper, onFold }) {
  const [entry, setEntry] = useState(null);
  const [at, setAt] = useState(-1);
  const [hue, setHue] = useState(null);
  useEffect(() => {
    let alive = true;
    fetch(`/api/entries/${encodeURIComponent(opens.slug)}`, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive && d?.entry) setEntry(d.entry); })
      .catch(() => {});
    return () => { alive = false; };
  }, [opens.slug]);
  useEffect(() => {
    let alive = true;
    readArtColor(opens.album_art).then(c => { if (alive && c && !c.plain) setHue(Math.round(c.hue)); });
    return () => { alive = false; };
  }, [opens.album_art]);

  const tracks = entry ? entryTracks(entry) : [];
  const last = tracks.length - 1;
  const quiet = useQuiet();
  const snippet = useSnippet(entry?.album, entry?.artist, entry?.year, tracks.length);
  const song = at >= 0 ? tracks[at] : null;
  const key = song ? `${opens.slug}:${at}` : null;
  const now = useSnippetState(key);
  const play = song ? snippet.playFor(song.num, song.name) : null;

  // A song plays as it arrives, once, unless the header says quiet.
  // Which of this post's songs is sounding, if any, whatever is on screen:
  // going back to the album leaves it playing, and the album's play opens
  // the player on that song rather than starting over (Miyel, 2026-11-29:
  // "have it open without the song switching").
  const deckNow = useSnippetNow();
  const postKey = deckNow.key && deckNow.key.startsWith(`${opens.slug}:`) ? deckNow.key : null;
  const postSounding = Boolean(postKey && (deckNow.playing || deckNow.waiting));
  const soundingAt = postKey ? Number(postKey.slice(opens.slug.length + 1)) : -1;
  // A press on the player's keys plays even when the header says quiet, and
  // so does moving to another song while one of this post's is sounding:
  // the song on screen is always the one you hear (Miyel: "make sure the
  // song you clicked on is the one playing").
  const started = useRef(null);
  const asked = useRef(false);
  useEffect(() => {
    if (!key || !play || started.current === key) return;
    if (quiet && !asked.current && !postSounding) return;
    asked.current = false;
    started.current = key;
    toggleSnippet(key, play);
  }, [key, quiet, play, postSounding]);
  // And when it has played out, the story goes on.
  useEffect(() => {
    if (!key || now.key !== key || now.playing || now.waiting) return;
    if (!(now.duration > 0 && now.at >= now.duration - 0.3 && at < last)) return undefined;
    const on = setTimeout(() => setAt(a => Math.min(a + 1, last)), 250);
    return () => clearTimeout(on);
  }, [key, now, at, last]);

  // A tap on the art: the left edge back, anywhere else on; a hold pauses.
  const hold = useRef({ timer: 0, held: false });
  const press = e => {
    if (e.target.closest('.ft-story-line')) return;
    hold.current.held = false;
    clearTimeout(hold.current.timer);
    hold.current.timer = setTimeout(() => {
      if (key && now.playing && play) { hold.current.held = true; toggleSnippet(key, play); }
    }, 320);
    e.currentTarget.dataset.x = String(e.clientX);
  };
  const release = () => {
    clearTimeout(hold.current.timer);
    if (hold.current.held && key && play) toggleSnippet(key, play);
  };
  const tap = e => {
    if (e.target.closest('.ft-story-tools, .ft-story-close, .ft-story-line')) return;
    e.preventDefault();
    e.stopPropagation();
    if (hold.current.held) { hold.current.held = false; return; }
    // On a song the art is the way back to the album, wherever it is
    // tapped (Miyel, 2026-11-29: "make clicking the album art take you
    // back to the overview"); the keys beside it go through the songs.
    if (at > -1) { setAt(-1); return; }
    setAt(a => Math.min(a + 1, last));
  };

  // The horizon under the art: a drag along it jumps.
  const line = useRef(null);
  const which = x => {
    const r = line.current.getBoundingClientRect();
    return Math.max(0, Math.min(last, Math.floor(((x - r.left) / r.width) * tracks.length)));
  };
  const scrubDown = e => {
    e.preventDefault();
    try { line.current.setPointerCapture(e.pointerId); } catch { /* a press is enough */ }
    const i = which(e.clientX);
    if (i !== at) setAt(i);
  };
  const scrubMove = e => {
    if (!line.current?.hasPointerCapture?.(e.pointerId)) return;
    const i = which(e.clientX);
    if (i !== at) setAt(i);
  };

  // Scrolled away, it folds.
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver !== 'function') return undefined;
    let seen = false;
    const watch = new IntersectionObserver(([one]) => {
      if (one.isIntersecting) seen = true;
      else if (seen) onFold?.();
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [onFold]);

  // The room under the art, to the height of what is in it.
  const under = useRef(null);
  const was = useRef(null);
  useLayoutEffect(() => {
    const el = under.current;
    if (!el) return undefined;
    // Free first, so a tap that lands mid-way measures what is really there.
    const shown = el.getBoundingClientRect().height;
    const free = () => { el.style.height = ''; el.style.overflow = ''; el.style.transition = ''; };
    free();
    const tall = el.scrollHeight;
    const from = was.current == null ? null : shown;
    was.current = tall;
    if (from == null || Math.abs(from - tall) < 2) return undefined;
    el.style.height = `${from}px`;
    el.style.overflow = 'hidden';
    void el.offsetHeight;
    el.style.transition = 'height 0.35s cubic-bezier(0.25, 0.1, 0.2, 1)';
    el.style.height = `${tall}px`;
    const done = setTimeout(free, 380);
    return () => { clearTimeout(done); free(); };
  }, [at, entry]);

  // The tools, in the top row while the post is open (Miyel's pick,
  // 2026-11-28: Home · Friends · Community step aside for Edit · Share ·
  // Send · More; Header.js holds the slot, nav.css the stepping aside).
  // Where there is no row to stand in, they stay by the artist line.
  // A post only opens on a press, in the browser, so the row is there to
  // be found as it mounts.
  const [slot] = useState(() => (typeof document === 'undefined' ? null : document.getElementById('hdr-post-tools')));
  const tools = keeper && entry
    ? (slot
      ? createPortal(<Post entry={entry} authed inline toolsOnly row />, slot)
      : <span className="ft-story-tools"><Post entry={entry} authed inline toolsOnly /></span>)
    : null;

  const words = song ? (song.note || '').trim() : (entry ? splitNotes(entry.notes).albumNotes : '');
  const height = s => Math.max(14, ((Number(s) || 0) / 5) * 100);

  // ── The post as one widget, 2026-11-29 ───────────────────────────────
  // Miyel's pick of the prototypes ("Widget, whole"): "a classical mini
  // music player", and it "needs to feel like one unit not two separate
  // pieces… and album art needs its moment as well". One ground in the
  // cover's colour holds everything. On the album the art is whole, fading
  // into that colour at its foot, the name and ⏯ ⏭ on the fade; a song
  // (a press of play, a tap on the art, a drag along the horizon) glides
  // the art to the left half, melting into the colour, with the song's
  // name, its run and ⏮ ⏯ ⏭ beside it. Under it, on the same ground, the
  // horizon, where you are with the stars, and what was said.
  const album = !song;
  const sounding = Boolean(key && now.key === key && (now.playing || now.waiting));
  const yes = v => v === true || v === 'true';
  // Each mark a tag: its emblem in its own colour, then its word (Miyel,
  // 2026-11-29: "emblem inside pill with text left aligned").
  const markWords = [
    yes(opens.favorite) && { word: 'Favorite', glyph: <Heart size={14} weight="fill" color="var(--fav, #f0484f)" aria-hidden="true" /> },
    yes(opens.masterpiece) && { word: 'Masterpiece', glyph: <SketchLogo size={14} weight="fill" color="var(--mp, #4a9bf0)" aria-hidden="true" /> },
    yes(opens.formative) && { word: 'Formative', glyph: <Fingerprint size={14} weight="bold" color="var(--formative, #3fa96b)" aria-hidden="true" /> },
  ].filter(Boolean);
  const goPlay = i => { asked.current = true; setAt(Math.max(-1, Math.min(i, last))); };
  const keyPress = (e, fn) => { e.preventDefault(); e.stopPropagation(); fn(); };
  const playKey = (
    <button
      type="button"
      className="ft-w-key ft-w-key--big"
      onClick={e => keyPress(e, () => {
        // On the album: back to the song that is sounding, as it is; else
        // the one last heard, played; else the first.
        if (album && postSounding) setAt(soundingAt);
        else if (album) goPlay(soundingAt >= 0 ? soundingAt : 0);
        else if (play) { started.current = key; toggleSnippet(key, play); }
      })}
      aria-label={sounding ? 'Pause' : 'Play'}
    >
      {sounding ? <Pause size={28} weight="fill" aria-hidden="true" /> : <Play size={28} weight="fill" aria-hidden="true" />}
    </button>
  );
  const nextKey = (
    <button type="button" className="ft-w-key" onClick={e => keyPress(e, () => goPlay(at + 1))} disabled={at >= last} aria-label="Next song">
      <SkipForward size={22} weight="fill" aria-hidden="true" />
    </button>
  );
  const run = key && now.key === key && now.duration > 0 ? Math.min(1, now.at / now.duration) : 0;

  return (
    <div
      className={'ft-story ft-widget' + (album ? ' ft-widget--album' : ' ft-widget--song') + (hue == null ? ' ft-widget--plain' : '')}
      ref={box}
      style={hue == null ? undefined : { '--w-hue': hue }}
    >
      {/* The art is framed in the card, square and whole, on the album and on
          a song alike; under it, on the ground, the album's name and play, or
          the song's player (Miyel, 2026-11-29: "try the player under the art
          instead"; "Framed art"). */}
      {/* Everything under the art follows it in the flow, so a long name
          takes the lines it needs instead of climbing over the art (Miyel,
          2026-11-29: "why are some titles overlapping the art"). */}
      <div className="ft-w-hero">
        <div className="ft-story-art ft-w-art" onPointerDown={press} onPointerUp={release} onPointerCancel={release} onClickCapture={tap}>
          {cover}
        </div>
        {/* Close: a tap on the art goes through the songs, so the way out
            is its own (Miyel: "there needs to be an X"). */}
        <button type="button" className="ft-story-close" onClick={e => { e.preventDefault(); e.stopPropagation(); onFold?.(); }} aria-label="Close">
          <X size={15} weight="bold" aria-hidden="true" />
        </button>
        {album ? (
          <div className="ft-w-side ft-w-side--album">
            <div className="ft-w-name">
              <h3 className="ft-story-title">{entry?.album || opens.album}</h3>
              <p className="ft-w-by">{[entry?.artist || opens.artist, entry?.year || opens.year, tracks.length ? `${tracks.length} songs` : ''].filter(Boolean).join(' · ')}</p>
            </div>
            {/* Play alone on the album (Miyel: "the play button just be
                there with no arrow, then it changes to the player and shows
                the horizon"). */}
            {tracks.length > 0 && <div className="ft-w-keys">{playKey}</div>}
          </div>
        ) : (
          // The song laid out as the album is (Miyel, 2026-11-29: "make the
          // song view match the album"): its name and line at the left, play
          // and next at the right; the playing line under them.
          <div className="ft-w-song">
            <div className="ft-w-side ft-w-side--album">
              <div className="ft-w-name">
                {/* One line; a long name runs as a marquee (Miyel). A loved
                    song wears its heart at the left of its name, no word
                    (Miyel, 2026-11-29). */}
                <div className="ft-w-songname">
                  {song.favorite && <Heart className="ft-w-songheart" size={20} weight="fill" color="var(--fav, #f0484f)" aria-label="Favorite" />}
                  <h3 className="ft-story-title"><MarqueeTitle text={song.name} /></h3>
                </div>
                <p className="ft-w-by">{[entry?.artist || opens.artist, entry?.album || opens.album].filter(Boolean).join(' – ')}</p>
              </div>
              {/* Back and next both, either side of play (Miyel: "I want
                  those both still"). */}
              <div className="ft-w-keys">
                <button type="button" className="ft-w-key" onClick={e => keyPress(e, () => goPlay(at - 1))} aria-label={at === 0 ? 'The album' : 'Back a song'}>
                  <SkipBack size={22} weight="fill" aria-hidden="true" />
                </button>
                {playKey}
                {nextKey}
              </div>
            </div>
            {/* Where the song is, for every song alike, so one with no words
                still has its moment (Miyel). */}
            <div className="ft-w-run">
              <span className="ft-story-play-run"><i style={{ transform: `scaleX(${run})` }} /></span>
              <span className="ft-w-times">
                <span>{key && now.key === key && now.duration > 0 ? clock(now.at) : (quiet ? 'Sound off' : '0:00')}</span>
                <span>{now.key === key && now.duration > 0 ? clock(now.duration) : '0:30'}</span>
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="ft-w-rest" ref={under}>
        {/* The horizon comes with the player: the album is the art, its
            name and play, and what was said. */}
        {!album && tracks.length > 0 && (
          <div className="ft-story-line">
            {/* No tiny cover at the horizon's start any more: a tap on the
                art takes a song back to the album (Miyel, 2026-11-29). */}
            <div className="ft-tl-bars" ref={line} onPointerDown={scrubDown} onPointerMove={scrubMove} role="group" aria-label="The songs">
            {tracks.map((t, i) => (
              <span key={i} className={'ft-tl' + (i === at ? ' ft-tl--now' : '')} aria-label={`${i + 1}. ${t.name}`}>
                {t.favorite && <i className="ft-tl-heart" style={{ bottom: `calc(${height(t.stars)}% + 3px)` }} aria-hidden="true"><Heart size={8} weight="fill" /></i>}
                {/* Only the song you are on is lit (Miyel). */}
                <b style={{ height: `${height(t.stars)}%` }}><em /></b>
                {/* A song she wrote about, a dot under its bar (Miyel). */}
                {(t.note || '').trim() && <i className="ft-tl-dot" aria-hidden="true" />}
              </span>
            ))}
            </div>
          </div>
        )}
        {album ? (
          /* The album's stars and marks, centre stage (Miyel, 2026-11-29:
             "so small and minuscule when that's really a big part of the
             app"): a row of their own, as large as the name's line. */
          <div className="ft-w-meta ft-w-meta--album">
            {Number(opens.rating_value) > 0 ? <StarRating rating={Number(opens.rating_value)} size={26} /> : <span />}
            {/* The marks as words (Miyel, 2026-11-29, after a tap first
                named them: "I like the text instead of icon… it feels like
                mood tags"). Labels, not buttons: nothing to press. */}
            {markWords.length > 0 && (
              <span className="ft-w-tags">
                {markWords.map(m => <span key={m.word} className="ft-w-tag">{m.glyph}{m.word}</span>)}
              </span>
            )}
            {!slot && tools}
          </div>
        ) : (
          <div className="ft-w-meta ft-w-meta--album ft-w-meta--song">
            <span className="ft-w-where">{`${at + 1} of ${tracks.length}`}</span>
            {/* No stars on a song: its bar on the horizon already stands
                as tall as they would, and stars under every song make being
                honest about one feel harsher (Miyel, 2026-11-29). A loved
                song's heart sits by its name. */}
          </div>
        )}
        {/* In the same card (Miyel, 2026-11-29: apart was tried, then "put
            the note back in the same card too"). */}
        {words && <NoteText text={words} />}
      </div>
      {slot && tools}
    </div>
  );
}
