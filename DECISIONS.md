# DECISIONS.md

Settled decisions and the reasoning behind them. One line each, with the why.

**This file exists so decisions don't get relitigated.** If something here comes
up again, the answer is already written down — read the reason before
reopening it. Add to this file when a decision is made, not when it is
implemented.

**The test for an entry, 2026-09-06: would a future session reopen this, or
repeat a mistake, without it?** If not, it does not go here. How a thing was
built belongs in its commit; a lesson that cost time belongs in the notebook
(NOTES.local.md) under Gotchas; a small choice nobody will revisit belongs nowhere. An entry is the
rule and one reason, six lines at most.

**What is here is what could come up again.** Settled history nobody would
reopen — the licence reasoning, the arguments behind decisions since reversed
— lives in [docs/DECISIONS-ARCHIVE.md](docs/DECISIONS-ARCHIVE.md), which is
not read at the start of a session. When a decision is reversed, this file
keeps the rule as it now stands and the archive keeps the argument it
replaced.

---

## The model

**Free software, one journal per person, hosted or self-hosted.** Nobody pays,
ever: hosting is capped to what can be run for free (`HOSTED_JOURNALS_MOST`),
and a copy of your own has no cap. Free is what keeps API relationships
simple — "commercial use" is the trigger clause in Apple's terms, and was in
Last.fm's while this used them.

**Listening Notes hosts journals, 2026-10-20 (Miyel; ruled out before, see
the archive).** Each lives at its own address under listeningnotes.blog with
its own database and lock, and talks to other journals as a self-hosted copy
does; self-hosting stays, and Make a copy and Bring your journal move a
journal between the two. Why: the door opened only for developers, and people
do not mind who serves the site — they want to own their data.

**There is exactly one Listening Notes, at one address.** It is the only place
the software comes from, which is what makes anything else claiming the name
self-evidently fake.

**Visiting someone else's journal opens the browser.** This is the model made
visible, not a defect. Their journal loads from their server under their
address; the address bar is the receipt. An iframe or proxy would rebuild the
platform behaviour the whole architecture removes.

**A link to another journal opens a new window, and that is what keeps the
installed app on screen, 2026-09-13.** On a phone the journal lives on the
home screen, and a link out that opens a new window comes up as a sheet
inside the app — their journal, at their address, Done to come back. A
same-window link would hand the whole app to Safari and lose the desk. So
every link to another journal — the inbox's, the address book's, the feed's
and the person's page's to come — keeps `target="_blank"`. The address in
the sheet is still the receipt.

**A website and not a desktop app, because everything social needs an
address, 2026-09-11.** A local app would be a private journal: no visitors,
no sends, no comparing, no feed, and no colophon leading anyone anywhere.
Hosting is not a route that was picked among others; it is what being
readable by other people requires.

**The QR is the brand's answer to the URL.** Self-hosting produces addresses
nobody wants to read, and the code is where that stops being a flaw. On a
home screen there is no address bar, so the code is not hiding the address —
it is the only form the address takes. Scanning someone's face to reach
their journal is the native gesture, not a workaround.

**No follower counts, no notifications, and no unread badges but one,
2026-10-20 (Miyel).** Presence is outbound: a journal shows what its keeper
is logging, and it never shows who is reading. It was opt-in until 2026-09-24
(the archive has why it stopped). The one mark is a dot, in ink, on the
keeper's own Inbox while something there is new: never a number, never seen
by a visitor, never a ping. Green stays the glow of logging now.

**The schema is additive-only, from 2026-09-06.** Migrations add columns and
tables and never rename or drop them: copies in the wild have to survive every
migration, and one that fails is somebody's journal that stops opening. The
draft window that allowed drops closed that day — what went, and the rule
about reading a column's values before believing a grep, are in the archive.

---

## Licence and ownership

**AGPL-3.0-or-later, copyright in Miyel Brown's legal name, DCO sign-off on
every commit, the two-line notice per file, and no rights to the name.** The
reasoning — why not GPL, PolyForm, CPAL or a 7(b) clause — is settled and in
the archive. Two of these still bind day to day: the DCO means the licence can
no longer be changed unilaterally once a contribution is merged, and the
licence grants no use of the Listening Notes name or mark.

**No tool is named in a commit, 2026-09-03.** Commits carry Miyel's name and
sign-off and nothing else: a `Co-Authored-By` trailer naming a model was
putting one on GitHub's contributors list, and nothing — not the licence, the
DCO or GitHub — asked for it. The 428 commits already carrying the trailer
were rewritten the same day, while nobody else had a clone.

---

## Structure

**On the keeper's phone the wall is home, and the art is a screensaver,
2026-11-25, her blend.** Her covers, full screen and always moving, open the
app while it loads and stay until tapped; they come back after ninety seconds
untouched, never during a listen; a tap scatters them to where she was. Since
2026-11-27 it carries the profile (below). The place with glass keys (2026-11-21) was rejected,
and so were a bottom bar and a thumb index: never a nav bar or tabs again.

**The profile is the screensaver, for everybody, 2026-11-27, her call.** On
a phone a journal opens, to keeper and visitor alike, on the moving covers
with the keeper low and light at the foot (face, name, marks, rig, links)
and their answers as a bubble from the face, above it, never over it. A tap
settles the covers into the wall. Inside, a visitor has Compare and Add,
nothing else. A big photo, stacked text and pins as a stack were all tried
that day and rejected: the music moves, the words stay few.

**The wall is alive: things open where they are, 2026-11-28, her call.** On
a phone a post opens in place on the wall, its cover grown to the width it
needs and the post unfolded under it; + Listen opens its own square (Search ·
Drafts · Submissions, then the listen itself) — no screen laid over the wall
for either, and no endless swiping from one post to the next. Friends become a
wall of faces, a dot (never a number) for something new or a message.

**A pinned line is lifted, never typed, 2026-11-25.** It is words from the
post's own album or song notes, chosen by tapping sentences (a phone cannot
select), checked when pinned and each time it is read; a line the note no
longer says is not shown. A box to type into invites performed writing.

**Nothing reads the database on a clock, 2026-11-25: a light in a window,
not a broadcast.** The beacon, the friends' beacons and the sign-in page ask
when a page opens, on coming back to it and on a pull down; the clocks kept
the database awake. A visitor sees a listen start when they look again. The
Board and Community's issue reading other journals are the next to look at.

