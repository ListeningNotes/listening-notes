// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
'use client';

// components/main_components/PeopleScreen.js
// People, one screen: Home's anatomy pointed outward.
//
// Miyel's People brief, 2026-10-23. Home is a beacon, a shelf line and a
// wall; People is other people's beacons, a shelf line, and a wall of their
// records. One screen, three bands, no second floor and no tabs. It replaced
// a grid of every face in the book with the feed a floor below it, and the
// Board as a second word in the bar: the grid had nothing to do with you at
// the moment you looked at it, and the feed handed you other people's
// writing to get through.
//
// ── The three bands ───────────────────────────────────────────────────────
// People is your friends and nothing else (Miyel, 2026-10-24: "should this
// page stay strictly for friends"); finding people is the Board's. It
// stands on the address book alone, never on the Board's list.
//
// The top, as home's top is the keeper's beacon (her calls, 2026-10-24):
// Add and See all in small capitals at the right; every face in the book,
// whoever is logging first; and one short line — a small cover, a name,
// what they are logging or logged, and when — for whoever is logging, or
// else whoever logged last. A face pressed dims the rest, the line becomes
// theirs, and their doors open under it, the address book's own (Visit,
// their journal page on this copy, Send, and Keep private and Remove on
// the quiet line; Compare moved into that page and Pin went, 2026-10-26);
// pressed again, it closes. Add turns the line into the way in: one field
// that finds a name on the Board or takes an address, the camera for a
// code, Invite, and the way to the Board itself. See all opens the whole
// book under it, searchable, pushing the wall down (Friends.js, `inPeople`).
// A hairline, then the wall. It replaced, in a day of her calls, a band of
// the live faces (TopBand, which the address book still draws), then a
// friend's beacon drawn large, then on its side with Add and See all as
// bubbles — "it's weird three friends", and the beacon was too much.
//
// ── Your friends, 2026-10-27 ──────────────────────────────────────────────
// Miyel's Friends brief, step two of her build order. The line moved up,
// to where Headlines will stand (step three), and under it *Your friends*
// at the left and three glyphs over their words at the right: Add, Find
// once the book is past twenty ("a small book never shows a search field it
// doesn't need"), and Ticket, which hands out the invitation as Invite did
// until the ticket's own brief. The row is the closed drawer: five faces
// that fit, never scrolling sideways; pulled down, or opened by See all
// under it, the rows under them follow in place, and Close puts them back —
// See all's book under the line went.
// Whoever has something waiting comes first and wears New under the chin,
// then whoever is logging, then everybody else shuffled, never by name.
//
// The shelf line is the wall's own (Journal.js): the views at its left and
// the search, as on home. Whose records — Your friends, Your records,
// Everyone's — stood after the search for a day and went with the Board:
// Your records was the Board's keepers on the keeper's own records, which
// the Board shows itself (Also on your records).
//
// The wall is covers, with the faces of whoever logged each one in the
// corner — the keeper's own first, when it is on their wall too. That was a
// gold dot for an afternoon, and Miyel asked why a record showed only her
// friend and "not me and" them (2026-10-23): one mark, the face, says both.
// A cover opens the entry on the journal of whoever logged it last. Nothing
// is written on anybody's record here and nothing opens a thread.
//
// ── Where the wall comes from ─────────────────────────────────────────────
// Nothing new crosses between copies: each journal in the book's public
// feed, read from this browser the way the feed read it. Add's names are
// the Board's own search.
//
// ── Never ─────────────────────────────────────────────────────────────────
// No count beside a person: the count on the line is of records. Nothing is
// ordered by how much anybody logs: a record is placed by when it was last
// logged, and the faces on it are newest first.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Camera, MagnifyingGlass, Plus, Ticket, User } from '@phosphor-icons/react';
import { foldForSearch } from './Journal';
import CodeScanner from './CodeScanner';
import FriendPanel, { waitingFrom, seeAll, strangersIn } from './Friend_panel';
import InviteSheet from './InviteSheet';
import WaveSheet from './WaveSheet';
import PullDown from './PullDown';
import { useBookplate } from './Bookplate';
import { useFriendsBeacons, refreshFriends } from '../../hooks/useFriendsBeacons';
import { carrySender, journalUrl, tidyJournal } from '../../library/return_address';
import { handOff, handOffOrder } from '../../library/handoff';
import { BOARD_OPEN, DIRECTORY_URL } from '../../library/version';


