// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/Header.js
// The top row of the phone's cross, the same on every page since 2026-12-03:
// the mark in the middle with a dot for each page under it and the page's
// word under the dots, the sound at the left and Day/Night at the right
// (Miyel: "the header would stay the same on each page… just putting a word
// on the center of those dots… no need for the other nav buttons"). The face
// and the three glyphs below went with it; the history is kept for why.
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

export default function Header({
  pane, pages = [], goTo, onTop = null, mark = null, sound = null, theme = null,
  backToListen = null, doors = null, news = {},
}) {
  const here = pages.find(p => p.at === pane);
  return (
    <div className="hdr" onClick={e => { if (onTop && (e.target === e.currentTarget || e.target.closest?.('.hdr-mark'))) onTop(); }}>
      <div className="hdr-side">{sound}{doors ? theme : null}</div>
      <div className="hdr-middle">
        {backToListen
          ? <Link href="/session" className="hdr-mark hdr-mark--back" aria-label={backToListen}>{mark}</Link>
          : <span className="hdr-mark" aria-hidden="true">{mark}</span>}
        {pages.length > 1 && (
          <nav className="hdr-dots" aria-label="Pages">
            {pages.map(p => (
              <button
                key={p.at}
                type="button"
                className={'hdr-dot' + (p.at === pane ? ' is-on' : '') + (news[p.key] === true ? ' is-new' : '')}
                onClick={() => goTo(p.at)}
                aria-current={p.at === pane ? 'page' : undefined}
                aria-label={news[p.key] === true ? `${p.word}, something new` : p.word}
              />
            ))}
          </nav>
        )}
        <span className="hdr-here" aria-hidden="true">{here ? here.word : ''}</span>
      </div>
      <div className="hdr-side hdr-side--right">
        {doors?.length ? (
          <nav className="hdr-stops hdr-stops--doors" aria-label="Visiting">
            {doors.map(door => (
              <button key={door.key} type="button" className="hdr-stop" onClick={door.onPress}>
                <span className="hdr-glyph"><door.Icon size={19} weight="regular" aria-hidden="true" /></span>
                <span className="hdr-word">{door.word}</span>
              </button>
            ))}
          </nav>
        ) : theme}
        {/* While a post is open on the wall, its tools stand here (Miyel's
            pick, 2026-11-28): AlbumTile's OpenPost draws them into this slot. */}
        {!doors && <div className="hdr-post-tools" id="hdr-post-tools" />}
      </div>
    </div>
  );
}
