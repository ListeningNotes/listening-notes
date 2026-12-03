// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// library/definitions.js
// What the marks mean, in words that install.
//
// They ship in the second person, not the first, so a fresh copy reads as an
// explanation of the scale rather than as one journal's opinions hardcoded
// into everyone's software.
//
// Every one is editable. The owner can rewrite any label or body from their
// settings and their version is stored; anything they leave alone is not
// stored at all and keeps falling back to what is written here. A copy that
// never touches them holds nothing in its database.
//
// The keys are fixed. Custom marks are deliberately not a feature — a
// vocabulary everyone can redefine is a vocabulary nobody can compare across,
// and comparing is the point of two journals meeting.
//
// ── Three ─────────────────────────────────────────────────────────────────
// Not the rating scale: stars are everywhere, and a paragraph explaining what
// four stars means is a site explaining something its reader learned
// somewhere else years ago, burying the three that genuinely need it. Nor
// First listen, Revisit and Study, which were values of `relationship`, a
// column that is dropped.
//
// What is left is the three marks this site invented the meaning of, and
// Masterpiece is the one that most needs saying, now that nobody sets it by
// hand (DECISIONS).

export const DEFAULT_DEFINITIONS = {
  // ── the three marks ────────────────────────────────────────────────────
  masterpiece: {
    label: 'Masterpiece',
    body: 'An album with an entire five-star tracklist. Flawless.',
  },
  favorite: {
    label: 'Favorite',
    body: 'A track or album you reach for, separate from how you rated it. Plenty of five-star listens aren\u2019t favorites, and some favorites sit lower than expected.',
  },

  formative: {
    label: 'Formative',
    body: 'An album that shaped how you listen, whenever you first found it. Usually one you\u2019ve spent years with.',
  },
};

// Folds whatever the owner has stored over the shipped text, one key at a
// time. Per key rather than a whole-object spread, so someone who rewrote a
// label but not its body keeps the shipped body instead of losing it.
//
// Only known keys come out. A stored key that is not in the defaults is
// ignored rather than rendered, so old data from a previous shape of this
// file cannot put a stray row on the page.
export function mergeDefinitions(stored) {
  const out = {};
  for (const [key, shipped] of Object.entries(DEFAULT_DEFINITIONS)) {
    out[key] = { ...shipped, ...(stored?.[key] || {}) };
  }
  return out;
}
