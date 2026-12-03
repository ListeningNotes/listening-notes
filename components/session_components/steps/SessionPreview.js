// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUUpLeft, BookOpen, PaperPlaneTilt, Plus } from '@phosphor-icons/react';
import { createPortal } from 'react-dom';
import { serializeTracks } from '../../../library/entry_formatter';
import FullPostPage from '../../../app/entries/[slug]/FullPostPage';
import { LayerHeaderSlot } from '../../main_components/LayerEntry';

// Step 3 — the entry, exactly as the page will print it, and the button that
// saves it. Not a rendering of its own: it is the entry page, handed a row
// that does not exist yet and told it is a preview. So what you see is what
// a reader will see, down to the sticky labels and the horizon, and any
// change to how an entry looks changes this with it.
//
// It stands on the same sheet an entry arrives on (`.lay`), over the whole
// session, because the entry's phone layout is two snap screens that need
// the viewport and would not survive being nested in the session's own
// scroller. And it is drawn at the top of the document, not inside the
// session: the session itself is a layer, a fixed sheet that scrolls, and a
// fixed sheet inside a fixed sheet is positioned against the outer one
// rather than the screen — which on a phone put the entry a scroll's worth
// too low and cut its foot off. A portal puts this where a real entry layer
// lives. A bar along the foot holds the way back and the save.
//
// Viewable at any time, from any step — a look at the page so far is how you
// find out what the note still needs. Saving waits for the album's stars. The
// pencil over the save is the way back to the writing — the same mark the
// entry's own keeper tools use for editing — and a swipe right or Escape
// does the same.

// How long the refusal shakes before the listen takes you to the stars.
const REFUSE_MS = 420;

