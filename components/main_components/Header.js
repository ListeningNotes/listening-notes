// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/Header.js
// The top row of the phone's cross, the same on every page: the mark in the
// middle with a dot for each page under it and the page's word under the
// dots, the sound at the left and Day/Night at the right. Not a face and
// three glyphs: the dots and the one word already say where you are and
// move you, so nothing else is needed.
//
// ── The dots ──────────────────────────────────────────────────────────────
// A dot moves the rail exactly as a swipe does (HomeNav, goTo). A page with
// something new rings its dot — the app's one mark; never a number
// (DECISIONS). A tap on the row's own ground or the mark goes back to the
// top (onTop): a phone's own status-bar tap only scrolls the page itself,
// and every pane here scrolls in a box.
//
// ── A visitor's row ───────────────────────────────────────────────────────
// Their doors at the right, each a glyph over its word (Landing.js), with
// Day/Night beside the sound instead.
//
// ── The mark says whether a listen is live ────────────────────────────────
// Its dot green while a listen is open and ink while not, and then the way
// back into it (backToListen). It costs the page no room and stands on every
// pane.
//
// On a phone only. A desk keeps its two pages and draws none of it
// (nav.css).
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
        {/* While a post is open on the wall, its tools stand here:
            AlbumTile's OpenPost draws them into this slot. */}
        {!doors && <div className="hdr-post-tools" id="hdr-post-tools" />}
      </div>
    </div>
  );
}
