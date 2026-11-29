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
import { Heart, Pause, Play, SkipBack, SkipForward, X } from '@phosphor-icons/react';
import { handOff } from '../../library/handoff';
import { entryTracks, splitNotes } from '../../library/entry_formatter';
import { readArtColor, sizedAlbumArt } from '../../library/music_data_api';
import { useSnippet, useSnippetState, toggleSnippet, useQuiet } from '../../hooks/useSnippet';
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
// ── The colour where the art meets the ground, 2026-11-29 ───────────────
// The widget's ground is the colour of the cover's own foot, as light or as
// dark as it really is, so the art melts into it on every cover (Miyel: some
// "look perfect like Kate NV… others clunky like Goblin and The OOZ" — a pale
// tint under a dark foot left a muddy band). The words on it run dark on a
// light foot and light on a dark one, in the same hue.
function footOfArt(address) {
  return new Promise(resolve => {
    if (typeof Image === 'undefined' || !address) { resolve(null); return; }
    const art = new Image();
    art.crossOrigin = 'anonymous';
    art.onload = () => {
      try {
        const side = 40;
        const canvas = document.createElement('canvas');
        canvas.width = side; canvas.height = side;
        const pen = canvas.getContext('2d', { willReadFrequently: true });
        pen.drawImage(art, 0, 0, side, side);
        const px = pen.getImageData(0, side - 5, side, 5).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; n++; }
        r /= n * 255; g /= n * 255; b /= n * 255;
        const hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2;
        const d = hi - lo;
        const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
        let h = 0;
        if (d) h = hi === r ? ((g - b) / d) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
        h = Math.round(((h * 60) + 360) % 360);
        const light = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55;
        const s = Math.round(Math.min(sat, 0.6) * 100);
        resolve({
          ground: `rgb(${Math.round(r * 255)} ${Math.round(g * 255)} ${Math.round(b * 255)})`,
          deep: light ? `hsl(${h} ${s}% 18%)` : `hsl(${h} ${Math.min(s, 35)}% 92%)`,
        });
      } catch {
        resolve(null);
      }
    };
    art.onerror = () => resolve(null);
    art.src = sizedAlbumArt(address, 60);
  });
}

