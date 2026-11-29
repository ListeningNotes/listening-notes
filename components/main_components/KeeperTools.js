// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/KeeperTools.js
// The things only this journal's keeper can do to the thing they are looking
// at, behind one mark.
//
// ── Why a menu now, when two glyphs were the argument against one ──────────
// This file used to say: two glyphs read at a glance and a menu does not, and
// a DotsThree would be one press to find out what is behind it, every time,
// for a set of two. The note ended "if a third tool ever appears, the pencil
// becomes the menu and nothing else moves." A third has — Delete, which was
// reachable only from inside a correction — and the rule it was waiting for
// is now the general one: no icons in headers, and an owner's tools live in a
// row on the desk or behind a ··· on the thing itself (Miyel's brief,
// 2026-09-15). Two glyphs in the corner were what made an entry read as a
// toolbar rather than as a page.
//
// ── It opens in the row ───────────────────────────────────────────────────
// Not as a panel over the page. An entry arrives on a sheet that claims
// sideways for the next record and down for closing itself, and a floating
// menu on top of that is a third surface competing for the same gestures —
// the nesting problem, where a fixed panel inside a layer measures
// itself against the sheet rather than the window. Pressed, the mark stays
// exactly where it is and the tools come out from under it. Pressed again,
// they go back in.
//
// ── The door does not move ────────────────────────────────────────────────
// The first version swapped the ··· for an × at the other end of the group,
// so the thing you had just pressed jumped across the row before you could
// let go. The mark is the door: it stays in its corner, it turns into the ×,
// and the tools file out of it one at a time and file back in the same way
// (Miyel, 2026-09-15).
//
// The corner is the top right on every surface that has one — the entry's
// header and the card's — so the tools always come out leftwards, and this
// file does not know or care which page it is on. `--kt-dir` in nav.css is
// the knob if a left-hand corner ever wants one.
//
// One exception, and it is measured rather than felt: the entry's row is the
// sitewide nav, which is 28px of padding either side of a centred mark, and
// three tools and a door reach 197px back from the right on a 375px phone
// while the mark ends at 212. So the row is told when the menu is open and
// takes its mark off the screen for as long as it is — the row becomes the
// menu, and comes back when it shuts. The card's row does the same. This is a DOM write rather than a prop because
// the row is two components away (FullPostPage builds the menu, SiteNav draws
// the row) and threading a boolean through both to hide one logo is more
// moving parts than the thing it moves.
//
// ── What is in it ─────────────────────────────────────────────────────────
// On an entry: the pencil corrects the writing, the printer makes something
// out of it, and Delete ends it — opening the correction's own confirmation
// rather than doing anything itself, because the warning and the second press
// already exist there and a destructive action should not get a shorter path
// just because it moved to a shorter menu. On the card: the pencil, and nothing
// that ends anything; the journal prints from the wall's line since 2026-11-03. You cannot delete the card; it is
// the journal.
//
// A visitor sees none of this. Sharing stays one path — press the album art,
// get the code and the address copied — and a second door to it here would
// need explaining and does not earn a control. Nothing in this file decides
// whether it is drawn: the page above does that on the server and simply does
// not render it for a visitor (library/wristband.js, wristbandOnHand).
'use client';

