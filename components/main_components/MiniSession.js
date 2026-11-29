// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// components/main_components/MiniSession.js
// The Mini session: the square + Listen opens where it is on the wall.
//
// ── The living wall, 2026-11-29 ────────────────────────────────────────────
// Miyel's direction of 2026-11-28 ("everything grows to the size it needs on
// your wall"; DECISIONS, The wall is alive): + Listen no longer lays a screen
// over the wall. It opens here, a square as wide as the wall, with three
// pages to swipe under three dots — Search, Drafts, Submissions — the
// session's own picker (AlbumPicker, `squared`). Her name for it, the same
// day: "Mini session".
//
// ── For now, a choice still opens today's listen ──────────────────────────
// The first piece of two (her pick: "chooser first"). What is chosen here is
// handed to the session page through this tab's storage (MINI_PICK) and the
// listen opens as it always has; the second piece moves the listen itself
// into the square. `takeMiniPick` is the session page's half of the hand-off.
'use client';

import { useRouter } from 'next/navigation';
import { X } from '@phosphor-icons/react';
import AlbumPicker from '../session_components/AlbumPicker';

const MINI_PICK = 'ln_mini_pick';

// The session page reads what the square chose, once, and forgets it.
export function takeMiniPick() {
  try {
    const handed = JSON.parse(sessionStorage.getItem(MINI_PICK) || 'null');
    sessionStorage.removeItem(MINI_PICK);
    return handed?.kind ? handed : null;
  } catch {
    return null;
  }
}

export default function MiniSession({ onClose, boxRef }) {
  const router = useRouter();
  const hand = choice => {
    try { sessionStorage.setItem(MINI_PICK, JSON.stringify(choice)); } catch { /* the listen still opens, on its picker */ }
    router.push('/session');
  };
  return (
    <div className="ms" ref={boxRef} role="region" aria-label="Start a listen">
      <button type="button" className="ms-close" onClick={onClose} aria-label="Close">
        <X size={15} weight="bold" aria-hidden="true" />
      </button>
      <AlbumPicker
        squared
        inline
        sheet
        onPick={record => hand({ kind: 'pick', record })}
        onResume={draft => hand({ kind: 'resume', draft })}
        onPickSong={song => hand({ kind: 'song', song })}
      />
    </div>
  );
}
