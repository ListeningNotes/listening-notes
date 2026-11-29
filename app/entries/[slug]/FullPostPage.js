// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// app/entries/[slug]/PostClient.js
// The interactive UI for a single entry page.
// This is a CLIENT component — it runs in the browser and handles all interactivity:
// corrections, the horizon bar, the track rows, the way to write to the keeper,
// and the live listening beacon.
// It receives the entry data from page.js which fetched it server-side.

'use client';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowSquareOut, Envelope, Fingerprint, Heart, Pause, Play, SketchLogo, VinylRecord } from '@phosphor-icons/react';
import Link from 'next/link';
import { fonts } from '../../../library/sitewide_visuals';
import { sizedAlbumArt, fetchAlbumArtUrl } from '../../../library/music_data_api';
import { parseHorizon, entryTracks, splitNotes, parseRating, flawless } from '../../../library/entry_formatter';
import { buildReferenceIndex, createReferenceLinker } from '../../../library/cross_references';
import SiteNav from '../../../components/main_components/SiteNav';
import { createPortal } from 'react-dom';
import { useLayerHeaderSlot, useFolder, useReturnToSheet } from '../../../components/main_components/LayerEntry';
import FolderFooter from '../../../components/main_components/FolderFooter';
import KeeperTools, { KeeperRow } from '../../../components/main_components/KeeperTools';
import EditingBar from '../../../components/main_components/EditingBar';
import { entryPlate } from '../../../components/main_components/EntryPlate';
import { GROUNDS, lookOf } from '../../../components/main_components/looks';
import { usePress, readFamilies } from '../../../hooks/usePress';
import { FRAMES, FRAME_ORDER } from '../../../components/main_components/SharePrinter';
import HorizonBar from '../../../components/main_components/Slug_Page/HorizonBar';
import TrackThread from '../../../components/main_components/Slug_Page/TrackThread';
import { MessageWayIn } from '../../../components/main_components/Slug_Page/MessageForm';
import MetadataLabel from '../../../components/main_components/Slug_Page/MetadataLabel';
import Chip from '../../../components/main_components/Slug_Page/Chip';
import SentBy, { creditOn, useTrail } from '../../../components/main_components/Slug_Page/SentBy';
import SenderTool from '../../../components/main_components/Slug_Page/SenderTool';
import SendSheet from '../../../components/main_components/SendSheet';
import { PromptSheet, useMonthPrompt, maySend } from '../../../components/main_components/MonthPrompt';
import PrintBar from '../../../components/main_components/Slug_Page/PrintBar';
import HorizonChart from '../../../components/main_components/HorizonChart';
import MiniCard from '../../../components/main_components/Slug_Page/MiniCard';
import MarqueeTitle from '../../../components/main_components/MarqueeTitle';
import { handedOver, cameReadingOn } from '../../../library/handoff';
import { tidyAddress } from '../../../library/return_address';
import { useBookplate, useVisiting } from '../../../components/main_components/Bookplate';
import { useTheme } from '../../../components/main_components/Lightswitch';
import CodeSlot from '../../../components/main_components/CodeSlot';
import StarRating from '../../../components/main_components/StarRating';
import StarPicker from '../../../components/session_components/StarRating';
import { editStamp } from '../../../library/entry_formatter';
import { useEntryEditor } from '../../../hooks/useEntryEditor';
import { useSnippet, toggleSnippet, useSnippetState, stopSnippet, useQuiet } from '../../../hooks/useSnippet';
import { SnippetLink } from '../../../components/main_components/Slug_Page/SnippetButton';
import { LineChooser, PinThisLine, usePinning } from '../../../components/main_components/Landing';

// ── Printing, 2026-09-13 ──────────────────────────────────────────────────
// The printer is a mode of this page, the way correcting is: press the
// printer glyph and the first screen becomes the flyer. Tap a line to leave
// it off (it fades where it stands, and comes back on a second tap); the
// marks go chips, then symbols, then gone; a sideways swipe turns the ground
// under the card — the record blurred across the screen, plain day, plain
// night. The paper on screen takes the size picked in the bar, fitted
// between the nav and the bar with the card scaled to fit inside it; Save
// or Send makes that size with the plate that mirrors this screen's own
// numbers (EntryPlate.js), through hooks/usePress.js. Choices are kept for
// the session, per browser.
const PRINT_STORE = 'ln-printing';
// A tool pressed on a post open on the wall, for the whole post to start.
const POST_ACTION = 'ln_post_action';
// Whichever look, a record's print is Animated, a video, or Still, the picture.
// `unlock` is what Animated is stored as, from when it had that name.
const EFFECTS = ['unlock', 'still'];
// A record's video: it opens in a second or so, then holds long enough to read.
const PRINT_SECONDS = 6;   // the card is settled by three seconds; 15 was tried for laying a song over it and was long (Miyel, 2026-11-07)
const PRINT_SIZES = ['story', 'portrait', 'square'];
const SIZE_SHAPES = { story: [112, 200], portrait: [150, 188], square: [170, 170] };
// Said under the bar each time the printer opens, until the first tap of
// that opening — nobody would know a line can be tapped off otherwise
// (Miyel, 2026-09-13; once-ever was too little).


// The pair of actions that close the entry out used to share a local style
// object; it's .ln-pill in styles/base.css now, so the same button reads the
// same way at the foot of every page on the site.

// The hero's thumbnail, sized here rather than inline because the element it
// sizes changes tag while a correction is open — a picture when there is
// nothing to do to it, a button when there is — and the two have to come out
// exactly the same size or the hero row moves when you press Edit.
const HERO_COVER = {
  width: '110px', height: '110px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0,
  boxShadow: 'var(--shadow-lift)', border: '1px solid var(--panel-border)',
};
// The same box while it is showing the code, 2026-09-12: a code the size of
// the thumbnail is too fine to point a phone at, so the box grows to the
// portrait's scale and the row makes room — the title moves over, the way
// content is allowed to on this site. Grown from the thumbnail rather than
// floated over the row, so the code visibly comes out of the cover.
const HERO_COVER_CODE = { ...HERO_COVER, width: '220px', height: '220px' };
const HERO_COVER_EASE = { transition: 'width 0.26s ease, height 0.26s ease' };

// A short mark for the art's address, stamped onto the code's address so a
// corrected cover asks for a fresh picture rather than the one the browser
// cached for the old one. Not a fingerprint of anything: any change is enough.
// Where the card opens: on its home, the album note and the overview (-1).
//
// Since 2026-11-19 always the home: the album note and the track list as an
// overview, and the songs flipped through from there (Miyel: "the album
// note needs to feel like a home and maybe tracklist shows then you go
// through it, like overview then flip through").
function opening() {
  return -1;
}

