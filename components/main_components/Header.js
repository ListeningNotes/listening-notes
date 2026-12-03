// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/Header.js
// The top row of the phone's cross: the keeper's face, the light switch, and
// Home · Friends · Community, with only the one you are on wearing its word.
//
// ── It replaced the band at the foot ──────────────────────────────────────
// The words go to the top and the face becomes the way in to a person. Not
// Footer.js's Card · Beacon · People · Inbox along the bottom: this draws
// three of them along the top, and the card is reached by its face instead
// of by a word.
//
// ── Only the lit one wears its word ───────────────────────────────────────
// Three glyphs, and the word under the one you are on, underlined — the
// `.ln-word` logic, rather than three glyphs with words or words alone.
// Three bare glyphs is one guess too many; three glyphs and one word is
// none. The glyphs are the band's: a house, two people, and a globe for
// Community — no envelope, since there is no inbox for it to stand for.
//
// ── The same presses the band had ─────────────────────────────────────────
// A glyph moves the rail exactly as a swipe does (HomeNav, goTo). The one you
// are already on goes back to the top of the floor you are on, and twice to
// its first screen (goBack). A stop wears New while something there is new
// — the app's one mark; never a number (DECISIONS).
//
// ── A visitor's row ───────────────────────────────────────────────────────
// Their face and the light switch, and the LN. mark where a keeper's words
// would be, with no words at all: People moved to the commons, so there is
// nothing on it for a visitor to press (DECISIONS, the frame).
//
// ── And the keeper's has the mark too ─────────────────────────────────────
// In the middle of the row, small, its dot green while a listen is open and
// ink while not. With no big mark on home, this is the sign of a live
// listen, where it costs the page no room and stands on every pane, the way
// the mark always says whether anything is playing.
//
// On a phone only. A desk keeps its two pages and draws none of it
// (nav.css).
'use client';

import Link from 'next/link';

import { Globe, House, User, Users, X } from '@phosphor-icons/react';
import { useBookplate } from './Bookplate';

export default function Header({
  pane, stops, goTo, onHere = null, onFace, cardOpen = false, news = {}, lights = null, mark = null,
  // While a listen is live, the mark's green dot is the way back into it:
  // the dot already says live on every screen. Null when nothing is live.
  backToListen = null,
  // A tap on the row's own ground — between its buttons, on the mark, or the
  // strip above it under the clock — back to the top. A phone's own
  // status-bar tap only scrolls the page itself, and every pane here scrolls
  // in a box.
  onTop = null,
  // A visitor's doors, top right where the keeper's stops stand: each a
  // glyph over its word, [{ key, word, Icon, onPress }] (Landing.js).
  doors = null,
}) {
  const { portrait_url: portrait, keeper_name, cover_name } = useBookplate();
  const whose = keeper_name || cover_name;
  return (
    <div className="hdr" onClick={e => { if (onTop && (e.target === e.currentTarget || e.target.closest?.('.hdr-mark'))) onTop(); }}>
      {/* The way in to the person: it opens the card over the page, and
          closes it again (HomeNav). While the card is open it is an X, the
          window's close, in the place the window grew from. */}
      <button
        type="button"
        className={'hdr-face' + (cardOpen ? ' hdr-face--open' : '')}
        onClick={onFace}
        aria-expanded={cardOpen}
        aria-label={cardOpen ? 'Close' : `About ${whose}`}
        title={cardOpen ? 'Close' : whose}
      >
        <User size={16} weight="regular" aria-hidden="true" />
        {portrait && <img src={portrait} alt="" />}
        <span className="hdr-face-x" aria-hidden="true"><X size={16} weight="bold" /></span>
      </button>
      {lights}
      {/* In the middle for everybody, a visitor's row too, though it has no
          stops to its right. */}
      {backToListen
        ? <Link href="/session" className="hdr-mark hdr-mark--middle hdr-mark--back" aria-label={backToListen}>{mark}</Link>
        : <span className="hdr-mark hdr-mark--middle" aria-hidden="true">{mark}</span>}
      {stops.length > 0 ? (
        <nav className="hdr-stops" aria-label="The journal">
          {stops.map(stop => {
            const here = pane === stop.at;
            const Icon = GLYPHS[stop.key];
            const lit = news[stop.key] === true;
            return (
              <button
                key={stop.key}
                type="button"
                className={'hdr-stop' + (here ? ' hdr-stop--here' : '')}
                onClick={() => (here && onHere ? onHere(stop.at) : goTo(stop.at))}
                aria-current={here ? 'true' : undefined}
                aria-label={lit ? `${stop.word}, something new` : stop.word}
              >
                <span className="hdr-glyph">
                  <Icon size={19} weight="regular" aria-hidden="true" />
                  {lit && <span className="ln-new ln-new--stop" aria-hidden="true">New</span>}
                </span>
                {here && <span className="hdr-word" aria-hidden="true">{stop.word}</span>}
              </button>
            );
          })}
        </nav>
      ) : doors?.length ? (
        <nav className="hdr-stops hdr-stops--doors" aria-label="Visiting">
          {doors.map(door => (
            <button key={door.key} type="button" className="hdr-stop" onClick={door.onPress}>
              <span className="hdr-glyph"><door.Icon size={19} weight="regular" aria-hidden="true" /></span>
              <span className="hdr-word">{door.word}</span>
            </button>
          ))}
        </nav>
      ) : null}
      {/* While a post is open on the wall, its tools stand here and the
          three stops step aside: AlbumTile's
          OpenPost draws them into this slot (KeeperRow). */}
      {stops.length > 0 && <div className="hdr-post-tools" id="hdr-post-tools" />}
    </div>
  );
}

const GLYPHS = { home: House, people: Users, community: Globe };