// How long one journal gets to answer before its records are simply absent
// (the feed's number).
const EACH_MS = 8000;
// How long Add waits for the typing to stop before asking the Board.
const ASK_AFTER_MS = 350;
// What came back from a send goes to the inbox (below), the newest this many.
const CAME_BACK_MOST = 30;
// Past this many in the book, Find stands beside Add.
const FIND_PAST = 20;
// A face opening or folding: home's curve and clock for a post (ListenBar.js).
const GLIDE_MS = 700;
const GLIDE_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';
// How long a friend's record says New after it was logged, until it scrolls
// past: library/people_actions.js's NEW_FOR_DAYS, which is the rule and
// cannot be imported into a browser. If they disagree, a record says New a
// little longer or shorter than the server keeps it, and nothing more.
const NEW_FOR_DAYS = 14;
// How long the seen marks gather before they go to the server in one.
const SEEN_AFTER_MS = 800;

const newestFirst = (a, b) => new Date(b.posted_at || 0) - new Date(a.posted_at || 0);

export default function PeopleScreen({ scroller, onScreen = true, pullMark = null }) {
  const { keeper_name, site_address } = useBookplate();
  const me = useMemo(() => ({ name: keeper_name, address: site_address }), [keeper_name, site_address]);

  // ── The book, and what each journal in it has logged ────────────────────
  // null until the book has answered, so an empty book and a book not yet
  // read draw differently.
  const [people, setPeople] = useState(null);
  // Every address this journal answers to (where it lives and where it
  // lived), for what came back, below.
  const [own, setOwn] = useState([]);
  // address → { entries, name, failed }, filled as each journal answers.
  const [journals, setJournals] = useState({});
  // Where each face falls among the ones with nothing to say for themselves:
  // drawn once a visit for each address, so the row is shuffled and then
  // holds still while it is read.
  const [shuffle, setShuffle] = useState({});
  // The friends' records already seen, as `journal/slug` (2026-10-27): what
  // stops a record on the wall saying New.
  const [seen, setSeen] = useState(() => new Set());
  const asked = useRef(new Set());
  const readBook = useCallback(() => {
    fetch('/api/people')
      .then(r => (r.ok ? r.json() : { people: [] }))
      .then(d => {
        const had = d.people || [];
        setOwn(Array.isArray(d.own) ? d.own : []);
        setPeople(had);
        if (Array.isArray(d.seen)) setSeen(prev => new Set([...prev, ...d.seen]));
        setShuffle(prev => {
          const next = { ...prev };
          for (const p of had) if (!(p.address in next)) next[p.address] = Math.random();
          return next;
        });
        for (const p of had) {
          if (asked.current.has(p.address)) continue;
          asked.current.add(p.address);
          fetch(`${journalUrl(p.address)}/api/public/entries`, { signal: AbortSignal.timeout(EACH_MS) })
            .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
            .then(j => {
              const name = String(j.keeper_name || '').trim() || p.name || '';
              setJournals(prev => ({ ...prev, [p.address]: { entries: j.entries || [], name } }));
            })
            .catch(() => {
              // Asked again the next time the book is read, rather than never.
              asked.current.delete(p.address);
              setJournals(prev => ({ ...prev, [p.address]: { entries: [], name: p.name || '', failed: true } }));
            });
        }
      })
      .catch(() => setPeople(prev => prev ?? []));
  }, []);
  useEffect(() => { readBook(); }, [readBook]);
  // The book is read again whenever its drawer closes — somebody may have
  // been added or crossed out in it — and on a pull down, which also asks
  // for everybody's beacon past the route's minute.
  const path = usePathname();
  const wasPath = useRef(path);
  useEffect(() => {
    if (wasPath.current === '/dashboard/people' && path !== '/dashboard/people') readBook();
    wasPath.current = path;
  }, [path, readBook]);
  // ── What waits on a face, 2026-10-27 ────────────────────────────────────
  // Miyel's Friends brief: anything from a person waits on that person's
  // face, and the face says New, never how many. Read from the inbox's own
  // routes, which the inbox goes on reading until it retires (the last step
  // of her build order). New is what this journal has not opened yet —
  // each row's seen_at, kept here and never sent anywhere ("New means I
  // haven't seen it") — and a friend's journal that moved, until Update.
  // Asked again each time the screen comes on show, since the inbox may
  // have opened something meanwhile.
  const [arrivals, setArrivals] = useState(null);
  const readArrivals = useCallback(() => {
    const list = (url, key) => fetch(url, { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : {}))
      .then(d => (Array.isArray(d[key]) ? d[key] : []))
      .catch(() => []);
    return Promise.all([
      list('/api/submissions', 'submissions'),
      list('/api/messages', 'messages'),
      list('/api/waves', 'waves'),
      list('/api/came-back', 'cameBack'),
    ]).then(([sends, messages, waves, back]) => setArrivals({ sends, messages, waves, back }));
  }, []);
  useEffect(() => { if (onScreen) readArrivals(); }, [onScreen, readArrivals]);
  // What was new as a face opened: marked seen on the server at once, and
  // here only once the face shuts, so it keeps New and its place in the row
  // while it is open (Friend_panel.js).
  const [held, setHeld] = useState(null);
  const settleHeld = () => {
    if (!held) return;
    const seen = held.keys;
    const now = new Date().toISOString();
    const mark = (list, prefix) => (list || []).map(row => (seen.has(`${prefix}${row.id}`) && !row.seen_at ? { ...row, seen_at: now } : row));
    setArrivals(prev => prev && {
      sends: mark(prev.sends, 's'),
      messages: mark(prev.messages, 'm'),
      waves: mark(prev.waves, 'w'),
      back: mark(prev.back, 'c'),
    });
    setHeld(null);
  };
  // An answer given in the panel, written into the lists it came from: a
  // change to the row, or the row gone.
  const onAnswered = useCallback((kind, row, change) => {
    const list = { wrote: 'messages', sent: 'sends', waved: 'waves', arrived: 'back' }[kind];
    setArrivals(prev => prev && {
      ...prev,
      [list]: change
        ? prev[list].map(r => (r.id === row.id ? { ...r, ...change } : r))
        : prev[list].filter(r => r.id !== row.id),
    });
  }, []);

  const again = useCallback(() => {
    asked.current.clear();
    readBook();
    readArrivals();
    return refreshFriends();
  }, [readBook, readArrivals]);

  // Their beacons, through the one shared poll (useFriendsBeacons): only
  // while this screen is the one on show.
  const { friends: beacons } = useFriendsBeacons(onScreen);

  const inBook = useMemo(() => new Set((people || []).map(p => tidyJournal(p.address))), [people]);
  const rows = useMemo(() => {
    const out = [];
    for (const p of people || []) {
      const j = journals[p.address];
      if (!j) continue;
      for (const entry of j.entries) out.push({ entry, who: { address: p.address, name: j.name || p.name || '' } });
    }
    return out;
  }, [people, journals]);
  const stillAsking = Boolean(people?.some(p => !journals[p.address]));

  // ── What came back, 2026-09-22, from the feed ───────────────────────────
  // Their Submission entries whose credit names this journal — by address
  // when the credit carries one, by the name the send carried when it does
  // not (an entry from before the address travelled). Once every journal in
  // the book has answered, the match goes to this copy's own server, which
  // writes down what it has not seen before as an arrival in the inbox
  // (library/came_back_actions.js). The feed did this until People became
  // one screen; it reads the same journals, so it is done here now. Once per
  // set — a screen that draws again does not post the same rows again.
  const myAddresses = useMemo(
    () => new Set([tidyJournal(site_address), ...own.map(tidyJournal)].filter(Boolean)),
    [site_address, own],
  );
  const told = useRef('');
  useEffect(() => {
    if (!people || stillAsking) return;
    const myName = String(keeper_name || '').trim().toLowerCase();
    const back = [...rows].sort((a, b) => newestFirst(a.entry, b.entry)).filter(({ entry }) => {
      if (entry.entry_type !== 'Submission') return false;
      const url = tidyJournal(entry.received_from_url);
      if (url) return myAddresses.has(url);
      const name = String(entry.received_from || '').trim().toLowerCase();
      return Boolean(name) && name === myName;
    }).slice(0, CAME_BACK_MOST);
    if (back.length === 0) return;
    const said = back.map(({ who, entry }) => `${who.address}/${entry.slug}`).join(' ');
    if (said === told.current) return;
    told.current = said;
    fetch('/api/came-back', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rows: back.map(({ who, entry }) => ({
          journal: who.address,
          name: who.name,
          slug: entry.slug,
          album: entry.album,
          artist: entry.artist,
          album_art: entry.album_art,
          song: entry.song || '',
          rating: entry.rating_value,
          masterpiece: entry.masterpiece === true || entry.masterpiece === 'true',
          by_hand: entry.credit_by_hand === true,
          posted_at: entry.posted_at,
        })),
      }),
    }).catch(() => {});
  }, [people, stillAsking, rows, myAddresses, keeper_name]);


  // ── A record on the wall ────────────────────────────────────────────────
  // The cover, and in its corner the keeper's own face when it is on their
  // wall too, then the faces of whoever else logged it, newest first. It
  // opens the entry on the journal of whoever logged it last, carrying who
  // this copy belongs to (carrySender), and that it is somebody already in
  // the book.
  const there = useCallback((address, path = '') => carrySender(
    `${journalUrl(address)}${path}`, me, { known: inBook.has(tidyJournal(address)) },
  ), [me, inBook]);
  const idOf = useMemo(() => new Map((people || []).map(p => [p.address, p.id])), [people]);

  // ── New on a record, 2026-10-27 ─────────────────────────────────────────
  // Her Friends answers: a record says New until it has been seen, and it
  // is seen when it scrolls past — not when it is pressed. A record that has
  // been on screen whole and then leaves over the top of the scroller is
  // marked; so is every one that was on screen whole when Friends is left,
  // or a wall too short to scroll would say New for a fortnight. Marked here
  // at once, so scrolling back up finds it plain, and on the server a
  // moment later in one go (PATCH /api/people).
  const looked = useRef(new Map());
  const pending = useRef(new Map());
  const sendSeen = useRef(null);
  const markSeen = useCallback(keys => {
    if (keys.length === 0) return;
    setSeen(prev => new Set([...prev, ...keys]));
    for (const k of keys) {
      const cut = k.indexOf('/');
      pending.current.set(k, { journal: k.slice(0, cut), slug: k.slice(cut + 1) });
      looked.current.delete(k);
    }
    clearTimeout(sendSeen.current);
    sendSeen.current = setTimeout(() => {
      const list = [...pending.current.values()];
      pending.current.clear();
      fetch('/api/people', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seen: list }),
      }).catch(() => null);
    }, SEEN_AFTER_MS);
  }, []);


  // ── The top: the faces, one line, and their doors ───────────────────────
  // The row is the book: whoever has something waiting first, then whoever
  // is logging, then everybody else shuffled (her brief, 2026-10-27: "Never
  // alphabetical") — never by how much anybody logs.
  const lineup = useMemo(() => {
    const byBeacon = new Map((beacons || []).map(b => [b.address, b]));
    const all = (people || []).map(p => {
      const b = byBeacon.get(p.address);
      const j = journals[p.address];
      const newest = (j?.entries || []).reduce((n, e) => (!n || newestFirst(e, n) < 0 ? e : n), null);
      return {
        person: p,
        address: p.address,
        name: j?.name || p.name || b?.name || '',
        beacon: b,
        live: b?.state === 'logging' && Boolean(b.album),
        ...(() => {
          const items = waitingFrom(p, arrivals, held?.address === p.address ? held.keys : null);
          return { items, waiting: items.length > 0, isNew: items.some(i => i.unseen) };
        })(),
        newest,
        entries: j?.entries || [],
        at: Date.parse(b?.at || '') || Date.parse(newest?.posted_at || '') || 0,
      };
    });
    // Strangers first (step five): somebody not in your friends who sent
    // something stands at the front of the row, marked New.
    const book = new Set((people || []).map(p => tidyJournal(p.address)));
    const strangers = people ? strangersIn(arrivals, book).map(one => ({
      stranger: true,
      person: null,
      address: one.address,
      journal: one.journal,
      name: one.name,
      beacon: null,
      live: false,
      items: one.items,
      waiting: true,
      isNew: one.items.some(i => i.unseen || held?.keys?.has(i.key)),
      entries: [],
      at: 0,
    })) : [];
    const group = f => (f.stranger ? -1 : f.waiting ? 0 : f.live ? 1 : 2);
    return [...strangers, ...all].sort((a, b) => group(a) - group(b) || (shuffle[a.address] ?? 1) - (shuffle[b.address] ?? 1));
  }, [people, beacons, journals, arrivals, held, shuffle]);
  // A face pressed opens where it stands on the wall; pressed again, it folds.
  const [open, setOpen] = useState(null);

  // New, when something of theirs waits: the app's one mark (the brief, "the
  // word New on a pill"), tucked under the chin and never across the face.
  // Somebody with no journal (a stranger's `nobody-` key) has the plain face.
  const faceOf = (address, size, waiting = false) => (
    <span className="fr-ring" aria-hidden="true">
      <span className="fr-face">
        <User size={size} weight="regular" />
        {!String(address).startsWith('nobody-') && (
          <img
            src={`${journalUrl(address)}/api/portrait`}
            alt=""
            loading="lazy"
            onError={e => { e.currentTarget.style.display = 'none'; }}
          />
        )}
      </span>
      {waiting && <span className="ln-new ln-new--face">New</span>}
    </span>
  );

  // ── What opens under a face ─────────────────────────────────────────────
  // What waits from them, with its answers (Friend_panel.js) — and nothing
  // else. Her review of the first version, 2026-10-27: what they sent and
  // Visit / Keep private / Remove were "two functions that don't overlap
  // well", so the person's own doors live on their journal page now, which
  // the panel's head goes to, and a face with nothing waiting goes straight
  // there.

  // ── Adding, in place ────────────────────────────────────────────────────
  // Add turns the line into the way in (Miyel, 2026-10-24): a name found on
  // the Board, an address typed, or a code to the camera, and the Board
  // itself. It does not open the keyboard — most people scan (the book's own
  // rule, 2026-09-19).
  const [adding, setAdding] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [wavingTo, setWavingTo] = useState(null);
  const [typed, setTyped] = useState('');
  const [filing, setFiling] = useState(false);
  const [said, setSaid] = useState('');
  const [named, setNamed] = useState({ term: '', journals: [] });
  const looksLikeAddress = /\./.test(typed) && !/\s/.test(typed.trim());
  useEffect(() => {
    const q = typed.trim();
    if (!adding || !DIRECTORY_URL || q.length < 2 || looksLikeAddress) return undefined;
    let gone = false;
    const wait = setTimeout(() => {
      fetch(`/api/board?q=${encodeURIComponent(q)}`, { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          if (gone) return;
          const found = (Array.isArray(d?.journals) ? d.journals : [])
            .filter(j => j?.address && j.name && !myAddresses.has(tidyJournal(j.address)));
          setNamed({ term: q, journals: found });
        })
        .catch(() => { if (!gone) setNamed({ term: q, journals: [] }); });
    }, ASK_AFTER_MS);
    return () => { gone = true; clearTimeout(wait); };
  }, [typed, adding, looksLikeAddress, myAddresses]);
  const stopAdding = () => { setAdding(false); setTyped(''); setSaid(''); setNamed({ term: '', journals: [] }); };
  // Files an address however it came — found, typed or scanned — as the
  // book does, opens them, and offers the wave to somebody new.
  const file = async value => {
    const address = tidyJournal(value);
    if (!address) { setSaid("That doesn't look like a web address."); return; }
    setFiling(true);
    setSaid('');
    try {
      const r = await fetch('/api/people', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setSaid(d.error || 'That could not be added.'); return; }
      setAdding(false);
      setTyped('');
      setNamed({ term: '', journals: [] });
      setSaid(d.reached ? '' : "Added, but that journal isn't answering just now, so there's no name yet.");
      settleHeld();
      setOpen(d.person.address);
      readBook();
      if (d.fresh) setWavingTo(d.person);
    } catch {
      setSaid('That could not be added.');
    } finally {
      setFiling(false);
    }
  };
  const typedNow = typed.trim();
  const namedNow = named.term === typedNow ? named.journals : [];
  const stillNaming = Boolean(DIRECTORY_URL) && typedNow.length >= 2 && !looksLikeAddress && named.term !== typedNow;

  // ── Find, and the glide, 2026-11-29 ─────────────────────────────────────
  // Find, past FIND_PAST: a name field over the wall of faces, narrowing it.
  const [finding, setFinding] = useState(false);
  const [sought, setSought] = useState('');
  // A friend's records that still say New: logged within NEW_FOR_DAYS and
  // not yet seen, as `journal/slug`. They are seen once their face folds.
  const freshOf = useCallback(address => {
    const from = Date.now() - NEW_FOR_DAYS * 24 * 60 * 60 * 1000;
    const out = [];
    for (const e of journals[address]?.entries || []) {
      const at = Date.parse(e.posted_at || '');
      if (!at || at < from || !e.slug) continue;
      const key = `${tidyJournal(address)}/${e.slug}`;
      if (!seen.has(key)) out.push(key);
    }
    return out;
  }, [journals, seen]);
  // A face opening or folding moves every face on the wall from where it was
  // to where it lands, the way a post opens on home's wall: measured before
  // the change, then played back. The face that opens grows from its own
  // square, its taller self clipped to that square until it lands.
  const wallRef = useRef(null);
  const glideFrom = useRef(null);
  const measure = () => {
    const at = new Map();
    wallRef.current?.querySelectorAll('[data-face-key]').forEach(t => at.set(t.dataset.faceKey, t.getBoundingClientRect()));
    glideFrom.current = at;
  };
  useLayoutEffect(() => {
    const from = glideFrom.current;
    glideFrom.current = null;
    if (!from || !wallRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const runs = [];
    wallRef.current.querySelectorAll('[data-face-key]').forEach(t => {
      const a = from.get(t.dataset.faceKey);
      const b = t.getBoundingClientRect();
      if (!a || !b.width || !b.height) return;
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      const s = a.width / b.width;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(s - 1) < 0.01) return;
      const cut = Math.max(0, b.height - a.height / s);
      runs.push(t.animate([
        { transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${s})`, clipPath: `inset(0 0 ${cut}px 0 round ${12 / s}px)` },
        { transformOrigin: '0 0', transform: 'none', clipPath: 'inset(0 0 0 0 round 0px)' },
      ], { duration: GLIDE_MS, easing: GLIDE_EASE }));
    });
    return () => runs.forEach(r => r.cancel());
  }, [open]);
  const pressFace = address => {
    if (adding) stopAdding();
    settleHeld();
    measure();
    // Their new records were in front of you while the face was open.
    if (open) markSeen(freshOf(open));
    if (open === address) { setOpen(null); return; }
    const f = lineup.find(x => x.address === address);
    // Every face opens its three doors now, waiting or not (Friend_panel.js,
    // 2026-10-29); Visit is the way to their page.
    setOpen(address);
    const fresh = (f?.items || []).filter(i => i.unseen && i.kind !== 'moved');
    if (fresh.length === 0) return;
    seeAll(fresh);
    setHeld({ address, keys: new Set(fresh.map(i => i.key)) });
  };

  // ── Your friends, and three glyphs ──────────────────────────────────────
  // Each a glyph over its word, as the top row's stops are; underlined while
  // what it opens is open. Find only past FIND_PAST, and Ticket hands out
  // the invitation until the ticket's own brief says what it unrolls.
  const canFind = (people?.length || 0) > FIND_PAST;
  const head = (
    <div className="ps-head">
      <h2 className="ps-head-said">Your friends</h2>
      <div className="ps-glyphs">
        {canFind && (
          <button
            type="button"
            className={'ps-glyph' + (finding ? ' ps-glyph--on' : '')}
            onClick={() => {
              if (finding) { setFinding(false); setSought(''); return; }
              setFinding(true);
            }}
            aria-expanded={finding}
            aria-label="Find one of your friends"
          >
            <MagnifyingGlass size={20} weight="regular" aria-hidden="true" />
            <span className="ps-glyph-word">Find</span>
          </button>
        )}
        <button
          type="button"
          className="ps-glyph"
          onClick={() => setInviting(true)}
          aria-label="Invite someone"
        >
          <Ticket size={20} weight="regular" aria-hidden="true" />
          <span className="ps-glyph-word">Ticket</span>
        </button>
      </div>
    </div>
  );

  const soughtNow = foldForSearch(sought.trim());
  const shown = finding && soughtNow ? lineup.filter(f => foldForSearch(f.name).includes(soughtNow)) : lineup;
  // Find's field, over the wall.
  const findHere = finding ? (
    <label className="dir-search ps-find">
      <MagnifyingGlass size={14} weight="regular" aria-hidden="true" />
      <input
        value={sought}
        onChange={e => setSought(e.target.value)}
        placeholder="Start typing a name"
        aria-label="Find one of your friends by name"
        autoComplete="off"
        spellCheck={false}
      />
    </label>
  ) : null;
  const nobodyFound = finding && soughtNow && shown.length === 0;

  // ── The wall of faces, 2026-11-29 ───────────────────────────────────────
  // Miyel's living wall, piece three (her pick of three looks, "Faces"):
  // Friends is a wall shaped like home's, three across, a round face for
  // each friend, and Add first, as + Listen is first on home. A dot at the
  // shoulder while there is something new from them — a record they logged,
  // or anything they sent — and never a number; the green ring while they
  // are logging. The order is the row's (lineup, above). A face pressed opens
  // where it stands, full width, the rest gliding round it: their face and
  // name (pressed again, it folds), what they are logging, their doors
  // (Friend_panel.js), and their records as covers, the new ones dotted,
  // each opening inside this journal as a record on home does. It replaced
  // the row of faces over a wall of everybody's records, and Headlines.
  const faceArt = (address, big = false) => (
    <span className={'pf-face' + (big ? ' pf-face--big' : '')} aria-hidden="true">
      <User size={big ? 30 : 26} weight="regular" />
      {!String(address).startsWith('nobody-') && (
        <img
          src={`${journalUrl(address)}/api/portrait`}
          alt=""
          loading="lazy"
          draggable={false}
          onError={e => { e.currentTarget.style.display = 'none'; }}
        />
      )}
    </span>
  );
  const theirRecords = address => [...(journals[address]?.entries || [])]
    .filter(e => !e.song && e.slug)
    .sort(newestFirst);
  const openOne = f => {
    const id = idOf.get(f.address);
    const records = theirRecords(f.address);
    const fresh = new Set(freshOf(f.address));
    const at = e => (id ? `/dashboard/people/${id}/${encodeURIComponent(e.slug)}` : '');
    const order = id ? records.map(e => ({ ...e, path: at(e) })) : [];
    return (
      <div key={f.address} data-face-key={f.address} className="pf-open">
        <button
          type="button"
          className={'pf-who' + (f.live ? ' pf-who--live' : '')}
          onClick={() => pressFace(f.address)}
          aria-expanded="true"
          aria-label={`Fold ${f.name || 'this friend'}`}
        >
          {faceArt(f.address, true)}
          <span className="pf-who-name">{f.name}</span>
        </button>
        {f.live && (
          <div className="pf-live">
            {f.beacon.art && <img src={f.beacon.art} alt="" />}
            <span className="pf-live-words">
              <span className="pf-live-said">Logging now</span>
              <span className="pf-live-album">{f.beacon.album}</span>
            </span>
            <span className="pf-live-dot" aria-hidden="true" />
          </div>
        )}
        <FriendPanel
          person={f.person}
          name={f.name}
          items={f.items}
          newHere={held?.address === f.address ? held.keys : null}
          there={there}
          onAnswered={onAnswered}
          onMoved={() => { readBook(); refreshFriends(); }}
          stranger={Boolean(f.stranger)}
          journal={f.journal || ''}
          onAdd={file}
          adding={filing}
        />
        {records.length > 0 && (
          <div className="pf-theirs">
            {records.map(e => {
              const key = `${tidyJournal(f.address)}/${e.slug}`;
              const isNew = fresh.has(key);
              const label = `${e.album}${e.artist ? ` by ${e.artist}` : ''}${isNew ? ', new' : ''}`;
              const art = e.album_art
                ? <img src={e.album_art} alt="" loading="lazy" draggable={false} />
                : <span className="ft-placeholder">{(e.album || '?')[0]}</span>;
              return id ? (
                <Link
                  key={e.slug}
                  href={at(e)}
                  data-grows={at(e)}
                  className={'pf-record' + (isNew ? ' pf-record--new' : '')}
                  onClick={() => { handOffOrder(order); handOff(e); }}
                  aria-label={label}
                >
                  {art}
                </Link>
              ) : (
                <a
                  key={e.slug}
                  href={there(f.address, `/entries/${encodeURIComponent(e.slug)}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={'pf-record' + (isNew ? ' pf-record--new' : '')}
                  aria-label={label}
                >
                  {art}
                </a>
              );
            })}
          </div>
        )}
      </div>
    );
  };
  const wall = people ? (
    <div className="pf" ref={wallRef}>
      <button
        type="button"
        data-face-key="add"
        className={'pf-one pf-add' + (adding ? ' pf-add--on' : '')}
        onClick={() => {
          if (adding) { stopAdding(); return; }
          setAdding(true);
          setSaid('');
          scroller?.current?.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        aria-expanded={adding}
        aria-label={adding ? 'Never mind' : 'Add a journal'}
      >
        <span className="pf-face pf-face--add" aria-hidden="true"><Plus size={22} weight="regular" /></span>
        <span className="pf-name">Add</span>
      </button>
      {shown.map(f => {
        if (open === f.address) return openOne(f);
        const dot = f.isNew || freshOf(f.address).length > 0;
        return (
          <button
            key={f.address}
            type="button"
            data-face-key={f.address}
            className={'pf-one' + (f.live ? ' pf-one--live' : '')}
            onClick={() => pressFace(f.address)}
            aria-expanded="false"
            aria-label={[f.name, f.live && 'logging', dot && 'something new'].filter(Boolean).join(', ')}
          >
            {faceArt(f.address)}
            {dot && <span className="pf-dot" aria-hidden="true" />}
            <span className="pf-name">{f.name}</span>
          </button>
        );
      })}
    </div>
  ) : null;
  const addHere = adding ? (
    <div className="ps-add">
      <div className="ps-add-line">
        <button
          type="button"
          className="fr-scan"
          onClick={() => setScanning(true)}
          aria-label="Point the camera at a code"
          title="Scan a code"
        >
          <Camera size={18} weight="regular" aria-hidden="true" />
        </button>
        <label className="dir-search ps-add-field">
          <input
            value={typed}
            onChange={e => { setTyped(e.target.value); setSaid(''); }}
            onKeyDown={e => { if (e.key === 'Enter' && looksLikeAddress) { e.preventDefault(); file(typed); } }}
            placeholder="Name or address"
            aria-label="A name on the Board, or the address of a journal to add"
            autoComplete="off"
            spellCheck={false}
          />
          {looksLikeAddress && (
            <button
              type="button"
              className="fr-go"
              onClick={() => file(typed)}
              disabled={filing}
              aria-label="Add this journal"
              title="Add"
            >
              <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </button>
          )}
        </label>
      </div>
      {namedNow.length > 0 && (
        <div className="ps-found ps-add-found">
          {namedNow.map(j => {
            const known = inBook.has(tidyJournal(j.address));
            return (
              <button
                key={j.address}
                type="button"
                className={'fr-live-one ps-found-one ps-add-one' + (known ? ' ps-add-one--known' : '')}
                onClick={() => { if (known) pressFace(j.address); else file(j.address); }}
                disabled={filing}
                aria-label={known ? `${j.name}, already in your book` : `Add ${j.name}`}
                title={j.name}
              >
                {faceOf(j.address, 20)}
                <span className="ps-add-mark" aria-hidden="true">{known ? '✓' : '+'}</span>
                <span className="fr-live-name">{j.name}</span>
              </button>
            );
          })}
        </div>
      )}
      {!looksLikeAddress && typedNow.length >= 2 && !stillNaming && namedNow.length === 0 && (
        <p className="ps-add-said">Nothing by that name.</p>
      )}
      {/* Not while the Board is closed (BOARD_OPEN, library/version.js). */}
      {DIRECTORY_URL && BOARD_OPEN && (
        <Link href="/directory" className="ps-add-board">
          Find people on the Board
          <ArrowRight size={11} weight="bold" aria-hidden="true" />
        </Link>
      )}
    </div>
  ) : null;

  // Your friends and its glyphs; what Add unrolls under them; Find's field;
  // then the wall of faces.
  const top = people ? (
    <div className="ps-top">
      {head}
      <div className={'ps-unroll' + (adding ? ' ps-unroll--open' : '')} inert={adding ? undefined : true}>
        <div className="ps-unroll-in">{addHere}</div>
      </div>
      {findHere}
      {nobodyFound && <p className="ps-said">Nobody by that name.</p>}
      {said && <p className="ps-said" role="status">{said}</p>}
      {scanning && <CodeScanner onRead={text => { setScanning(false); file(text); }} onClose={() => setScanning(false)} />}
      <InviteSheet open={inviting} onClose={() => setInviting(false)} />
      <WaveSheet person={wavingTo} onClose={() => setWavingTo(null)} />
    </div>
  ) : null;

  return (
    <div className="ps">
      <PullDown scroller={scroller} onPull={again} asking={'Asking your friends…'} mark={pullMark} />
      {top}
      {people && people.length === 0 && (
        <div className="arc-empty ps-empty">Nobody in your address book yet.</div>
      )}
      {wall}
    </div>
  );
}