export default function SessionPreview({
  album, artist, year, albumArt, genre,
  overallNotes,
  hasWriting, rating, Masterpiece, Favorite, Formative, entryType, receivedFrom, receivedFromUrl,
  tracks, trackRatings, trackFavorites, trackNotes,
  saving, saved, savedEntry,
  doSave, onBack, onAnother,
  // No stars on the record: Post? shakes no and hands back to the
  // listen, which takes you up to them (app/session/page.js, askForStars).
  unrated = false, onUnrated,
}) {
  // ── An album is saved with its stars ────────────────────────────────────
  // The stars are at the top and the notes finish at the bottom, so an entry
  // is easily posted with no rating at all. The word stays pressable — a dim
  // one would say there is a condition without saying which — and the press
  // is answered: the sheet shakes where the press was, then gives way to the
  // listen, at its stars, so it is plain why it cannot post. Reduced motion
  // skips the shake and goes straight.
  const [refused, setRefused] = useState(false);
  const refusing = useRef(null);
  useEffect(() => () => clearTimeout(refusing.current), []);
  function save() {
    if (!unrated) { doSave(); return; }
    if (refusing.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onUnrated?.(); return; }
    setRefused(true);
    refusing.current = setTimeout(() => {
      refusing.current = null;
      setRefused(false);
      onUnrated?.();
    }, REFUSE_MS);
  }

  // The row as create_entry would receive it, built the same way doSave
  // builds its payload so the two cannot disagree. No slug: nothing on the
  // page fetches by one, and the preview flag keeps it that way.
  const entry = useMemo(() => {
    const structured = (tracks || []).map((t, i) => ({
      number: t.number || i + 1,
      title: t.title,
      rating: trackRatings[i] || 0,
      favorite: !!trackFavorites[i],
      note: (trackNotes[i] || '').trim(),
    })).filter(t => t.rating > 0 || t.note || t.favorite);
    const derived = serializeTracks(structured);
    return {
      slug: '',
      album, artist, year: year || '', genre: genre || '',
      album_art: albumArt || '',
      entry_type: entryType || 'Personal Library',
      rating: rating ? rating + ' stars' : (Masterpiece ? '5 stars' : ''),
      favorite: Favorite, masterpiece: Masterpiece, formative: Formative,
      notes: overallNotes,
      tracks: structured,
      track_notes: derived.track_notes,
      horizon: derived.horizon,
      // The credit as the saved entry will carry it, so the chip on the
      // preview says from whom and links where the real page will.
      received_from: receivedFrom || null,
      received_from_url: receivedFromUrl || null,
      posted_at: new Date().toISOString(),
      edited_at: null,
      listen_number: 1, listen_total: 1,
    };
  }, [album, artist, year, genre, albumArt, entryType, rating, Masterpiece, Favorite, Formative, overallNotes, tracks, trackRatings, trackFavorites, trackNotes, receivedFrom, receivedFromUrl]);

  // Escape is the way back here, and only here — the layer under this
  // listens for the same key, and stopping it keeps one press from closing
  // the whole listen.
  function onKey(e) {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onBack();
  }

  // A swipe to the right is the same page-turn the rest of the session uses.
  const touch = useRef(null);
  function start(e) { if (e.touches.length === 1) touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }
  function end(e) {
    const from = touch.current; touch.current = null;
    if (!from) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - from.x, dy = t.clientY - from.y;
    if (dx > 56 && dx > Math.abs(dy) * 1.5) onBack();
  }

  // The sheet takes the focus so Escape reaches it.
  const sheet = useRef(null);
  useEffect(() => { sheet.current?.focus({ preventScroll: true }); }, []);

  // The portal needs the document. This only ever renders in the browser —
  // the session page draws nothing until the door has been checked — so the
  // body is there on the first render.
  const [host] = useState(() => (typeof document !== 'undefined' ? document.body : null));
  if (!host) return null;

  return createPortal(
    /* The preview is not the listen's layer, and has to say so. An entry page
       portals its nav row into whatever header slot it can find; from in here
       that is the listen's, one layer out, so the mark would go off the
       bottom of the screen and the preview would have no logo on it at all.
       Handing it null puts the nav back in the flow of this sheet, at the
       top of the page it is previewing — which is what the entry will
       actually look like.

       The ··· is already absent: the tools are drawn on a wristband and the
       preview passes none, because there is nothing here to correct, print or
       send. It is a look at the thing, not the thing. */
    <LayerHeaderSlot.Provider value={null}>
    <div
      ref={sheet}
      className={'lay ses-preview' + (refused ? ' ses-preview--refused' : '')}
      role="dialog"
      aria-label="Preview"
      tabIndex={-1}
      onKeyDown={onKey}
      onTouchStart={start}
      onTouchEnd={end}
    >
      {/* Keyed so a changed note re-mounts the page and its typed-in reveals
          rather than patching a page built for the old text. */}
      <FullPostPage key={entry.notes.length + ':' + entry.tracks.length} entry={entry} references={[]} layered preview />

      {/* ── The foot ────────────────────────────────────────────────────
          The editing bar, borrowed. When you open a correction on a real
          entry, the two things you can do with it sit on a solid band at the
          bottom of the page with a hairline over them — Save and Cancel, as
          .ln-word buttons. This is the same moment wearing different words,
          so it is the same bar.

          Not quiet underlined links over a gradient: a gradient fades the
          writing out under the buttons, which is right over album art and
          wrong over prose — the last line of an album note reads *through*
          the controls. A line and the page's own colour is how the entry
          solves that, and there is no reason for this screen to solve it
          twice.

          Why "Go back" is not Cancel: cancelling an edit throws the change
          away, and going back to the session throws nothing away at all. The
          words have to differ because the acts do. See .ln-word in
          entry.css. */}
      <div className={'ses-preview-bar' + (saved ? ' ses-preview-bar--done' : '')}>
        {!saved ? (
          <>
            {/* No "Previewing" in the slot the bar keeps for the word for
                what you are in the middle of: not everybody knows what a
                preview is. Two words, the way back and the way on. */}
            {/* A glyph over each word, as the listen's own bar draws them on
                a phone (session.css, every bar of a listen). */}
            <button type="button" className="ln-word" onClick={onBack} disabled={saving}>
              <ArrowUUpLeft className="ses-bar-glyph" size={21} weight="regular" aria-hidden="true" />
              <span>Go back</span>
            </button>
            {/* Disabled rather than absent while the record is untouched. A
                button that vanishes leaves you looking for it; one that is
                there and dim tells you there is a condition, and the line
                above the bar says what it is.
                The condition is not an album note but simply *anything* —
                a star, a mark, a heart, a word on one
                track. It is `hasWriting`, the same test that decides whether
                a listen is worth keeping as a draft, so the two can never
                disagree about whether you have done something. What is left
                is not a rule about what to write; it is what stops a press on
                a record you opened and never touched becoming an entry.
                And the album's stars as well — see `save` above, which
                answers the press rather than greying it.

                Post?, in green: the session's foot says Post, and this is the
                press that asks whether you are sure — the Discard? of the
                other end, in the colour this site keeps for live, and asked
                by being here at all, so one press posts. */}
            <button
              type="button"
              className="ln-word ln-word--on ses-post"
              onClick={save}
              disabled={saving || !hasWriting}
            >
              <PaperPlaneTilt className="ses-bar-glyph" size={21} weight="regular" aria-hidden="true" />
              <span>{saving ? 'Posting' : 'Post?'}</span>
            </button>
          </>
        ) : (
          <>
            <span className="ln-editing-label">Saved</span>
            {savedEntry?.slug && (
              <a href={`/entries/${savedEntry.slug}`} className="ln-word ln-word--on">
                <BookOpen className="ses-bar-glyph" size={21} weight="regular" aria-hidden="true" />
                <span>Read it</span>
              </a>
            )}
            <button type="button" className="ln-word" onClick={onAnother}>
              <Plus className="ses-bar-glyph" size={21} weight="regular" aria-hidden="true" />
              <span>Log another</span>
            </button>
          </>
        )}
      </div>
      {/* Why you cannot save yet, over the bar rather than in it — the same
          place and the same shape as the entry's .ln-trouble. In the bar it
          would have to share a row with two buttons at 9px uppercase, which
          on a phone is three things fighting for one line. */}
      {!saved && !hasWriting && (
        <p className="ses-preview-why">Nothing logged yet</p>
      )}
    </div>
    </LayerHeaderSlot.Provider>,
    host
  );
}
