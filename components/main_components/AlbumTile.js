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
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Barcode, Heart, Pause, Play } from '@phosphor-icons/react';
import { handOff } from '../../library/handoff';
import { tidyAddress } from '../../library/return_address';
import { useBookplate } from './Bookplate';
import { useTheme } from './Lightswitch';
import CodeSlot from './CodeSlot';
import { entryTracks } from '../../library/entry_formatter';
import { useSnippet, useSnippetState, toggleSnippet } from '../../hooks/useSnippet';
import StarRating from './StarRating';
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
      <OpenPost cover={cover} opens={opens} keeper={keeper} />
    </div>
  );
}

// ── The post, open on the wall, 2026-11-28 ─────────────────────────────────
// The cover is the player (Miyel's pick of the prototypes, "On the cover,
// quieter"): the horizon rises from its foot, a bar a song — a heart over
// one she loved, a dot under one she wrote about — and a press or a drag
// along them chooses a song. Under the art then comes that song and only
// what there is of it: its name, the play button, the marks it got, and the
// note if there is one; the room grows and shrinks to fit. The lit bar
// pressed again, or the cover, lets the song go and the album comes back:
// the post's own card (FullPostPage, inline) — record, marks, the date and
// Apple Music, the note, the ··· and its tools — without its song list,
// which the bars have become.
function OpenPost({ cover, opens, keeper }) {
  const [entry, setEntry] = useState(null);
  const [at, setAt] = useState(-1);
  useEffect(() => {
    let alive = true;
    fetch(`/api/entries/${encodeURIComponent(opens.slug)}`, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (alive && d?.entry) setEntry(d.entry); })
      .catch(() => {});
    return () => { alive = false; };
  }, [opens.slug]);

  const tracks = entry ? entryTracks(entry) : [];
  const snippet = useSnippet(entry?.album, entry?.artist, entry?.year, tracks.length);
  const song = at >= 0 ? tracks[at] : null;
  const key = song ? `${opens.slug}:${at}` : null;
  const now = useSnippetState(key);
  const play = song ? snippet.playFor(song.num, song.name) : null;

  // A press or a drag along the bars; the lit one pressed again lets go.
  const bars = useRef(null);
  const which = x => {
    const r = bars.current.getBoundingClientRect();
    return Math.max(0, Math.min(tracks.length - 1, Math.floor(((x - r.left) / r.width) * tracks.length)));
  };
  const down = e => {
    e.stopPropagation();
    try { bars.current.setPointerCapture(e.pointerId); } catch { /* a press is enough */ }
    const i = which(e.clientX);
    setAt(i === at ? -1 : i);
  };
  const move = e => {
    if (!bars.current?.hasPointerCapture?.(e.pointerId)) return;
    const i = which(e.clientX);
    if (i !== at) setAt(i);
  };
  // The cover's code, from the mark in its corner: one press on the cover
  // itself always folds the post (Miyel: "sometimes one click just means
  // close"), so the code has a door of its own, as the face's has.
  const [coded, setCoded] = useState(false);
  const { site_address } = useBookplate() || {};
  const { theme } = useTheme() || {};
  const host = tidyAddress(site_address || '');
  const address = host ? `https://${host}/entries/${opens.slug}` : '';
  const codeSrc = `/api/entries/${encodeURIComponent(opens.slug)}/code?theme=${theme === 'dark' ? 'dark' : 'light'}`
    + `&v=${artMark(entry?.album_art_source || entry?.album_art || opens.album_art || '')}`;

  // The room under the art, to the height of what is in it.
  const under = useRef(null);
  const was = useRef(null);
  useLayoutEffect(() => {
    const el = under.current;
    if (!el) return undefined;
    const tall = el.scrollHeight;
    const from = was.current;
    was.current = tall;
    if (from == null || Math.abs(from - tall) < 2) return undefined;
    el.style.height = `${from}px`;
    el.style.overflow = 'hidden';
    void el.offsetHeight;
    el.style.transition = 'height 0.4s cubic-bezier(0.25, 0.1, 0.2, 1)';
    el.style.height = `${tall}px`;
    const done = setTimeout(() => { el.style.height = ''; el.style.overflow = ''; el.style.transition = ''; }, 420);
    return () => clearTimeout(done);
  }, [at, entry]);

  return (
    <>
      <div className="ft-open-cover">
        {cover}
        {address && (
          <button
            type="button"
            className="ft-open-code"
            onClick={e => { e.preventDefault(); e.stopPropagation(); setCoded(true); }}
            aria-label="Show the code for this entry"
          >
            <Barcode size={13} weight="bold" aria-hidden="true" />
          </button>
        )}
        {coded && (
          <CodeSlot
            className="ft-open-slot"
            picture={<img src={opens.album_art} alt="" />}
            address={address}
            codeSrc={codeSrc}
            turned
            onTurn={setCoded}
            labels={{ toCode: 'Show the code for this entry', toPicture: 'Show the cover' }}
          />
        )}
        {tracks.length > 1 && !coded && (
          <div className="ft-bars-wash">
            <div
              className="ft-bars"
              ref={bars}
              onPointerDown={down}
              onPointerMove={move}
              onClick={e => { e.preventDefault(); e.stopPropagation(); }}
              role="group"
              aria-label="The songs"
            >
              {tracks.map((t, i) => {
                const tall = Math.max(10, ((Number(t.stars) || 0) / 5) * 100);
                const lit = i === at;
                return (
                  <span key={i} className={'ft-bar' + (lit ? ' ft-bar--on' : '')} aria-label={`${i + 1}. ${t.name}`}>
                    {t.favorite && <i className="ft-bar-heart" style={{ bottom: `calc(${tall}% + 4px)` }} aria-hidden="true"><Heart size={8} weight="fill" /></i>}
                    <b style={{ height: `${tall}%` }}>
                      {lit && now.duration > 0 && <em style={{ transform: `scaleY(${Math.min(1, now.at / now.duration)})` }} />}
                    </b>
                    {(t.note || '').trim() && <i className="ft-bar-dot" aria-hidden="true" />}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <div className="ft-unfold" ref={under}>
        {song ? (
          <div className="ft-song">
            <span className="ft-song-at">{at + 1} of {tracks.length}</span>
            <h3 className="ft-song-title">{song.name}</h3>
            <div className="ft-song-marks">
              {play && (
                <button
                  type="button"
                  className={'ft-song-play' + (now.playing ? ' ft-song-play--live' : '')}
                  onClick={() => toggleSnippet(key, play)}
                  aria-label={now.playing ? `Pause ${song.name}` : `Play a preview of ${song.name}`}
                >
                  {now.playing ? <Pause size={14} weight="fill" aria-hidden="true" /> : <Play size={14} weight="fill" aria-hidden="true" />}
                </button>
              )}
              {Number(song.stars) > 0 && <StarRating rating={Number(song.stars)} size={15} />}
              {song.favorite && <Heart size={15} weight="fill" color="var(--fav, #f0484f)" aria-label="Favorite" />}
            </div>
            {(song.note || '').trim() && <p className="ft-song-note">{song.note}</p>}
          </div>
        ) : (
          entry && <Post entry={entry} authed={keeper} inline />
        )}
      </div>
    </>
  );
}

// The cover's mark in its code's address, so a new cover is a new picture
// (FullPostPage's, the same sum).
function artMark(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
