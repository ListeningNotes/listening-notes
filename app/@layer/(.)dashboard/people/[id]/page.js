// Copyright (C) 2026 Miyel Brown
// SPDX-License-Identifier: AGPL-3.0-or-later
// app/@layer/(.)dashboard/people/[id]/page.js
// Your page about a person, opened over the desk.
//
// From a face or a name in the feed, or a door under a face in the friends
// pane. The page reads its own id from the address, so the sheet has nothing
// to hand it.
//
// ── It rises ──────────────────────────────────────────────────────────────
// It does not grow out of what was pressed, the way an entry grows out of
// its cover (data-grows, handoff.js): the press that opens this is a door
// under a face rather than the face itself, so there is no square for it to
// grow out of. Without one it falls back to a plain fade, which says nothing
// about where it came from or how to leave.
//
// So it rises from the foot, like the book, and a pull down puts it away.
// The pull is the layer's own; the arrival from below is what suggests it.

import LayerEntry from '@/components/main_components/LayerEntry';
import PersonPage from '../../../../dashboard/people/[id]/page';

export default function PersonOverTheDesk() {
  return (
    <LayerEntry label="A person" scrolls arrives="bottom" over="spine">
      <PersonPage layered />
    </LayerEntry>
  );
}