**One motion rule, 2026-11-21: things happening rise from the bottom; things
that exist open where they are.** A listen rises. A post grows out of its tile,
the tile empty while it is open, and shrinks back into it — after a swipe, into
the tile of the record it ended on. A song's note unfolds under its row. No
fades, reduced motion included (her rule over the brief's crossfade).

**Rooms still swipe on a phone, 2026-11-21, her call.** The home brief
retired the rail (rooms reached by the glyphs alone); it was built, and the
same day she missed it, so it came back as it was. Swiping inside an open post
moves between records in the wall's current view and filters; the post covers
the wall, so the two never compete. Rooms stay mounted and keep their scroll.

**The frame: a top row, and the Listen bar at the foot, 2026-10-22, Miyel's
answers.** The band of words at the foot is gone. The keeper's face sits top
left and opens the card over the page; Home · People · Inbox sit top right as
House, Users and Envelope, and only the lit one wears its word, underlined —
`.ln-word`'s logic. Tap a word or swipe: the swipe is Home ↔ People ↔ Inbox,
and the card is no longer a stop. The archive has the band and the card pane.

**The face is in the top row on every page, People included, 2026-10-22,
Miyel's call** — over the People brief's "no face on People": the row keeps
one shape as you swipe, and the card is always one tap away.

**The keeper's top row has the LN. mark in its middle, 2026-10-23, her
pick.** Small, its dot green while a listen is open: when the big mark left
home it took the only sign of a live listen with it ("I do miss it").

**A visitor's top row is their face and the LN. mark, no words, 2026-10-22.**
People moved to the commons, so there is nothing there for a visitor to press,
and a visitor has no Listen bar. The Source line and the version still stand
at the foot of the card.

**The Listen bar is the foot of every page of the keeper's, 2026-10-22** —
part of the frame, not of home ("follow each page"). Where a page has its own
bar at the foot — a correction, the print bar, an open sheet — it steps down:
one row at the foot at a time. Phone first; the desk keeps its two pages until
she has seen the phone (her call). Not on a friend's page, 2026-10-26: it is
laid out as their home, and the bar read as a listen on their journal.

**The cross is one route, not two.** A swipe that navigated would unmount the
pane being left and lose its scroll. The gesture has to be continuous and
reversible, so both panes stay mounted — and both faces of the turning one,
which is also what lets the feed go on updating and the inbox go on counting
behind the card. Home is a horizontal scroll container and the browser does
the physics. Entries stay real routes — an entry has an address you can send
somebody and a pane does not.

**A page's controls go in the header the screen already has, 2026-09-20.**
Not in a row of their own under it: a second bar below the first reads as a
heading the page has not got. The cross's bar and SiteNav's right-hand slot
are the two real ones, and a control that belongs to one floor arrives and
leaves with it.

**A view control's mark names the view you are in**, not the one pressing
would get; the label says what pressing does. Settled twice in an hour on
2026-09-20, both ways round, and this is the way the archive's density
control and the band at the foot already read.

**Panes are named after the routes they absorb**, and those routes mount the
same component the pane does: `/archive` → Journal, `/about` → About. One
description of each thing, two places it can be reached.

**Dots on the beacon, a clear foot on the turning pane, 2026-09-15.** Dots
were ruled out against three panes and three carets — two vocabularies doing
one job — and with two panes they are the only one left: the active dot widens
rather than just darkening, which reads as a position instead of a count. No
side carets at all now. On the turning pane the foot is empty: anybody who got
there swiped or pressed the turn, and either way knows the way back.

**The down caret is the beacon's alone, under the dots, 2026-09-15.** It is
the one pane where nothing is visibly cut off — a whole screen of cover, art,
title and what came before — so something has to say there is more; the
turning pane scrolls and its writing running off the edge is the cue. No mark
over it: a side caret's mark named a destination worth knowing, and down has
only one.
The beacon has none since 2026-10-22 — a keeper's went for the Listen bar
the day before, and a visitor's when home became one page; the book keeps its.

**The light switch is the beacon's, top right, and nowhere else,
2026-09-15.** One home for it: the first screen of the journal, where it is
public (Settings is behind the password) and not sitting over somebody's
reading. It came off the entry pages' nav row and out of Settings the same
day. A sun and a moon — drawn as a switch on a wall for an hour on the
grounds that the component is called Lightswitch, and the file name was the
whole argument.

**A control is the mark, not a mark in a container, 2026-09-17.** Miyel
generally does not like the look of pills, and they had started appearing
wherever something needed to be pressable — a heart in a bordered lozenge, a
tick in a filled circle. The rule: a thing with its own mark wears it plainly
and earns its touch target from padding with a matching negative margin, so a
thumb gets its 44px and the eye sees only the mark. `.ln-pill` keeps its jobs —
navigation, and the one primary action a screen has — and stops being the
default shape for everything else.

**And a word is a word, 2026-09-21.** Save and Cancel on the editing bar were
an outlined pill and a filled one. A pill is the shape for something you could
turn on — a filter, a keeper, a pin — and editing is not turned on from there;
you are already in it. They are plain uppercase words now, the one that
commits on a hairline, and no tick or cross beside them. `.ln-word`, shared by
the four bars that share that band.

**The one verb on a screen may be filled, 2026-11-11, Miyel.** The rule
above, amended: no containers around incidental controls; the one primary
action on a screen may be filled, and it is always a verb (Start a listen,
Send). Filter chips may be low-contrast pills because they show state; the
selected one is filled. Panels hold content, not controls, and are the white
floating cards of the new look (her brief, the design pivot).

**One exception, 2026-10-21: the way into a listen is the Listen bar.** A
raised panel at the foot of home, the session closed: *Start a listen* at rest
(the brief's *Listen* "feels so odd", her pick, 2026-10-22), and a lowered
listen's cover, track and live dot — the only thing on the site shaped
like a button, because it is the only thing that starts something; it
licenses no second one (Miyel's brief, home and the session). The ring and
the keeper's chevron went for it: "everything leaves in exchange for this."
The ring of 2026-09-20 is in the archive.

**On a phone the bar floats over the wall, 2026-10-23, Miyel's pick.** A
panel 14 in from the sides, rounded all round, standing on the home bar's
line, with the wall running on under it. It was a footer flush to the foot
for a day (her ask, 2026-10-22), and the strip it stood on read as screen
lost: "cutting off precious room." Of four mockups she chose this one.

**No loose icons in headers, 2026-09-15.** The mark is centred and the sides
are for navigation. A single ··· is not a row of tools, it is a door, and it
is allowed. Anything that acts on the thing you are looking at goes behind
that thing's ···; the desk's rows are for places you go, not tools you use on
what is in front of you.

**The ··· carries six tools on an entry, each a glyph over a word,
2026-09-17.** Share, Edit, Credit, Send, Relisten, Delete — Share nearest the
door, because it is the shortest reach and the one most often wanted; Delete
furthest and red. Words appear at four tools and not on a
particular surface: three glyphs in a corner are learned in one press and six
are not, so six say what they are, in the band's own glyph-over-a-word. The
card's two stay bare. Measured, because it is the kind of rule that overflows
quietly: 326px of a 375px row, 290px of a 320px one. This amends the three
tools below.

**An owner's tools are one ···, top right, opened in the row, 2026-09-15.**
On an entry: Edit, Print, Delete. On the ID pane: Edit and Print. Owner only,
the same corner on both, and the same component draws them (KeeperTools.js).
The card is corrected from the card and not from a desk row — everything
editable is edited where it prints, which is a rule this repo already keeps
for the name, the photo, the prompts, the links and the rig. Two glyphs in
the corner were what made an entry read as a toolbar; a menu over the page
would be a third surface on a sheet that already claims sideways for the next
record and down for closing. Delete opens the correction's own confirmation
rather than acting — a destructive thing does not get a shorter path for
moving to a shorter menu. A visitor sees nothing there: sharing stays one
path, the album art.

**The ··· does not move when it opens, 2026-09-15.** The mark stays in its
corner, turns into the ×, and the tools file out of it one at a time — the one
that ends up furthest away leaves first — and file back in nearest-first. The
first version put the × at the other end of the group, so the thing you had
just pressed jumped across the row.

**An open ··· takes the nav row's mark off the screen, 2026-09-15.** Only
there. The sitewide row is 28px of padding either side of a centred mark, and
three tools and a door reach into it on a 375px phone — so the row becomes the
menu while the menu is open and the mark comes back when it shuts. The card
has two tools and 29px to spare and keeps its mark.

**A flip and then a slide were built for a two-pane cross and are both gone,
2026-09-15.** What is worth keeping here is that 0.4s on `cubic-bezier(0.22, 0.61, 0.36, 1)` — the entry layer's arrival — is
the curve everything on this site moves on, and it is what drives the rail now.

**The down caret is drawn by measuring the pane, never by being told.** A pane
is deep when its scroller overflows, so a copy with no beacon has nothing
pointing down at it, for free. Measured on the beacon only — it is the one pane
with a cover, meaning the one pane where something is cut off at a fold rather
than simply running on. Everything else scrolls, and content running off the
edge is its own cue.

**Home is one page, 2026-10-22:** the record, then the wall, in one scroll,
with no chevron, no floors and nothing settling between them — the top row
and the Listen bar frame it and nothing is cut off at a fold (Miyel: "it
doesn't really need it anymore"). On a phone the wall's bar sits at the top of
the wall, stuck under the row, as on a desk: the foot is the Listen bar's.

**A two-floor screen is two stops, and that is not a snap, 2026-09-20.**
The entry has it (the beacon did, until home became one page; the book, until
People became one screen, 2026-10-23: "there is no top and bottom"). The record
is one thing to look at and what is under it is the next; move at all and
let go and it finishes the journey, the way you were already going. It acts
only between those two, never past the second floor, and only with a hand
off the glass — so a thumb held half way holds the change. A snap owns a
whole scroller and pulls back on every throw, which is why there is none.

**No vertical snap anywhere on the cross, 2026-09-20.** The two-floor panes
snapped for a fortnight and the exception has now gone with the shape that
earned it: `mandatory` was safe only while a second floor was exactly one
screen tall with its own scroller inside it — two stops and nothing between
them. Giving those floors a peek meant taking the inner scroller out, because
a sliver of an inner scroller is one you can scroll before arriving at it, and
snapping over a five-screen feed pulls back on every throw. `proximity` was
tried in between and caught on a real phone, as it had in August.

**A pane scrolls the way a long page scrolls, and the way down is a press.**
The press lands exactly; `scroll-margin-top` on the second floor is what tells
it where to stop and is load-bearing with no snap in sight. What the snap was
for survives without it: a first floor one screen tall, a row at the foot of
it saying what is below, and — on the book, not the beacon — a peek of it.
**The large mark is the beacon's alone, 2026-09-15.** It was on every pane at
one height, so the square under it landed on the same line whichever pane you
were on — and that reason went with the centred card: there is no third square
and no line to keep. A crown is for a cover. The card and the desk carry a
small one in their own header instead, beside the pencil and the gear; on a
desk even that goes, because the bar over the journal already has it and two
marks on screen is two marks.

**The beacon floor's movements are named, and share one clock, 2026-09-19.**
`landing` is a record's flight into a session, `filing` is a saved listen
filing into the wall (the cutaway until 2026-09-24, the drop since),
`passing` is a record leaving the big slot for the top of the column while the
rest step down and the oldest goes. All 0.7s on the site's curve, except the
flight, which is crossing into somewhere else. A fourth movement on that floor
gets a name from Miyel and that clock, or it reads as a different room.

**A visitor's floor holds nothing under the record, 2026-09-27.** Add, Send
and the keeper's face are off the beacon for anybody who is not its keeper;
the row went whole and nothing fills the slot. A page served by another copy
cannot write to a reader's book or post a send, so no control implying it
ships. One way to add someone: copy their address, paste it in your own book.
A visitor reads; the keeper is on the card and nowhere else (archive: the row).

**Nothing on the beacon floor is a box, 2026-09-19.** Every control there is a
glyph and a mono capital. Four shapes were tried in one
day — a filled pill, the entry editor's round flag, an entry's squared tag, a
hairline between two words — and each was a box in a room that has none. The
tag shapes are an entry's and stay an entry's.

**Every pane is an object, then the writing underneath, 2026-09-15.** The
beacon is the record playing over the journal; the ID is who keeps this over
their words; the desk is your tools over the feed; the entry is the record
over the notes. The panes read as disjointed when the objects are not equally
object-like — the structure was never the problem, the objects were.

**The ID's object is the portrait: full width, square, the size an entry's
album art is, 2026-09-15.** A record in one pane and a person in the next,
measured the same. Both 4:3 crops lost against the real photograph — the
clouds around the shoulders do real work — and the writing starting below the
fold is the accepted trade. A licence of typeset fields was tried the same day
and it was a column of facts, not an object.

**You browse on the wall and nowhere else, 2026-09-15.** The ID pane is a
snapshot of a person, not a second journal, so an entry opened from it — the
pinned record, a cover in a count's window — is handed no neighbours beyond
its own folder (2026-09-25) and closes back to the card. It had the wall's order behind it and let you swipe
through the journal, which was the pane passing an order it has nothing to do
with. One layer at a time, too: a cover closes its window before the entry
opens.

**Masterpieces and Formative open a window; Albums and Songs do not,
2026-09-15 (Songs 2026-10-01).** A window of covers, no bar and no search — a
glance. Albums is the total, and a window of all of them would be the wall with
its controls taken off, one swipe away; the songs are the other total and get
the same answer. Only the two flag counts opening anything also says which of
the numbers mean something.

**No Favorites count, 2026-09-15.** Favourite applies to tracks as well as
albums, so forty favourite tracks across twelve records is not a number you
can set beside 14 masterpieces. Masterpiece and Formative are counted on
albums only, which is exactly why they work here.

**Four counts, 2026-10-01: Albums, Songs, Masterpieces, Formative.** The two
totals in ink, the two flags in their colours — how somebody listens, which a
genre list never says. Songs is how many track notes the journal holds, left
off at zero like the flags. Three counts until 2026-10-01, under *no fourth
metric*; the argument is in the archive. Typeset, not stamped: with a
photograph that size above them the photo is the flourish. Top genres below
the fold, one line. A machine-readable line was tried and cut — it references
a passport rather than being one.

**Down is a cover, not a gesture, 2026-09-15.** Down means cover-then-contents,
and two things have that shape: the beacon, which is the journal's cover, and
an entry's card, which is the entry's. The card and the desk are not covers of
anything — they are pages, so no second floor, no arrival, no down caret. It
settles the axis argument as a side effect: a vertical drag on a page is
ordinary scrolling, and nothing has to choose between arriving and scrolling.

**Desktop is an open book: the spine and the page, 2026-09-15.** The spine is
a quarter of the window, draggable and remembered per browser, and turns
between the card and the desk with a control in its own header. Three columns
gave the desk width whether or not anybody was at it. It kept that shape when
the phone went to three panes (Miyel: don't touch desktop, this fits perfectly
the way it is) — and it is still not a second markup tree. The two boxes that
make a spine a spine go `display: contents` under 769px, which turns the same
two pages into rail panes of their own.

**The desk is a hero and its rows, and nothing under them, 2026-09-15.**
*Start a listen* as the band, then Inbox, Feed, Address book and Settings. Each
is a place you go; none is a tool you use on what is in front of you, which is
the header rule's other half. Settings was a gear in the header for an hour and
came back to a row — headers hold nothing. The feed ran on down this pane's own
scroll and is a row and a page of its own now (`/dashboard/feed`), which is
what lets the pane be a hero, its rows, and stop.

**Drafts have no door of their own, 2026-09-15.** The picker lists unfinished
listens with a resume and a discard the moment you start a listen, which is the
only place anybody goes looking for one. A row on the desk pointing at a place
you pass through anyway is a signpost to a room you are already walking into —
and it existed only to carry a number, which cost a `COUNT` over the drafts
table on every poll of `/api/waiting`. Both are gone. A second *page* of the
same rows was never on the table: that is the `/dashboard/entries` mistake.

**The right page is what you are reading or writing, 2026-09-15.** An entry
opens there and so does a listen, with the spine untouched beside it; the
inbox, the address book, a person and Settings open on the *spine*. The rule
is which of the two a thing belongs to, and it decides every case: put a
lookup on the right and it is fighting a session for the same page.

**Which face the spine was left on is remembered, and is not a setting,
2026-09-15.** It is where somebody put their own left-hand page down, per
device, like a composition book falling open where you left it. A settings
row would make it a preference to administer rather than a thing you did.

**The beacon's band stands on the page colour, 2026-09-15.** The record was
blurred across the top of the journal under a wash for two days and read as a
panel stuck on the page rather than the head of it; the wall underneath
already carries every colour this journal has, and the art is in the cover
88px away. The same call as the session's dark glass over a blurred cover,
which went for the same reason: a blurred ground under type is the thing this
site keeps reaching for and keeps taking back out.

**On a phone the cover's colour washes down the head of home, 2026-10-23,**
fading by the name, bending the rule above with her yes: one colour, never the
cover blurred or cropped. A band of the cropped cover was built that day and
dropped: harsh, it repeated the Listen bar, and the top row got lost on it.

**The bars on the beacon's cover while live are built and retired,
2026-10-23, her call** — a visitor watching them could anticipate the score,
and the song on the beacon already says where a listen is. The drawing stays
(ListeningBeacon, `.beacon-floor`); the ratings never leave the listen, and no
column holds them. Turning them on is a migration and the writes (cover-listen,
53cf70cb).

**Prompts replace the free-text bio.** Nine openings in `library/bioprompt.js`;
a keeper answers three, one line each, and the answer completes the sentence —
`I can never skip — Voodoo, side two`. A blank box is a hard question badly
phrased: asked to describe yourself you write a paragraph about the project.

**The nine are fixed and every copy ships the same nine.** Writable prompts
would be the blank box one level up, and a fixed set is what lets two journals
answering the same opening be read against each other.

**Stored as key and answer, never as the sentence.** Wording will be revised
and must not orphan what somebody wrote. A key with no live prompt is dropped
on render, so retiring a prompt is safe and renaming one is a migration.

**"Looking for" is cut**, replaced by the prompt *If you're sending me
something, make it —*: the same information as a finished sentence, the one
opening addressed to the reader, and the reason the Send button exists.

**Top genres stays computed.** Computed says what somebody listens to and a
prompt says what they would claim; the gap is the interesting part.

**A free-text bio may come back as an optional field alongside the prompts,
and that is deliberately the later decision.** Easier to add than to take
away once people have filled it in.

**A pinned album, or song, goes on the card (song 2026-10-01).** One entry
from the owner's own journal, shown as art, tapping through to it: the only
image besides the portrait and the thing that stops the card reading as all
type. A track note pins as readily as a record — a song can be the thing
somebody is pointing at, which is why Formative reached it the day before —
and wears its folded corner, the song over `album · artist`. Below the name
and metrics, smaller than the portrait — the person is the subject and the
record is what they are pointing at. No label; art under a name says what it
is.

**The pin is set from the card, behind the pencil, through a search sheet,
2026-08-28.** It is a settings field, so it is edited with the other card
fields; a pin control on an entry is an admin button in somebody's reading.
More steps for the rarer action, which is the right way round. (Pinning from
the record was tried first and reversed the same day; the archive has why.)

**One pin, and the shape is the rule.** A single column, so pinning a second
record unpins the first with nothing to check, and `ON DELETE SET NULL` clears
it when the record goes. A list of three was tried and reverted — see archive.

**The dot row is gone.** Every destination it pointed at has a route, and a
fixed strip on every page pointing at places already reachable is 56px spent.

**Tapping the top of a scrolled pane returns to the top of it.** The bar is
the target. Only while the pane is scrolled: at the top there is nothing to go
back to, and a dead tap zone across the cover is worse than none.

**Sideways is a decision made at the top of a pane.** The side controls go
away once a pane is scrolled: down in the wall or the reading, the only thing
worth offering is more of what you are in. The swipe itself is untouched —
hiding a control is a hint; disabling a gesture halfway down reads as broken.

**Fifty covers at a time, and fifty more before you reach the foot,
2026-10-23** (Miyel: pages became "an infinite scroll", a reload back to the
first fifty). The pages never saved a download: the wall is handed every
record's summary and a cover loads near the screen. Past fifty you are
scrolling rather than looking — still true; the sticking band heading is the
answer, not a page. A new view draws from fifty again, at the wall's start.

**Nothing sits at the foot of the wall.** The foot of the archive is where
somebody has finished looking, and three links to elsewhere is the site
asking them to leave.

**The beacon captions itself, 2026-09-07, on Miyel's call.** One line under
the art, above the title, naming which of the three states below this is.
Reverses 2026-08-28 (the archive has why it came off). The idle art still
greys.

**The beacon is the listen, and Last.fm is gone, 2026-09-16.** *Now logging →
Last logged*, out of this journal's own sessions, on every copy. A scrobbler
says a file was played; this says somebody sat down with a record and wrote
about it, which is what the journal is for — and two of two testers failed to
connect one, Apple Music on an iPhone being unable to at all. It went while it
was still true that nobody had one set up, which is the cheapest moment a
removal ever has. The argument for keeping it is in the archive.

**The beacon is always on, 2026-09-24, Miyel's call.** No switch: every
journal broadcasts what its keeper is logging, and a copy that had chosen
Quiet broadcasts again after the update — chosen over leaving them quiet or
offering a way back, and said in the release note, the only place they are
told. `settings.beacon_source` stays, unread. The Quiet switch of 2026-09-16,
and the argument for it, are in the archive.

**The needle lifts; it is not thrown away, 2026-09-15.** Closing a record you
spent an evening with used to erase that listen and drop the beacon past it.
An ended needle stands as the most recent listen, keeping the track that was
open, until something newer happens. A record closed without a single track
opened is deleted — that is browsing, not listening.

**Closing a listen ends it, and an untouched one lifts itself after twenty
minutes, 2026-09-16.** Leaving the screen puts the needle down and coming back
lights it again; only posting and the picker did before, so a listen swiped
away went on claiming the beacon. Three hours was the first answer and was
excessive on first use — a beacon is a claim about right now. The clock is
interaction, never a tab sitting open, or walking away would claim you were
logging all weekend; and the expiry is enforced in the read, so a closed tab
or a flat battery needs nothing to run.

**The desk's door is green when the beacon is, not when a record is on the
desk, 2026-09-16.** Two facts on one control, deliberately: the words follow
the record, because pressing it is the way back to a listen; the green follows
the beacon, because that is the one colour here that means live and this is
where an owner sees it. They come apart — leave a listen and the door still
says Listening now and stops being green, which is true on both counts.

**Both "Last logged" and "Before that" are real listens, finished or not,
2026-09-15.** They come out of this journal — entries, drafts and lifted
needles — rather than off a scrobbler's history, where they were whatever
happened to autoplay. Logged means sat down with, not published: anybody who wants the posts has
the archive, and a listen written up over three evenings is still the thing
that was on. Somebody who sent you a record can see you sat with it, which is
the loop the send flow exists to close.

**The header belongs to the page, not to the listen, 2026-09-18.** The beacon
and the session each carried their own copy of a record, a name and a mark, so
every move between them was a hand-over between two objects — and an evening of
cross-fades, apertures, erases and settles proved that no animation hides one.
One header, three states (resting, choosing, listening), and the body is what
changes underneath it.

**One beacon, two sizes, 2026-09-18.** The beacon is drawn large on the pane
and small in the nav bar and the session's header — and the small one is a
single thing: the bar renders `.ses-head-beacon` in the session's own classes.
Never a second set of rules at the same size. Kept in step by hand they had
already drifted into three different objects, one missing the artist, one
missing the caption, one captioning `NOW LOGGING` whether or not it was. Cover,
record, artist, in both sizes, 0.625 apart on the type.

**A pull closes what you were reading; the picker closes by hand, 2026-09-18.**
Every sheet on this site goes back down the way it came up, with no close
button — an entry, the inbox, a person's page, the send form and the listen
itself, which is notetaking and saves as it goes. The album picker is the one
exception and keeps its ×. It is not a sheet you are reading, it is the front
door of a listen: you have come off the beacon to find a record, the search is
half typed, and a stray downward drag on a grid of covers puts you back on the
beacon with all of it gone. Where leaving has to do something first, the page
registers it with `useBeforeLeaving` (LayerEntry) — a listen writes its draft,
and a write that fails stops the sheet, so Escape and the desk's back caret
cannot skip it either.

**How each size says it is live, 2026-09-18.** The large beacon says it in
colour and says nothing in words — full-colour art against a greyed one, a
deeper shadow, and the lit dot on the mark beside it. The small one has no mark,
so it carries its own: a green breathing dot and the word `LOGGING`, centred
over the record. Idle, the small beacon shows neither — the greyed cover is the
whole signal, and the words that go on the large one's cover are illegible at
44px. A green hairline under the header was tried as the session's signal and
rejected: a line at the edge of a band reads as a border, where a green dot on
this site reads as one thing only.

**Deleting an entry keeps the listen, 2026-09-18.** The beacon reads entries,
drafts and the one live needle row, so a published listen's only lasting
record was its entry, and deleting one took the evening with it. `delete_entry`
now writes the album, artist, cover and the entry's own `posted_at` into
`sat_with` (migration 020) and nothing else — no writing, no slug, so the cover
draws plain and opens nothing, the way a draft's tile already does. Written
only on a delete: this is not a log of everything played, which stays ruled out
above.

**The dot says the beacon is live, 2026-09-15.** The brief said green should
mean playback alone and Miyel overruled it on the spot — one mechanic, not
two. With playback gone (2026-09-16) there is one thing left that lights it,
and the rule is what survives: the dot follows the beacon, not any particular
source of one.

**The canonical instance must not become the reference, 2026-09-15.** Miyel's
copy is the one with everything connected, so it shows states nobody else's
does — and a feature checked only against it is a feature checked against the
best case. The default is what a beta tester sees. This is exactly how the Last.fm
setup screen survived two failed installs, and how Last.fm itself survived a
week past the point where nobody could connect one.

**No fourth metric on the card — reversed 2026-10-01, for Songs.** The rule
was that four rows is the most a glance holds; a fourth count on the counts row
is not a fourth row, and a journal that writes about songs has two totals, not
one (Structure, *Four counts*). The glance keeps its rows: no new line on the
card came with it.

**Nothing about writing on the beacon.** The desk is one swipe right and
carries Start a listen and Messages; the cover was showing the same two
controls twice, a hundred pixels apart.

**No prompt on the card.** The card is the counted facts and the records; the
three prompts sit together on the screen below, which is what that pane is for.

**An entry is edited on the entry.** The list at `/dashboard/entries` was a
form for something you could not see while typing, and finding one entry among
many is what the wall's search already does. Two interfaces for one job means
neither is canonical.

**Editing is for typos, second thoughts soon after, and genuine mistakes — not
for revising a listen.** A relisten is a new entry; rewriting an old one
falsifies the encounter. That is what makes the edit stamp cheap.

**A changed note says so, next to the thing that changed.** "Edited {date}"
under that piece of writing, never at the top of the post: a stamp at the top
says only that something moved. An entry carrying five track stamps looks
different from one with a typo fix, and that visible difference is the
honesty. **Latest edit only, never a list** — a history is an audit trail,
which this is deliberately not.

**Delete lives at the foot of an entry's edit mode**, behind a confirmation
that opens in place, not a dialog dismissed by reflex, and not beside Save.
The delete cleans up after itself — comments, chain links, the pin — rather
than warning about the mess; the warning is two sentences.

**`source_entry_id` is parked, and its rules are gone, 2026-09-15.** It was
meant to point at the sender's entry for the same album, guarded by a
write-once rule, an `album_key` check and a cycle walk. Nothing could set
it, so that was forty lines protecting an empty column — Formative again.
**It cannot simply be wired to the send flow:** an `entries.id` is local to
one database, so a sender's id here is wrong or dangerous, and a send is a
visitor on *this* copy's form with their journal at an origin their browser
cannot read. Reviving it needs a reference that means something in both
places — their journal plus their entry's slug — and a send that starts on
the sender's own entry. The column stays (additive-only) and is still
stripped from public reads. Association would need its own column,
`prompted_by` — parked, not built.

**Everything editable is edited where it prints.** Fields on the card for
things a screen below it were a form filled in blind.

**The card is a glance; the reading is below it.** No prose on the card — a
face, a name, four facts and the ways to reach somebody. **The four facts are
one table**, the same label-and-answer shape for all four.

**The long note is at `/get/story`, and `/why` is retired.** The essay
answers *how did you get this*, which is asked at `/get`, where every copy's
About pane sends people — so it never stands between a person and the
button. **Linked from nowhere for now, 2026-09-22** (Miyel's call); it comes
back as a link at the foot of the steps.

**The bar is page colour and nothing else, 2026-09-06 / 2026-09-20.** Once a
pane has scrolled its crown away the row becomes a bar: page colour, flush,
what the pane has to put in it. **The crown is what arrives in it on a
phone**: it travels there as the beacon scrolls, shrinking as it goes, and
stays — one mark rather than a large one leaving and a small one fading in
behind it, which you could catch both of on a slow drag. A fade was a smear the covers dissolved into
and a hairline replaced it for five days; the hairline came off too, because
what is in the row — a name, a mark, a control — is what says header. Every
other page's nav row is the same. The crown and the small mark are never on
screen together, so it is still one mark; the wall starts under the bar so
its first row is whole.

**Each caret carries a mark for what is that way** — a card left, a book down,
a cog right for the owner and an `i` for a visitor. The caret is the verb and
the mark is the noun.

**The rig ships as rows and nothing else.** What the thing is and what it
does; the essay about why it matters stays out permanently — hardcoded it
would be one person's essay shipped inside everybody's software.

**Surprise gets a shake.** Shake the phone, a firework off the gold burst,
then `/shuffle`. Not built; the route waits for it.

**The card flip is dead.** Left *is* the About page. Having both means the
card exists in two places and neither is canonical.

**No journal names.** Nobody says "check out The Long Version" — they say "do
you have Listening Notes." Journals are named by their keeper.

**Titles read `{keeper_name} · Listening Notes` everywhere.** No exception for
the canonical instance; the mark is on every copy like the colophon.

**`keeper_name` is plain text; `display_name` is optional and card-only.**
Decorative Unicode gets mangled in PWA labels, feed readers and link previews.

**`/get` and `/specs` don't ship.** Drawer rule: blank on a fresh copy means
the page and its link don't render. These are Miyel's pages on Miyel's copy.

**A retired route only earns a forwarding stub if somebody has the URL.** A
stub ships to every install to redirect from an address that never existed on
their journal. `/about` earned its stub (months in the nav); `/why`, `/rig`
and `/dashboard/submissions` did not and are gone.

**`/dashboard` forwards home, 2026-09-06.** The desk is the right pane of the
cross and draws nothing of its own at the old address. The address stays
because Inbox lives under it and a bookmark should land somewhere.

**`/shuffle` stays, without a way in, 2026-09-06.** The shake is the only
entrance still meant to exist; deleting the route would delete the
destination of a gesture already decided on. Parked with Compare, below.

**`/archive` stays.** `/key` and the entry page's back link go there, and it
is the wall at an address. The pane absorbs the route; it does not replace it.

**The owner's pages rise from the foot of the screen over the desk, and are
plain, on the tokens, 2026-09-06.** Inbox, Settings and the printer: the
same sheet the send form uses, so reading what somebody sent, or changing a
key, never feels like leaving the journal. Plain because the desk is plain.
Each keeps its real address for a bookmark; signed out, Settings' sheet is
the password gate. **On a desk they open on the spine, 2026-09-15** — a
shallow stack over the left page, with a way back to the desk — so looking
one of them up never disturbs what is being written on the right.

**The Share door and the Instagram exporter behind it are gone, 2026-09-06.**
Sharing is an entry's own link and the card, not a page the owner exports
slides from. The desk is Start a listen, Inbox, Address book (2026-09-12)
and Settings. The slide drawing lives in git and on the `share-printer`
branch if a cover plate is wanted.

**The printer's door ships before the printer, 2026-09-06.** The glyph beside
the pencil, on an entry and on the card, opens `/printer`, which says the
press is coming — so the press lands where people have already been
pressing. `?entry=slug` travels from an entry; the card sends nobody,
meaning the profile. The press landed for the record on 2026-09-12; the
card's door still says so until its plate is reworked.

**What the printer is, 2026-11-03 (Miyel, trying it on her phone).** Save shows
the print in a pop-up, because no web page can write to a camera roll. An album
that turns sweeps, never a full turn (half of one shows a backwards cover). The
journal's print opens from the wall's line and is what the wall shows. Original
games only.

**A record's looks are separate exports, not filters, 2026-11-04 (Miyel).** Until
then every look kept one layout and changed only the wash and ink: right while a
print had to read as the journal's own card, wrong once a look is a costume somebody
chose ("they should genuinely be their own export"). Now the information is fixed and
the layout is not: every look draws the cover, stars, marks, title with artist and
year, horizon and the mark, no more and no fewer, in `looks/`, on one canvas scene.
A print is always the album's real cover: looks differ by layout, never by a version
of the art (2026-11-05). The card is the reading card exported, grey bars and red
hearts; Poster is the other layout, words and bars in one colour from the album (black or white on a colourless cover), the real cover gliding in; dots, colour layers,
sheets and a puzzle of colour shapes were tried and let go (2026-11-06). Each is Day
or Night (2026-11-06) and Animated or Still. Orbs, Levels, Reflect, Drift and TV
were added the same day to be judged; the names are placeholders. No gold for a Masterpiece:
a gold edge on every look and a gold trading card were tried and taken off (2026-11-06). Game, Mosaic, CRT, Paper,
Riso, dotted Halftone, Record, Solitaire, Sideways, Headline, Trading, CRT, Snake, Tiles and Flood were built and cut, and nothing moves to a beat (git has them, 2026-11-04).

**The printer is a mode of the entry page, 2026-09-13.** Press the glyph and
the first screen becomes the flyer, the way correcting is a mode: the card
you already know, full size, in the real type. A sheet of its own — a
scaled-down preview with rows of buttons — was tried twice that week and was
the wrong shape for the front door. Also learned: the layer slot holds one
page, so a printer route over an entry replaced the entry underneath.

**Styles live in eight files by surface, not with their components,
2026-09-06.** `app/styles/`: base, nav, journal, entry, idcard, session, get,
forms. A rule is found where its surface is; one kept inside a component is
found only by whoever already knows which. The one exception is ComingSoon,
which must draw when nothing else does. Import order in `layout.js` is the
cascade and follows the order the rules had in the one file they came from.

**A visited journal is a card, a beacon and entries, 2026-09-28.** The
About pane is gone. Nobody wanders in any more — they arrive because a person
showed them, and the explaining happens in person — so
a pitch for the software on the front of every keeper's journal was a public
door to the source, the thing the gate on `/get` closes. What that pane owed
a visitor stands at the foot of the card: the source link (a licence
obligation, AGPL §13), the version beside it, and the lock. The band is two
doors for a visitor and four for a keeper; the spine never turns for a
visitor. The pane's own two entries are in the archive.

**Give is the Friends header's left-hand control, Add its right, and it is
nowhere else, 2026-09-22.** One bare mark each side, as every header has —
the two side by side in one corner read as a toolbar, and the brief's second
door on the card was cut (Miyel). **Nothing counts gifts:** no totals, no
"3 friends joined", nothing reported back to the giver. A gift is a gift,
not a referral scheme.

**A gift link says `?gift=`, never `?from=`, 2026-09-22.** Give's code points
at `listeningnotes.blog/get?gift=<the giver's journal>`. Every page already
reads `?from=` as the reader's *own* journal and files it as their return
address (`noteArrival`), so a friend who scanned a `?from=` gift would be
signed as the giver on their next send — and a giver's own gifts pass on
their own copy, which is how it would have shipped.

**Give became Invite, 2026-10-21, Miyel's call.** Anyone can start a journal
at the front door, so a journal is no longer a gift: the code is an
invitation (a ticket) to the front door's Choose your address, `?invite=`,
and every `?gift=` link reads the same. The front door names the inviter and
hands them to setup in the setup link, keeping nothing. Full is full for an
invite too.

**A journal is handed to you by a person, 2026-09-28.** `/get` draws its
steps only when the link carries `?gift=`; without one it is two lines and
the Instagram, with no form, no waiting list and no coming soon. A self-serve
page hands out software; an evening with a record hands out software and a
reason to open it, and a stranger installing today would be stranded on a
copy with no updater. The gate is one condition in app/get/page.js, not a
rewrite: it comes off in one line when the install is ready for strangers.

**Source link on every copy** — one faint line at the foot of the card for a
visitor, with the version beside it (at the foot of the pitch pane from
2026-08-28 to 2026-09-28). §13 is owed to visitors,
so a signed-in owner sees no Source line and is not owed one; it satisfies
AGPL §13 whether or not anyone has modified anything. **It is an
environment variable, never a setting:** a fork owes *its* source, and anybody
who forks is comfortable with `NEXT_PUBLIC_SOURCE_URL`. The settings page is
about the journal, not the software. An untested default is a default nobody
has read — the first one pointed at a repository that did not exist.

**One header everywhere, 2026-08-28.** Mark centred, one control each side.
One arrangement is what makes the site read as one system.

**The mini beacon goes from everywhere but the beacon pane.** Repeated on
every screen the beacon becomes wallpaper, and a thing nobody looks at is
worse than a thing that is not there.

**Owner tools are server-checked, not hidden with CSS.** Hiding what the
browser finds still ships the buttons to everyone. Two icons, top left, drawn
only for the owner; at a third the pencil becomes a menu. **Admin controls do
not sit in the reading flow** — the chip row under the rating is the reader's.

**The cross's gesture problem is unsolved, and four things are ruled out,
2026-08-29, the fourth 2026-09-15.** Wanted: down should feel like arriving,
and you should not slide sideways out of a pane's lower half. Do not try again:
`touch-action` on the rail (Safari ignores it for the container's own axis);
`overflow-x: hidden` while a pane is scrolled (stops the vertical scroll dead —
the stutter); a hand-rolled horizontal drag (loses to native momentum); and a
narrow edge strip with `touch-action: none` on the strip alone, which on a real
device sent the reader to the beacon instead of turning the leaf — the rail took
the leftward drag and did what a horizontal rail does with one, which is go to
the pane on the right. `scroll-snap-type: x mandatory` is load-bearing —
proximity stops landing on a pane at all.

**The left edge belongs to the rail, and a trigger cannot live there,
2026-09-15.** That is the lesson of all four. `touch-action` does not take the
horizontal axis away from the rail from anywhere inside it — not on the rail,
and not on a descendant of it either, which was the last idea standing. The
edge strip was the approach that had worked for the entry layer's back-pull, so
it was worth one try; it was written, it passed every synthesised test, and it
failed the first real thumb. Anything sideways on the cross is the rail's, and a
gesture that wants to mean something else has to be somewhere the rail is not.
**A two-floor pane did not need the axis problem solved, 2026-09-07:** the
pane is the snap container, `y mandatory` over two screen-tall floors with the
reading in an inner scroller, rail untouched, no gesture code. The 08-29 run
was three changes at once with the rail lock live; on its own the shape works.
**The vertical half of that came off on 2026-09-20** — see "No vertical snap
anywhere on the cross" — and none of the rest changed: the rail's own
`x mandatory` is untouched, and it was never the thing being argued about.

**The picker holds the rail still, 2026-09-24.** Miyel: "don't let the album
search scroll left and right." While a record is being chosen the rail's
overflow-x is hidden and the × is the only way out; a sideways drag used to
back out of the picker onto the next pane. Not the lock ruled out above —
that changed the rail's overflow in the middle of a scroll, every time a pane
crossed a line. This one is set by a press and cleared by one.

**An entry is a layer over the journal, not a fourth pane, 2026-08-29.** Left
and right meaning different things depending on which row you are in is ruled
out: that is a mode, and modes make gesture navigation unlearnable. **On a
desk the layer is the right page, 2026-09-13, rewritten 2026-09-15,** with
the spine still beside it; the whole screen is the phone's shape.

**An entry expands from its cover, and sideways means the next page,
2026-09-02, amended 2026-09-25.** The sheet grows out of the tapped tile, the
way a photo viewer opens a picture. From the wall, left and right move
through the wall as one long run of pages — a folder's entries oldest first,
then the next record's — as it stands (search, filters, sort —
`library/handoff.js`), stopping at the ends, by `router.replace` so back
still means the wall (Miyel chose the run over stopping at a folder's end).
Closing is a pull down from the top of the first screen, Escape, or back. No
edge pull: sideways cannot mean both next and leave.

**The layer takes a sideways drag only where a record is beside this one,
2026-09-03.** On a form, or an entry opened cold, sideways is the browser's.
Forms rise from the foot of the screen and sink back on the pull down.

**The send page keeps its landing, and the wall is a chooser over it,
2026-09-03.** Focus the field and a wall of large covers opens over the page,
newest first; a picked cover flies down into the sleeve. A row of small
thumbnails is not how anybody recognises a record. The search folds accents.

**The URL stays real either way, and that is not negotiable.** Intercepting
routes, not a modal: tap from the journal and the entry is a layer; open the
same address from a link and it is the standalone page. One address, two
presentations — and the journal never unmounts, so its scroll survives free.

**The tile flip is gone.** A card standing in for the entry has nothing left
to do when the entry itself is one tap away and slides back off.

**The layer opens with the record already on it.** The wall already had the
cover, title, artist, rating and date, so the tile hands them across
(`library/handoff.js`) and the first screen draws at once; only the writing is
waited for. The grey skeleton stays for every other way of arriving.

**The layer has no close button on a phone.** A corner cross took the lights'
place; a bottom caret sat on the entry's scroll cue. What is left is the pull
down, Escape and back, which is what people reach for anyway. **A desk gets a
back caret at the layer's top-left, 2026-09-13:** with the journal in the
dock there is no browser back, and Escape alone is a way out nobody is told
about. Never on the phone.

**The record stays at the head of the reading, 2026-08-30.** On a phone the
second screen is a wall of text with the record a swipe away, so a strip
holds the least of it that says which one: art, name, artist, score, marks.
It carries no controls. Phone only; a wide window's hero already does this.

**A field is real only when it has a way to be set and a place it shows.**
Formative had a column, a definition, a token and a chip tone, and was set on
0 of 39 entries — nothing scored it and nothing drew it. A grep for readers
run forwards is as misleading as one run backwards. (The build-out and the
`relationship` migration it forced are in the archive.)

**The flags are marks, not words, and there are no tags.** Heart, SketchLogo
and Fingerprint in `--fav`, `--mp` and `--formative`. Worded chips are too
wide for a strip that has to leave room for an album title. **Fingerprint
stays, 2026-10-21:** a sprout was printed to cure its smudge at 12px and nine
other glyphs set beside it, and Miyel kept the fingerprint — heart, diamond
and a round print are three solid shapes; a sprout or a plant read oblong and
eco. Don't re-propose a new Formative glyph. **A sent record
wears an envelope, 2026-09-13**, in faint ink rather than a colour: it says
where a record came from, not what the keeper thought of it. The same mark
everywhere the others are drawn — the strip, the feed, the key. **Not
inside the entry's chips, 2026-09-14:** the first screen's chips are words,
all of them alike, and the marks are the strip's on the screen below; a
mark in one chip and not the others was also the row changing shape when
an entry landed over the journal.

---

**Lint gates a commit as a git hook, opted into per clone, 2026-09-26.**
`.githooks/pre-commit`, on after `git config core.hooksPath .githooks`. Not a
documented shell chain: one was written wrongly under `set -e` and let a red
lint through. Not switched on by `npm install` (a `prepare` script): that
would run `git config` inside every keeper's Vercel build. Not with the build
in it: the build cannot run beside the dev server, and a commit is seconds.

## The journal

**Three flags: Masterpiece, Favorite, Formative.** Each answers a different
question — the record, the track, your life. Not extensible; this is
deliberate. **Considered and rejected as flags:** Unfinished (needs a rating
exception and collides with "a journal of things worth writing about"), Live,
Sleeper, Comfort.

**Masterpiece is computed, not chosen, 2026-09-17.** Every track rated, every
rating five, and the mark appears; anything else and it does not. Nothing
presses it — not the session, not a correction — and the writer derives it
wherever an entry is written, beside `track_notes` and the horizon. It is not a
generated column, where it belongs on paper: `rating_value` is already
generated and already reads `masterpiece`, and Postgres will not let one
generated column depend on another. **Correcting a track from five to four
takes the mark off**, which is the point rather than a hole — the entry scores
what it scores. Favorite and Formative stay personal, and stay pressable;
Masterpiece is the one flag with an objective definition, which is what lets
the other two be subjective and what makes two journals comparable at all.
Checked before shipping: the rule agreed with all 40 entries, so nothing
gained or lost the mark.

**On a phone the session's head is her redesign as drawn, 2026-10-23:** the
cover at the left with the name, artist and stars beside it from its edge,
the marks under, the writing on the page with no box. Centred words, the
marks beside the cover and the marks heading a card were each tried that
evening and dropped ("busy", "disjointed"). Masterpiece stays absent until
earned. A desk keeps its column.

**Favorite applies to tracks and albums. Masterpiece is album-only.**
Masterpiece is a full five-star tracklist, which cannot apply to a single
track. **Formative is an album's or a track note's, 2026-09-30:** a song can
be the thing that made you. A track inside an album listen still has a heart
and no Formative.

**An album has many listens, numbered.** The number is computed from existing
entries, never chosen. Entries are never overwritten; a relisten is a new one.

**A record is its title, its artist and its year, 2026-10-13.** The wall
gathers, the listens are numbered and the tabs at the foot flip on
`album_key` and the four digits of `year` together: an artist can put out two
records with one name, and the second was filed as a relisten of the first.
Accepted with it: a relisten logged from a differently dated pressing stands
as its own record. Between journals the key is still `album_key` alone.

**A track note is its own entry, about one song, 2026-09-24.** Never a shorter
album entry and never part of one: `song` beside the record's `album`
(migration 025). Stars, words, Favorite and Formative — no tracklist, horizon,
album rating or Masterpiece. The heart was dropped on 2026-09-26 and came
back with Formative on 2026-09-30 (Miyel: "it just feels right… I think it
matters"). Its ··· is Edit, Credit, Send, Delete; nothing that counts albums
counts it — the card's Formative is still albums only, in the window it
opens and on the wall's filter too (2026-10-06), and the card's Songs
(2026-10-01) is the count of them. Written or corrected,
it takes the album listen's shape. One object doing both is
one confusing object instead of two clear ones.

**A track note is a listen to the beacon, 2026-09-26, Miyel's call.** Writing
one puts the needle down — NOW LOGGING, the song over the cover — and once
it is saved or put down it stands as the last thing logged, song and all,
exactly as an album listen does. The beacon's title is the song wherever the
entry has one; an album listen's says the record.

**No tool turns an album entry into a track note, 2026-09-25.** Briefed and
dropped the same day: with Albums and Songs in the picker nobody logs an
album to write about one song, so a converter would sit in a menu nobody
opens. The one entry already written that way is fixed by asking its
keeper. The rule under the brief stands: nothing in a journal changes
unless its keeper changes it — no update or migration edits an entry.

**Two shapes, 2026-10-13: a card, and a page for a record known only by its
songs.** A record with an album listen behind it is a card however many
entries it holds; one with only track notes is a page, its corner folded over,
however many, flat and in the album's own colour. The folder — a third shape
for more than one entry, 2026-09-24/25 — is gone (Miyel: "no more folder");
the tabs at the foot already say what else is in a record. Archive has it.

**A record with more than one entry opens to one and flips, 2026-09-25.** No
index and no landing screen — the record's own page was built and taken out
the same day. The only chrome is a band of tabs at the foot (Listen, Listen 2,
or the song; the one you are on in ink), and the header keeps the mark — dots
in its place were tried for a day. From the wall it opens on the earliest
entry; from anywhere else on the one pressed, with only its record either
side. Dates show once. The code still calls the set a folder (useFolder,
FolderFooter): since 2026-10-13 the word names the set, not a shape.

**The journal wall is ordered by a record's first entry, and never reorders,
2026-09-24.** A second listen or a song marked on a record leaves its tile
where it is: the wall is a shelf, not a feed, and its worth is finding your
first listen where you left it. Recency lives on the beacon, the recents and
the feed. A sort by latest would be a toggle beside the density control, not
a new default — parked until it is missed. The reversal is in the archive.

**The wall's views replace Sort, 2026-10-22, Miyel's call.** A filter takes
records away (genre, year, the marks); a view rearranges all of them. When the
views are built, Sort leaves the filter sheet and becomes the view: arrows on
the line, its name beside them for any order but the wall's own (her call,
same day) — "sort stays in the sheet on a phone" (2026-10-18) holds only
until then. The home brief's views gain an A–Z, so a record can still be found
by its name. **A grouped view's headings stick under the line, 2026-10-23,**
each sliding over the last; pressed, one lists every band to jump to — the
brief's "the thing that tells you where you are is the thing that moves you".
The last band or two land only as high as the wall's foot lets them, and the
heading then names the band before: no room is added at the foot (Miyel).

**The Filters icon stays the way into the filters, 2026-10-23, Miyel's
call.** The home brief made the count the button ("press the count to
narrow"); built and tried on the sandbox (branch `count-door`), she kept the
icon: "61 albums" pressed open beside the bands' own counts was
"repetitive". The count stays words, and stays off a phone's line.

**By color is a view, read off the covers, never stored, 2026-10-22, Miyel's
ask.** The page reads Apple's covers; one kept elsewhere is read by the server
(`/api/entries/[slug]/color`, the saved cover only). White, then one gradient
of hue, then gray to black — named bands guessed wrong ("I only consider two of
these orange"). The fun ones sit under the menu's rule: time of day, horizon
(the shape of the track stars), color, Shuffle. Search grows out of its magnifier.

**The filters drop from the line, on a phone too, 2026-10-22, Miyel's call**
("make filters match sort"): both at the views menu's compact size ("i
prefered the size of the sort view"), a list each; the sheet from the foot is
gone. The views are words, the filters a glyph beside each word: Album, Track,
the marks and Submission's envelope, then genre folded to one line and the
year. Nothing was taken out ("I just want it to look better"). The album size
is the views' (how the wall is shown), under the menu's last hairline.

**Definitions ship as editable defaults, and custom listen types are ruled
out.** Universal second-person text installs and the owner can edit any of
it: stable keys, editable labels and bodies, one JSONB column. Fixing the
vocabulary is what keeps two journals comparable.

**The swatch (rating distribution on the card) was cut.** You can see how
someone rates by reading their archive.

**Comparison uses one entry per `album_key`, most recent.** Never average
across listens. Compare rank order or z-scores, never raw stars — a generous
rater and a harsh rater with identical taste should score as identical.
**Applied 2026-09-13 as an offset:** across what two people both have,
their ratings are shifted by the average difference before a gap is
measured, and "rated alike" is within half a star after that — the simplest
rule that honours the sentence above and can be said in one line on the
page. Three records in common is the least the offset is trusted on.

**The cover is the control.** While a correction is open the album art is a
button: press it and the address opens underneath, with "Find it again"
re-asking Apple with the album and artist as now corrected — a wrong cover is
nearly always a wrong match. Outside a correction the cover is a picture.

---

## Sharing

**The printer's word to a reader is Share, 2026-09-17.** *Print* described the
mechanism and nobody prints anything; the tool makes a picture to post, which
is what everybody calls sharing. It takes the phone's own share glyph with it.
This softens the entry below rather than undoing it — the two things are still
two, and the tool's whole sentence says which one it is ("Make a picture of
this entry to share"). The address still travels by pressing the album art,
which remains the only path to a link and gets no control of its own.

**Two different things were sharing one word, 2026-08-28.** Addresses travel
freely, contents do not. **The printer** makes an artifact out of the owner's
writing: owner-only, server-checked, in the header. **Copy link and QR** pass
along an address: available to anyone, and on an entry they are one gesture
on the cover (below, 2026-09-12).

**An entry's cover turns into its code, for anyone, 2026-09-12.** Tap the
art and it becomes the code for that entry's address and the address is on
the clipboard — the card's gesture, the card's dots, the card's Copied line,
the card's corner badge. On a home screen there is no address bar, so the
code is the only form the address takes, and that is the argument for it
being on every entry rather than card-only. The code encodes the entry's
address, never the journal's.

**While the press is in the air the art breathes, on Miyel's call,
2026-09-12.** The pressed picture takes half a second to arrive, and a
cover that stays put for half a second reads as a button that did nothing
— the clipboard rule again. Tried the same day and not kept: the plain
code drawn at once, with the photograph developing inside it. It answered
the tap instantly, but it was a second picture replacing the first. The
pulse says the press landed without changing what is on screen; the plain
code stands in only when the press cannot be had.

**The cover's code is pressed on request and never stored; the row keeps
only the dot, 2026-09-12.** A pressed cover is 200–360 kB, and one per entry
would grow with the archive on every copy's free tier — `settings` reaching
310 kB on two pictures is the warning. So the picture is redrawn from the
art on each ask (a quarter second, on the server, because Apple's art cannot
be read in a browser), and `entries.cover_code` holds the proved dot with
the press's build and a fingerprint of the art and address: 21 bytes,
written on the first tap, never on save. Never verify on load; never base64
a picture into a row.

**Cards carry the mark only — no URL, and no code, 2026-09-12.** Printing
the address on everyone's cards advertises Miyel, not the software. A code
was tried the same day and cut: a story is viewed on the phone that would
have to scan it, so a code on a print does no work. Exporting copies the
entry's address for a link sticker; in person, the art on the entry already
turns into its photo code. A printed flyer would earn a toggle, not a redesign.

**No address is ever printed on a page, 2026-09-12.** A journal is shown by
its keeper's name and face; the address lives in the link and in the code.
Self-hosting produces addresses nobody wants to read, and the site's answer
is the code, not smaller type — so the address book's rows, the compare's
headings and the inbox's links say the name, and the public feed carries
`keeper_name` so another copy has one to say. A host is printed only when
nothing else is known, never by choice. **Two different QRs:** a journal's
About QR shares that person; the pitch pane's fixed code to `/get` went with
the pane on 2026-09-28, and Give's code is the one way to `/get` now.

**The photo QR: the photograph fills the dark modules, a dot of ink sits in
each, the finders and the alignment target are solid, 2026-09-11.** The
dots and the patterns carry the scan, so the picture keeps its tones and
the proof is by construction: the strictest reader passed both portraits
and all 39 covers at the smallest dot, where the photograph carrying the
code alone passed 21 covers on the most lenient. If a dot ever fails it
grows a step, ending at the plain code — something scannable always ships.

**Pressed on the server, judged by jsQR, one file with its ink flipped for
the dark page.** The judge is the strictest reader on purpose: what passes
it scans on any phone, and the answer is the same whatever phone the owner
holds — Safari has no reader of its own, which is how a beta tester's copy got
the plain code. The dark page's file is the light one with pure black and white
swapped at request time; the photo is banded so it never holds either.

**A code drawn by an older build is re-pressed on the owner's next visit;
one drawn by this build is left alone.** Every card ends up the same style,
and a save that fixed a typo never redraws a picture the owner already has.
The press also runs when the photograph or its framing moves, when the
address changes, and when a journal has a portrait and no code.

**Screenshots are not a threat model.** Don't fight them.

**Turning the card to its code also copies the address, 2026-08-29.** The
code is for a phone pointed at the screen; the rest of the time what is
wanted is the address, to paste into a send form. The copy says so on screen
— a silent clipboard write reads as a button that did nothing — and only on
the way to the code, never on the way back.

**Fixed layout, swappable background, and 9:16 is one frame.** On every
export variant the art, title, artist, rating and mark stay in locked
positions; the background changes mood, never information. A Story has room
for art and metadata together, so no carousel.

**The printer's options are the card itself, 2026-09-13.** Tap a line of
the card to leave it off; it fades where it stands, and comes back on a
second tap; the marks cycle chips, symbols, gone; a sideways swipe turns
the ground — the record blurred across the screen, plain day, plain night.
Six bubbles under a preview were sixty-four arrangements, most worse than
the default, with labels nobody outside the project knew. The paper on
screen takes the size picked in the bar, so the other shapes are seen, not
only saved; the card is scaled to fit whatever paper it is on.

**The print is the paper on screen, with no hidden margins, 2026-09-13.**
The saved picture kept bands for Instagram's furniture and a link sticker
that the preview did not show, and came out with the card smaller than the
one just approved. Anything a story needs kept clear is drawn on the
preview as a band, or not kept. On a phone Save is the share sheet — Save
Image and Instagram are on it — since no page can write to the camera roll.

**A print is the entry page's first screen on the record's own colour,
2026-09-12.** The cover blurred across the paper under the look's wash,
then the card a reader already knows from the journal: centred, the post's
chips, the post's stars. The first cut — the cover on plain cream with the
facts under it — was every other app's share card, and forty albums made
forty identical prints. Plain paper is not a look; the record is.

**An entry's link unfurls into a picture, 2026-09-06.** The framework's
`opengraph-image` file beside the entry page draws the card a message shows
— cover, keeper, album, artist and year, stars, marks — on the server, per
request, from the row the page reads, never stored. This is the visitor's
half of sharing; the printer is the owner's half. The journal's own address
draws none yet: that picture is the card, and the card is the printer's job.
A gift link to `/get` unfurls into `/get`'s gift card, "A gift from" the
giver, 2026-09-23 — a route (`/get/gift-preview`), because the framework's
image file never sees the query — and only when the giver's journal answers.

---

## The network

**Backups are two features, not one.** Neon keeps six hours. The owner's own
copy gets a scheduled local backup (`scripts/backup.mjs`, a daily LaunchAgent,
thirty kept); every copy gets `/api/export`, a button that downloads the whole
journal as one file. A schedule needs somewhere to write and something always
running, neither of which can be handed to a stranger without hosting them —
so the automatic one never ships and the manual one always does.

**One format, both paths.** `scripts/restore.mjs` reads the folder, the zip
from Make a copy, or the file inside it. The moment somebody needs a restore
is the worst moment to learn their backup is the wrong sort.

**Make a copy is one zip: a page per entry anybody can read, beside the
journal.json that puts it back, 2026-10-08.** Owning your writing means
reading it with nothing installed, and the JSON is legible only to this
software; one thing to keep was Miyel's pick over two. The pages say what the
entry pages say — the same credit rule, so a page passed on never names a
quiet sender — made in the browser (`library/carbon_copy.js`, no library).

**Nothing lists the tables, 2026-09-23.** The backup, the export and the
restore ask the database which it has (`library/whole_journal.mjs`), and the
restore reads its order off the foreign keys. Three hand-kept lists of seven
fell seven tables behind, the address book among them. Do not put a list back:
a table is left out by naming it where it is left out, never by forgetting it.

**The export leaves `secrets` out and the backup takes it, 2026-09-23,
Miyel's call.** Whoever holds the session secret can sign in as the keeper
without the password. A backup stays on the keeper's machine beside the same
keys in `.env.local`; a download travels, and no keeper can change the key
after. The cost: restoring an export into a new database means setting the
copy up first, with a new password. **The keyring stays out with it,
2026-10-20:** a passkey opens only the address it was made at, so brought
somewhere new it opens nothing. The backup takes both.

**Back up your journal is two presses in Settings, 2026-09-23.** Make a copy,
then hand it over: the share sheet on a phone, Downloads on a computer. The
copy is held in the page and never kept on the server — a backup kept inside
the journal goes down with it — and the journal never emails it; the phone
does (no email anywhere, below).

**A restore leaves alone every table its file does not hold, and never writes
`schema_migrations`, 2026-09-23.** A table a file does not mention is not an
empty one, and emptying it would lose the address book to an old backup. The
ledger is this database's shape, not the journal; written back, it would
re-run migrations over restored rows. It is read to refuse a newer backup.
**One exception, 2026-10-08:** a table outside the file that points at one
it fills, and is already empty, is emptied with them — Postgres refuses
otherwise, and a table a later migration adds would refuse every older copy.

**The feed is pull-based.** Every copy publishes `/feed.xml`; each copy goes
and checks. Nobody learns they were read. **One feed** — the two views of
2026-09-12 retired with the friends brief. **A shelf, not a river:** no
counts, no badges, no unread state.

**The feed is retired, 2026-10-23, her People brief.** What the people in
the book logged is People's wall, read from the same public feeds; the feed
was "a stack of other people's writing to get through". `/dashboard/feed`
forwards to the address book, a bookmark being a promise. Compare lives on
in the inbox, and the Board keeps the marks. The feed's own entry is in the
archive.

**Friends shows everyone's beacon, fetched through one route rather than ten
from the browser, 2026-10-06.** `/api/friends/beacons` fans out to the people
table in parallel with a short per-friend timeout and keeps its answer a
minute, so a keeper's open tabs cost their friends one round of requests
rather than forty a minute each. Friends' beacons refresh on a 60-second tier
rather than the keeper's own 15, because pulling down to refresh — on the
Friends pane first, every scroller to follow — gives a person a way to demand
*now* and removes the reason to poll fast. A fetch that fails is `unknown` and leaves the last known
state standing; a dot is never darkened by somebody else's slow deployment. No
presence is stored, there is no "last seen", and the number of people
listening is never shown. The public beacon gained `at` for the quiet line's
"2 hours ago"; an older copy never sends it and the line then gives no time.

**And it is never rude to other people's hosting, 2026-10-07.** A journal
that does not answer is asked half as often each time — one minute, two,
four, eight, ten at most — and at the usual rate again on its first good
answer, so a copy that is asleep is not asked every minute forever by every
keeper who has it in their book. The timer asks the first thirty in the
book's own order; the rest are asked when the whole grid is
opened and on a pull down, since a book of a hundred would otherwise be a
hundred fetches a minute, the browser's mistake moved to the server. A pull
does reach a journal in its quiet spell, once: a press is a person asking.
The room listens only while its pane is on screen; the last answer stays on
the faces meanwhile and coming back asks at once.

**Faces in the book are circles, 2026-10-07, Miyel's call.** With the
friends-room mock-up beside the page: "i do think the pfps should be
circles." It reverses 2026-09-19, when the faces became the record's rounded
square on the grounds that a journal is a shelf of records. A person is a
circle and a record a rounded square, which also tells the two apart in the
band of cards, where both are drawn. The rest of the site's faces wait on her.

**Friends' top: the line, Your friends, three glyphs and a drawer,
2026-10-27 (her Friends brief, step two).** Add · Find (past twenty) ·
Ticket, each a glyph over its word (kept over words alone, her pick). The
row is five faces that fit, never scrolling sideways; See all under it, the
caret under the words, or a drag down opens the rest in place. Waiting
first, then logging, then shuffled — never by name. New under the chin,
never a count. The stop's word is Friends.

**A face opens onto what waits from them, and only that, 2026-10-27.**
Sends Listen · Dismiss, waves Wave back · Dismiss (her words), words Reply ·
Words · Keep, each a glyph over its word; a message is never deleted. Nothing
about the person: its head goes to their page, where Remove
lives, and a face with nothing waiting goes straight there (the first panel's
two halves "don't overlap well"). New clears when the face shuts.

**Headlines hold what friends did, from their public reads alone,
2026-10-27.** One sentence per friend logging or logged in a fortnight,
newest first; never what they sent you, which is the faces'. Nothing that
never leaves their copy (unfinished listens, sides). A number inside a
sentence about one evening is description, her answers: "twice before
noon", never a tally or a ranking.

**New on a friend's record lasts until it scrolls past, 2026-10-27.** A
fortnight after it was logged at most; it clears when it leaves over the
top, or — on screen whole — when Friends is left, or a short wall would say
New for two weeks. A flag in `seen_records`, sent nowhere ("New means I
haven't seen it").

**Strangers: one thing at a time, thirty days, closed doors, 2026-10-27.**
Held on the receiving journal's doors, in its database, by the sender's
address (`arrival_refused`) — never the sender's client, never memory. Let go
closes the door (`closed_doors`) until they are added; removing is not
blocking. A refusal says so in words, and the sender's copy keeps what they
wrote. A friend sends as many as they like (Miyel, 2026-12-02, undoing one
unanswered send at a time); the doorman's ten-minute count still holds.

**Words: one conversation per record, never a list of them all,
2026-10-27.** One friend's page holds theirs, record by record. Your side is
`said_back`, kept from the day it shipped and never backfilled; the page says
from when (her answers).

**The Inbox is retired and Community is the third stop, 2026-10-27.** Every
thing in it has a home: a person's things on their face, strangers in the
row, what is still out under the friend's wall, the LN. Admin letter pinned
on home, problem reports under Report a problem. `/dashboard/inbox` forwards
to Friends, which `/dashboard/people` draws on a desk too. Community is the
Board until its own brief.

**Pin is gone, 2026-10-26, her call ("Not needed").** Nobody in the book
stands above anybody else; `pinned_at` stays, as every column does, and
nothing reads it.

**The directory, 2026-10-07, Miyel's call, and no longer ruled out.**
listeningnotes.blog keeps a table of the journals on the Board — the address,
the code it proved it with, when, and the last beacon seen. A copy draws the
Board from DIRECTORY_URL and fetches no beacon itself; it is public, and a
stranger pressing through to /get is the point. Since 2026-10-08 it keeps
each listed journal's records too (below); never the writing.

**Counts of the whole community are not counts of a person, 2026-10-07.**
The Never list's rule is about a number attached to somebody — listens,
gifts, who added whom, who is reading. The directory may say how many
journals are listed and how many are logging right now, because neither names
anybody and neither can be grown. A row is a name and a beacon, never a
number beside a person (Miyel, amending the rule rather than excepting it).

**Being on the Board is the default, proved by the address, 2026-10-08.**
Miyel: "on by default for everyone" — every journal already serves a public
journal and beacon, so the Board publishes nothing new. Said plainly at
setup; off with one switch in Settings; one note on the Board until it is
dismissed. The proof is unchanged: a code from the registry's secret, served
back at /api/public/listing; delisting needs the code and the journal to have
forgotten it. (Off by default and a press, 2026-10-07, is what this replaced.)

**People is your friends alone, 2026-10-24, her call.** It reads the
book's feeds, never the Board's list; finding people is the Board's (Add's
name search and its way there aside). Whose records — Your friends · Your
records · Everyone's — stood for a day and went: Your records was strangers
on your own records, which the Board shows itself. The wall is home's; covers
wear their loggers' faces, yours first when you have it too (not a gold dot).

**A visitor's People holds the Board's public parts, 2026-10-07/08.** Miyel:
"strangers and visitors can see this page." No Friends, no switch, no checks,
and nothing ordered around the keeper — your records are the viewer's own,
so a visitor has none.

**No friends of friends; address books are never published, 2026-11-11.**
Miyel: "maybe it's just whoever is in our community, posting to the world."
The community is whoever is on the Board; nothing publishes a keeper's book,
so Keep private went with it (`people.private` stays, unread). Song chains
— who sent a record to whom — are a different thing and stay. Don't bring
back /api/public/people or "a friend away" (docs/DECISIONS-ARCHIVE.md).

**Community is the month's prompt, and it replaces the Board, 2026-11-11,
Miyel.** The globe tab is the current issue: the prompt, and the records
keepers sent to it, ringed by arrival, never ranked. Nothing reports to the
canonical copy; one thing is sent to it on a keeper's press, which is the
month's prompt as already built. A record nobody sent has no page. The
Board's list, sections and search go (docs/DECISIONS-ARCHIVE.md if found).

**Quotes on the Board are a keeper's own words, 2026-10-08.** Miyel: the
rule was "about people writing on other people's journals... nobody's words
about albums or comments, not this." A line from a keeper's own public entry,
linked to it, may stand on the Board; a visitor's words never do.

**Their note may sit beside yours on your page about them, 2026-10-24** —
(on their post since 2026-10-28, read with the post; the route stays for
older copies that ask it) —
a friend's, or a stranger's off the Board, whose page opens by their address
(her words the same day: "even if its a stranger").
Her compare brief: reading what they actually said "is the entire point". It
is their writing shown in full outside their journal, which the Board's quote
is not, so it is held to three things: one entry at a time through
`/api/public/notes/[slug]`, never a list; read live and stored nowhere; their
face on it and their entry one press away. A quiet entry gives nothing.

**Compare may set your taste beside theirs in numbers, 2026-10-24.** Her
words: see "at a quick easy glance how you two compare… even if it's a
stranger." Each side's share of its records by genre, decade or stars, and
the cards (top genre, Masterpieces on what you share), describe taste; the
no-counts rule is about a score somebody could grow, and nothing here ranks
anyone. It stays on that page, the keeper's alone; never a row or the Board.

**The directory keeps each listed journal's records, 2026-10-08.** Titles,
stars and marks, read from the public feed by the same job — never the
writing. A quoted line is read from the keeper's own journal by the viewing
journal's server (below), kept ten minutes, and never goes to the directory.
Not yet, by the brief: forums, a "most active" view, follower counts.

**The Board reads through one route, 2026-10-08.** Miyel: "keep the fan-out
behind a single route, the way /api/friends/beacons already is", so what is
behind it can become one cached crawl on a server "without touching a single
component". /api/board on every copy is the Board's only source: the first
screen, search, the keeper's records matched, and the lines (read on demand,
2.5 s each, back-off, only from journals on the Board). Never a browser crawl.

**Reading the directory is not phone-home, 2026-10-07.** The Board loads
when People opens, with no press of its own. Miyel: "not what i meant by
reporting home. dont worry about that here." The rule is about a copy
reporting on itself — analytics, installs, banners — not reading a list.

**The Board refreshes itself when it is looked at, 2026-10-17.** Miyel: "go
with option 1", over an outside cron or GitHub's scheduler — nothing to set
up, nothing runs while nobody looks. After a read of /api/directory, one
round asks only the journals due (logging within the hour, every minute;
otherwise every thirty; doubled per failure up to three hours), each claimed
so two looks never ask one twice. Never a vercel.json cron (every copy's).

**A wave is the second thing one journal may put in another's inbox,
2026-09-23.** A send was the first and a message is the third (below), and a
wave carries a name and an address, never words — the route refuses any body
with more. The
recipient asks the journal its name and keeps that, not the one handed; a
second waits on the first (below); Leave it deletes. **Nothing is reported
back:** a waver never learns what the other copy did.

**Wave once added, and one at a time, 2026-10-26 (Miyel's Friends
answers).** Adding stays silent, and a friend's page has no Wave (her
call). A wave from somebody not in the book is answered by adding them,
one from somebody in it by Wave back. The receiving journal keeps one per
sender until its keeper lets it go or waves back; a second is kept as
nothing and answered the same, so the waver still learns nothing.
**The inbox says "[name] waved" and never "added you"** (Miyel, 2026-09-23):
the wave is the quiet codeword for "I added you, add me back", and spelling
it out was offered and turned down.

**A new journal learns its giver from the deploy, or from a scan, and never
from our server, 2026-09-23.** `/get`'s button pre-fills `GIFT_FROM` on the
new project (`env` + `envDefaults`) when its gift card shows — only then, so
it carries whose gift the page said; setup reads it after the claim and
offers "Add them to your address book and wave", ticked. Where it did not survive,
setup offers the camera: the Give code carries `?gift=`. Vercel's
`redirect-url` is ruled out — it would hand the canonical server every
gifted install's address and repository, the log a phone-home keeps.

**Setup's gift screen is a hello, and it never blocks, 2026-09-28.** The
screen before the home-screen step says *[Giver] gifted you this journal*,
then *Say hello?* over the one ticked choice, add them and wave; the wave
carries a name and an address and nothing about the gift. A hello that
cannot be sent finishes setup anyway and is said once on the next screen —
until then a failed add held the screen. The giver's wave back is what
teaches the new inbox. Both hellos are chosen; skipping is never mentioned.

**A returned send is an arrival, and this copy keeps it, 2026-09-22.** When
somebody in the book logs a record this journal put them onto, the match
(the feed's, People's since 2026-10-23) hands it to this copy's server and the inbox shows it among the sends —
"Came back", the dot until opened, no count. A table of its own (`came_back`),
because a copy kept no record of what it sent (it does from 2026-10-15, below). **The first write of its
kind:** the browser telling its own server what it read on somebody else's
public journal — within the model, since everything social lives on your copy.

**A copy keeps what it sent, 2026-10-15.** A send made from this copy is
written to `sent` once the other journal takes it, for the inbox's Sent door
(Miyel: "waiting to be returned, basically"). It waits until a `came_back`
row names the same record from the same journal, or until its keeper removes
it; a send the other keeper archived is never known. No count, no age, no
reminder, and nothing before that day was kept.

**Everything social lives on the visitor's own copy, 2026-09-12.** Their
copy holds their addresses and does their comparing; other people's journals
are things you read. The `?from=` link of 2026-09-10 is retired: it only
worked for somebody arriving from a link their own copy had written — an
inbox link, and nowhere else — and a text, a code or a shared card carry
none. Storage is per origin, so the link worked against that grain; the
argument it replaced is in the archive.

**The address book is a place on the desk, and a person in it is an
address, 2026-09-12.** Not a relationship: somebody can be added, compared
against and never have sent anything. Sends are a layer joined from
submissions by the same address, never what makes a person exist. The
`people` table holds the address and the name their journal gave; the face
is read off their journal and never stored.

**Adding is one-sided, and there is nothing to accept.** It is you writing
down where somebody lives. An accept flow would mean reaching into their
journal from outside — the phone-home already ruled out. Asymmetric by
design, the shape of RSS: nobody learns they were added.

**An address arrives without typing.** The Add press on the journal being
read copies its address — the one thing that journal can do for a copy it
cannot see, and it never learns whether the visitor keeps one; a send that
carried a journal has a button in the inbox; a card's or a cover's code can
be scanned. The paste field is the fallback for an address read aloud.

**A journal that moved says so, and a book changes only on its keeper's
press, 2026-10-21.** Its keeper puts where it lives now in Settings; its
beacon says it, visitors are sent on, and a friend's Inbox shows "[name]
moved" with Update (Miyel's pick). Never written into a book by itself: a
journal taken over could otherwise move its friends' sends and messages
anywhere. Never the journal's own address, which is a circle.

**Update carries a move through the journal, never into an entry,
2026-10-21.** The press changes the friend's address in the Outbox,
came-back rows, waves, messages and sends with the book, all at once; a
credit on an entry keeps the address it was sent from. A journal keeps the
addresses it lived at (`moved_from`, private), so its sends from there are
still its own when they come back.

**A friend's page is their journal, drawn by yours, 2026-10-26 (Miyel's
Friends answers).** Visit opens `/dashboard/people/[id]`, laid out as home
("just like an owners page"): home's row with their face and name, Compare ·
Added for its rooms, their beacon, the line, their wall — home's components,
their public rows. "The page is mine, the data is theirs": nothing framed,
and (since 2026-10-28) their entries open here too. Compare is a view opened in place at the
top of the page — her pick over a screen of its own, 2026-10-26 ("the way
you have it designed now is great"); main's versus screen joined it
2026-10-28, its faces and facts kept above the shared records (her call).

**Compare is two, 2026-10-28, her split: "comparing a listen vs comparing
with a full person".** The person is Compare on their page: the two of you,
face to face, the facts, a wall of the records you share. The listen is
their post (ListenCompare.js): Compare in its top right, where you have the
record too, sets your listen beside theirs, and a shared record pressed on
their page opens the post that way — "skipping a button".

**A friend's entry opens inside your journal, 2026-10-28, her ask ("not a
separate page overlay").** `/dashboard/people/[id]/[slug]` (her name) reads
it as it opens, on this copy's server, from the public `/api/entries/<slug>`
any visitor reads, and your entry page draws it in a Bookplate of theirs: no
keeper's tools, no links into your archive, nothing stored or listed. Words
written there go through your outbox, kept for Words.

**The page about a person stays on your copy; their journal gets no door
to it, 2026-09-13.** Considered: their right pane offering "Compare with
you" when you arrived from your own book. Ruled out as a mode — right would
mean the pitch for anyone who came by text or code and compare for you —
and it would reopen the address-in-the-link rule for one convenience, wait
on their copy updating, and land in a sheet that borrows Safari's sign-in.
Their journal is the thing you read; your page about them is where you
think about them, and the feed's face is the way there.

**Lineage runs backward only, and that is the feature, 2026-09-12.**
Walking upward gives everyone who passed a record before you; nothing sees
forward, because the link to the next person exists on their copy. The
forward half arrives through the submissions feed when somebody in the book
credits you — from them having written something, not from anything being
tracked. The Submission chip on an entry opens the chain. **Walked by
address, not by id, 2026-09-15:** each hop follows `received_from_url` to
that journal's public feed and finds their entry for the same album
(`Chain.js`), which works across copies where an id cannot.

**`received_from` is published per entry, and the sender decides,
2026-09-15.** Public credit is the default; quiet is a choice — and it is the
*sender's* choice, because the credit puts their name on somebody else's
public journal and they had no way to decline while the keeper could already
clear the field. The send form asks (`submissions.quiet`, off by default) and
the answer rides into the entry. The keeper can set it too, for what the form
cannot reach: a credit added by hand from the address book names somebody who
was never asked. One flag, two ways in, honoured in one place — `withoutChain`,
so the entry, the wall and the feed cannot disagree. **Built
2026-09-13 as the feed's credit, and on the entry itself 2026-09-14:** a
Submission entry carries `received_from` and `received_from_url` on every
read — the feed, the wall, the entry's own page — and on no other kind of
entry. The address is what a sender's copy matches on; the name only for
entries from before the address travelled. The quiet toggle is still owed.

**The sender is a line on the entry; only the trail is behind a press,
2026-09-15.** *Sent by*, a small face, a name linking to their journal, under
the chips and always visible — and nothing about what they thought of the
record, because that is their journal and comparing the two is their page in
the address book. Behind the press is only the trail: a `+2` opens a
horizontal band of who carried the record before them, with each hop's
rating, which is the record's history rather than a second opinion. No trail,
no pill. The Submission chip stands down wherever a name is printed and stays
where one cannot be. This reverses *the sender opens; it does not display*
of 2026-09-14, one day old; the argument it replaced is in the archive.

**Send and credit in the machinery; "put on" where a reader sees it,
2026-09-22.** The entry prints *Put on by [name]*, the correction panel asks
the same, and a person's page says what they have put you onto. The inbox,
the send sheet, the quiet toggle, the ··· tool's *Credit* and every column
keep their words: a send is an event, a put-on is the credit it leaves. Why:
a tester credited a record he found on a journal, and nothing had been sent.
**The envelope is for a real send only**: a credit added by hand keeps the
line and loses the mark (`entries.credit_by_hand`, migration 022), so the
outside tells the grapevine from the post. Existing credits stayed envelopes.

**The sender is picked off the address book, and a backfill carries no
date, 2026-09-14.** Crediting an old entry links the name to a journal in
the book, so the person's page counts it at once; free text stays for
anyone without a copy. No date is asked for and none defaults to today: the
entry's own date is the ceiling, ordering and hit rates work from it, and a
confident wrong date corrupts every statistic after it. `received_date` is
the send flow's, where the moment is exact.

**A send has four outcomes, and two of them are not the same claim,
2026-09-15.** Pending, started, logged, archived (stored as `dismissed`:
the word on screen changed and the column did not, because renaming a value
means rewriting rows on every copy to say the same thing differently). `reviewed` is set when
Start a listen is pressed and means an intention; `logged` carries
`entry_id` and means a record exists. Folding them would make a started and
abandoned listen claim to be logged. **Nothing ever matches a send to an
entry automatically** — a person recognises the record and presses once,
because a wrong guess writes a credit onto somebody's entry.

**"I've already logged this" means it was here before the send, 2026-09-27.**
The press says *I already have this record; read that* — it settles the send
and points the row at the old post. It does not say *you put me onto it*, so
the post it names is not made a Submission and gets no sender (Miyel's
reading; the route's credit write of 2026-09-15 is reversed and came out
the same day — archive). A
record listened to *because* of a send is logged from the row, as a second
listen if need be, and that is what carries the envelope.

**The inbox is one list and a row opens where it sits, 2026-09-15.** New was
never a place — it is a property of a row, the way unread is in mail — so
there are no views to stand on: one list newest first, a dot for what is new,
the state as a word in the subtitle, archived behind a line at the foot.
**Pressing a row opens it, it does not navigate**; the listen is one of the
things you can then choose. **The sender's actions are there whatever state a
send is in**, which splitting the list had made impossible — a half-listened
album whose sender has since made a journal had nowhere to say so. One
primary action chosen by state, the rest as quiet rows under it; an archived
row's primary is Put back, which is why archiving needs no undo of its own.
**A resumed listen must find its draft:** a send and a draft are separate
rows joined only by album and artist, and starting fresh would upsert over
the saved notes.

**Nobody's words appear on a journal but its keeper's, 2026-09-28.** A
response to an entry is a message, and it lives in the inbox and nowhere
else: no threads under entries, nothing to approve, no count of them. A
thread turned an entry into a blog post and was the one thing that asked a
keeper for a decision every time something arrived. The argument for
comments, and how they worked, are in the archive.

**The response the system is built for is another entry, shown against
yours in compare.** Somebody reads a note, listens, and logs their own: a
public conversation where both people sat with the record. The quick one is
a send with a note. A message is what is left, and it is private.

**A message is one arrival, not a thread, 2026-09-28.** A reply is a new
message going the other way, with a row of its own on the other journal.
Nothing stacks into a conversation, there is no messages pane, and nothing
says a message was read. Two people past a couple of messages move to
texting, which is correct. **It is the third thing one copy may put in
another**, after a send and a wave, and the only one that carries words alone.

**A message becomes public only by being quoted in the keeper's own
writing.** No archive and no search: what matters enough to keep, the keeper
quotes, and the rest is dismissed, which deletes it. It keeps *nothing in a
journal changes unless its keeper changes it*.

**The comments that were published arrived in the inbox, once, 2026-09-29.**
Migration 027 brought them across marked *Was a comment*, so nothing left a
page without its keeper seeing it first; the `comments` table stays, read by
nothing. Dismissing one takes its comment with it. A backup from before then
brings its comments into the inbox when it is restored (scripts/restore.mjs).

**An open row in the inbox is doors, 2026-09-28.** What was said, then a
glyph over one word in a row, on the Friends pane's own classes. Miyel found
the line naming the sender, the filled button and the column of sentences
"too bulky ... too wordy". A door with nothing behind it is not drawn. A send
leads to what its sender wrote, Read, wherever they have the record posted,
and to their journal, Visit, only where they have not: never both.

**Every row in the inbox carries its kind, 2026-09-28/29.** A mark in a
column of its own before the cover: an envelope for anything written, a disc
for a record sent and a note for a song, a waving hand, an arrow turning
back. A cover says what a row is about, not what it is. Miyel's pick over a
badge on the cover's corner, and her marks.

**A message shows what it answers, greyed, and then the response,
2026-09-29.** The keeper's own note, read off the entry, or the words a
reply is replying to, which travel with it because no copy keeps what it
sent. Three lines and the rest on a press. One line of context, not a
thread: nothing stacks under it, and a message is still one arrival.

**What each row in the inbox offers, 2026-09-29, in Miyel's words.** A
message: Reply, Compare when the writer has logged the record too, Add for
somebody not in the book, Dismiss. A record that came back: Read, Compare,
Dismiss — a door to the keeper's own entry was built and cut the same day.
A message that has been answered says *Replied*, first in its small line;
that is a note to the keeper, and nothing is sent because of it.

**The inbox is drawn from the People page, 2026-10-17, Miyel's pick.**
Records waiting: a grid of covers four across, one row until See all,
opening under their row as a face does. The rest: a soft grey mark, who did
what, and a face, stars or Add at the end — no line under, no dates, no card.
Inbox · Outbox are words in the bar. A record's dot lasts until a press
opens it. Overlapping covers were rejected the same evening.

**The way in to an entry is words, once: *Message* and the keeper's name,
under the album note, 2026-09-29.** Not the comment's bubble, and not an
envelope, which on an entry means a record somebody sent. Not under each
track: a message is about the entry. At the foot of the tracks where there
is no album note. Left out of the page for the keeper on their own journal.

**A message starts on an entry, and nowhere else, 2026-09-29.** There is no
door in Friends and no writing to somebody out of the address book (picked
on the 28th, reversed on the 29th: "messaging happens only on posts"). The
only message a copy sends is a reply to one that arrived.

**A send can start on the sender's own copy, and the visitor form stays,
2026-09-16.** A keeper sends out of their own address book, through
`/api/outbox` on their copy, which posts server-to-server to the recipient's
`/api/submissions` — a browser cannot make that write and does not have to,
because CORS is a rule browsers keep and not a rule of the internet. The form
on a card is unchanged and is the way in for everybody without a copy, which
is most people. This is not the phone-home ruled out elsewhere: nothing leaves
unless somebody presses Send.

**A server send is counted against the journal it names, never the address it
arrives from, 2026-09-16.** Every copy on a platform leaves from the same few
machines, so an IP-keyed limit counts every keeper in the world as one sender
and refuses the sixth send in ten minutes whoever sent it. The recipient asks
whether the named journal answers before believing it — the same question
filing an address already asks — and a second, loose limit on the address
exists only so one machine cannot make a copy fetch a thousand made-up
journals. Do not put the IP keying back.

**A cross-copy reference is a journal and a slug, never an id, 2026-09-16.**
`submissions.sender_entry` holds the entry a send came from, beside the
`sender_url` that holds the journal; together they are a URL, which is the one
identifier that means the same thing in two databases. This is what
`source_entry_id` could not be, and why it stays parked.

**A send is a gift, not a form, 2026-08-29.** Three parts, in this order: the
object, the note, and who it is from. The album is picked off covers, because
a cover is what makes it read as something handed across rather than a title
being reported. The message is the body of the page. A name is required.

**No email anywhere on the site, 2026-08-31.** Nothing here sends one — no
list, no notification, no account to recover — so an address is a personal
detail collected for no purpose, and that is the first crack in not holding
anyone's data. **A journal URL does every job an email might have:** it makes
somebody reachable, it is what an address book would be built from, and it is
where something is rather than who somebody is. Both forms ask a name, and a
journal if you keep one.

**One stored value, not one per feature.** The sender's URL lives in
localStorage under a single key owned by `return_address.js`, shared by the
send form and the message form — fill it in once on any journal and it is
prefilled on every journal after. Nothing reads it to decide what a visitor
is (2026-09-12, above); the send form reads it to know who is sending.

**It cannot be filled in from the sender's session, and that is the
architecture working.** Cookies are scoped per origin, so no copy can see
what another set — which is exactly what stops anyone being followed from one
journal to the next. Per browser, not per person; the cost is one paste.

**Who is sending travels in the link, and the send form takes its shape
from how somebody got there, 2026-09-14.** Every link out of a copy to
another journal carries the keeper's name and address (`?from=` and `?as=`,
owner surfaces only); the journal landed on keeps them as the return
address. A keeper who arrived that way sees *Sending as [name] · their journal*
with a way to change it; anyone else is asked for a name and nothing else —
no journal field, because somebody without a copy has nothing to put there.

**Stored without a scheme, and normalised on the server as well as in the
browser.** The inbox turns the value into a link, and a route cannot assume
the only thing posting to it is the page that shipped with it.

**A dismissed layer must never eat a written message.** The send page is one
careless swipe from gone. A confirmation taxes every deliberate dismiss to
catch the rare accident, and a dialog is dismissed by reflex — so nothing is
confirmed and nothing is lost: what has been typed is kept in the browser and
put back when the page opens again.

**Starting a listen from the inbox asks nothing, because nothing is left to
ask.** The record, the pressing, who sent it and when are on the row, so it
goes straight to the session and `received_from` fills itself in — the loop
the send flow exists to close. `drafts` carries `received_from` and
`received_date` too, or the loop would close only for a listen finished in
one sitting.

**The send is one screen, 2026-08-29.** Nothing below the fold, no Back or
Archive pills at the foot — a row of links to elsewhere under a form offers to
leave at the moment somebody is halfway through doing something.

**It fits by layout, not by clipping.** Everything vertical is clamped against
dvh, the same trade `--hn-crown` makes; min-height and a scrollbar, because a
small phone, large type or the keyboard all have to be able to overflow, and
a form that fits by clipping has an unreachable Send button.

**One square holding three things.** The empty sleeve, the results, the chosen
record — same size, same place, so choosing is a sleeve being filled rather
than the page laying itself out again.

**Nothing on the send page is captioned that shows what it is.** No "The
album" over a cover; the field's placeholder asks and a picture says what it
is. The text fields keep their labels, because an empty box does not. **The
title is one small line, and only on the standalone address** — on the layer
you know what you tapped.

**Form fields are 16px on touch.** Safari zooms in on focusing anything
smaller and does not reliably zoom back out, so leaving a field leaves the
page scaled. Scoped to coarse pointers. Not `maximum-scale=1`, which takes
pinch-zoom from everyone who needs it.

**The inbox is a shelf, not a table.** The five-column grid hid the one part
that mattered — why somebody sent it — behind a button marked "Note". Cover,
message, name, in that order.

**One beacon poll per page, shared, not one per component, and none at all
from a tab nobody is looking at, 2026-09-16.** The timer lives in the module
with components subscribed to it. The answer is the same for everybody, so it
is cached at the edge for ten seconds and repeat asks never reach the
database — which is what makes the cost stop growing with the number of
people watching.

**No banner pushed into copies, and no copy asks for messages.** Asking would
require every copy to phone home, producing a log of who is running one. A
copy asks its own server, which reads the public releases at most once a day
and says one line on the desk when a newer one exists. The one thing pushed
is an LN. Admin letter (below): posted to the journals it concerns, by
address, and nothing comes back.

**LN. Admin letters are sealed, words only, and pushed, 2026-10-20 (Miyel's
picks).** The messages door is open to anybody, so a letter carries an
Ed25519 seal from a key that lives only on her Mac — on a server, one
break-in could write to every journal. Words, no door, no link, under a
fixed line: LN. Admin never asks for your password or your spare key. One
pinned at a time; dismissing deletes it; nothing reports back.

**A journal asks for a copy of itself, once, 2026-10-20 (Miyel's brief).**
Sixty days after its last copy (or first entry, knowing of none), with
writing since, it writes itself an LN. Admin letter, checked where the Inbox
dot is decided, never on a timer, and not again for sixty days. Make a copy
and the nightly backup both count and take it away. Its door, Make a copy,
is the one a letter has: it is the journal's own; letters that arrive stay
words only, and go first.

**A copy updates itself once an hour, takes releases and never main, and
never crosses a major on its own, 2026-09-15.** The `Update this copy`
workflow runs on a schedule as well as on its button: it merges upstream's
latest release tag and pushes, on the keeper's account, with the token every
workflow gets — no terminal, nothing pressed. Cutting a release is the act
that ships; a push to main ships nothing until one is cut.
1.x to 2.0 waits for the button, because a major asks something of the
keeper. The logic is fetched from upstream each run, because GitHub will not
let a workflow rewrite workflow files — which is also why a copy from before
the schedule pastes the file once more, and then never again.

**A copy with no shared history cannot be asked whether it is current until
after the graft, 2026-09-30.** The question was asked once, before the graft,
where it can only answer no — so every copy installed from the current release
grafted, found nothing to merge, and threw on an empty commit. Hourly, on
every new copy, invisibly: a copy with history exits at the first ask and
never reaches that path, so the canonical copy stayed green while every new
one failed. A run that finds nothing to do now exits green saying *Already up
to date*, and an empty index is never committed.

**The history was rewritten, on 2026-09-30 and again on 2026-10-01: first
to remove `NOTES.md` and `Notes.md`, then to placeholder three strings the
Never list forbids.** The notebook was never meant to ship, and in its last
version held a third party's email address and four journal addresses; the
second pass replaced an email address and two people's names that survived
in comments and commit messages. Every hash from April 2026 changed, twice,
and the release tags were re-cut on the new commits each time. Copies made between 27 August and
26 September keep their own copy of the file; the rewrite cleans this
repository, not what was already handed out. The notebook has lived outside
the repository since 2026-09-26 and `*.local.md` keeps it there.

**A copy that has updated before joins a rewritten upstream at the release it
last took, 2026-09-30, and files its keeper never changed take upstream's
version, 2026-10-01.** Its history holds the old upstream's commits, so
grafting its root alone put the merge's base in March and every file clashed
— rehearsed, not guessed. The updater grafts the commit its newest update
merged onto the new commit nearest it by files, asked whenever that commit
is gone upstream; and a file identical to the one the copy was given is not
the keeper's to keep, so it takes upstream's rather than clashing or keeping
rewritten-away text. The history is not to be rewritten again.

**The updater link goes through the journal's own domain, 2026-09-30.** A
link to `github.com` tapped on a phone is swallowed by GitHub's app, which
cannot make files, so nobody who set up on a phone ever finished the step.
iOS matches a universal link on the URL that was tapped, so the button opens
`/updates/go` on the journal and the redirect from there lands in the
browser. `x-safari-https://` was tried and rejected: it worked from Safari
and did nothing from inside another app's web view, and an install step
cannot rest on something that works sometimes.

**A setup screen shows one way through, not a menu of what to do when it
fails, 2026-09-30.** A screen of alternatives tells the keeper the thing is
unreliable, which is the opposite of what this software is for. The updater
screen is four lines and a film; everything that could go wrong is the
brief's problem, not the keeper's.

**Settings decides the updater's state by the version, 2026-09-30.** Matched
shows a tick; behind shows the offer. No third state, nothing stored, and the
keeper is never asked about machinery: if the updater is on and working the
versions match, and if it is off or broken the copy drifts behind and the
offer appears by itself.

**The version moves with the merge; the release announces it,
2026-09-12.** A fix moves the last number, something new the middle, a change
that asks something of keepers the first — bumped in the same merge, so a
copy deployed from main shows a number that is true of its code. A release
is cut when there is something to tell a keeper: it is what makes every desk
say a newer version exists, one interruption per thing worth saying.

**A preview is a sandbox, and nothing leaves it, 2026-10-17.** Built with
`NEXT_PUBLIC_SANDBOX` on Preview, beside a database of its own, it refuses
every send, wave, reply, Board listing and problem report (*Nothing leaves
the sandbox.*) and glows violet with SANDBOX in the corner (Miyel's). Every
write leaving a copy lives in library/outbox.js for this; one outside it must
ask SANDBOX, or a test reaches a real person.

---

**The front door is a masthead over a record wall, 2026-10-22, Miyel's
pick of three.** The mark and the two doors at the top; under them the covers
keepers on the Board logged lately (covers only, never who), edge to edge, in
staggered columns drifting up. A door opens where it is, never a page of its
own: both stay, the open one lit, and pressing the other switches; `/get`,
where invite links point, is Start open. Words never sit on a moving cover,
nor on a sheet (it read as a pop-up).

**A journal nobody sets up is let go after an hour, 2026-10-22, Miyel.** It
was a day. The places are few and a name should not be held by somebody who
will not use it; setup takes minutes. The address is free again at once, and
its page (or setup, left open) says the setup timed out, with Start again. A
journal that is set up is never let go, however long it goes without a post.

**The front door is by invitation while it is friends, 2026-10-22, Miyel.**
Start a journal makes one only on a ticket from a keeper's Invite: one
journal, once, within two weeks; the ticket says who invited, so an address
written into a link names nobody. Without one, her words: handed out by
people who have one. `OPEN_DOOR` opens it to anybody, the day she says.

**The month's prompt is a record from the keeper's own wall, sent on a
press, 2026-10-22.** An entry already written — its record and writing as
they stand, read-only, never a blank box or a catalogue — goes to
listeningnotes.blog, kept by the studio at an address nobody is shown (the
magazine has no sign-in). The prompt arrives sealed like an LN. Admin
letter. Say prompt and record, never question and answer (Miyel).
Since 2026-11-12, Miyel: up to three records a prompt, each once; what is
sent is published on the issue for anyone (the sheet says so); the issue's
one filled control says Add yours.

## Things open in the page, not over it

**An artist's name in a review lands you on the wall, filtered, 2026-09-06.**
`/?q=name`: the cross, landed on the centre pane one screen down, the search
showing the name. Not a page over the entry over the journal — that stack
is the Pinterest shape. The site has one wall, and everything that lists
records is that wall.

**A control opens where it belongs, 2026-08-31.** Not floating in the middle
of a darkened screen. Twice in a week a popup was built and taken back out —
the writing panel and the comment form — for the same reason, so it is a rule.
**A form is about the thing next to it:** put it in an overlay and it has been
carried away from its subject, which is dimmed behind it — the one thing you
might still want to read while writing.

**Pushing content down is not the problem to avoid.** A form unfolding in the
tracklist shoves everything below it down. That is what leaving room for
something looks like; the page grows and you scroll.

**What replaces an overlay depends on the shape of the thing.** A form
belonging to a spot in the page unfolds in the flow. Something occupying a
place already reserved — the mark's box — takes that place, the way the
portrait turns into its code. Neither covers anything.

**Two exceptions, and both are the same exception.** An entry over the journal
is a whole page with a real address, not a control; the wall's filter sheet on
a phone is a screenful of controls with nowhere in the flow to live. The test
is whether the thing has a *place* on the page.

**Dismissing is not the same question.** A layer closes on a stray gesture
because that is the platform's habit and nothing is lost. A form in the page
does not: a tap outside would throw away what has been typed. Both keep Escape.

**One send sheet, three doors, 2026-09-26.** Thing on the left, person on the
right, an arrow between them, the order fixed: it reads as the sentence it is
(Shrines → a friend) and person-first would read as the friend sending it. Opened from
an entry's tools, a track row mid-listen, or a person in the book, and nothing
about it varies by door except which square starts full. No door on the home
pane (Miyel). It replaced the two-step sheet of 2026-09-19/21; the archive has it.

**The send is the one popup in the app, 2026-09-26.** Centred, not rising
from the foot, and it keeps an ×: it is the only screen about two things
meeting rather than one thing you are doing, and neither of the two has a
place on the page the other could unfold in. The rule above holds for
everything else.

**The blank square is the instruction, 2026-09-26.** No title, no mode name:
whichever square is empty is the whole prompt, and a blank borrows the corner
radius of what it waits for — 8 for a sleeve, 18 for a face. The arrow is the
readiness signal, faint until both are full, instead of a disabled button that
would have to explain itself. A tap on a full square empties it.

**Albums and songs are sendable from everywhere, 2026-09-26.** The shelf
borrows the session's picker — search, recent, albums, tracks — from every
door, the friends pane included; restricting songs in one place would be the
inconsistency the one sheet deletes. A song send carries `submissions.song`
(migration 026) and an older copy files it as the album. Mid-listen only a
track is sendable: there is no entry yet, and "hear this now" dies waiting.

**A song send is logged as a track note, 2026-10-06.** Listen on a song send
opens the note for that song, not the record; the note carries the sender as a
listen does and settles the send when saved; Resume finds its draft, *already
logged* offers the song's note, and a credited note is a came-back. A listen
with the sent track lit was built the same day and refused (Miyel: "it needs
to send a track send to the track session page") — a song send is a song send.

**The sent state is a letter seen from the front, with no journal address,
2026-09-26.** The record as a perforated stamp, ON ITS WAY TO, the name, the
record; no Done, no ×, it holds a beat and leaves on its own. The shape will
invite an address forever and it does not get one. It is the only envelope in
the flow: during the choosing it would be decoration.

**The send button and the credit toggle are existing pieces, reused,
2026-09-26.** Full width, black, an envelope, Nunito bold in sentence case,
*Send to <name>*; the switch as built, with new words. Not mono, not
uppercase, not a paper plane. **And a send still needs a message:** *Add a
message?* is the label's phrasing, not an offer — every copy's inbox refuses a
send without one, and a record arriving with nothing said about it is a link.

---

## The lock

**The login is an ownership check, not an identity, 2026-08-30.** One owner,
no accounts, nothing to be here but yourself: a yes/no key to a locked room in
a building anybody may walk into.

**The blast radius of a compromised journal is one journal.** Every journal
checks its own password against its own database, and nobody's sign-in is
kept anywhere else.
**A keeper signs in at their own journal's address and nowhere else**
(Miyel, 2026-10-20: "keep the lock on each journal"). Never through another
address, the canonical one included: a shared sign-in is one door to every
journal, and a home-screen app keeps its own sign-in, apart from Safari.

**The wristband is locked to its address and read only from its own pages,
2026-10-20 (Miyel's picks, learned from Tumblr).** In production the cookie
is `__Host-ln_session`, which no other address under the same domain can
plant or replace, and a band is read only off a request from the journal's
own pages or the address bar (`Sec-Fetch-Site`, else Origin). A route that
needs a band from anywhere else is the wrong route.

**Every page carries a content security policy, 2026-10-20 (Miyel's pick).**
Only scripts stamped for that one request run (proxy.js), so a script slipped
onto a page is refused; styles may be inline, images and fetches come from
anywhere over https, and nothing may frame a journal. A new outside script,
frame or font is a change to the policy, made on purpose.

**The way in is the right pane, and nothing on the mark opens it,
2026-09-02.** The pitch's key when you are out — pressed, the password field
opens under it in place (2026-09-10: a whole screen saying SIGN IN on
somebody else's journal read as being asked to log in); the desk's Settings
door when you are in. `/settings` signed out *is* the sign-in; `/login` stays
as the address form. No gesture on the logo, on Miyel's call.

**`/login` exists and nothing links to it prominently.** A gesture that is the
only way in cannot be linked, bookmarked, or reached when it breaks on a
device nobody tested.

**One password field, in one file.** A second copy is how the first drifted
out of the shape a password manager can read. Safari needs a real form, a real
submit, `autocomplete="current-password"` and a username to file the entry
under — the keeper's name, visible, on every screen that touches the password
(see Setting a copy up).

**Six months on the wristband.** A lock on one person's own room, opened on
the same two or three devices. Monthly logins are how a password gets weaker.
The trade is stated: an unlocked phone is dashboard access, and that is accepted.

**Passkeys open the same door, 2026-10-17 (Miyel's brief).** Face ID or its
like hands out the same wristband the password does; the checking is
@simplewebauthn's, never written here. The password stays as the second door,
and the last way into a journal with no password cannot be removed. A key
opens the exact address it was made at, www. and all, so a move means signing
in once another way and adding a key there.

**The lock says Unlock, and Face ID is offered where the keeper is,
2026-10-20 (Miyel's picks).** The lock is a door, the glyph over Unlock (over
Keeper, and over the sentence beside it); the password sits in a soft well.
After the password, *Use Face ID next time?* with not now; a keeper already
signed in, who may not see the lock for months, is asked once at the foot of
the card — never a sheet that pops up. Not now is kept per device.

**The spare key is sixteen letters and numbers, shown once and good once,
2026-10-20 (Miyel's picks).** The brief's floor: the way back when every
device and the password are gone, and the only one a journal without a
password has. A hash in the vault; the sign-in spends it in the statement
that checks it. The card's foot asks for one when there is none and when it
has been used, after Face ID; Your keys holds it beside the password.

**Setup offers Face ID first, and a claim keeps only its own keys,
2026-10-20 (Miyel's picks).** The password screen is Face ID with *or choose
a password* under it, for a new journal and a brought one alike; claimed
with a key, there is no password and the spare key is made next. Anybody
reaching an unclaimed copy can leave a key on its ring, so the claim names
the keys it made and the rest are dropped (library/keyring.js, keep_only).

**A wristband says it is one, 2026-10-20.** A band holds `authed: true`, and
nothing without it passes. Anything else signed with the session secret would
otherwise be a band; the passkey's challenge cookies are handed to anybody
who asks, so they are signed with a key derived from the secret, never the
secret itself.

**Rate limiting is in memory, and the limits it can honestly promise are
written down.** A managed store needs an account elsewhere most copies will
run without; a database table answers a flood by writing a row per request.
On one process the count is exact; on serverless it is a speed bump that
still stops one machine hammering one endpoint. `library/doorman.js` says
all of this at the top. Hiding an entrance is worth nothing; counting attempts
is worth everything.

---

## Setting a copy up

**A route, not a takeover, 2026-08-31.** `/setup`, redirecting home once the
journal is claimed — the same shape as `/login`. A screen only reached by
redirect cannot be linked, bookmarked, or reached again after a half-finished
attempt.

**An unclaimed copy holds its whole site behind a plain page.** Not a redirect
to setup: a stranger finding a fresh deployment would land on somebody else's
setup form, which reads as an invitation. *Cannot be taken* and *does not look
takeable* are different things. And behind the hold is an empty archive, a
nameless card and a dead beacon — nothing to read, so nothing to protect.

**`proxy.js` carries the pathname and does nothing else.** It runs on every
request, and a read there is a read per request — the exact shape of the
thing that spent the transfer allowance.

**The gate reads through `isSetUp()`, which does not catch.** `pull_settings`
swallows errors and returns `setup_complete: false` — right for rendering,
wrong for a gate, where an outage and "never set up" would become the same
answer. The reader lets the error throw and the caller fails closed: if the
question cannot be answered, assume the journal is somebody's.

**Setup is one screen at a time, and everything after the name says Skip,
2026-09-01.** Name → photo → prompts → rig → password (links retired; Last.fm
and the key moved out, below). The address is the host the request came in
on and the founding date is the day setup ran — an editable date anyone can
set says nothing. Skip means later: every field that can be skipped has a
home afterwards, on the card.

**Nothing in setup needs an account somewhere else, 2026-09-13.** Last.fm and
the Anthropic key are asked in Settings, never at setup: two of two testers
stopped at Last.fm — one on Apple Music on an iPhone, which cannot scrobble
reliably at all — and the key is the same wall with a card attached. A copy
without either works whole: the beacon falls back to the last record logged,
and research and the question mark are simply absent.

**The handle is derived and the serial is minted; neither is asked.** A second
name is the mistake `journal_name` made. The serial is the copy's identity and
random: anything derived from a name or a date is frozen wrong the moment
either is corrected, and `WRITE_ONCE` means no second chance.

**One owner row, and the guard is "the table is empty", not "this handle is
free".** `ON CONFLICT (handle)` stops a duplicate name and not a second owner.
Everything downstream reads the owner as `ORDER BY id LIMIT 1`. **Setup does
not reopen** once claimed, rather than showing a form that appears to save
`serial` and `founded_at` and silently drops both.

**Settings is the machinery, reached from the desk.** The address, the
password, the backup, keeping up to date, the home-screen step. The card's own fields
are *not* edited there: everything editable is edited where it prints, and
two editors for one field means neither is canonical. No gear on the card;
`/?edit=card` opens the card editing for anything that wants to point there.
The starting theme is parked — its column exists; nothing writes it.

**Settings wears the quiet design, and its Save is a word, 2026-09-24.**
Each section is one of `/get`'s tiles with a bold line and a grey one. Save is
the editing bar's underlined word, not setup's black pill: setup shows one
screen at a time, and four sections at once would be four black bars.

**The keys live in the database, in a table of their own.** A setup screen
cannot set an environment variable, and a key nobody is prompted for is a key
nobody sets. `secrets` holds the session secret, the password hash, the claim
code and the two API keys, with one narrow reader (`library/secrets.js`) and
never selected with `settings`. Database first, then environment — except the
session secret, environment first, so a copy is not signed out by a row it
did not know about.

**Deploy asks for nothing.** The password is chosen on the site near the end
of setup, in a real password field with a confirm, and has no Skip: nobody
typed one at deploy, so there is nothing to keep. The signing key mints itself
on first start. `SESSION_PASSWORD` and `SESSION_SECRET` still work where set.

**The window is closed with a claim code, and travels as a link.** An
unclaimed copy with no password would be claimable by whoever reached
`/setup` first. The code is minted by the first migration, printed in the
build log as `https://<site>/setup?code=…`, and cleared at claiming; it stands
in for the password at the gate and nowhere else. A person at a deploy screen
does not know what a claim code is, so the link opens on the name field.

**And the door is simply open for half an hour after a build, 2026-09-02.**
Vercel ends a deploy on a picture of the site with the log behind it; nobody
goes looking for a log. The build step opens setup for thirty minutes on an
unclaimed copy, and pressing the picture lands in setup with nothing typed.
Only at build — a start can be woken by anybody's visit, a build only by the
owner. Past the window: Redeploy, or the code from the log.

**Bring your journal is setup's second way in, on a copy nobody has
claimed, 2026-10-08.** Start a new journal or Bring your journal (Miyel's
words); the zip is read in the browser and said back before anything is
written, and the copy is claimed inside the restore's own transaction
(`/api/restore`), so a journal never arrives without a password. The copy
keeps its key and address; the Board's old code goes, so it lists itself.

**The build migrates too.** `npm run build` runs the migrator before
`next build`, purely so the claim code reaches the build log. A build that
cannot reach the database says so and carries on rather than failing.

**A copy with no database, or one it cannot reach, holds on a page that says
so.** The connection opens on first use, never at import, so a missing
`DATABASE_URL` is an explained page rather than a failed build. The page names
what to check, in a sentence chosen from the driver's error
(`explainDatabaseError`), and every holding page carries an "It didn't work"
link to the repository's issues. The setup invitation is still never shown on
an error.

**There is always a beacon screen, 2026-09-16, Miyel's call.** A journal
showing a record it sat with months ago is not a beacon failing — that is the
signal — and a copy on its first afternoon gets a blank one standing in. It
reverses *no Last.fm means the journal is the first screen*, which dropped the
whole floor when there was nothing to say: a pane that changes shape on a fact
about the journal is one a fixed band at the foot cannot afford, and asking
the question cost two `EXISTS` subqueries on every page render.

**The holding page's door is a plain anchor.** A `<Link>` from a page the root
layout draws is dead — layouts do not re-render on a client navigation. First
thing a new owner presses.

**The deploy button carries `products`, not `env`.** The `env` parameters did
not survive Vercel's sign-in redirect. Neon's marketplace shape,
`products=[{"type":"integration","integrationSlug":"neon",…}]`, attaches a
database and sets `DATABASE_URL`, so the button asks for nothing; the bare
`?repository-url=` form is the fallback and the README says what to add by
hand.

**Migrations go through the direct endpoint, never the pooler.** The
migrator's advisory lock is session-level, and PgBouncer in transaction mode
hands statements to different backends. It reads `DATABASE_URL_UNPOOLED`, and
failing that strips `-pooler` off the host.

**Add to Home Screen is the last screen of setup, and lives in Settings.** The
one step the software cannot do, at the one moment somebody will do it. iOS
gets the share-sheet steps; Chrome gets its real prompt. No service worker —
a fetch handler that exists to satisfy a prompt is the anti-pattern Chrome
dropped the rule over.

**`/get` is the steps, then the button, 2026-09-22.** No pitch — anybody
there has decided, and About carries it. Ten tiles (nine until 2026-09-23),
and the deploy button after the last: a button at the top is pressed before
the Neon step is read, and the Neon step is where installs break. `/get/install` is gone with no stub
(Miyel's call); the story keeps `/get/story`, unlinked for now. The
three-address door of 2026-09-03 is what this replaced.

**`/get` asks for the accounts first, and its button opens a new tab,
2026-09-23.** A new account's sign-up, GitHub's or Vercel's, ends on that
site's own home page and never back on the deploy link, and every free host
needs one — so step one makes both, each in its own tab, and `/get` stays
open behind the button to press again. There is no redirect to be had:
looked for, on every provider, the day this was decided.

**"At your own address" is architecture, not a benefit.** The line that says
what this is reads *a music journal you own* — on the About pane now, and
as `/get`'s hero line before that.

**"It didn't work" goes to the issues, not a troubleshooting page.** A
troubleshooting page would be guesses; the issues people file become it once
three people have hit the same thing. The line promises they are read.
**It is not on `/get`, 2026-09-22** (Miyel's call): the holding pages a new
copy can stop on carry it, which is where somebody is when it has not worked.
**The bug button is a box on the desk that sends to the one copy the
software comes from, 2026-09-13.** Report a problem opens a sheet: one box,
Send, and what was written lands in that copy's inbox beside the sends,
with the version, the browser, and the keeper's name and journal attached.
A GitHub issue lasted an hour: the people testing are not GitHub people,
and being sent there is where a report would stop. This is not the
phone-home ruled out above — nothing leaves unless a person presses Send;
it is a letter. The destination is `REPORTS_URL`, fixed like the pitch
pane's Get one, with an environment variable for a fork.

**The steps are written from the fresh-account run, never from a summary of
it.** The run found what a summary skipped: the Neon panel's "Auth" toggle is
on by default and must go off, and the Claude in-app browser cannot complete
the Neon step, so tests run in Safari. Ten steps, one or two sentences each.
**One set, from a phone, 2026-09-22:** the phone/laptop switch is gone —
the people handed `/get` are holding a phone, and only the pictures differed.

**The password is filed under the keeper's name, in a visible field,
2026-10-21.** Managers pair a password with a username and stay silent without
one, and Safari skips hidden and one-pixel fields. The keeper's name — the
address only where none is set — on every screen that touches the password, so
the entry saved at setup is the one offered at sign-in (usePasswordName). Not
the address: the entry already carries it as its website, and as the username
too it read as a mistake (Miyel). The address's reasons are in
docs/DECISIONS-ARCHIVE.md.

**Links are retired from view.** Not asked at setup, not on the About pane,
not in Settings. The column stays and `LINKS_SHOWN` in About.js is the whole
of bringing them back. Miyel's call.

---

## Migrations

**A copy builds its own database, 2026-08-31.** Pasting SQL into a console
survives exactly one database and one person, and it had already failed once
— a migration run against a dev branch while everybody believed it was
production. A second copy has an empty database and nowhere to get the SQL.

**`instrumentation.js` is where it runs**, because `register()` is called once
per server instance and finishes before the first request is served.

**The lock is the whole trick, and it lives on a session.** Serverless has no
single server, so without a lock two cold starts apply the same file.
`pg_advisory_lock` is session-scoped, so everything runs on one `Client`
rather than the HTTP driver, which opens a fresh connection per call and
would release the lock the instant the call returned. The `Client` is also
the only thing that can run a schema file: the HTTP driver refuses more than
one statement per call, and splitting on semicolons means parsing `DO` blocks. **And the session ends itself, 2026-09-13:** `idle_session_timeout`
two minutes and `lock_timeout` three, set on the migrator's session. Twice a
client died without closing — a dev server under a network change, then
Vercel's build container — and Neon kept its backend idle with the lock for
ten minutes, so every start queued behind a ghost. Only the server can see a
client has gone; a waiter that gives up with nothing pending is safe.

**No down migrations.** A half-applied `DROP` has no meaningful reverse. The
answer to a bad migration is a backup and a new file.

**No baseline step, because the schema was idempotent before the runner
existed.** Every `CREATE` and every added column carries `IF NOT EXISTS`, so
001 does nothing against the journal it was written on and builds everything
against an empty database.

**Nothing edits a migration that has run.** The filename is the identity, so
a renamed file is a file that runs again. A change is a new numbered file.

**`posted_at` is when an entry was posted; nothing reads `created_at`,
2026-09-06.** The old column has no zone and the driver returns it as local
time, hours off. The fix under additive-only was a zoned column filled from
the old one read as UTC; the old column stays, written by default, read by
nothing. The first migration of the new kind, and the shape of every later one.

**`edited_at` keeps its column and is read as UTC, 2026-09-06.** It was
already written correctly; only the read shifted it, so the one window every
entry passes through re-reads it `AT TIME ZONE 'UTC'`. No migration. Before
adding a column to fix a stamp, check whether the stamp is wrong or only the
reading of it is.

---

## What a read costs

**Album art is a plain `<img>`, not Next's image component, 2026-09-03.** The
optimiser is metered on Vercel and would run on every copy, for every cover,
on every read — and the covers are already sized upstream. The
`no-img-element` lint rule is off in `eslint.config.mjs`, with this reason.

**A list of records never carries the writing.** A wall, a search, a sort and
a picker all want the same eighteen fields; `pull_wall_entries` is that list.
Measured: a full row averages 8.5 kB and those fields 0.3 kB — 97% of what
the archive pulled was text it never drew.

**Lean list to choose from, full record for the one chosen.** The tile hands
eleven fields to the layer through `handoff.js` and the writing is fetched
when the entry opens. The rule for anything that shows many records and then
one.

**A query on a timer gets its own narrow reader, and it is never widened.**
`pull_beacon_settings` was one — a single column, because the beacon asks every
fifteen seconds in every open tab — until the switch it read came out
(2026-09-24). A general reader on a short timer is
exactly how the allowance got spent; give the next hot-path field its own.

**Nothing that reads settings gets the portrait.** `portrait_data` and
`portrait_code` are 307 kB of a 310 kB row; every surface that shows either
points at `/api/portrait`. They are excluded from `pull_settings` by an
explicit column list — a new settings column has to be added to that list, a
visible cost chosen over `to_jsonb` and subtract, which silently turns dates
into strings.

**Measure the row, not the query.** Compute was healthy and no query ran
long; the expensive query was cheap to run and carrying a suitcase.
`pg_column_size` is the first thing to reach for when transfer is high and
compute is not. **Neon's free allowances are per project** — a dev branch
isolates data, not usage.

**The target is a page view that costs the same at any journal size.** Reads
still scale with the archive: every visitor downloads a summary of every
record to look at one screen. Flat means the database paginating, not the
browser. Not built. **The journal should get better as it fills
up** — a cost that grows with the archive is backwards.

---

## The session

**One address, `/session`, 2026-09-01.** The picker and the note-taking tool
were two routes with a ceremony between them, named for a character this
software no longer has. With nothing on the desk it is the picker; tap a
cover and it is the listen. No stub for `/dashboard/echo` — the retired-route
rule. The record on the desk is kept in the browser, so a reload reopens
where you were.

**Two records with one name are two rows, 2026-10-13.** The picker folds
pressings of a record into one row by artist and title, and folds only a
marked edition, or two rows from the same year — a remaster carries the
original's year. Two plainly titled records from different years stay apart:
an artist can put out two records called the same thing, and the second
never reached the list, so a friend could send only the first.

**The Echo framing is dropped throughout.** Less companion, more function:
find the album, log the listen. The floating nodes assembling into album art
were beautiful and sat between "I want to log this" and logging it; they are
parked with the other screensavers.

**The chat comes back as a reference, not a character, 2026-09-01.** No name.
Something you can ask that already knows the album and what you have written
— what instrument is that, what connects my track notes — which is why it
lives in the app and not another tab. A question mark on the cover's corner;
a bottom sheet on a phone, a column on a desk. **Nothing it says ever enters
the entry** — AI is a tool the owner uses, never a voice on the page.

**A listen is two steps: the session and the preview, 2026-09-29, Miyel's
brief *the session becomes one screen*.** Everything that was Overview,
Tracks and Album is one screen, laid out as the entry is: the record with its
stars and marks, the album note, then the tracks under the horizon they
build. It is the page being filled in, not a form that produces one. The
preview is what it was. A draft still stores the old step number: 3 is the
preview, anything less is the session.

**This reverses one track per screen, 2026-09-18 to 2026-09-29.** That
layout was right for a list with an open text field in every row, which this
is not: a row is number, name, stars and heart, set in place with a thumb,
and its note is a sheet. The strip, the carets, the swipe between tracks and
the mini beacon header went with it. The reversed entries and the day of
trials are in the archive; do not bring the screens back a third time.

**An empty note field is closed.** A pencil at the end of the track being
logged until it is pressed; the album note is a box that is always open; the
writing once there is any; nothing under any other track. The session offers
rather than asks.

**A track's note opens under its row, with the keyboard, and only under the
track being logged.** The brief drew a sheet and one was built for an hour;
Miyel: "the notes field should open in the tracklist, not as a popup." What
sank the list in 2026-09-18 was a field under every row; one field, on the
lit row, lifted clear of the keyboard, is a different thing. Left empty it
shuts; written in, the words stand where it was.

**The track being logged is the one last touched, 2026-09-29.** Its name
pressed, a star, the heart, its note opened — "any sort of click on a track
counts as lighting it as live". Its number gives way to the live dot and the
row takes the faintest green, and the pencil stands at the end of that row
alone. Nothing about the beacon changes.

**The stars tell a scroll from a tap from a drag, 2026-09-29.** Nothing is
set on the way down: up-and-down is the page's, sideways is the rating,
still is a tap. Every row's stars are live because of it. The lock — a row
dead until pressed — was tried for an hour and was "super awkward" the other
way.

**On a touch screen the stars stand up over the thumb, 2026-10-17, Miyel's
idea.** A slide, or a rest, raises the five stars large, centred and nearly
screen-wide; the big star over the thumb is the rating — read off the small
row, it ran five stars off the screen's edge. While they are up the page
holds still; a touch that starts up or down is still a scroll. Not the
send's popup: a magnifier that is never pressed.

**An album is saved with its stars, 2026-10-17, Miyel's call.** Save to
journal on a record with no album stars shakes no and takes you back up to
them; a Masterpiece counts, being five. Amends "anything at all" of
2026-09-18 for albums. A track note is not held to it — not asked.

**A note being written sits on the keyboard, 2026-10-17.** The foot of its
box just over the keys, nothing between — the session's foot steps down
while typing — and nothing scrolls back when the keyboard goes. Replaces
lifting the track's name to the top (2026-09-22). Only the pencil and the
written note open a track's note; a name, star or heart never does.

**A pencil at the end of the lit row, 2026-10-21, and no sending from a
listen.** In a slot every row keeps and leaves empty, so the stars never move
when it appears — what sank the envelope in September; a word or an open box
read as a field to fill in, and a track note has to feel optional (Miyel's
brief, home and the session). Send track went with the two words: a song is
sent from a real post, not from a listen (Miyel). The archive has the words.

**A brow the height of the status bar stands over every page, 2026-09-29.**
Solid, the page's colour, no blur and no hairline; what scrolls goes under
it rather than behind the clock. It is sixteen short of the inset, because
that is where the site's fixed rows start (`--safe-top`); at the inset's
full height it cut their tops off. Nothing where the inset is zero.

**On a phone they are doors in a raised bar at the sheet's foot,
2026-10-23, her pick of three, over the row below** — the words read past
("easy to miss"); a glyph over one word each, the Listen bar's shape, gone
while a note is written. A desk keeps the row.

**Discard · Save draft · Post in a row under the sheet's grip, phone and
desk alike, 2026-10-22, Miyel's pick** over the foot, at the cost of a
longer reach (the foot was for the thumb). Discard asks twice. Discard and
Save draft end the listen and go back to the picker in the sheet — "discard
and draft technically are back" — and so does a track note's Cancel; the
grip, pressed or pulled, puts the sheet away. Opened cold: the foot. Post opens the entry
as it will look, with Go back and a green Post? that posts — Miyel's pick,
2026-10-17, over posting straight from the session. The word was Preview
until then; testers did not know what a preview was.

**The cover lands on the record's own cover at the top of the session.**
There is no header for it to land in.

**The session is a sheet raised from the Listen bar, and lowering is not
ending, 2026-10-21.** It stops 44 under the status bar and opens on the
picker — *What are you putting on?*, Sent to you with faces, Drafts, search —
and its grip is a tab, pulled from anywhere or pressed. Lowered, the record
stays in hand, the beacon lit, the bar carrying cover, track and live dot.
Reverses "leaving the screen ends it" (2026-09-16): she objected to a listen
she had *shut*, and shutting is Discard, Save draft and Post.

**The mobile version is not a reduced version.** Every screen holds one thing
and runs full-bleed on both devices; nothing exists on one and not the other.
The dark glass panel over a blurred cover is gone everywhere — the session
reads the same tokens as every other page.

**Research is a button, not a step.** Tap it for the background before
listening, skip it for a quick log; the API is called only when wanted. A copy
with no key logs a listen with the button simply absent.

**No question before the listen.** Where a record is from is decided by how
the listen started — the inbox says Submission, anything else is the library.

**Nothing is confirmed and nothing is lost, again.** The back caret saves a
draft if anything has been written. The browser's own copy is written on
every change and carries the tracklist; where two copies exist, the newer
wins.

**The draft saves itself.** Three seconds after the last change, and on the
way out; a Save draft button was a thing to remember on a phone that locks
mid-sentence. Saving the entry waits for any draft write still in the air.
The *Save draft* word of 2026-09-29 does not change this: it leaves, and the
leaving saves.

**A saved listen drops onto the journal, 2026-09-24, Miyel's call.** The
sheet goes down the way it came up, the journal already under it with the
record filing into the top, and you stay there. The cutaway — down to the
wall, file in, back up to the drafts — is parked until it can be seamless
("I do love the cutaway, but if it's not going to be seamless, I would rather
not have it for now"). What changes under a sheet changes while it covers.

**The preview is the entry page.** FullPostPage, handed a row that does not
exist yet — no fetches, no comment controls — on its own sheet, reachable
from any step: the page so far is how you find out what the note still needs.
**Start session, Resume session:** the album screen's button knows whether
you have been in.

---

## Ruled out

**Apple MusicKit.** Developer tokens are domain-scoped and expire in six
months, so one token can't serve copies at different addresses. $100/year each
or hand-reissuing forever.

**App Store.** $99/year installs a meter on a promise of no subscriptions, and
guideline 4.2 rejects a client with no server — which is structurally what a
self-hosted app is.

**Native app / iframe / proxy for viewing other journals.** All rebuild the
platform behaviour being removed.

---

## Parked, not rejected

**Surprise stays parked, 2026-09-13.** Compare has both its homes now — the
page about a person for the whole journal, a feed row for one record — and
the card's offer to a visitor (2026-09-10) is gone with the `?from=` link.
Surprise's shake is still unbuilt and `/shuffle` works if typed.

**An overall hit rate for what you send, 2026-09-12.** Two numbers exist and
only one is complete: what you receive is fully known, what you send is only
what comes back through the feed. If it is ever built it says so plainly —
8 of the 11 sent have come back — never a percentage pretending to be whole.
A number that quietly undercounts is worse than one that admits its gap.

**The ten screensavers, 2026-09-06.** 2,500 lines of canvas nothing mounts
since the owner's pages went plain. Kept behind their one index rather than
deleted, on Miyel's call: wanted back as plates for the share printer.
Wiring them back is importing the array. The one exception to "no reader,
no file".

- Spotify Connect transport control (fragile: two API tightenings in eighteen
  months; needs per-copy client ID and Premium). After the deploy button.
- Manual now-playing override — say what is on without opening a listen. It
  covered vinyl and iOS Apple Music while Last.fm was the other beacon; with
  Last.fm gone it is the only way the beacon could ever mean *playing* rather
  than *being written about*, which is a bigger question than it was.