import { cloneElement, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { DotsThree, EnvelopeSimple, Export, FilePlus, GearSix, NewspaperClipping, Pencil, Trash, UserCircle, X } from '@phosphor-icons/react';

// How long the tools take to file back in. It has to outlast the longest
// kt-file-in in nav.css or the last one is unmounted mid-stride and vanishes,
// which is the exact thing the animation exists to avoid.
//
// It was a flat 320ms, which was right for three tools and silently wrong for
// five: the rule in nav.css is `120ms + i × 30ms` of duration after
// `(i − 1) × 38ms` of delay, so the furthest of five finishes at 422ms and the
// last two would have blinked out. Worked out from the rule now rather than
// written down beside it, so adding a sixth cannot break it quietly.
// Deliberately quicker than opening: waiting for a menu to finish leaving is
// the one thing nobody wants.
const packingUp = n => 82 + 68 * n + 40;

// Two words per tool: the short one that prints under the glyph, and the whole
// sentence a screen reader and a tooltip get. The short one is not a caption of
// the long one — "Correct" under a pencil says the same thing in the space
// there is.
// Two words per tool: the short one that prints under the glyph, and the whole
// sentence a screen reader and a tooltip get. The short one is not a caption of
// the long one — "Correct" under a pencil says the same thing in the space
// there is — but the long one has to be unambiguous on its own, which is where
// Share earns its keep: the word is the one people reach for and the sentence
// says which kind of sharing it is.
const WORDS = {
  entry: {
    all:    'What you can do with this entry',
    edit:     ['Edit',      'Edit this entry'],
    print:    ['Share',     'Make a picture of this entry to share'],
    sender:   ['Credit',    'Say who put you on to this record'],
    send:     ['Send',      'Send this record to somebody in your address book'],
    // The month's prompt, 2026-10-22: shown only while one is open and
    // nothing has been sent for it (Miyel: "submit to this month's prompt").
    submit:   ['Submit',    'Send this record to Listening Notes for this month’s prompt'],
    relisten: ['Relisten',  'Log another listen of this album'],
    remove:   ['Delete',    'Delete this entry'],
  },
  card: {
    all:    'What you can do with this card',
    edit:     ['Edit',  'Edit this card'],
    print:    ['Share', 'Make a picture of this card to share'],
    // Only here. Settings is about the journal — the address, the beacon, the
    // key, the password — and the card is the page about the journal. It sat
    // at the foot of this pane as a door of its own from 2026-09-19 until
    // Miyel moved it up here on 2026-09-20: everything else you can do to
    // this page is behind the ···, and one of the keeper's doors standing
    // outside the drawer is a door you have to remember the position of.
    settings: ['Settings', 'The key, password, beacon, address'],
    sender:   null,
    send:     null,
    submit:   null,
    relisten: null,
    remove:   null,
  },
};

// Submit stands down for now (Miyel, 2026-11-13: "I don't think most people
// will find it in the toolbar section of entries"): a record goes to the
// month's prompt from Community's Add yours. True brings the door back.
const SUBMIT_HERE = false;

export default function KeeperTools({
  what = 'entry',
  onEdit,
  slug = null,
  // Whether there is a Share at all. A track note has none, 2026-09-24: the
  // printer knows how to print a record and not a song, and a tool that
  // opened on the wrong thing is worse than no tool (the track-notes brief —
  // a track note does not grow everything an album entry has).
  printable = true,
  onPrint = null,
  onSender = null,
  onSend = null,
  onSubmit = null,
  onRelisten = null,
  onDelete = null,
}) {
  const words = WORDS[what] || WORDS.entry;
  // 'shut' · 'out' — the tools are on their way out or already there · 'back'
  // — they are on their way in and still on screen.
  const [phase, setPhase] = useState('shut');
  // Whether Delete has been pressed once. The first press arms it and changes
  // its word; the second does it. See the tool itself, below.
  const [sure, setSure] = useState(false);
  const open = phase === 'out';
  const timer = useRef(null);
  // How many tools there will be, worked out before anything needs it, so the
  // packing-up clock is the same number the animation uses. A plain value and
  // not a ref: it is decided by the props and read while closing.
  const count = 1 + (printable ? 1 : 0)
    + (words.settings ? 1 : 0)
    + (onSender && words.sender ? 1 : 0)
    + (onSend && words.send ? 1 : 0)
    + (SUBMIT_HERE && onSubmit && words.submit ? 1 : 0)
    + (onRelisten && words.relisten ? 1 : 0)
    + (onDelete && words.remove ? 1 : 0);

  const shut = () => {
    if (timer.current) clearTimeout(timer.current);
    // Closing the drawer disarms Delete. An armed button that is still armed
    // when the drawer is opened again an hour later is a trap: you press the
    // one you meant to press first and it goes off.
    setSure(false);
    setPhase('back');
    timer.current = setTimeout(() => setPhase('shut'), packingUp(count));
  };
  const press = () => {
    if (timer.current) clearTimeout(timer.current);
    if (open) shut();
    else setPhase('out');
  };

  // Nothing here sets state — it only makes sure a menu that is taken off the
  // page mid-close does not come back to a component that has gone.
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // Tell the row it is in, so it can get its mark out of the way: the entry's
  // nav and the home bar over the card (.hn-bar, since the card's three tools
  // came to reach the mark, Miyel's phone, 2026-11-03).
  const mine = useRef(null);
  useEffect(() => {
    const row = mine.current && mine.current.closest('.sitenav-row, .hn-bar');
    if (!row) return undefined;
    row.toggleAttribute('data-tooling', phase === 'out');
    return () => row.removeAttribute('data-tooling');
  }, [phase]);

  // ── A press anywhere else takes the question back ────────────────────────
  // Miyel, 2026-09-18: "a click away anywhere should unclick delete." The same
  // answer the draft's delete and the picker's × give, and the same reasoning:
  // a question you can only answer by finding the one control that asked it
  // has taken the screen hostage.
  //
  // Only the arming, not the drawer. Pressing another tool is a perfectly good
  // thing to do with the tools open, and it should disarm Delete rather than
  // put everything away — which is what makes the exception here the *button*
  // and not the whole row.
  //
  // Captured at the document so `sure` is already false by the time the press
  // reaches whatever it landed on: a press on Relisten, say, must not find a
  // Delete still armed behind it.
  useEffect(() => {
    if (!sure) return undefined;
    const away = event => {
      if (event.target?.closest?.('.kt-tool--end')) return;
      setSure(false);
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [sure]);

  // Escape closes it, and closing is all Escape does here — the sheet under
  // this has its own Escape and would otherwise take the entry away with the
  // menu still on screen.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      if (timer.current) clearTimeout(timer.current);
      setPhase('back');
      timer.current = setTimeout(() => setPhase('shut'), packingUp(count));
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open, count]);

  // Nearest the door first, which is also the order they file out in: Edit,
  // Share, Credit, Send, Relisten, Delete. Edit is nearest the door because
  // it is the shortest reach and the most-used (Miyel, 2026-09-20 — Share
  // held that place from 2026-09-17); the row is reversed in CSS, so markup
  // order is distance from the ··· and nothing here has to know which corner
  // it is in.
  //
  // ── Every tool says what it is, 2026-09-20 ──────────────────────────────
  // It used to depend on how many there were: a glyph on its own up to three
  // of them, a glyph over a word past that, on the reasoning that two marks
  // in a corner are learned in one press and five cannot be. Miyel: "the
  // tools are missing their word as well — toolbar should be uniform across
  // site, those glyphs should be labels."
  //
  // She is right and the count was the wrong thing to hang it on. A rule that
  // changes what a control looks like depending on how many of its neighbours
  // exist means the same tool wears two faces on two pages, and the card just
  // gained a third tool and would have changed its clothes for it. It is the
  // same glyph-over-a-word the band at the foot uses, everywhere.
  //
  // The word is drawn *and* the whole sentence stays on aria-label: "Share"
  // under a glyph is enough to choose by and not enough to hear read out.
  const withWords = true;
  const box = (word, whole, glyph, extra = '') => ({
    className: 'kt-tool kt-tool--out' + (withWords ? ' kt-tool--said' : '') + extra,
    'aria-label': whole,
    title: whole,
    children: (
      <>
        {glyph}
        {withWords && <span className="kt-word">{word}</span>}
      </>
    ),
  });

  const tools = [];

  // Edit first, which is nearest the ··· when the drawer is out: the row
  // opens back towards the mark that opened it, so the head of the list is
  // the shortest reach (Miyel, 2026-09-20). It is also the one of these that
  // gets pressed most.
  tools.push(
    <button key="edit" type="button" onClick={() => { shut(); onEdit(); }} {...box(...words.edit, <Pencil size={22} weight="regular" aria-hidden="true" />)} />
  );

  if (printable) {
    tools.push(
      onPrint ? (
        <button key="print" type="button" onClick={() => { shut(); onPrint(); }} {...box(...words.print, <Export size={22} weight="regular" aria-hidden="true" />)} />
      ) : (
        /* The slug travels so the printer opens on this record rather than on
           whichever one happens to be first in the list. */
        <Link key="print" href={slug ? `/printer?entry=${encodeURIComponent(slug)}` : '/printer'} {...box(...words.print, <Export size={22} weight="regular" aria-hidden="true" />)} />
      )
    );
  }

  // A room rather than an action, which is why it is last: the two above it
  // do something to the page you are looking at and this one leaves it.
  if (words.settings) {
    tools.push(
      <Link key="settings" href="/settings" {...box(...words.settings, <GearSix size={22} weight="regular" aria-hidden="true" />)} />
    );
  }

  // Sent by left the correction on 2026-09-16 and is its own door now. It was
  // a field among fifteen others, which meant saying who gave you a record —
  // the one thing on an entry that is about somebody else — was filed under
  // fixing your own typos. It asks for no date (DECISIONS, 2026-09-14) and it
  // is the only tool here that is about a person.
  if (onSender && words.sender) {
    tools.push(
      <button key="sender" type="button" onClick={() => { shut(); onSender(); }} {...box(...words.sender, <UserCircle size={22} weight="regular" aria-hidden="true" />)} />
    );
  }

  // And Send, which opens the sheet a row in the address book opens, with this
  // record already in it. The two ways in differ only in which half is
  // answered before the sheet arrives.
  //
  // **An envelope, not a paper plane** (Miyel, 2026-09-17). The plane is what
  // every chat app uses for "transmit this", and sitting beside Share it made
  // both tools read as the same verb with no way to tell which object each
  // meant. An envelope is a letter to one person, which sharing is not — and
  // it is the mark this site already puts on a record that arrived this way
  // (DECISIONS, 2026-09-13: a sent record wears an envelope). Pressing an
  // envelope here is what makes one appear on their journal, which is as close
  // to a tool explaining itself as this row gets.
  //
  // EnvelopeSimple rather than the Envelope those marks use, deliberately:
  // Envelope is also the Inbox door on the desk, and a tool that sends should
  // not wear the mark of the room things arrive in.
  if (onSend && words.send) {
    tools.push(
      <button key="send" type="button" onClick={() => { shut(); onSend(); }} {...box(...words.send, <EnvelopeSimple size={22} weight="regular" aria-hidden="true" />)} />
    );
  }

  // This record, for the month's prompt, 2026-10-22: Listening Notes asks one
  // thing a month and a keeper sends a record they have already written
  // about (library/month_prompt.js). Beside Send, the other door that sends
  // something away; a newspaper's clipping because it goes to the
  // publication. Here only while a prompt is open and unanswered — and not
  // at all for now (SUBMIT_HERE).
  if (SUBMIT_HERE && onSubmit && words.submit) {
    tools.push(
      <button key="submit" type="button" onClick={() => { shut(); onSubmit(); }} {...box(...words.submit, <NewspaperClipping size={22} weight="regular" aria-hidden="true" />)} />
    );
  }

  // Another listen of the same record. An album has many listens and they are
  // numbered from the entries that exist (DECISIONS): this never edits what is
  // here, it starts a new one — which is why the glyph is a page with a plus
  // on it (Miyel) rather than a repeat arrow. A repeat says the record is
  // going round again; a new page says what is actually being made.
  //
  // **Relisten**, settled on 2026-09-17 after *Log again*, *Revisit* and
  // *Relog*. It is the word DECISIONS already uses for exactly this — "a
  // relisten is a new entry; rewriting an old one falsifies the encounter" —
  // so the button and the rule it obeys are finally the same word. Revisit
  // lost for being a listen *type* on /key rather than a thing you do, and
  // Relog for being a coinage where a plain word existed — which is the whole reason it is a tool beside
  // Correct rather than something inside it. Editing is for typos; a relisten
  // is a new entry, and rewriting an old one falsifies the encounter.
  if (onRelisten && words.relisten) {
    tools.push(
      <button key="relisten" type="button" onClick={() => { shut(); onRelisten(); }} {...box(...words.relisten, <FilePlus size={22} weight="regular" aria-hidden="true" />)} />
    );
  }

  // ── Delete, twice ────────────────────────────────────────────────────────
  // The first press arms it and the word under the bin becomes "Sure?"; the
  // second press deletes. Miyel, 2026-09-18: "delete button on an entry post
  // just takes you to edit. this should turn into the ask, are you sure? then
  // when clicked again it deletes."
  //
  // It used to open a correction with a warning already showing at the foot of
  // it — which meant pressing Delete put you in edit mode, on a page-long form,
  // with the thing you asked for somewhere below the fold. The intent was
  // right and DECISIONS still holds: a destructive act does not get a shorter
  // path for moving to a shorter menu, and the confirmation opens in place
  // rather than as a dialog dismissed by reflex. Two presses on the button
  // itself is that, and it is the same shape a draft is discarded with in the
  // picker — × then "discard?" — so it is not a new thing to learn either.
  //
  // What it costs is the sentence that used to stand in front of this: that
  // the only way back is a backup. A word under a bin cannot say that. The
  // whole sentence is on the title and read out by a screen reader, the bin
  // fills and the box goes red, and the press is deliberate rather than
  // reflexive — which was the thing the warning was really buying.
  if (onDelete && words.remove) {
    tools.push(
      <button
        key="remove"
        type="button"
        onClick={() => {
          if (!sure) { setSure(true); return; }
          shut();
          onDelete();
        }}
        {...box(
          sure ? 'Delete?' : words.remove[0],
          sure ? 'Press again to delete this entry for good' : words.remove[1],
          <Trash size={22} weight={sure ? 'fill' : 'regular'} aria-hidden="true" />,
          ' kt-tool--end' + (sure ? ' kt-tool--sure' : ''),
        )}
      />
    );
  }

  // Two numbers per tool, and they are the whole animation. --kt-i is how many
  // boxes it is from the door, which is both how far it travels and how long
  // it takes. --kt-d is its turn in the queue going out: the one that ends up
  // furthest away leaves first and the rest stop short behind it, the way a
  // line of people coming through a door fills a room from the back.
  const drawn = tools.map((t, i) =>
    cloneElement(t, { style: { '--kt-i': i + 1, '--kt-d': tools.length - (i + 1) } })
  );

  const filing = phase === 'shut' ? null : drawn;

  return (
    <div ref={mine} className={'kt-tools' + (phase === 'back' ? ' kt-tools--back' : '')}>
      <button
        type="button"
        className="kt-tool kt-tool--door"
        onClick={press}
        aria-label={open ? 'Close' : words.all}
        aria-expanded={open}
        title={open ? 'Close' : words.all}
      >
        {/* Both glyphs, stacked and turning past each other, because the mark
            is one object that opens rather than two that swap. */}
        <span className="kt-door">
          <DotsThree className="kt-door-dots" size={22} weight="bold" aria-hidden="true" />
          <X className="kt-door-x" size={17} weight="regular" aria-hidden="true" />
        </span>
      </button>
      {filing}
    </div>
  );
}

// ── The tools in the top row, for a post open on the wall, 2026-11-28 ─────
// Miyel's pick of three places (prototype "Art Steps Back"): while a post is
// open on the phone's wall, Home · Friends · Community step aside and the
// top row carries what can be done to the post — Edit · Share · Send · More,
// each a glyph over its word, the visitor's doors' shape (Header.js). More
// turns the row to the rest — Credit · Relisten · Delete — and an ✕ turns it
// back; the swap is instant (no fades). Delete still takes two presses, the
// first saying "Delete?", and a press anywhere else takes the question back.
// Drawn by AlbumTile's OpenPost into the row's slot (#hdr-post-tools).
export function KeeperRow({ onEdit, onPrint = null, onSender = null, onSend = null, onRelisten = null, onDelete = null }) {
  const words = WORDS.entry;
  const [more, setMore] = useState(false);
  const [sure, setSure] = useState(false);
  // The second set is wider and would reach the LN. mark on a small phone,
  // so while it is out the row is the menu and the mark steps out — what
  // the ··· drawer does to its row (data-tooling, above).
  const mine = useRef(null);
  useEffect(() => {
    const row = mine.current && mine.current.closest('.hdr');
    if (!row) return undefined;
    row.toggleAttribute('data-tooling', more);
    return () => row.removeAttribute('data-tooling');
  }, [more]);
  useEffect(() => {
    if (!sure) return undefined;
    const away = event => {
      if (event.target?.closest?.('.hdr-stop--end')) return;
      setSure(false);
    };
    document.addEventListener('pointerdown', away, true);
    return () => document.removeEventListener('pointerdown', away, true);
  }, [sure]);
  const door = (key, [word, whole], Glyph, onPress, extra = '', weight = 'regular') => (
    <button key={key} type="button" className={'hdr-stop' + extra} onClick={onPress} aria-label={whole} title={whole}>
      <span className="hdr-glyph"><Glyph size={19} weight={weight} aria-hidden="true" /></span>
      <span className="hdr-word">{word}</span>
    </button>
  );
  const first = [
    onEdit && door('edit', words.edit, Pencil, onEdit),
    onPrint && door('print', words.print, Export, onPrint),
    onSend && door('send', words.send, EnvelopeSimple, onSend),
    door('more', ['More', 'More you can do with this entry'], DotsThree, () => setMore(true), '', 'bold'),
  ];
  const rest = [
    onSender && door('sender', words.sender, UserCircle, () => { setMore(false); onSender(); }),
    onRelisten && door('relisten', words.relisten, FilePlus, onRelisten),
    onDelete && door(
      'remove',
      sure ? ['Delete?', 'Press again to delete this entry for good'] : words.remove,
      Trash,
      () => { if (!sure) { setSure(true); return; } setSure(false); onDelete(); },
      ' hdr-stop--end' + (sure ? ' hdr-stop--sure' : ''),
      sure ? 'fill' : 'regular',
    ),
    door('less', ['Close', 'Back to Edit, Share and Send'], X, () => { setSure(false); setMore(false); }),
  ];
  return (
    <nav ref={mine} className="hdr-stops hdr-stops--doors hdr-stops--post" aria-label="This post">
      {(more ? rest : first).filter(Boolean)}
    </nav>
  );
}