function artMark(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const COVER_LABELS = { toCode: 'Show the code for this entry', toPicture: 'Show the cover' };

// ── There is no pin here ────────────────────────────────────────────────────
// There was, for a week: a Pin chip in the row under the rating, on the
// argument that you pick a record where you *recognise* it rather than where
// you have to remember it. That argument was right and did not survive what it
// cost. pinned_entry_id is a settings column, so it belongs with the other
// settings fields behind the card's own pencil — and a control for it here is
// an admin button in the middle of somebody's reading, on a line otherwise
// made of facts about the record.
//
// So it is chosen from the card, through a search over the journal. From an
// entry there is now no "pin this one": you go to the card and look it up.
// More steps for the rarer action, which is the right way round.
// `layered` is true when this is drawn on the layer over the journal rather
// than as its own page. The only thing it changes is what the way out does:
// on the layer the journal is one step back through history and still holding
// its scroll position, and on its own page there is no history to go back to.
// `preview` draws an entry that does not exist yet — the session shows the
// listen in progress exactly as the page will print it. Nothing is fetched
// for it (there is no slug to fetch by), there is nobody to write to, and the
// footer's ways out are left off: the session is the way out.
// `folder` is the record's entries, oldest first, when it has more than one
// (2026-09-25): the entry is then a page of a folder, with its tabs at the
// foot of the screen and the rest a swipe away (useFolder, FolderFooter).
export default function FullPostPage({ entry, references = [], authed = false, layered = false, preview = false, folder = null, inline = false, toolsOnly = false, row = false }) {
  const router = useRouter();
  const turnTo = useFolder(preview ? null : folder, entry.slug);
  const inFolder = !preview && folder?.length > 1;
  // ── Correcting what is written ────────────────────────────────────────────
  // The fields are drawn where the writing is, not in a form somewhere else:
  // the album note becomes a textarea in the album note's place, and a track's
  // note becomes one under that track. Same argument as the card's editor —
  // a field for something you cannot see while you type into it is a field you
  // fill in blind.
  //
  // `layered` goes in because deleting has to leave by the door it came in
  // through: a sheet over the journal closes with back, and a push would hold
  // the sheet up with nothing in it. See the note in `remove`.
  const edit = useEntryEditor(entry, { layered });

  // ── Previews ──────────────────────────────────────────────────────────────
  // Thirty seconds of a track, from Apple, asked for by the reader's own
  // browser as the page opens (hooks/useSnippet.js). The column for the
  // buttons is held while Apple is being asked, so the rows do not jump right
  // when it answers; it goes again on a record where no track has a clip.
  const snippet = useSnippet(entry.album, entry.artist, entry.year, entryTracks(entry).length);
  const snippetGutter = !!entry.album && (!snippet.ready || snippet.any);

  // ── The cover ─────────────────────────────────────────────────────────────
  // Whether the address under the art is showing. The art is the button: press
  // it while a correction is open and it becomes the field for its own
  // address, which is the rule the whole editor follows — you press the thing
  // you are changing, and there is nowhere else to go and look for it.
  //
  // Closed again whenever the correction closes, so it is never found already
  // open by somebody who came back to fix a typo.
  const [coverOpen, setCoverOpen] = useState(false);
  const [finding, setFinding] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  useEffect(() => { if (!edit.editing) { setCoverOpen(false); setCoverNote(''); } }, [edit.editing]);

  // Asking Apple again, which is what a wrong cover almost always wants. The
  // art arrives from a search on album and artist, so a cover that is wrong is
  // nearly always a search that matched the wrong record — and by the time
  // somebody is in here the album and artist have usually just been corrected,
  // which is exactly what makes the second ask land where the first did not.
  async function findCover() {
    if (finding) return;
    setFinding(true);
    setCoverNote('');
    try {
      const found = await fetchAlbumArtUrl(edit.draft.album, edit.draft.artist, edit.draft.year);
      if (found) edit.set('album_art', found);
      else setCoverNote('Apple has nothing under that album and artist.');
    } finally {
      setFinding(false);
    }
  }

  // ── The cover as the code ─────────────────────────────────────────────────
  // Outside a correction the art is a CodeSlot — the square the card's
  // portrait turns in: press it and it becomes a scannable code for this
  // entry's address, the address goes on the clipboard, the pill says so.
  // Available to anyone: an address travels freely; only the contents
  // don't. On a home screen there is no address bar, so this is not hiding
  // the address, it is the only form the address takes.
  //
  // The picture is pressed on the server the first time it is asked for
  // (app/api/entries/[slug]/code) and never on entry save: most entries are
  // never tapped, and Apple's art cannot be read in a browser anyway. The
  // slot breathes the cover until it arrives.
  const { site_address, keeper_name, portrait_url } = useBookplate();
  const { theme } = useTheme();
  const host = tidyAddress(site_address);
  const entryUrl = host && entry.slug ? `https://${host}/entries/${entry.slug}` : '';
  const canTurnCover = Boolean(entryUrl && entry.album_art && !preview);
  const [coverCode, setCoverCode] = useState(false);
  // Whether the trail behind a sent record is open under the Sent by line —
  // see SentBy.js. Closed on arrival, and closed again on a swipe to the next
  // record, like the code.
  const [trailOpen, setTrailOpen] = useState(false);
  // And the trail itself, walked once here rather than once in each of the
  // two copies of the card — the phone's first screen and the desk's hero —
  // which would be the sender's journal, and every journal behind it, fetched
  // twice for one reading. Nothing is walked for the session's preview: the
  // record does not exist yet and there is nobody to ask.
  const trail = useTrail(preview ? null : entry);
  // On the layer a swipe brings the next record into this same component,
  // and a record arrives on its cover, not on the last one's code. The slot
  // itself is keyed on the slug below, so its own state starts over too.
  const [codeFor, setCodeFor] = useState(entry.slug);
  // The song open on the shelf (The post as one card, below), or none.
  const [songAt, setSongAt] = useState(() => opening(entry));
  if (codeFor !== entry.slug) {
    setCodeFor(entry.slug);
    setCoverCode(false);
    setTrailOpen(false);
    setSongAt(opening(entry));
  }
  // The dots are the page's ink, so the page asks for the file that matches
  // it. The art's mark rides along so a corrected cover is never a day stale.
  // A friend's entry read inside this journal (app/dashboard/people/[id]/
  // [slug], 2026-10-28) asks their journal for its code, which only it has.
  const elsewhere = useVisiting() && entryUrl ? `https://${host}` : '';
  const codeSrc = `${elsewhere}/api/entries/${encodeURIComponent(entry.slug)}/code?theme=${theme === 'dark' ? 'dark' : 'light'}`
    + `&v=${artMark(entry.album_art_source || entry.album_art || '')}`;
  const coverSlot = {
    address: entryUrl,
    codeSrc,
    turned: coverCode,
    onTurn: setCoverCode,
    backGlyph: <VinylRecord size={12} weight="bold" />,
    labels: COVER_LABELS,
  };

  // What the page draws. album_art holds the master, which is up to 3000px
  // square, and the largest this is ever printed is 110 — so the draft is
  // sized on the way to the screen for the same reason the served copy is.
  const coverSrc = edit.editing
    ? (edit.draft.album_art ? sizedAlbumArt(edit.draft.album_art, 900) : '')
    : entry.album_art;

  // ── No colour, 2026-11-16 ───────────────────────────────────────────
  // The record's colour washed down from the top of the post (2026-11-12)
  // came off on Miyel's word: "lets remove the color bleed from the album
  // post i just dont think i need it now." The beacon keeps its own.

  const coverField = edit.editing && coverOpen && (
    <div className="ln-cover-swap">
      <input
        className="ln-field ln-cover-url"
        value={edit.draft.album_art}
        onChange={e => edit.set('album_art', e.target.value)}
        placeholder="Image address"
        aria-label="Album art address"
        spellCheck={false}
      />
      <span className="ln-flags-row">
        <button type="button" className="ln-flag" onClick={findCover} disabled={finding}>
          {finding ? 'Looking' : 'Find it again'}
        </button>
        {edit.draft.album_art && (
          <button type="button" className="ln-flag" onClick={() => edit.set('album_art', '')}>Clear</button>
        )}
        <button type="button" className="ln-flag" onClick={() => setCoverOpen(false)}>Done</button>
      </span>
      {coverNote && <p className="ln-cover-note">{coverNote}</p>}
    </div>
  );

  // ── Which shelf it came off, and why it is not asked here ────────────────
  // The Library / Submission buttons left this form on 2026-09-17. They asked
  // a question the credit already answers: naming a sender has always forced
  // Submission, and an entry is a submission exactly when somebody sent it.
  // Two controls for one fact meant the two could disagree — and the shelf is
  // barely a fact a reader ever sees. **An entry never prints "Library" at
  // all**; the only shelf word on an entry is Submission, and only where no
  // credit line is naming the sender instead. The answer moved to where the
  // question is asked, in SenderTool, which sets the shelf from the name.
  //
  // The other legacy field on the old /dashboard/entries form was
  // `relationship` — First Listen, Revisit, Study. It is not here and does not
  // come back: DECISIONS retired it, every value having dissolved into
  // something that says it better (a revisit is the listen number, a
  // submission is `received_from`, formative is a flag). Old rows keep their
  // values as legacy data.

  // ── Who sent it ───────────────────────────────────────────────────────────
  // Sent by left this form on 2026-09-16 and is its own tool on the ···
  // (components/main_components/Slug_Page/SenderTool.js). It was a field
  // among fifteen, which filed the one thing on an entry that is about
  // somebody else under fixing your own typos — and it meant the page had to
  // become a form to answer a question with one answer. Everything that was
  // written here about *how* it works moved with it, including why the book
  // is faces and why typing does not unlink.

  // Only the way in. Save and Cancel used to sit here too, and then again in
  // the bar at the foot of the page — the same pair twice on one screen, and
  // the one that matters is the one that follows you down to the note you are
  // actually fixing. This is what opens a correction; the bar is what closes
  // it.
  //
  // It used to be a pill in the chip row under the rating, beside Favorite and
  // Masterpiece — which put an admin control in the middle of the reading, on
  // a line otherwise made of facts about the record. It is a glyph in the
  // header now, top left, where the card keeps its own pencil. Drawn only for
  // the owner, and drawn on the server: a visitor's copy of this page does not
  // contain it.
  //
  // The printer is a mode of this page (see PRINT_STORE at the top). It was
  // a route for a day, and on a phone the entry is itself a sheet over the
  // journal: the two shared the one layer slot, so the printer replaced the
  // entry underneath and closing it rebuilt the entry with the journal
  // flashing through. Then it was a sheet of its own over the entry, which
  // was the wrong shape for the front door. Now it is this page.
  useReturnToSheet(`/entries/${entry.slug}`);
  const [printing, setPrinting] = useState(false);
  const printSwipe = useRef(null);
  const [printChoices, setPrintChoices] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(PRINT_STORE) || '{}') || {}; } catch { return {}; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(PRINT_STORE, JSON.stringify(printChoices)); } catch { /* private mode */ }
  }, [printChoices]);
  const size = PRINT_SIZES.includes(printChoices.size) ? printChoices.size : 'story';
  const keeperName = (keeper_name || '').trim();
  // A look that could not be drawn, said under the print (EntryPlate.js).
  const [printFailed, setPrintFailed] = useState(null);
  const plate = useMemo(() => entryPlate({ entry, keeper: keeperName, face: portrait_url, onFail: setPrintFailed }), [entry, keeperName, portrait_url]);
  const effect = EFFECTS.includes(printChoices.effect) ? printChoices.effect : 'still';
  // Which look (looks/).
  const ground = lookOf(printChoices.ground).key;
  // Every look has both: Animated, a video, or Still, the picture.
  const isMoving = effect !== 'still';
  const printFonts = useMemo(() => ({ sans: '.ln-screen-one-title', mono: '.ln-screen-one-artist' }), []);
  // The print is a scene on a canvas: the same scene here, and run on its own
  // clock for the video on Save. The card under it stays in the page, unseen,
  // for the faces the canvas reads off it.
  const [printArt, setPrintArt] = useState(null);
  useEffect(() => {
    if (!printing) return undefined;
    let live = true;
    plate.load({ ground }).then(a => { if (live) setPrintArt({ ...a, ground }); });
    return () => { live = false; };
  }, [printing, plate, ground]);
  // The picture for this look, once it has come: until then the last look stays
  // on the canvas rather than this one being drawn with the last one's mark.
  const artHere = printArt?.ground === ground ? printArt : null;
  const motion = useCallback(() => {
    if (!isMoving || !artHere) return null;
    const made = plate.scene(FRAMES[size], { art: artHere, families: readFamilies(printFonts), ground });
    return { width: FRAMES[size].w, height: FRAMES[size].h, seconds: PRINT_SECONDS, frame: (ctx, dt) => { made.step(dt); made.paint(ctx); } };
  }, [isMoving, artHere, plate, printFonts, size, ground]);
  const press = usePress({
    plate, shown: null, ground, isDark: false, link: entryUrl,
    fonts: printFonts, motion,
  });
  const liveCanvas = useRef(null);
  useEffect(() => {
    const canvas = liveCanvas.current;
    if (!printing || !canvas || !artHere) return undefined;
    setPrintFailed(null);
    canvas.width = FRAMES[size].w;
    canvas.height = FRAMES[size].h;
    const ctx = canvas.getContext('2d');
    const made = plate.scene(FRAMES[size], { art: artHere, families: readFamilies(printFonts), ground, still: !isMoving });
    made.paint(ctx);
    if (!isMoving) return undefined;
    let raf, last = null;
    const tick = now => {
      if (last !== null) made.step(Math.min(0.05, (now - last) / 1000));
      last = now;
      made.paint(ctx);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [printing, isMoving, artHere, plate, printFonts, size, ground]);
  // Stamped on <html> so the sheet's own furniture can stand down (entry.css
  // reaches the carets from the root). The grounds' colours are NOT stamped
  // there: a day or night paper must not turn the site's own theme — only
  // the card and its bar (Miyel, 2026-09-13), which carry their own mark.
  useEffect(() => {
    const root = document.documentElement;
    if (printing) root.dataset.printing = '1'; else delete root.dataset.printing;
    return () => { delete root.dataset.printing; };
  }, [printing]);
  const finishPrinting = useCallback(() => { setPrinting(false); press.dismissPicture(); }, [press]);
  // Escape leaves the mode, and is stopped before the sheet under it hears
  // it and closes the entry too.
  useEffect(() => {
    if (!printing) return undefined;
    const onKey = event => { if (event.key === 'Escape') { event.stopPropagation(); finishPrinting(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [printing, finishPrinting]);
  // Which of the two new tools is open. Separate flags rather than one mode:
  // they are different shapes — one unfolds in the page, one rises over it —
  // and nothing sensible happens if both are true at once anyway.
  const [sendering, setSendering] = useState(false);
  const [sending, setSending] = useState(false);
  // The month's prompt, while one is open (MonthPrompt.js).
  const [prompt, tellPrompt] = useMonthPrompt(authed);
  const [submitting, setSubmitting] = useState(false);
  // Where a panel of this entry's own hangs its footer bar. It has to be
  // *inside the layer*: z-index is per stacking context, the layer is fixed at
  // 200 and the bar is 140, so a bar rendered into the body competes with the
  // layer and loses — it draws underneath and is simply not there (found
  // 2026-09-17, after portalling it to document.body seemed to work on a page
  // with no layer over it). Rendered here it is a sibling of .ln-screens, the
  // same place the correction's bar is, where 140 means "above this layer's
  // own content" and the fixed position still resolves against the window
  // because nothing between here and the root is transformed while a panel is
  // open.
  const [barSlot, setBarSlot] = useState(null);
  // Which track is up on its own screen, or null. The index rather than the
  // row, so the dial always reads the live draft rather than a copy taken when
  // it opened — a rating set in the dial has to be the same one the row shows
  // behind it.
  const [dialTrack, setDialTrack] = useState(null);

  // ── Another listen of the same record ────────────────────────────────────
  // An album has many listens and they are numbered from the entries that
  // exist, never chosen; entries are never overwritten and a relisten is a new
  // one (DECISIONS). So this does not touch what is on screen — it puts the
  // record on the desk and opens a listen, which is exactly what the inbox
  // does when a send is picked up, through the same key.
  //
  // What it deliberately does not carry: the type and the credit. Where a
  // record is from is decided by how the listen started, and this one started
  // in the library — nobody sent it to you a second time. The art, the year,
  // the genre and the collection id do come, because they are facts about the
  // record and re-finding them would be asking Apple for what is already here.
  const revisit = () => {
    try {
      localStorage.setItem('ln_pending_session', JSON.stringify({
        album: entry.album,
        artist: entry.artist || '',
        year: entry.year || '',
        artUrl: entry.album_art || '',
        collectionId: entry.collection_id || null,
        genre: entry.genre || '',
      }));
    } catch { /* a private window still gets the picker, one tap further on */ }
    router.push('/session');
  };

  // ── The tools, on the wall, 2026-11-28 ──────────────────────────────────
  // Open on the wall (inline) the ··· is the post's own. What it can do
  // there it does — another listen, delete; what needs the whole post (a
  // correction, the printer, a credit, a send, the month's prompt) opens it
  // and starts that there, the press handed over in this tab's storage.
  const fullPost = useRef(null);
  const goFull = action => {
    try { sessionStorage.setItem(POST_ACTION, JSON.stringify({ slug: entry.slug, action })); } catch { /* it still opens */ }
    fullPost.current?.click();
  };
  useEffect(() => {
    if (inline || preview) return undefined;
    let asked = null;
    try { asked = JSON.parse(sessionStorage.getItem(POST_ACTION) || 'null'); } catch { /* nothing asked */ }
    if (!asked || asked.slug !== entry.slug) return undefined;
    // Spent only once it has been done, so a mount that is undone before
    // the beat is up leaves it for the one that stays.
    const go = setTimeout(() => {
      try { sessionStorage.removeItem(POST_ACTION); } catch { /* done anyway */ }
      if (asked.action === 'edit') edit.begin();
      else if (asked.action === 'print') setPrinting(true);
      else if (asked.action === 'sender') setSendering(window.matchMedia('(max-width: 768px)').matches ? 'phone' : 'desk');
      else if (asked.action === 'send') setSending(true);
      else if (asked.action === 'submit') setSubmitting(true);
    }, 450);
    return () => clearTimeout(go);
  // Once, as the post opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // In the top row (row: AlbumTile's OpenPost, 2026-11-28) the same presses
  // are doors along the row rather than a ··· drawer (KeeperRow).
  const Tools = row ? KeeperRow : KeeperTools;
  const keeperTools = authed && !edit.editing && !printing && (
    <Tools
      onEdit={inline ? () => goFull('edit') : edit.begin}
      slug={entry.slug}
      onPrint={inline ? () => goFull('print') : () => setPrinting(true)}
      /* Sent by unfolds where its answer prints, in the slot under the chips,
         rather than turning the whole page into a form for one field. */
      // Which of the two slots is on screen, decided once, at the press. The
      // line is drawn twice — under the chips on a phone, in the hero's column
      // on a wide window — and one of them is hidden. The tool must open in
      // only the one you can see: two copies each put their own Save in the
      // shared bar, the hidden copy's landed on top, and it saved nobody over
      // the name you had just picked. Miyel, 2026-09-22, crediting a record to
      // a tester: "when I click and click save it just doesn't stick."
      onSender={inline ? () => goFull('sender') : () => setSendering(window.matchMedia('(max-width: 768px)').matches ? 'phone' : 'desk')}
      /* And Send opens the same sheet a row in the address book opens, with
         this record already in it — the two ways in differ only in which
         half is answered before the sheet arrives. */
      onSend={inline ? () => goFull('send') : () => setSending(true)}
      /* And this record for the month's prompt, while one is open and
         nothing has been sent for it. */
      onSubmit={maySend(prompt, entry.slug) ? (inline ? () => goFull('submit') : () => setSubmitting(true)) : null}
      /* And another listen of the same record, which is a new entry and never
         an edit of this one. */
      onRelisten={revisit}
      /* Straight to it, because the tool does the asking itself now: the
         first press turns Delete into "Sure?" and the second one deletes
         (KeeperTools). It used to run `edit.begin(); edit.ask()` — open a
         correction with the warning waiting at the foot of it — so pressing
         Delete put you in edit mode on a page-long form with the thing you
         asked for below the fold. Miyel, 2026-09-18: "delete button on an
         entry post just takes you to edit." */
      onDelete={edit.remove}
    />
  );

  // ── The fields at the head of the entry ───────────────────────────────────
  // Album, artist, year, genre, the score and the three flags. They print in
  // two places — the phone's first screen and the desktop hero — so like the
  // pin they are written once here and mounted in both, rather than kept as
  // two copies to drift apart.
  const titleField = (
    <input
      className="ln-field ln-field--title"
      value={edit.draft.album}
      onChange={e => edit.set('album', e.target.value)}
      placeholder="Album"
      aria-label="Album"
    />
  );

  const bylineField = (
    <span className="ln-byline-fields">
      <input
        className="ln-field"
        value={edit.draft.artist}
        onChange={e => edit.set('artist', e.target.value)}
        placeholder="Artist"
        aria-label="Artist"
      />
      <input
        className="ln-field ln-field--year"
        value={edit.draft.year}
        onChange={e => edit.set('year', e.target.value)}
        placeholder="Year"
        inputMode="numeric"
        aria-label="Year"
      />
    </span>
  );

  const flagFields = (
    <span className="ln-flags">
      {/* One thing per line rather than five wrapping into each other: the
          score, then the genre, then the flags. A row that reflows as you
          widen a genre is a row you cannot aim at. */}
      <span className="ln-flags-row">
        <StarPicker
          value={parseRating(edit.draft.rating) || 0}
          onChange={v => edit.set('rating', String(v))}
          size={22}
        />
      </span>
      <input
        className="ln-field ln-field--genre"
        value={edit.draft.genre}
        onChange={e => edit.set('genre', e.target.value)}
        placeholder="Genre"
        aria-label="Genre"
      />
      {/* The flags wear their own marks here, 2026-09-17. They were three
          identical word-pills, which is the one shape this row should not be:
          the marks are the site's vocabulary — Heart in --fav, SketchLogo in
          --mp, Fingerprint in --formative, restated wherever a record is drawn
          — and a keeper setting a flag was the only place on the site that did
          not show the thing being set. The word stays beside the mark, because
          this is the surface where you are choosing rather than reading, and
          DECISIONS' "marks, not words" is about the strip where an album title
          needs the room. */}
      <span className="ln-flags-row">
      {[
        { key: 'favorite', label: 'Favorite', Icon: Heart, weight: 'fill', tone: 'fav' },
        { key: 'formative', label: 'Formative', Icon: Fingerprint, weight: 'bold', tone: 'formative' },
      ].map(flag => (
        <button
          key={flag.key}
          type="button"
          className={`ln-flag ln-flag--mark ln-flag--${flag.tone}` + (edit.draft[flag.key] ? ' ln-flag--on' : '')}
          onClick={() => edit.set(flag.key, !edit.draft[flag.key])}
          aria-pressed={!!edit.draft[flag.key]}
        >
          <flag.Icon size={13} weight={flag.weight} aria-hidden="true" />
          <span>{flag.label}</span>
        </button>
      ))}
      {/* Masterpiece is not pressed, and it is not there at all until it is
          true (Miyel, 2026-09-17). It is what the tracklist says: every track
          rated, every rating five. Shown greyed it read as a control somebody
          had disabled — a thing you would press if only you could — where the
          truth is that it is not a control and never was. Arriving is the
          whole gesture: a fact about your ratings rather than a judgement you
          award yourself, and the same way it behaves in a session.

          It moves while you correct, which is the point: take one track from
          five to four and it goes, here, before you save. */}
      {flawless(edit.draft.tracks) && (
        <span
          className="ln-flag ln-flag--mark ln-flag--mp ln-flag--said ln-flag--on"
          title="Every track is five stars"
        >
          <SketchLogo size={13} weight="fill" aria-hidden="true" />
          <span>Masterpiece</span>
        </span>
      )}
      </span>
    </span>
  );

  // Screen one is a full viewport of album art and metadata; scrolling off it
  // is what swaps the phone header over to screen two's look — the dot nav
  // goes away and the album's own blurred art takes over the band behind the
  // logo. Same 24px trigger the sitewide nav uses, so the two move together.
  // On phones the container scrolls, not the document, so window.scrollY stays
  // at 0 the whole time and can't be what drives this. Watch both: .ln-screens
  // is the scroller on a phone, the window is the scroller on desktop.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const screens = document.querySelector('.ln-screens');
    const read = () => setScrolled(Math.max(screens ? screens.scrollTop : 0, window.scrollY) > 24);
    read();
    window.addEventListener('scroll', read, { passive: true });
    if (screens) screens.addEventListener('scroll', read, { passive: true });
    return () => {
      window.removeEventListener('scroll', read);
      if (screens) screens.removeEventListener('scroll', read);
    };
  }, []);

  const { albumNotes } = splitNotes(entry.notes);
  // Where a pinned line may be lifted from (Landing.js, PinThisLine): the
  // keeper's own album note, on a record, while it is being read.
  const pinFrom = authed && !preview ? entry.slug : undefined;
  // Opened from "Choose an album" (HomeNav, pinning): the note as sentences to
  // tap, and pinning closes the album back onto the landing.
  const choosing = usePinning() && Boolean(pinFrom);
  const parsedTracks = entryTracks(entry);
  // What a pin may be lifted from, for the chooser: the album note, then each
  // song's note under its name (Landing.js, LineChooser).
  const pinnable = [
    { label: null, text: albumNotes },
    ...parsedTracks.filter(t => (t.note || '').trim()).map(t => ({ label: [t.num, t.name].filter(Boolean).join('. '), text: t.note })),
  ];
  const horizonBars = parseHorizon(entry.horizon);
  const printGlyph = (w, h) => <svg width="23" height="23" viewBox="0 0 256 256" aria-hidden="true"><rect x={(256 - w) / 2} y={(256 - h) / 2} width={w} height={h} rx="14" fill="none" stroke="currentColor" strokeWidth="16" /></svg>;
  // A sideways swipe on the print turns to the next ground, like a story's filters.
  const swipePrint = x => {
    const from = printSwipe.current;
    printSwipe.current = null;
    if (from === null || Math.abs(x - from) < 40) return;
    const at = GROUNDS.findIndex(g => g.key === ground);
    choosePrint({ ground: GROUNDS[(at + (x < from ? 1 : -1) + GROUNDS.length) % GROUNDS.length].key });
  };
  const choosePrint = change => { if (!press.saving) setPrintChoices(c => ({ ...c, ...change })); };
  const printIcon = { size: 23, 'aria-hidden': true };
  const printSections = [
    { key: 'card', label: 'Card', groups: [
      GROUNDS.map(g => ({ key: g.key, label: g.label, icon: <g.Icon {...printIcon} />, on: ground === g.key, press: () => choosePrint({ ground: g.key }) })),
      PRINT_SIZES.map(key => ({ key, label: FRAMES[key].label, icon: printGlyph(...SIZE_SHAPES[key]), on: size === key, press: () => choosePrint({ size: key }) })),
      [
        { key: 'unlock', label: 'Animated', icon: <Play {...printIcon} /> },
        { key: 'still', label: 'Still', icon: <Pause {...printIcon} /> },
      ].map(c => ({ ...c, on: effect === c.key, press: () => choosePrint({ effect: c.key }) })),
    ] },
  ];
  // ── What was said, against what is on the record ────────────────────────
  // An entry carries its whole tracklist from 2026-09-18, including the songs
  // nothing was written about — the record's own contents, which nothing else
  // holds. So the page has to draw the difference rather than the list.
  //
  // Reading, a row with no stars, no note and no heart is a row saying
  // nothing, and sixteen of them under a heading called Track Notes is a
  // wall of titles pretending to be writing. They are skipped.
  //
  // Correcting, they are exactly what you came for: Miyel opened a
  // correction on a record she had logged bare and found the bottom screen
  // "just fully blank". The whole list is there, the empty ones waiting to be
  // filled — her "ghost tracks".
  //
  // Counted rather than filtered, on purpose: the index into parsedTracks is
  // the track's identity everywhere on this page — its note, its link, its
  // bar — so a filtered copy would renumber every song after the first
  // unwritten one.
  const said = t => t.stars > 0 || (t.note || '').trim() || t.favorite;
  const saidTracks = parsedTracks.filter(said).length;
  // What the heading says is there, 2026-09-24 (the track-notes brief): the
  // notes when anything was written, and how much was rated when nothing was
  // — "2 notes", "5 of 5 rated". Never a count of what is missing. Numbers
  // stay numbers, not words (Miyel, the same day: cleaner).
  const notedTracks = parsedTracks.filter(t => (t.note || '').trim()).length;
  const ratedTracks = parsedTracks.filter(t => t.stars > 0).length;
  const tracksHold = notedTracks > 0 ? (notedTracks === 1 ? '1 note' : `${notedTracks} notes`)
    : ratedTracks > 0 ? `${ratedTracks} of ${parsedTracks.length} rated`
    : null;

  // The index only changes when the archive does; the linker is rebuilt every
  // render on purpose. It carries the "first mention on this page" tally, so
  // reusing one across renders would spend every link on the first pass and
  // leave the prose bare on the second.
  //
  // Linking happens here rather than inside TrackThread for the same reason:
  // the album notes and every track note are one page sharing one tally, and
  // that only holds if they're linked in a known order by whoever owns it.
  const referenceIndex = useMemo(() => buildReferenceIndex(references), [references]);
  const link = createReferenceLinker(referenceIndex, { selfSlug: entry.slug, selfArtist: entry.artist });
  const linkedAlbumNotes = link(albumNotes, 'album');
  const linkedTrackNotes = parsedTracks.map((t, i) => link(t.note, 'track' + i));

  // ── The post as one card, 2026-11-18 ──────────────────────────────────
  // Miyel: "one continuous card (white card)… that card holds everything,
  // the art, the text and the horizons", and the track list gives way to
  // the songs one at a time: "going through the album feels like going
  // through the album irl and reading what the person said… it makes more
  // sense than a tracklist." A phone's, while reading; a correction and the
  // printer keep the two screens. The cover sits beside its facts (her
  // pick over a big one). A dot under a bar is a song with words, so
  // nobody pages through ten to find three; the bar of the song playing
  // fills as the preview runs — the horizon is the player.
  const carded = !edit.editing && !printing;
  const song = songAt >= 0 ? parsedTracks[Math.min(songAt, parsedTracks.length - 1)] : null;
  const songKey = `${entry.slug}:${songAt}`;
  const songNow = useSnippetState(songKey);
  const songPlay = song ? snippet.playFor(song.num, song.name) : null;
  const songOn = songNow.playing || songNow.waiting;
  // ── A shelf, 2026-11-19 ───────────────────────────────────────────────
  // Miyel: "it should just feel like a shelf opening. Like I can just read
  // that note … and hear the song when I open it. And then I close it back
  // up when I want to." A song pressed opens in place, under its row, and
  // plays; pressed again it closes and stops; another pressed is that one.
  // In order or anywhere, and never a page of its own — the horizon and the
  // flip through went with this.
  // Music only while a song is open, and never after the post is put away
  // (Miyel, 2026-11-19: "music should stop when you leave post, anytime a
  // box isn't open").
  useEffect(() => {
    if (carded && songAt < 0) stopSnippet(`${entry.slug}:`);
  }, [carded, songAt, entry.slug]);
  useEffect(() => () => stopSnippet(`${entry.slug}:`), [entry.slug]);
  // ── The song opened comes to the middle, in one movement ────────────────
  // Miyel, 2026-11-19: "the open song should always be like centered", and
  // then, of a glide that guessed and a second that corrected: "it should
  // just open exactly to not bounce." So it is measured after the press has
  // been drawn, when the rows already wear their new sizes and only the two
  // notes are still to move — the one opening from nothing to its full
  // height, the one closing from its full height to nothing — and both of
  // those heights are known. The scroll is then run by hand on the shelf's
  // own clock and curve, so the page and the song arrive together, and
  // nearest the end it stops where the end is.
  const glide = useRef(null);
  useLayoutEffect(() => {
    const row = glide.current;
    glide.current = null;
    const li = row?.closest('li');
    const scroller = row?.closest('.ln-screens');
    if (!li || !scroller || songAt < 0) return undefined;
    const list = li.parentElement;
    const opening = li.querySelector('.ln-card-shelf-body');
    const grows = opening?.firstElementChild?.scrollHeight || 0;
    let folds = 0;
    let foldsAbove = 0;
    for (const other of list.children) {
      if (other === li) continue;
      const body = other.querySelector('.ln-card-shelf-body');
      const h = body ? body.getBoundingClientRect().height : 0;
      if (!h) continue;
      folds += h;
      if (other.compareDocumentPosition(li) & Node.DOCUMENT_POSITION_FOLLOWING) foldsAbove += h;
    }
    const room = scroller.getBoundingClientRect();
    const box = li.getBoundingClientRect();
    const now = opening ? opening.getBoundingClientRect().height : 0;
    const top = box.top - room.top + scroller.scrollTop - foldsAbove;
    const height = box.height - now + grows;
    const most = scroller.scrollHeight - scroller.clientHeight - folds + (grows - now);
    const to = Math.max(0, Math.min(most, top + height / 2 - scroller.clientHeight / 2));
    // Steered by where the row is on screen, frame by frame, rather than by
    // the scroll's own number: the notes folding above it move it as well,
    // and a scroll that ignored them went past and came back.
    const startsAt = box.top - room.top;
    const endsAt = top - to;
    if (Math.abs(endsAt - startsAt) < 2) return undefined;
    // The shelf's curve, cubic-bezier(0.2, 0.8, 0.3, 1), near enough.
    const ease = x => 1 - Math.pow(1 - x, 3.2);
    const start = performance.now();
    let frame = 0;
    const step = t => {
      const k = Math.min(1, (t - start) / 300);
      const at = startsAt + (endsAt - startsAt) * ease(k);
      const rowTop = li.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      scroller.scrollTop += rowTop - at;
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [songAt]);
  const quiet = useQuiet();
  const openSong = (i, row) => {
    const t = parsedTracks[i];
    if (!t) return;
    // Where it was pressed, for the glide below.
    glide.current = i !== songAt ? row : null;
    if (i === songAt) {
      setSongAt(-1);
      if (songOn && songPlay) toggleSnippet(songKey, songPlay);
      return;
    }
    // A song opened plays (Miyel, 2026-11-19: "it had better charm, and I
    // think it had better flow to just be autoplay") — unless the sound
    // beside the moon is off, when it opens quietly and its play button
    // waits. Whatever was playing stops either way.
    stopSnippet(`${entry.slug}:`);
    setSongAt(i);
    const play = quiet ? null : snippet.playFor(t.num, t.name);
    if (play) toggleSnippet(`${entry.slug}:${i}`, play);
  };

  // ── When there is nothing under the fold ────────────────────────────────
  // A listen can be a cover, a score and nothing else since 2026-09-18, and
  // Miyel logged one and found what it does: "it scrolls down to a header
  // with nothing. I don't even think there should be an option to scroll down
  // on those entries. Maybe it just shakes on the screen to let people know
  // there's no notes."
  //
  // Every section on screen two hides itself when it is empty, which was the
  // right instinct one section at a time and adds up to a screen that is
  // nothing but its own sticky header. So the screen itself goes, and the
  // caret that pointed at it stays and wobbles — an answer rather than a
  // journey to an empty room. Shown rather than removed, because a control
  // that vanishes on some records and not others is a control nobody trusts.
  //
  // Never while a correction is open: the note field lives down there, and an
  // entry with no note is exactly the one somebody would open a correction to
  // write one on.
  const nothingBelow = !edit.editing
    && !albumNotes
    && saidTracks === 0
    && horizonBars.length === 0;
  // The wobble. Held for as long as it plays and no longer.
  const [wobble, setWobble] = useState(false);


  // ── Writing to the keeper, 2026-09-29 ───────────────────────────────────
  // Nobody's words are drawn on an entry but its keeper's: the threads that
  // stood under the notes are gone, and what somebody has to say about an
  // entry goes to the keeper as a message (the messages brief; the comments
  // that were here arrived in the inbox, migration 027). The one way in is
  // under the album note — or at the foot of the tracks, on an entry with
  // no album note — and it is left out for the keeper on their own journal,
  // for the session's preview, and while a correction is open.
  const wayIn = !preview && !authed && !edit.editing
    ? <MessageWayIn slug={entry.slug} keeper={keeperName} />
    : null;

  // Smooth scroll to a track section when clicking a horizon bar
  function handleBarClick(i) {
    const el = document.getElementById('track-' + i);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  // The largest size at which the title still lands inside two rows, rather
  // than a set of fixed steps — stepping meant a 30-character title dropped to
  // the same size as a 56-character one and looked shrunken for no reason.
  // The 300 is measured, not derived: at this display face two rows hold about
  // 300/length in vw before the clamp starts eating the end of the name.
  // Anything up to ~35 characters hits the 2.1rem ceiling and never shrinks,
  // so only genuinely long titles give up any size, and only as much as they
  // have to.
  const titleLength = (entry.album || '').length || 1;
  const titleSize = `clamp(1.25rem, ${(300 / titleLength).toFixed(2)}vw, 2.1rem)`;
  // The layer's header slot, if this is drawn on one. The band behind the
  // nav row is styled off .ln-entry / .ln-entry--scrolled, which the row is
  // no longer inside, so the slot is given the same two classes.
  const headerSlot = useLayerHeaderSlot();
  // The Listen bar stands down while a post is open over the journal on a
  // phone, and comes back when it is put away (Miyel, 2026-11-19: "start a
  // listen has to leave though it blocks the screen"). Said on the page's
  // root because the bar is not inside the post (entry.css).
  useEffect(() => {
    if (!headerSlot || !carded) return undefined;
    document.documentElement.setAttribute('data-post-open', '');
    return () => document.documentElement.removeAttribute('data-post-open');
  }, [headerSlot, carded]);
  // Whether the header is standing in for the record — see the collapse
  // further down, which is what turns it on.
  const [crowning, setCrowning] = useState(false);
  // How many times the collapse has had to wait for the header to be put on
  // the page. Counted so that asking again re-runs it — see the collapse.
  const [slotWaits, setSlotWaits] = useState(0);
  // ── Did this record arrive already reading, 2026-09-20 ──────────────────
  // Asked once, in the first render, and never again. It was asked in the
  // layout effect off the sheet's class, and that is a race: the class says
  // `swiped` only once the layer itself has remounted for the new address,
  // which on a real phone is a few hundred milliseconds after the record has
  // drawn. For that window the record did not know it had arrived at the
  // notes, so it stood its header down and the journal's mark came back at
  // full strength over the card — Miyel, twice: "the mini LN loads over the
  // mini card on swipe."
  //
  // Read here, the answer is true before the first frame and cannot change.
  // LayerWaiting has already looked without spending it.
  const [arrivesReading] = useState(cameReadingOn);
  // ── The mark is not drawn at all until it could be right ────────────────
  // Fading it was two evenings of the same bug wearing different clothes: a
  // number on the document, a number on the element, a class on the slot —
  // and every one of them had a window where the row had been drawn and the
  // number had not been said yet, so the journal's mark stood at full
  // strength over the record's own card.
  //
  // A record that arrives already reading does not draw the mark at all. Once
  // its collapse has measured itself, there is a true answer for every frame
  // and the fade takes over. Nothing to race.
  const [ledeDrawn, setLedeDrawn] = useState(!arrivesReading);
  // The mark's strength, said before this record's first frame and said
  // either way. Every later moment is a race with something: the record that
  // is leaving, and the collapse, which cannot speak until it has measured
  // and on a sheet still arriving has not. Between those two the row had the
  // journal's mark at full strength over the record's own card.
  //
  // In a layout effect and not in the initializer above: a state initializer
  // is called twice in development, so anything it touches outside itself is
  // done twice with two different answers.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty('--ln-turn', arrivesReading ? '1' : '0');
  }, [arrivesReading, entry.slug]);
  useEffect(() => {
    if (!headerSlot) return;
    headerSlot.setAttribute('class', 'lay-header ln-entry'
      + (scrolled ? ' ln-entry--scrolled' : '')
      + (crowning ? ' ln-entry--crowning' : '')
      // A post read as one card wants no row of its own over it on a phone.
      + (carded ? ' ln-entry--carded' : ''));
  }, [headerSlot, scrolled, crowning, carded]);
  // Whether the first screen was already on the layer before this rendered —
  // drawn by LayerWaiting from what the wall handed over. Read once, on the
  // first render, because the handoff is about the moment of arrival.
  const [alreadyShown] = useState(() => layered && Boolean(handedOver(entry.slug)));

  // Says "Posted" because the artist line right above it already carries the
  // album's own year — a second bare date there would just read as a second
  // release year.
  const postedOn = new Date(entry.posted_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  // A stamp sits next to the thing that changed, never at the top of the page.
  // One date on a post says only that something moved; a date under a track's
  // note says what — and an entry carrying five of them looks different from
  // one carrying a single typo fix, which is the difference that keeps this
  // from being a quiet rewrite tool.
  //
  // Short, because it prints inline under prose rather than as a field.
  const editedOn = entry.edited_at ? editStamp(entry.edited_at) : null;

  // A textarea that grows instead of scrolling, so a note is written at the
  // length it will be read at. Runs on mount as well as on every keystroke, or
  // a note already six lines long opens showing one.
  const grow = event => {
    const el = event.currentTarget;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };
  const growOnMount = el => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  const allTracksFive = parsedTracks.length > 0 && parsedTracks.every(t => t.stars === 5);
  const isMasterpiece = allTracksFive || entry.rating === 'Masterpiece';
  // Everything here is the library. A submission is a note about where a
  // record came from, so it's worth adding when true and worth nothing when
  // false — "Library" on every other entry was labelling the default.
  // Where this listen sits in the record's history. Listen 1 says so in words
  // rather than as a number — "First listen" is what anyone would call it, and
  // "1 of 1" is a fact about a database. Later listens carry the count, since
  // the interesting part of a fourth listen is that there were three before it.
  //
  // Nothing shows on an album played once: "First listen · 1 of 1" is noise on
  // an entry that has no sequence to be part of.
  //
  // And nothing shows on the page itself any more, 2026-09-25: a record played
  // more than once is a folder, and its tabs already say Listen 1, Listen 2
  // at the foot of the screen (FolderFooter). Miyel: "it's implied by the
  // footer now." The chip is kept for the print, which has no footer.
  const listenLabel = entry.listen_total > 1
    ? (entry.listen_number === 1
        ? `First listen · 1 of ${entry.listen_total}`
        : `Listen ${entry.listen_number} of ${entry.listen_total}`)
    : null;

  // A record somebody actually sent. A credit added by hand is a Submission
  // underneath and is not one of these (credit_by_hand, 2026-09-22).
  const isSubmission = entry.entry_type === 'Submission' && entry.credit_by_hand !== true;
  // Who sent a record is a line under the chips now rather than a panel
  // behind them (SentBy.js, 2026-09-15), so the chip's only remaining job is
  // the entries that line cannot draw: a credit the sender asked to keep
  // quiet, and the Submissions logged before the inbox began filling the
  // name in. Where a name is about to be printed, *Sent by [name]* already
  // says the record was one, and the chip would be a third pill on the
  // busiest row saying worse what the line below says. Both read the credit
  // through creditOn, so the chip and the line can never both show, or both
  // go missing and leave a sent record saying nothing.
  //
  // No envelope in it, on Miyel's call 2026-09-14: the chips on the first
  // screen are words, the marks are the strip's on screen two, and a chip
  // carrying a mark the others do not was also the one thing that moved
  // when an entry landed over the journal — the stand-in draws the chips
  // without it (LayerWaiting). No caret either, since 2026-09-15: the chip
  // no longer opens anything, and the one thing still behind a press is the
  // trail, which wears its own on the pill that opens it.
  const credit = creditOn(entry);
  const sentChip = isSubmission && !credit ? <Chip>Submission</Chip> : null;
  // Down while a correction or a print is open: the sender is a field being
  // edited in one, and is not the record in the other. In the session's
  // preview it draws but reads nobody's journal — there is no trail to find
  // for an entry that does not exist yet.
  //
  // Keyed on the slug so a swipe to the next record starts its own walk —
  // with a prefix, because the cover beside it is keyed on the bare slug
  // and two siblings on one key had React drawing the cover twice.
  // The slot under the chips: the line normally, the tool while it is open.
  // It takes the slot whether or not there is a line there yet, because the
  // place the answer prints is the place to answer it — and an entry with no
  // sender is exactly when somebody reaches for this.
  const creditTool = authed && (
    <SenderTool key={`sender-${entry.slug}`} entry={entry} barSlot={barSlot} onDone={() => setSendering(false)} />
  );
  const plainLine = credit && !edit.editing && !printing && (
    <SentBy
      key={`sent-${entry.slug}`}
      entry={entry}
      keeper={keeperName}
      mine={authed}
      trail={trail}
      open={trailOpen}
      onOpen={setTrailOpen}
    />
  );
  // One tool, in whichever slot the press was made from (see onSender).
  const sentLine = sendering === 'phone' && creditTool ? creditTool : plainLine;
  const sentLineDesk = sendering === 'desk' && creditTool ? creditTool : plainLine;
  // The flag is the only source now. Nine older entries carried this as
  // relationship = 'Formative'; they were migrated onto the flag and the
  // column is gone, so there is nothing else left to read.
  const isFormative = entry.formative === true || entry.formative === 'true';
  const displayRating = isMasterpiece ? 5 : parseFloat(entry.rating) || 0;

  // Back to the top of the record. Was written inline on the up-caret and is
  // named now because the mini card at the head of the notes does the same
  // thing, and two copies of a scroll dance that has to know about both
  // scrollers is two things to keep in step.
  //
  // Which scroller depends on the width: on a phone .ln-screens holds the two
  // snap screens and is what moves, and on a desktop the document does. The
  // test is whether .ln-screens actually overflows rather than a breakpoint,
  // so it answers the question it is really asking.
  // Down to the notes. Nothing there means nothing happens except the caret
  // saying so — a shake rather than a scroll to an empty room (Miyel,
  // 2026-09-18). Guarded on `wobble` so holding the key down does not restart
  // it into a permanent tremor.
  function down() {
    if (nothingBelow) { if (!wobble) setWobble(true); return; }
    document.querySelector('.ln-screen-two')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function backToTheRecord() {
    const screens = document.querySelector('.ln-screens');
    const inner = document.querySelector('.ln-screen-two-scroll');
    const paged = screens && screens.scrollHeight > screens.clientHeight;
    if (paged) {
      screens.scrollTo({ top: 0, behavior: 'smooth' });
      // Reset the notes once screen one is covering them, so they start from
      // the top next time rather than mid-tracklist.
      setTimeout(() => { if (inner) inner.scrollTop = 0; }, 600);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // ── The record collapses into the header, 2026-09-20 ────────────────────
  // Miyel: "the album transforms into the header — we don't need the
  // Listening Notes logo up there, it could just be the album, almost like
  // when you have the mini beacon in the session."
  //
  // The same morph the beacon's mark does, with one difference she picked
  // between: the mark up there holds still and everything passes behind an
  // opaque header, and the art down here is far too big for that — a header
  // reaching past it would be half the screen, and the title, the score and
  // the chips would be gone the moment you moved. So this one *lags*. It
  // drifts up at a fraction of the page's speed, keeps its size until the
  // notes are close, and then collapses into the row. Nothing is hidden;
  // everything scrolls past it the way it always did.
  //
  // Drawn by the header and not by the page, which is the lesson the beacon
  // cost four evenings: on a phone the content paints under the fixed row,
  // so anything that has to end up *in* that row has to start there too.
  // The page's own art goes invisible while this one stands in for it, and
  // keeps its box, which is what everything below it is positioned against.
  // A layout effect, not an effect: everything in it decides what the first
  // frame of a record looks like — where its scroller starts and how far
  // through the collapse its cover is. After paint, both of those are a
  // frame of the wrong thing first (Miyel: "no blink between swiping through
  // albums in mini header state, they all reload").
  useLayoutEffect(() => {
    // Not while the page is something else. Printing makes screen one a
    // sheet of paper and editing makes it a form; in both the art is a
    // control you are using, not a thing on its way somewhere.
    if (printing || edit.editing) { setCrowning(false); return undefined; }
    // ── Not before the header is on the page, 2026-09-24 ──────────────────
    // Miyel, after a full session: "the mini card glitches, especially on
    // new posts … it seems random when I'm scrolling which ones will and
    // which ones won't." It was not random. The header is a portal into a
    // slot the layer makes, and the layer puts that slot on the page in a
    // layout effect of its own — which React runs *after* this one whenever
    // the two arrive in the same frame, because a parent's effects run after
    // its children's. They arrive together whenever the record is ready the
    // moment the layer is: the phone busy with something else while the page
    // came in (a record just saved, the wall redrawing), or the page already
    // cached, so the waiting card was never drawn. This then looked for the header, found it nowhere and
    // gave up for as long as the record was open — no mini card, and no
    // carry across the gap.
    //
    // Reproduced by holding the main thread for two seconds after pressing a
    // tile: the record opened with no collapse at all. A state change made in
    // a layout effect is drawn before the frame is, so asking again here
    // costs nothing anybody can see; by then the layer has put the slot out.
    if (headerSlot && !headerSlot.isConnected) {
      if (slotWaits < 3) setSlotWaits(n => n + 1);
      return undefined;
    }
    const screens = document.querySelector('.ln-screens');
    const art = document.querySelector('.ln-screen-one-art');
    const row = document.querySelector('.sitenav-row');
    const one = document.querySelector('.ln-screen-one');
    // ── Found again, never held, 2026-09-20 ──────────────────────────────
    // The header is a portal into a slot the layer owns, and on a swipe the
    // wait state's row is in that slot first and the record's replaces it.
    // Anything this effect grabbed on the way in is then a node that is no
    // longer on the page, and writing to it writes to nothing — which is why
    // the journal's mark was still at full strength over the record's own
    // card (Miyel, twice: "the mini LN loads over the mini card on swipe").
    //
    // So the row's pieces are looked up whenever there is something to say
    // about them, and the one thing that must be true before the first frame
    // is said to the document, which nothing replaces.
    let crown = null;
    let ledeEl = null;
    const parts = () => {
      crown = document.querySelector('.ln-crown');
      ledeEl = document.querySelector('.sitenav-logo');
      return Boolean(crown);
    };
    // The mark's own strength, said on the root: .ln-entry .sitenav-logo
    // reads it, so whichever row is in the slot is already wearing the right
    // answer the moment it is drawn.
    parts();
    if (!screens || !art || !crown || !row || !one) return undefined;

    // ── Nothing until the sheet has landed, 2026-09-20 ────────────────────
    // An entry rises from the foot of the screen now, and its header is held
    // where it is by running the inverse of that rise on it. Which means that
    // while the arrival is playing the header and the page are in different
    // frames — a whole screen apart — and anything measured across the two is
    // measured in neither. The first attempt read the art at 172 and the seat
    // at 172 minus a screen, and put the record off the top of the page.
    //
    // So the collapse does not exist until the sheet is still. Until then the
    // page's own art is the art, which is the thing rising anyway, and the
    // seat is not drawn. They are the same picture at the same place, so the
    // handover at the end is not something anybody can see.
    const sheet = row.closest('.lay');
    // By name, not just by "something is running". The caret at the foot of
    // the record bobs on a 2.2s loop that never ends, so asking the subtree
    // whether anything is playing is asking whether the page exists — and
    // the collapse never started.
    // A page turn is not one of them. `layFromLeft` and `layFromRight` move
    // the content sideways and leave the header alone, so nothing measured
    // across the two is wrong — and waiting them out is what made every
    // record swiped to in the mini state open at the top and then jump.
    const landing = () => {
      if (!sheet) return false;
      // The sheet's own animations, whatever they are: growing out of a tile
      // is run by the Web Animations API and has no name to match on, and
      // measuring anything while the whole surface is scaled to the size of
      // a cover gives numbers about a cover.
      if (sheet.getAnimations().some(a => a.playState === 'running')) return true;
      // And the named ones underneath — but not a page turn, which moves the
      // content sideways and leaves the header alone.
      return sheet.getAnimations({ subtree: true }).some(a => a.playState === 'running'
        && String(a.animationName || '').startsWith('lay')
        && !String(a.animationName || '').startsWith('layFrom'));
    };

    // How far the record takes to become the header. Not the whole album
    // screen — see the note beside `over` in measure().
    // Where this record has to start, when it starts at the notes. Kept
    // rather than set once: on the first frame the writing underneath may
    // not be laid out yet, and a scroller shorter than the number simply
    // ignores it — so it is asked for again until it takes, or until the
    // record turns out to be short enough that the top is the answer.
    let want = null;
    // ── A record with too little written about it, 2026-09-20 ─────────────
    // The changeover happens when the record's own words have gone under the
    // header, and some records do not have enough page under them to get
    // there — a cover, a score and two lines. Arriving at one of those from
    // a reader meant the header could not finish becoming the record, so it
    // showed the full card, and the swipe after it read that as "not
    // reading" and took the whole run out of the reading state. Miyel:
    // "randomly it will just decide the next swipe is a full card, like
    // three swipes in."
    //
    // A record that arrives reading and cannot scroll far enough is already
    // where it was going.
    let stuck = false;
    const settle = () => {
      if (want == null) return;
      const far = Math.max(0, screens.scrollHeight - screens.clientHeight);
      const aim = Math.min(want, far);
      if (aim < want - 1) stuck = true;
      if (screens.scrollTop < aim - 1) screens.scrollTop = aim;
      if (screens.scrollTop >= aim - 1) want = null;
    };
    // How long the shutter takes, and how far ahead of the last words the
    // changeover starts. The lead is there for a fast thumb: at speed the
    // line arrives and is gone before the eye has caught up with it, and
    // sixty pixels of warning reads as the header getting there first rather
    // than late (Miyel: "when you're scrolling fast it should happen a
    // little quicker, or maybe sooner").
    // How much scroll the whole handover takes. Not a duration: it is the
    // distance your thumb travels while the two halves change places.
    const SPAN = 90;
    // ── And it finishes as the words do, 2026-09-20 ─────────────────────
    // It used to start sixty pixels early, on a read about fast thumbs, and
    // the cost was that the record's score was in the header while the
    // record's score was still on the page underneath — Miyel: "I don't want
    // anything doubled, it looks a little busy when I hold it. Maybe it
    // needs to start a bit later." Nothing is doubled if the handover ends
    // exactly as the last of the page's own words goes under.
    const LEAD = 0;
    let base = null;
    // Whether the record has finished becoming the header. Kept from the
    // last frame drawn, because the question gets asked at moments when
    // there is nothing measured to ask it of.
    let done = false;
    // ── A page turn takes the record with it, 2026-09-20 ──────────────────
    // Miyel: "in large card format, swiping albums takes the text away first
    // then the art — they should swipe at the same time." Of course it does:
    // the art is drawn by the header now, and the header is the one thing on
    // this screen that does not slide sideways. The title and the score are
    // in the content and leave with it; the cover stands there.
    //
    // So while a turn is in the air and the record is still the record, the
    // header stands down and the page's own art — which is in the content,
    // and slides — is the art again. They are the same picture at the same
    // place at that point in the collapse, so the handover either side of
    // the turn is not something anybody can see.
    //
    // Only while it is still the record. Once it is the header, the header
    // is where it belongs and holding still is what a header does.
    const middle = el => {
      const r = el.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, h: r.height };
    };
    // ── Asked again until the sheet is still, 2026-09-22 ──────────────────
    // Miyel: "sometimes when I click on an album and I go to scroll, it
    // doesn't do the mini card ... it doesn't do the auto scroll. On some of
    // them it does though." Whether it did was a race. A record that drew
    // while its sheet was still moving measured nothing and waited to be
    // asked again — and the grow out of a tile is a Web Animation, which
    // fires no animationend, and a record arriving by swipe counts as done,
    // so a finger on the glass did not ask either. It stayed a card with no
    // way down for as long as it was open.
    //
    // So a measurement the landing refused is tried again, every tenth of a
    // second, until the sheet has landed. And anything that needs the numbers
    // and finds none asks for them (draw, rest).
    let again = null;
    const measure = () => {
      settle();
      clearTimeout(again);
      if (!parts()) { again = setTimeout(measure, 100); return; }
      if (!window.matchMedia('(max-width: 768px)').matches) {
        base = null;
        setCrowning(false);
        return;
      }
      if (landing()) { base = null; setCrowning(false); again = setTimeout(measure, 100); return; }
      const gone = screens.scrollTop;
      if (!middle(art).h) { base = null; setCrowning(false); return; }
      // The last words on the album screen: the posted line, or the chips if
      // a listen has no date on it.
      const last = document.querySelector('.ln-screen-one-posted')
        || document.querySelector('.ln-screen-one-chips');
      setCrowning(true);
      // The slot's two heights, taken with nothing written on them.
      if (ledeEl) { ledeEl.style.transform = ''; ledeEl.style.clipPath = ''; }
      crown.style.removeProperty('--ln-slot');
      crown.style.clipPath = '';
      base = {
        ledeH: ledeEl ? ledeEl.getBoundingClientRect().height || 28 : 28,
        crownH: crown.getBoundingClientRect().height || 44,
        // Where the notes come to rest: the album screen gone under the
        // header. It is what the caret lands on, what a swipe from one
        // record's notes lands on in the next, and where the changeover
        // finishes.
        ends: Math.max(1, one.getBoundingClientRect().bottom + gone - row.getBoundingClientRect().bottom),
        // And where the header changes over, which is earlier: the last of
        // the record's own words going under it. Miyel, on where it should
        // happen — "maybe when you hit the caret, or the submitted-by, or
        // that blank space." Past that line the album screen is a caret and
        // air, so there is nothing left up there for the header to be about.
        turns: Math.max(1, (last || one).getBoundingClientRect().bottom + gone - row.getBoundingClientRect().bottom - LEAD),
      };
      draw();
    };
    const draw = () => {
      if (!base) { measure(); return; }
      if (!parts()) return;
      // ── The handover is under your thumb, 2026-09-20 ──────────────────
      // It was a clip that played when the scroll crossed a line, and Miyel's
      // read of it was that a played animation is the wrong idea however it
      // is timed: "it should move with your thumb — if you're slow enough you
      // could hold it in the middle and see half of the logo and half of the
      // mini card. That's how closely I'm looking at it. It doesn't need to
      // be slower or faster, because it actually moves with the swipe."
      //
      // So it is a slot with two things in it, and the scroll is what moves
      // them. Both travel *up*, because that is the direction the record is
      // going: the journal's mark rises out of the top of the row and the
      // record rises into the bottom of it, each clipped to the slot so what
      // has left is gone and what has not arrived is not there yet. Hold it
      // half way and you have half of each.
      //
      // Backwards is the same sum with a smaller number in it, so there is
      // nothing to reverse and nothing to time.
      const p = stuck ? 1 : Math.min(1, Math.max(0,
        (screens.scrollTop - (base.turns - SPAN)) / SPAN));
      const up = amount => `${amount.toFixed(1)}px`;
      if (ledeEl) {
        ledeEl.style.transform = `translateX(-50%) translateY(${up(-p * base.ledeH)})`;
        ledeEl.style.clipPath = `inset(${up(p * base.ledeH)} 0 0 0)`;
      }
      // Said as a number and not as a transform: the leaf's own sideways
      // drag is written on the sheet by LayerEntry, and the two are added up
      // in the stylesheet. Two authors, one transform, neither overwriting
      // the other.
      crown.style.setProperty('--ln-slot', up((1 - p) * base.crownH));
      crown.style.clipPath = `inset(0 0 ${up((1 - p) * base.crownH)} 0)`;
      // How far through, for anybody who needs to know without measuring:
      // the swipe asks this when it carries a reader to the next record.
      document.documentElement.style.setProperty('--ln-turn', p.toFixed(3));
      done = p >= 1;
      setLedeDrawn(true);
    };

    // ── Reading on lands where you were, 2026-09-20 ───────────────────────
    // A thumb sideways is turning a page, not opening a book. If the record
    // you left had already gone up into the header, this one starts there:
    // at its own notes, its own cover already collapsed. Not the same scroll
    // position — albums have different amounts written about them, and 700px
    // into a short one is the end of it.
    //
    // Before the first measure, so the numbers it takes are the ones this
    // record is actually going to be drawn with.
    if (arrivesReading) {
      want = Math.max(0, one.getBoundingClientRect().bottom - row.getBoundingClientRect().bottom);
      settle();
      // And it arrives *as* the header, so the turn has nothing to stand the
      // header down for. Without this the collapse waited the turn out the
      // way it does when the record is still the record — and while it
      // waited, the journal's mark had never been told to give the row up:
      // Miyel, "the mini LN loads over the mini card on swipe."
      done = true;
    }

    // ── A page that arrives after its own turn, and why it is left alone ──
    // The sheet slides its content out to one side and the next in from the
    // other, and a record is a fetch away — so on anything slower than a
    // prefetch the animation is over before there is a page to move, and the
    // writing appears where it should have arrived.
    //
    // Sliding it a second time here was worse: what you saw was the page
    // land and then leave and come back (Miyel: "it loads once without the
    // barcode glyph, then slides back in with it"). One arrival that misses
    // its turn beats two arrivals. The fetch is the thing to fix, and it is
    // a prefetch already — this is a dev-server reading, and worth judging
    // again on a build.

    // ── The gap carries you across itself, 2026-09-20 ────────────────────
    // Between the last of a record's own words and the first of the writing
    // there is a stretch of nothing: the album screen is a screenful and its
    // facts do not fill one. Miyel: "I wish it kind of skipped you ahead to
    // where you're already trying to get to — it's almost like it auto
    // scrolls the gap for you, so you can't just stop in the middle."
    //
    // Which is not a snap. A snap owns the whole page and pulls back on
    // every throw, and this site took its vertical snapping off this morning
    // for exactly that (DECISIONS). This owns one stretch and nothing else:
    // let go inside the gap and it finishes the gap for you, in whichever
    // direction you were already going. Let go anywhere else and nothing
    // happens at all, which is most of the record.
    //
    // Only once a finger is off the glass, and only once the scrolling has
    // actually stopped — a throw that is still travelling is not somewhere
    // anybody has stopped.
    let held = false;
    let idle = null;
    let lift = null;
    let ours = false;
    let wentDown = true;
    let wasAt = 0;
    const onHold = () => { held = true; clearTimeout(idle); clearTimeout(lift); };
    // ── It catches a record still moving, 2026-09-20 ─────────────────────
    // Waiting for the scrolling to stop meant a light throw carried on for
    // most of a second and settled wherever it ran out — Miyel: "even if the
    // album is lightly scrolling it should still catch it and push it the
    // rest of the way, not wait for a full stop."
    //
    // So a finger leaving the glass is the signal, not the scrolling
    // stopping. On a timer of its own, which the scroll events cannot
    // postpone the way they postpone the idle one below — that is the whole
    // of what was holding it back, since momentum is a stream of scroll
    // events and every one of them was pushing the answer further away.
    const onLetGo = () => {
      held = false;
      clearTimeout(lift);
      lift = setTimeout(rest, 40);
    };
    const rest = () => {
      if (!base) measure();
      if (!base || held || ours) return;
      const at = screens.scrollTop;
      // ── The album screen is one stop, 2026-09-20 ───────────────────────
      // The stretch was drawn round the dead air first, then round the
      // handover, and Miyel could still find somewhere to stop above both:
      // "it should happen on any slight movement down, I feel."
      //
      // Which is the simpler rule and the one she has been describing all
      // along. The record is one thing to look at and the writing is the
      // next; there is nowhere in between that anybody means to be. So any
      // downward movement and a hand off the glass finishes the journey, and
      // any upward one puts the record back whole.
      //
      // Holding it half way still works and always did: this only ever acts
      // once a finger is off the glass, so a thumb resting mid-change holds
      // the change for as long as it is there.
      const from = 0;
      const to = base.ends;
      if (to - from < 80) return;              // no gap worth crossing
      if (at <= from + 8 || at >= to - 8) return;
      ours = true;
      clearTimeout(idle);
      clearTimeout(lift);
      // Whichever way you were already going, not whichever edge is nearer.
      // The gap is crossed on the way to something; being put back where you
      // came from because you stopped an inch early is the opposite of
      // "skips you ahead to where you're already trying to get to".
      const home = wentDown ? to : from;
      screens.scrollTo({ top: home, behavior: 'smooth' });
      setTimeout(() => { ours = false; }, 500);
    };
    const settleLater = () => {
      const at = screens.scrollTop;
      if (at !== wasAt) wentDown = at > wasAt;
      wasAt = at;
      clearTimeout(idle);
      idle = setTimeout(rest, 140);
    };
    screens.addEventListener('touchstart', onHold, { passive: true });
    screens.addEventListener('touchend', onLetGo, { passive: true });
    screens.addEventListener('touchcancel', onLetGo, { passive: true });
    screens.addEventListener('scroll', settleLater, { passive: true });

    measure();
    // And again the moment the arrival is over, which is the measurement
    // that counts.
    if (sheet) sheet.addEventListener('animationend', measure);
    // A finger on the sheet is the only one of the three that fires nothing
    // else. Asked while the record is still the record, which is the only
    // time the answer can change.
    const onTurn = () => { if (!done) measure(); };
    if (sheet) sheet.addEventListener('touchmove', onTurn, { passive: true });
    if (sheet) sheet.addEventListener('transitionend', measure);
    // The turn says so in the class list on its way in and on its way out,
    // and both ends of it want a fresh answer.
    const watchSheet = sheet ? new MutationObserver(measure) : null;
    if (watchSheet) watchSheet.observe(sheet, { attributes: true, attributeFilter: ['class'] });
    screens.addEventListener('scroll', draw, { passive: true });
    screens.addEventListener('load', measure, true);
    const narrow = window.matchMedia('(max-width: 768px)');
    narrow.addEventListener('change', measure);
    window.addEventListener('resize', measure);
    const watch = new ResizeObserver(measure);
    watch.observe(screens);
    watch.observe(one);
    watch.observe(row);
    return () => {
      if (sheet) sheet.removeEventListener('animationend', measure);
      if (sheet) sheet.removeEventListener('touchmove', onTurn);
      if (sheet) sheet.removeEventListener('transitionend', measure);
      if (watchSheet) watchSheet.disconnect();
      screens.removeEventListener('scroll', draw);
      screens.removeEventListener('scroll', settleLater);
      screens.removeEventListener('touchstart', onHold);
      screens.removeEventListener('touchend', onLetGo);
      screens.removeEventListener('touchcancel', onLetGo);
      clearTimeout(idle);
      clearTimeout(lift);
      clearTimeout(again);
      screens.removeEventListener('load', measure, true);
      narrow.removeEventListener('change', measure);
      window.removeEventListener('resize', measure);
      watch.disconnect();
      // Nothing taken away: the record arriving sets these for itself, and a
      // leaving one that cleared them left the header blank for the length of
      // a page turn — which is what took the record out of the row on a swipe
      // and the reading state with it.
      if (crown) { crown.style.removeProperty('--ln-slot'); crown.style.clipPath = ''; }
      if (ledeEl) { ledeEl.style.transform = ''; ledeEl.style.clipPath = ''; }
      // Not taken away. The record arriving sets it for itself, and a
      // leaving one that cleared it was clearing the new one's answer.
      setCrowning(false);
    };
  }, [printing, edit.editing, coverSrc, entry.slug, arrivesReading, headerSlot, slotWaits]);

  // What the header carries on this page. A press goes back to the record,
  // which is the job MiniCard used to do at the head of the notes — and the
  // reason that card is not drawn on a phone any more.
  const headerMark = (
    // The whole strip is the way back up to the record, which is the job the
    // mini card at the head of the notes used to do. The cover is not the
    // code up here: the record's own art is on the page and still is, and
    // pressing that is where the address comes from.
    <button
      type="button"
      className="ln-crown"
      onClick={backToTheRecord}
      aria-label={`Back to ${entry.album}`}
    >
      <span className="ln-crown-art" aria-hidden="true">
        {/* Synchronously, like the one on the page: this is the same picture
            the record was just showing, and an async decode of a new element
            is a frame with no cover in it on every turn. */}
        {coverSrc
          ? <img src={coverSrc} alt="" decoding="sync" />
          : <span className="ln-crown-none">♪</span>}
      </span>
      <span className="ln-crown-hole" aria-hidden="true" />
      <span className="ln-crown-said">
        {/* A long record name scrolls rather than eating the row. There is a
            cover to its left and a score and three marks to its right, and
            past those the tools — so what is left for a title is about a
            hundred pixels, and a title that ellipsises at a hundred pixels
            is four letters and a full stop. The beacon's own marquee, which
            is where it came from. */}
        <MarqueeTitle text={entry.album} textClassName="ln-crown-album" />
        {entry.artist && <span className="ln-crown-artist">{entry.artist}</span>}
      </span>
      {/* The score and the marks come with it — Miyel, on losing them with
          the mini card: "maybe those can travel too." No glow and no burst:
          both belong to the score arriving on the album screen, and a
          firework going off beside somebody's reading on every scroll is the
          same argument that took them off the mini card. */}
      <span className="ln-crown-marks" aria-hidden="true">
        {displayRating > 0 && <StarRating rating={displayRating} size={11} glow={false} animate={false} />}
        <span className="ln-crown-flags">
          {/* The envelope, the fourth mark. A record somebody sent wears it
              everywhere else on this site and was the one thing the header
              dropped. Faint ink, like the rest of them. */}
          {isSubmission && (
            <span className="ln-crown-flag" style={{ color: 'var(--ink-faint)' }}><Envelope size={12} weight="regular" /></span>
          )}
          {(entry.favorite === true || entry.favorite === 'true') && (
            <span className="ln-crown-flag" style={{ color: 'var(--fav, #f0484f)' }}><Heart size={12} weight="fill" /></span>
          )}
          {isMasterpiece && (
            <span className="ln-crown-flag" style={{ color: 'var(--mp, #4a9bf0)' }}><SketchLogo size={12} weight="fill" /></span>
          )}
          {isFormative && (
            <span className="ln-crown-flag" style={{ color: 'var(--formative, #3fa96b)' }}><Fingerprint size={12} weight="bold" /></span>
          )}
        </span>
      </span>
    </button>
  );

  const chrome = (
    <>
      <SiteNav tools={keeperTools} mark={headerMark} lede={ledeDrawn} />
      {inFolder && (
        <FolderFooter folder={folder} slug={entry.slug} onPick={turnTo} away={edit.editing || printing || Boolean(sendering) || sending} />
      )}
    </>
  );

  // ── The card, alone, on the wall, 2026-11-28 ──────────────────────────────
  // A post open where it is on the wall (AlbumTile) is this card and nothing
  // round it: no row, no screens, no foot — its cover is the wall's own,
  // grown open above it.
  const card = carded && (
        <article className="ln-card">
          <div className="ln-card-album">
            {entry.album_art && canTurnCover ? (
              <CodeSlot
                key={entry.slug}
                className="ln-card-cover ln-cover"
                picture={<img src={entry.album_art} alt={entry.album} decoding="sync" />}
                {...coverSlot}
              />
            ) : entry.album_art && (
              <div className="ln-card-cover"><img src={entry.album_art} alt={entry.album} decoding="sync" /></div>
            )}
            <div className="ln-card-facts">
              {/* The ···, on the card rather than a row of its own over it
                  (Miyel, 2026-11-18). Over the journal only: a page opened
                  cold keeps its own row, and the tools in it. */}
              {(headerSlot || inline) && keeperTools && <div className="ln-card-tools">{keeperTools}</div>}
              {/* The way to the whole post for a tool that needs it (goFull):
                  a link the router makes, so it opens over the wall. */}
              {inline && <Link ref={fullPost} href={`/entries/${entry.slug}`} hidden tabIndex={-1} aria-hidden="true" />}
              <h1 className="ln-card-title">{entry.album}</h1>
              <div className="ln-card-byline">{entry.artist}{entry.year ? ' · ' + entry.year : ''}</div>
              {displayRating > 0 && (
                <div className="ln-card-rate">
                  <StarRating rating={displayRating} size={17} glow={isMasterpiece} animate={!alreadyShown} burst={isMasterpiece && !alreadyShown} />
                  <span className="ln-card-marks">
                    {(entry.favorite === true || entry.favorite === 'true') && <Heart size={17} weight="fill" color="var(--fav)" aria-label="Favorite" />}
                    {isMasterpiece && <SketchLogo size={17} weight="fill" color="var(--mp)" aria-label="Masterpiece" />}
                    {isFormative && <Fingerprint size={17} weight="bold" color="var(--formative)" aria-label="Formative" />}
                  </span>
                </div>
              )}
              {/* The date and the way out to Apple Music, up with the album's
                  own facts, so the box of words below has the room. */}
              <div className="ln-card-meta">
                {postedOn && <span>Posted {postedOn}</span>}
                {snippet.recordLink && (
                  <a href={snippet.recordLink} target="_blank" rel="noopener noreferrer">
                    Apple Music <ArrowSquareOut size={11} weight="bold" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
          {sentLine}


          {choosing && (
            <div className="ln-card-box">
              <LineChooser slug={entry.slug} notes={pinnable} onPinned={() => router.back()} />
            </div>
          )}
          {albumNotes && !choosing && (
            <div className="ln-card-box">
              <div className="ln-card-note" data-pin-from={pinFrom}>{linkedAlbumNotes}</div>
              {editedOn && <p className="ln-edited">Edited {editedOn}</p>}
            </div>
          )}

          {/* The songs, under the album note: a press opens one in place
              and plays it (A shelf, above). */}
          {parsedTracks.length > 0 && (
            <ol className="ln-card-list">
              {parsedTracks.map((t, i) => {
                const open = i === songAt;
                const words = (t.note || '').trim();
                return (
                  <li key={i} className={'ln-card-shelf' + (open ? ' ln-card-shelf--open' : '')}>
                    <button type="button" className={'ln-card-row' + (words ? ' ln-card-row--words' : '')} onClick={e => openSong(i, e.currentTarget)} aria-expanded={open}>
                      <span className="ln-card-row-num">{open ? null : (t.num || i + 1)}</span>
                      <span className="ln-card-row-name">{t.name}</span>
                      <span className="ln-card-row-rate">
                        {t.favorite && <Heart size={open ? 15 : 11} weight="fill" color="var(--fav)" aria-label="Favorite" />}
                        {t.stars > 0 && <StarRating rating={t.stars} size={open ? 15 : 11} />}
                      </span>
                      <i className="ln-card-row-dot" aria-hidden="true" />
                    </button>
                    {/* Open, its number becomes its play button: press to hear
                        it, and the live light while it plays. */}
                    {open && (() => {
                      const play = snippet.playFor(t.num, t.name);
                      return play && (
                        <button
                          type="button"
                          className={'ln-card-row-play' + (songOn ? ' ln-card-row-play--live' : '')}
                          onClick={() => toggleSnippet(`${entry.slug}:${i}`, play)}
                          aria-label={songOn ? `Pause ${t.name}` : `Play a preview of ${t.name}`}
                        >
                          {songOn ? <i className="ln-card-row-live" aria-hidden="true" /> : <Play size={12} weight="fill" aria-hidden="true" />}
                        </button>
                      );
                    })()}
                    <div className="ln-card-shelf-body" inert={!open}>
                      <div>
                        {words && <div className="ln-card-words">{linkedTrackNotes[i]}</div>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {wayIn && <div className="ln-message-foot">{wayIn}</div>}
        </article>
      );
  // Only the ··· and its tools, for a post told as a story on the wall
  // (AlbumTile, OpenPost), which draws everything else itself.
  if (inline && toolsOnly) {
    if (row) return keeperTools ? (
      <>
        {keeperTools}
        <Link ref={fullPost} href={`/entries/${entry.slug}`} hidden tabIndex={-1} aria-hidden="true" />
      </>
    ) : null;
    return keeperTools ? (
      <span className="ln-entry ln-entry--tools">
        <span className="ln-card-tools">{keeperTools}</span>
        <Link ref={fullPost} href={`/entries/${entry.slug}`} hidden tabIndex={-1} aria-hidden="true" />
      </span>
    ) : null;
  }
  if (inline) return <div className="ln-entry ln-entry--inline">{card}</div>;

  return (
    <div
      className={'ln-entry' + (scrolled ? ' ln-entry--scrolled' : '') + (crowning ? ' ln-entry--crowning' : '') + (inFolder ? ' ln-entry--folder' : '')}
      style={{ background: 'var(--bg)', minHeight: '100vh', color: 'var(--ink)', fontFamily: fonts.sans }}
    >

      {/* ── NAV ── shared site nav (logo + tools + lights), identical to
          every other public page. On the layer it is rendered into the
          layer's own header slot, outside the content that turns with a
          swipe, so the mark and the tools hold still while the record
          beneath them changes. The slot wears this page's classes so the
          band behind the row keeps working — see the effect below.

          A folder's tabs go with it, for the same reason: they are chrome,
          and hold still at the foot of the screen while the pages flip.
          They make way for anything else that wants the foot — a
          correction's bar, the printer, the credit, the send sheet. */}
      {headerSlot ? createPortal(chrome, headerSlot) : chrome}

      {/* A correction is open, and the page is long. The controls that started
          it are at the top of the entry, which is a screen and a half away by
          the time you are fixing a note on track nine — so they come with you.
          It is also the only thing on the page that says you are editing at
          all once the hero has scrolled off. */}
      {edit.editing && (
        <EditingBar onSave={edit.save} onCancel={edit.cancel} saving={edit.saving} />
      )}
      {edit.trouble && <p className="ln-trouble">{edit.trouble}</p>}
      <div ref={setBarSlot} />

      {/* The dial itself unfolds inside the track row it belongs to
          (TrackThread → TrackDial). Nothing is rendered here for it — but the
          page still has to know one is open, because a drag across the stars
          is a horizontal gesture and the layer would read it as a swipe to the
          next record. That is the .ln-busy below. */}

      {/* On phones this is the scroll container the two screens snap inside —
          the same arrangement as .hp-mobile-screens on the homepage. On
          desktop it has no height or overflow of its own, so everything below
          just falls back into normal document flow. */}
      <div
        className={'ln-screens' + (edit.editing ? ' ln-editing' : '') + (printing ? ' ln-printing' : '') + (sendering || sending || dialTrack !== null ? ' ln-busy' : '') + (sendering ? ' ln-crediting' : '') + (trailOpen ? ' ln-sent-open' : '') + (carded ? ' ln-carded' : '')}
        data-size={printing ? size : undefined}
      >
      {/* ── SCREEN ONE (phones) ── a full screen of album: art up top, then the
          title, artist, year, rating and qualifiers centred beneath it. The
          desktop hero below is the same information in a different shape.
          Printing, it is the paper: the shape of the size picked, the ground
          inside it, and the card scaled to fit (.ln-print-stack and
          .ln-print-card are display: contents until then). */}
      {card}
      <section className="ln-screen-one" style={printing ? { '--print-ratio': FRAMES[size].w / FRAMES[size].h } : undefined}>
        {printing && (
          <canvas
            ref={liveCanvas}
            className="ln-print-live"
            role="img"
            aria-label={entry.album}
            style={{ touchAction: 'pan-y' }}
            onPointerDown={event => { printSwipe.current = event.clientX; }}
            onPointerUp={event => swipePrint(event.clientX)}
          />
        )}
        <div className="ln-print-stack">
        <div className="ln-print-card">
        {edit.editing ? (
          <button
            type="button"
            className="ln-screen-one-art ln-cover ln-cover--live"
            onClick={() => setCoverOpen(o => !o)}
            aria-expanded={coverOpen}
            aria-label="Replace the cover"
          >
            {coverSrc && <img src={coverSrc} alt="" />}
            <span className="ln-cover-hint">{coverSrc ? 'Replace' : 'Add a cover'}</span>
          </button>
        ) : entry.album_art && canTurnCover ? (
          /* decoding="sync": on the layer this image replaces an identical
             one the wait state drew, and an async decode of a new element
             is a frame with no cover in it — the blink at the moment the
             entry lands. Synchronous, from the cache, it paints in the
             same frame the old one leaves. */
          <CodeSlot
            key={entry.slug}
            className="ln-screen-one-art ln-cover"
            picture={<img src={entry.album_art} alt={entry.album} decoding="sync" fetchPriority="high" />}
            {...coverSlot}
          />
        ) : entry.album_art && (
          <div className="ln-screen-one-art">
            <img src={entry.album_art} alt={entry.album} decoding="sync" fetchPriority="high" />
          </div>
        )}
        {coverField}
        {edit.editing
          ? <div className="ln-screen-one-title" style={{ fontSize: titleSize }}>{titleField}</div>
          : (
            <h1
              className={'ln-screen-one-title'}
              style={{ fontSize: titleSize }}
            >
              {entry.album}
            </h1>
          )}
        <div
          className={'ln-screen-one-artist'}
        >
          {edit.editing ? bylineField : <>{entry.artist}{entry.year ? ' · ' + entry.year : ''}</>}
        </div>
        {/* The score and the chips are what the flags below edit, so while a
            correction is open they stand down rather than sit beside their own
            controls saying the same thing twice. */}
        {/* The stars light up on arrival — unless they were already on
            screen. On the layer the wait state drew this exact score from
            what the wall handed over, so the score has not arrived, it has
            been there all along; replaying the fill starts every star empty
            for a beat, which is the blink at the moment the entry lands. */}
        {!edit.editing && displayRating > 0 && (
          /* display: flex, so the box is the stars' 24px and not a 38px text
             line with the stars sitting on it — the stand-in draws the
             stars bare, and the 14px of slack was the chips and the date
             dropping when the entry landed over the journal (2026-09-15). */
          <div className="ln-rate-row" style={{ display: 'flex', justifyContent: 'center' }}>
            <StarRating rating={displayRating} size={24} glow={isMasterpiece} animate={!alreadyShown} burst={isMasterpiece && !alreadyShown} />
            {/* The marks as their emblems at the row's end (2026-11-12: "it
                can't just be dots. I like my emblems"); the chips below stay
                for the printer and stand down on the page (entry.css, Panels). */}
            <span className="ln-mark-dots">
              {(entry.favorite === true || entry.favorite === 'true') && <Heart size={22} weight="fill" color="var(--fav)" aria-label="Favorite" />}
              {isMasterpiece && <SketchLogo size={22} weight="fill" color="var(--mp)" aria-label="Masterpiece" />}
              {isFormative && <Fingerprint size={22} weight="bold" color="var(--formative)" aria-label="Formative" />}
            </span>
          </div>
        )}
        {edit.editing && flagFields}
        <div
          className="ln-screen-one-chips"
        >
                          {!edit.editing && !printing && sentChip}
            {!edit.editing && (entry.favorite === true || entry.favorite === 'true') && <Chip tone="fav">Favorite</Chip>}
            {!edit.editing && isMasterpiece && <Chip tone="mp">Masterpiece</Chip>}
            {/* The third flag, missing from this row since the row was
                written. Chip has carried a formative tone the whole time
                and nothing ever passed it. */}
            {!edit.editing && isFormative && <Chip tone="formative">Formative</Chip>}
        </div>
        {sentLine}
        <div className="ln-screen-one-posted" style={{ fontFamily: fonts.mono, fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-faint)' }}>
          Posted {postedOn}
        </div>
        </div>
        </div>
        {/* Down to the notes — or, when there are none, a wobble in place.
            See `nothingBelow` above for why the screen it points at is not
            drawn at all in that case. The answer is the same to a finger and
            to a keyboard, so both go through `down`. */}
        <div
          className={'ln-scroll-cue' + (nothingBelow ? ' ln-scroll-cue--none' : '') + (wobble ? ' ln-scroll-cue--wobble' : '')}
          role="button"
          tabIndex={0}
          aria-label={nothingBelow ? 'Nothing written about this listen' : 'Scroll to the notes'}
          title={nothingBelow ? 'Nothing written about this listen' : undefined}
          onClick={down}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); down(); } }}
          onAnimationEnd={() => setWobble(false)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        {printing && (
          <PrintBar
            sections={printSections}
            onSave={() => { if (!press.saving) press.save(size); }}
            onDone={finishPrinting}
            status={printFailed ? `${printFailed} could not be drawn, so this is Day.` : press.status}
            final={Boolean(press.picture || press.clip)}
            inBar
            saving={press.saving}
            picture={press.picture}
            clip={press.clip}
            canSend={press.canSend}
            onBack={press.dismissPicture}
            onDeliver={press.deliver}
            canDeliver={press.canDeliver}
          />
        )}
      </section>

      {/* ── HERO ── Blurred album art background with metadata overlay.
          Sizing lives in .ln-hero above: a fixed 390px on desktop (390 not
          360 — the bottom-anchored thumbnail/title need the extra room to
          clear SiteNav + DotNav), and content-sized on phones, where the
          block stacks and would otherwise run up behind the nav. */}
      <div className="ln-hero">
        {coverSrc && (
          <div style={{ position: 'absolute', inset: '-40px', backgroundImage: 'url(' + coverSrc + ')', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(50px) saturate(1.3) brightness(1.05)', transform: 'scale(1.2)' }} />
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, var(--bg) 20%, transparent 100%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, var(--bg) 0%, transparent 38%)' }} />

        <div className="ln-hero-pad" style={{ maxWidth: '860px', margin: '0 auto' }}>
          <div className="ln-hero-row">
            {edit.editing ? (
              <button
                type="button"
                className="ln-cover ln-cover--live"
                style={HERO_COVER}
                onClick={() => setCoverOpen(o => !o)}
                aria-expanded={coverOpen}
                aria-label="Replace the cover"
              >
                {coverSrc && <img src={coverSrc} alt="" />}
                <span className="ln-cover-hint">{coverSrc ? 'Replace' : 'Add'}</span>
              </button>
            ) : entry.album_art && canTurnCover ? (
              /* Unclipped while the code shows: the Copied pill is wider
                 than the thumbnail, and the box's corners are kept by the
                 picture and the plate themselves. */
              <CodeSlot
                key={entry.slug}
                className="ln-cover"
                style={{ ...(coverCode ? { ...HERO_COVER_CODE, overflow: 'visible' } : HERO_COVER), ...HERO_COVER_EASE }}
                picture={<img src={entry.album_art} alt={entry.album} />}
                {...coverSlot}
              />
            ) : entry.album_art && (
              <div className="ln-cover" style={HERO_COVER}>
                <img src={entry.album_art} alt={entry.album} />
              </div>
            )}
            <div style={{ flex: 1, paddingBottom: '4px' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 'var(--font-display-weight)', lineHeight: 1.05, letterSpacing: '-0.015em', color: 'var(--ink)', marginBottom: '6px' }}>
                {edit.editing ? titleField : entry.album}
                {!edit.editing && isMasterpiece && <span style={{ fontFamily: 'var(--font-label)', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginLeft: '12px', verticalAlign: 'middle', animation: 'ln-breathe 2.8s ease-in-out infinite' }}>Masterpiece</span>}
              </h1>
              <div style={{ fontFamily: 'var(--font-label)', fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-soft)', marginBottom: '12px' }}>
                {edit.editing ? bylineField : <>{entry.artist}{entry.year ? ' · ' + entry.year : ''}</>}
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                {edit.editing
                  ? flagFields
                  : displayRating > 0 && <StarRating rating={displayRating} size={15} glow={isMasterpiece} style={{ verticalAlign: 'middle' }} />}
                {!edit.editing && sentChip}
                {!edit.editing && (entry.favorite === true || entry.favorite === 'true') && <Chip tone="fav">Favorite</Chip>}
              </div>
              {/* Under the chips here as on the phone. The panel this replaced
                  could not sit in the hero — .ln-hero is a fixed 390px with
                  its content anchored to the bottom and clipped, so a 90px
                  card added in here grew upward and pushed the album title
                  behind the mark, and it went under the hero instead. A line
                  is the weight of the posted date already below it, and the
                  column runs to about 150px of the 354 it has. */}
              <div className="ln-sent-desk">{sentLineDesk}</div>
              <div style={{ fontFamily: fonts.mono, fontSize: '9px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-faint)', marginTop: '12px' }}>
                Posted {postedOn}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* The cover's address field, under the hero rather than inside it.
          .ln-hero is a fixed 390px with its content anchored to the bottom
          and clipped, so anything added in there grows upward and pushes the
          album title behind the header. Phones use the copy on screen one;
          this one is hidden there, or both would show. */}
      <div className="ln-cover-hero">{coverField}</div>

      {/* ── SCREEN TWO ── on phones this is the second snap screen: the header
          stays put at the top while everything below scrolls inside it, the
          way Recent Listens does on the homepage. On desktop it is a plain
          wrapper and the page scrolls normally. */}
      {!nothingBelow && (
      <section className="ln-screen-two">
      {/* Between the header band and the notes, and outside the scroller, so
          it holds still while the writing moves under it. Hidden on desktop by
          .ln-mini's own display rule — screen two only exists on a phone, and
          the hero above the notes is already doing this job on a wide window.
          Stood down while a correction is open: the fields being edited are
          the same facts, and a small copy of them repeating the answers next
          to their own controls is the same argument that takes the score and
          the chips off screen one. */}
      {!edit.editing && (
        <MiniCard
          entry={entry}
          coverSrc={coverSrc}
          rating={displayRating}
          masterpiece={isMasterpiece}
          onReturn={backToTheRecord}
        />
      )}
      <div className="ln-screen-two-scroll">

      <div id="ln-content" className="ln-content" style={{ maxWidth: '860px', margin: '0 auto' }}>

        {/* The album note, and under it the one way in to the entry for
            somebody who wants to write to its keeper (MessageForm.js).
            Drawn where there is a note — and always while a correction is
            open, from 2026-09-18 — "we need a
            place to add album notes if someone decides in edit when saved
            without any as well." A listen can be saved with nothing written
            since this morning, so the one section that only existed once there
            was writing had become the one you could never start. Same shape as
            the ghost tracks below it: reading shows what was said, correcting
            shows where it goes. */}
        {(albumNotes || edit.editing) && (
          <section className="ln-panel" style={{ marginBottom: '48px' }}>
            <MetadataLabel sticky>Album note</MetadataLabel>
            {/* 6px, the same gap a track note leaves under itself before its
                own bubble. */}
            {edit.editing ? (
              <textarea
                className="ln-write"
                value={edit.draft.notes}
                onChange={e => edit.set('notes', e.target.value)}
                ref={growOnMount}
                onInput={grow}
                aria-label="Album note"
              />
            ) : (
              <div data-pin-from={pinFrom} style={{ lineHeight: 1.95, fontSize: '15px', whiteSpace: 'pre-wrap', color: 'var(--ink)', marginBottom: '6px' }}>{linkedAlbumNotes}</div>
            )}
            {editedOn && !edit.editing && <p className="ln-edited">Edited {editedOn}</p>}
            {wayIn}
          </section>
        )}

        {/* Horizon lives under the Tracks heading rather than on its own:
            it is a map of the tracks, and clicking a bar jumps to one, so it
            belongs to the same stretch of page they do. The heading said
            Track Notes until 2026-09-24: a track note is its own kind of
            entry now, and this is the record's tracks. While a correction is
            open the count stands down — it would change under every key. */}
        {(saidTracks > 0 || horizonBars.length > 0 || (edit.editing && parsedTracks.length > 0)) && (
          <section className="ln-panel" style={{ marginBottom: '48px' }}>
            <MetadataLabel sticky aside={edit.editing ? null : tracksHold}>Tracks</MetadataLabel>

            {/* The hint sits with the bars rather than in the heading: the
                heading is sticky, and "click a bar to jump" makes no sense
                still sitting there once you've scrolled the bars away. */}
            {horizonBars.length > 0 && (
              <div style={{ marginBottom: '40px' }}>
                <div style={{ fontFamily: fonts.mono, fontSize: '9px', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--ink-faint)', textAlign: 'right', marginBottom: '10px' }}>
                  click a bar to jump to track
                </div>
                <HorizonBar
                  horizon={entry.horizon}
                  tracks={parsedTracks}
                  onBarClick={handleBarClick}
                />
              </div>
            )}

            <div>
              {parsedTracks.map((t, i) => {
                // Nothing said about it and nothing being corrected: the row
                // is not drawn, and the index it would have had stays with it.
                if (!edit.editing && !said(t)) return null;
                return (
                <TrackThread
                  key={i}
                  track={t}
                  note={edit.editing ? null : linkedTrackNotes[i]}
                  trackIndex={i}
                  editing={edit.editing}
                  draft={edit.draft.tracks[i]}
                  onField={(key, value) => edit.setTrack(i, key, value)}
                  onOpenDial={setDialTrack}
                  dialOpen={dialTrack === i}
                  gutter={snippetGutter}
                  play={snippet.playFor(t.num, t.name)}
                  snippetKey={`${entry.slug}:${i}`}
                />
                );
              })}
            </div>
            {/* The way out to the record (the previews brief), a door on the
                middle of the page as the song page's is (2026-10-29). The
                caption that stood beside it, Previews · 30s, came off the
                same day it went on (Miyel, 2026-10-13). Not while
                correcting. */}
            {!edit.editing && snippet.recordLink && (
              <div className="ln-doors">
                <SnippetLink href={snippet.recordLink}>Apple Music</SnippetLink>
              </div>
            )}
            {/* The way in, here, only where there is no album note for it
                to stand under. */}
            {!albumNotes && wayIn && <div className="ln-message-foot">{wayIn}</div>}
          </section>
        )}

        {/* Footer — the two ways out, as a matching pair. The posted date used
            to sit here; it lives up in the album's metadata now. */}
        {/* The way back leads, and the way up follows. It was a pair of
            worded pills — "← All entries" and "↑ Back to top" — and the first
            of them had stopped leading anywhere: the journal is where you came
            from now, not a separate page you go to.

            So it is the same control the rest of the site uses for this, the
            mark of where you land over the arrow for which way that is. It can
            sit here without crowding anything because it only exists at the
            very bottom of the reading, which is the one place nothing else
            wants. */}
        {/* The foot of an entry is bare while it is being corrected too, from
            2026-09-18. It had a rule across it, a caret back to the journal
            and an arrow to the top — kept for editing on 2026-09-17 when they
            came off the reading view, on the reasoning that a correction
            needs a way to end it.

            It does not: the editing bar is fixed at the foot of the screen
            with Save and Cancel on it, and it follows you down the page, so
            those two were a second way out placed where you would only find
            it by scrolling past everything. Miyel, from her phone: "in edit
            mode there are some stale carats, glyphs, and extra lines at the
            bottom of the entry." Stale is the word — they were left behind by
            a decision that had already been made. */}

        {/* No lineage picker here, and since 2026-09-15 no lineage rules
            behind it either: the column is parked, because an entry id
            means nothing in another copy's database. Who sent a record is
            the credit at the head of this page, and the trail a reader
            walks is SentBy.js. See database_actions.js, above the slugs. */}
        {/* The delete warning stood here until 2026-09-18 and nothing raises
            it any more: Delete asks on the ··· itself now, in two presses,
            rather than opening a correction with this waiting at the foot of
            it (see onDelete above, and the note on the tool in
            KeeperTools.js). What went with it is the sentence — that the only
            way back is a restored backup. That is a real loss and it is
            recorded here rather than pretended away; what the two presses
            keep is the part that was doing the work, which is that the act
            cannot be reached by reflex. */}

      </div>

      </div>{/* .ln-screen-two-scroll */}
      </section>
      )}{/* .ln-screen-two */}

      </div>{/* .ln-screens */}

      {/* The send sheet, at the foot of the page rather than inside the tools
          that opened it: the ··· files itself away the moment one is pressed,
          and a sheet mounted inside it would go with it. */}
      <SendSheet
        open={sending}
        onClose={() => setSending(false)}
        record={{
          album: entry.album,
          artist: entry.artist,
          year: entry.year || '',
          album_art: entry.album_art || '',
          collection_id: entry.collection_id || '',
          slug: entry.slug,
        }}
      />
      {/* The month's prompt (MonthPrompt.js): this entry's record and its
          writing as they stand, sent to Listening Notes on one press. Mounted
          here for the reason the send sheet is. */}
      <PromptSheet
        open={submitting}
        onClose={() => setSubmitting(false)}
        entry={entry}
        keeper={(keeper_name || '').trim()}
        prompt={prompt}
        onSent={tellPrompt}
      />
      {pinFrom && !choosing && <PinThisLine />}
    </div>
  );
}
