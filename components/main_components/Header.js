// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/Header.js
// The top row of the phone's cross: the keeper's face, the light switch, and
// Home · Friends · Community, with only the one you are on wearing its word.
//
// ── It replaced the band at the foot, 2026-10-22 ──────────────────────────
// Miyel's answers to the frame questions (the home-and-session brief, stage
// 3): the words go to the top, the face becomes the way in to a person, and
// the foot belongs to the Listen bar. Footer.js drew Card · Beacon · People ·
// Inbox along the bottom; this draws three of them along the top, and the
// card is reached by its face instead of by a word.
//
// ── Only the lit one wears its word ───────────────────────────────────────
// Three glyphs, and the word under the one you are on, underlined — the
// `.ln-word` logic, the People brief's rule, her pick over three glyphs with
// words and over words alone. Three bare glyphs is one guess too many; three
// glyphs and one word is none. The glyphs are the band's: a house, two
// people, and a globe for Community since 2026-10-27 — the envelope went
// with the inbox it stood for.
//
// ── The same presses the band had ─────────────────────────────────────────
// A glyph moves the rail exactly as a swipe does (HomeNav, goTo). The one you
// are already on goes back to the top of the floor you are on, and twice to
// its first screen (goBack). A stop wears New while something there is new
// — the app's one mark since 2026-10-27, where Inbox wore a dot; never a
// number (DECISIONS).
//
// ── A visitor's row ───────────────────────────────────────────────────────
// Their face and the light switch, and the LN. mark where a keeper's words
// would be, with no words at all: People moved to the commons, so there is
// nothing on it for a visitor to press (DECISIONS, the frame).
//
// ── And the keeper's has the mark too, 2026-10-23 ─────────────────────────
// In the middle of the row, small, its dot green while a listen is open and
// ink while not. The big mark left home on 2026-10-22 and took the only
// sign of a live listen with it (Miyel: "there's no type of indication that
// someone is live or listening … I do miss it"); her pick of three mockups
// puts it back here, where it costs the page no room and stands on every
// pane, the way the mark always said whether anything was playing.
//
// On a phone only. A desk keeps its two pages until she has seen this (her
// call, 2026-10-22), and draws none of it (nav.css).
'use client';

import Link from 'next/link';

import { Globe, House, User, Users, X } from '@phosphor-icons/react';
import { useBookplate } from './Bookplate';

export default function Header({
  pane, stops, goTo, onHere = null, onFace, cardOpen = false, news = {}, lights = null, mark = null,
  // While a listen is live, the mark's green dot is the way back into it
  // (the home brief, 2026-11-20: the floating bar went, and the dot already
  // says live on every screen). Null when nothing is live.
  backToListen = null,
  // A tap on the row's own ground — between its buttons, on the mark, or the
  // strip above it under the clock — back to the top (2026-11-08, Miyel: "can
  // tapping top of the screen bring you back to top"). A phone's own status-bar
  // tap only scrolls the page itself, and every pane here scrolls in a box.
  onTop = null,
  // A visitor's doors, where the keeper's stops stand (Miyel, 2026-11-27:
  // "those can go top right where the user tools would've been"): each a
  // glyph over its word, [{ key, word, Icon, onPress }] (Landing.js).
  doors = null,
}) {
  const { portrait_url: portrait, keeper_name, cover_name } = useBookplate();
  const whose = keeper_name || cover_name;
  return (
    <div className="hdr" onClick={e => { if (onTop && (e.target === e.currentTarget || e.target.closest?.('.hdr-mark'))) onTop(); }}>
      {/* The way in to the person: it opens the card over the page, and
          closes it again (HomeNav). While the card is open it is an X, the
          window's close, in the place the window grew from (2026-10-29). */}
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
      {/* In the middle for everybody: a visitor's row, with no stops to its
          right, had it at the far end until 2026-11-27 (Miyel: "center the
          LN logo for visitors"). */}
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
          three stops step aside (Miyel's pick, 2026-11-28): AlbumTile's
          OpenPost draws them into this slot (KeeperRow). */}
      {stops.length > 0 && <div className="hdr-post-tools" id="hdr-post-tools" />}
    </div>
  );
}

const GLYPHS = { home: House, people: Users, community: Globe };