// Room under the album's art for its name and keys, on the widget's ground.
const WIDGET_NAME_ROOM = 66;
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function OpenPost({ cover, opens, keeper, onFold }) {
  const [entry, setEntry] = useState(null);
  const [at, setAt] = useState(-1);
  const [hue, setHue] = useState(null);
  const [foot, setFoot] = useState(null);
  useEffect(() => {
    let alive = true;
    footOfArt(opens.album_art).then(f => { if (alive && f) setFoot(f); });
    return () => { alive = false; };
  }, [opens.album_art]);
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
  // A press on the player's keys plays even when the header says quiet.
  const started = useRef(null);
  const asked = useRef(false);
  useEffect(() => {
    if (!key || !play || started.current === key) return;
    if (quiet && !asked.current) return;
    asked.current = false;
    started.current = key;
    toggleSnippet(key, play);
  }, [key, quiet, play]);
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
  const hero = useRef(null);
  const [heroW, setHeroW] = useState(0);
  useEffect(() => {
    const el = hero.current;
    if (!el || typeof ResizeObserver !== 'function') return undefined;
    const watch = new ResizeObserver(([one]) => setHeroW(Math.round(one.contentRect.width)));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const goPlay = i => { asked.current = true; setAt(Math.max(-1, Math.min(i, last))); };
  const keyPress = (e, fn) => { e.preventDefault(); e.stopPropagation(); fn(); };
  const playKey = (
    <button
      type="button"
      className="ft-w-key ft-w-key--big"
      onClick={e => keyPress(e, () => {
        if (album) goPlay(0);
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
      className={'ft-story ft-widget ft-widget--apart' + (album ? ' ft-widget--album' : ' ft-widget--song') + (hue == null ? ' ft-widget--plain' : '')}
      ref={box}
      style={{ ...(hue == null ? {} : { '--w-hue': hue }), ...(foot ? { '--w-ground': foot.ground, '--w-deep': foot.deep } : {}) }}
    >
      {/* The art is the whole width and square, on the album and on a song
          alike; under it, on the ground, the album's name and play, or the
          song's player (Miyel, 2026-11-29: "try the player under the art
          instead"). */}
      <div className="ft-w-hero" ref={hero} style={album && heroW ? { height: heroW + WIDGET_NAME_ROOM } : undefined}>
        <div className="ft-story-art ft-w-art" style={heroW ? { height: heroW } : undefined} onPointerDown={press} onPointerUp={release} onPointerCancel={release} onClickCapture={tap}>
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
              <p className="ft-w-by">{[entry?.artist || opens.artist, entry?.year || opens.year].filter(Boolean).join(' · ')}</p>
            </div>
            {/* Play alone on the album (Miyel: "the play button just be
                there with no arrow, then it changes to the player and shows
                the horizon"). */}
            {tracks.length > 0 && <div className="ft-w-keys">{playKey}</div>}
          </div>
        ) : (
          <div className="ft-w-side ft-w-side--song">
            {/* One line; a long name runs as a marquee (Miyel: "long song
                titles should marquee not just stack"). */}
            <h3 className="ft-story-title"><MarqueeTitle text={song.name} /></h3>
            <p className="ft-w-by">{[entry?.artist || opens.artist, entry?.album || opens.album].filter(Boolean).join(' – ')}</p>
            {/* Where the song is, for every song alike, so one with no words
                still has its moment (Miyel). */}
            <div className="ft-w-run">
              <span className="ft-story-play-run"><i style={{ transform: `scaleX(${run})` }} /></span>
              <span className="ft-w-times">
                <span>{key && now.key === key && now.duration > 0 ? clock(now.at) : (quiet ? 'Sound off' : '0:00')}</span>
                <span>{now.key === key && now.duration > 0 ? clock(now.duration) : '0:30'}</span>
              </span>
            </div>
            <div className="ft-w-keys">
              <button type="button" className="ft-w-key" onClick={e => keyPress(e, () => goPlay(at - 1))} aria-label={at === 0 ? 'The album' : 'Back a song'}>
                <SkipBack size={22} weight="fill" aria-hidden="true" />
              </button>
              {playKey}
              {nextKey}
            </div>
          </div>
        )}
      </div>
      <div className="ft-w-rest" ref={under}>
        {/* Tried apart, 2026-11-29 (Miyel: "let me see them separated
            instead of one continuous screen… keep the color matching"):
            the horizon and where you are in one card, the words in
            another, both in the cover's colour. */}
        <div className="ft-w-card">
        {/* The horizon comes with the player: the album is the art, its
            name and play, and what was said. */}
        {!album && tracks.length > 0 && (
          <div className="ft-story-line">
            {/* The album itself, not a bar: a tiny cover at the start of the
                horizon, outlined while the album is showing (Miyel). */}
            <button
              type="button"
              className={'ft-tl-start' + (album ? ' ft-tl-start--on' : '')}
              onClick={e => { e.preventDefault(); e.stopPropagation(); setAt(-1); }}
              aria-label="The album"
            >
              {opens.album_art ? <img src={opens.album_art} alt="" draggable={false} /> : null}
            </button>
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
        <div className="ft-w-meta">
          <span className="ft-w-where">{album ? (tracks.length ? `${tracks.length} songs` : '') : `${at + 1} of ${tracks.length}`}</span>
          <span className="ft-story-marks">
            {album
              ? <><Marks entry={opens} size={17} />{Number(opens.rating_value) > 0 && <StarRating rating={Number(opens.rating_value)} size={17} />}</>
              /* No stars on a song: its bar on the horizon already stands
                 as tall as they would, and a number of stars under every
                 song makes being honest about one feel harsher (Miyel,
                 2026-11-29: "people would feel less bad being honest"). */
              : <>{song.favorite && <Heart size={17} weight="fill" color="var(--fav, #f0484f)" aria-label="Favorite" />}</>}
          </span>
          {album && !slot && tools}
        </div>
        </div>
        {words && <div className="ft-w-card"><p className="ft-story-say">{words}</p></div>}
      </div>
      {slot && tools}
    </div>
  );
}
