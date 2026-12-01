English · [日本語](README.md)

# Ropework Crossing Trainer - Follow each crossing step by step, and tell look-alike knots apart

[![GitHub stars](https://img.shields.io/github/stars/ipusiron/ropework-crossing-trainer?style=social)](https://github.com/ipusiron/ropework-crossing-trainer/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/ipusiron/ropework-crossing-trainer?style=social)](https://github.com/ipusiron/ropework-crossing-trainer/forks)
[![Last commit](https://img.shields.io/github/last-commit/ipusiron/ropework-crossing-trainer)](https://github.com/ipusiron/ropework-crossing-trainer/commits)
[![License](https://img.shields.io/github/license/ipusiron/ropework-crossing-trainer)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/ropework-crossing-trainer/)

**Day131 - 200 Security Tools with Generative AI**

Ropework Crossing Trainer numbers the places where a rope crosses itself (crossings) and follows, step by step, which rope passes over at each. You tie the bowline, the square knot and the handcuff knot step by step, and check whether a knot is tied by its order of over and under at the crossings, not by how the shape looks. Set beside look-alike knots, the differences show crossing by crossing.

It has four tabs: Steps, Compare, Freehand and Reference. Everything is calculated in the page, and nothing is sent anywhere.

This page is for learning knot shapes.
It does not guarantee safety when supporting people or loads.
Before practical use, take training and have an experienced person check your knot.

## 🌐 Demo

👉 **[https://ipusiron.github.io/ropework-crossing-trainer/](https://ipusiron.github.io/ropework-crossing-trainer/)**

You can try it directly in the browser. There is nothing to build or install. It also works when you download the repository and open `index.html` (with `file://`).

The three buttons in the heading switch the language (“日本語” on the English page, “EN” on the Japanese page), switch between light and dark, and open the help. The help lists what you can do here, how to read the diagrams, how to rotate them, the sources and related tools. The chosen knot stays in the address (`?knot=reef` for the square knot, `?knot=handcuff` for the handcuff knot).

## 📸 Screenshots

These are the English screens in light mode. Use the “Dark” button in the heading for dark mode, and “日本語” for the Japanese screen. The Japanese screenshots are in [README.md](README.md).

![The Steps tab right after opening](assets/en/screenshot.png)

> *The Steps tab right after opening: step 4 of the bowline, the loose form before tightening, with crossings 1 to 7 and the over-and-under tiles in the order the rope is followed*

## 💡 What sets this tool apart

### Checking crossing by crossing

Each crossing of the knot has a number, and you read, one at a time along the steps, which rope passes over at each.
You check whether the knot is tied by its order of over and under (for the bowline, over, under, under, over, over, under, under, over, under, over, under, over, over, under), not by how the shape looks.
For the square knot, the two ends of the cord (end A and end B) are each followed from the standing part to the tip: end A reads under, over, under, under, over, under, and end B over, under, over, over, under, over.
For the handcuff knot, the rope is followed from the left end to the right end: over, under, over, over, under, over, over, under, over, under, under, over, under, under, over, under.

![Step 4 of the Steps tab: the diagram with crossings 1 to 7 and the over-and-under tiles in the order the rope is followed](img/readme-unique-1-en.png)

### Over and under, set from a real rope

The sources consulted do not give the over and under at the crossings of the handcuff knot.
So the knot was tied in a real rope, pulled through, and photographed from straight above, and the over and under at each crossing was set from that photo.
The crossings in the photo carry the same numbers as in the diagram.
Comparing the photo on the left with the diagram (step 4) on the right, you can check that crossings 1 to 8 have the same numbers and the same rope passing over in both.

![A photo of the handcuff knot tied in a real rope, and the diagram of step 4 in the tool, both with crossings numbered 1 to 8](img/readme-handcuff-photo-en.jpg)

### Look-alikes side by side

The standard bowline and the cowboy bowline, which looks very like it, are shown side by side with the same numbers at the same places.
You can see, crossing by crossing, that every crossing has the same over and under, while the order in which the crossings form when tying (1→7→6→5→4→3→2) and the side the tail comes out differ.
The tip of each tail is circled with a dashed line and marked “Tail position differs”.

![The Compare tab with the standard bowline and the cowboy bowline side by side](img/readme-unique-2-en.png)

The square knot is shown beside the granny knot and the thief knot.
In the granny knot, crossings 4 to 6 of the second half knot are all reversed.
In the thief knot, all six crossings have the same over and under as in the square knot, but the standing part and the tip of end A trade places, so the two tails come out at opposite corners.
The two sets show that some forms cannot be told apart by over and under alone.

![The Compare tab with the square knot and the thief knot side by side](img/readme-unique-3-en.png)

### Your own line, checked by mathematics

For a line drawn freehand, the page works out from its crossings whether a knot is left when both ends are pulled.
When two moves undo the line, you can watch, move by move, which crossings disappear in turn.

![Watching the “Tangle that comes undone” example move by move](img/readme-freehand-3-en.png)

### A link to security

Reference card 20, “Mark, reveal, and block: three ways to protect”, sets shimenawa, seals and locks side by side as three ways to protect: marking a boundary, revealing that something was opened, and blocking it from being opened.
Cards 13, “Decide what to check, then check it”, and 14, “A knot that was not finished”, take up the same habit for knots: decide what to check instead of trusting how the knot looks.
In the Compare tab, the description of the thief knot tells the legend that a thief who retied a bag with a square knot was found out.
It notes that The Ashley Book of Knots (ABoK) #1207 gives this as a legend, and that its author says he has never recognized the knot in practical use.
It shows that a check of over and under alone misses the retying, and links to Day061 Seal Tamper Lab, which is about tamper-evident seals.

![Reference card 20: the three figures for mark (shimenawa), reveal (broken seal) and block (lock)](img/readme-unique-4-en.png)

## ✨ Features

- Steps (bowline): go from the preparation to tightening one move at a time; for each step, the lines above the diagram and the tiles show the crossings it passes and their over and under. The page opens on the loose form before tightening (step 4). “Start” goes back to the form before tying, and “Play through” runs to the end.
- Over-and-under tiles: the crossing numbers with “Over” or “Under”, in the order the rope is followed from one end. Press a tile to highlight that crossing in the diagram.
- Rotate: turn the diagram through 360 degrees to check the overlaps from the back, the right and above at a slant. “Separate overlaps” widens the gaps at angles where the ropes look stacked.
- Display: switch the style (Illustration or Realistic), the post and the crossing numbers. The settings stay when you change the angle, the step or the tab.
- Compare (bowline): the standard bowline is set beside the cowboy bowline or the form with the small loop twisted the other way, and the crossings whose over and under differ are circled with a dashed line. Under the other form’s diagram, the order in which its crossings form when tied is shown.
- Knot: use “Knot” under the tabs to choose the bowline, the square knot, or the handcuff knot. The choice applies to both the Steps and Compare tabs and stays in the address (`?knot=reef` for the square knot, `?knot=handcuff` for the handcuff knot).
- Steps (square knot): the two ends of one cord bind a parcel, in the order preparation, first half knot, second half knot, tighten. The tip of end A has stripes and the tip of end B has dots.
- Compare (square knot): the square knot is shown beside the granny knot and the thief knot. How to tie those two is not shown. That the granny knot can slip is backed by the English Wikipedia and ABoK #1405 (p.258). The description of the thief knot carries the legend from ABoK #1207 (p.221) and a link to the related tool Day061 Seal Tamper Lab.
- About this knot (square knot): its true purpose is binding; on using it to join two ropes, the sources differ, and both are given as they are written.
- Steps (handcuff knot): two identical loops are made in the middle of one rope, overlapped, and each pulled through the other; the loops then go on two posts side by side and are drawn up. It is tied on the posts in the diagram, not on people. Six steps follow the preparation, and the crossings grow 0, 1, 2, 4, 8, 8, 8. The tip of the left end has stripes and the tip of the right end has dots. The posts appear from step 5, and choosing this knot turns “Show post” on.
- Caution (handcuff knot): this knot has no lock; loosen the ends and it comes off. It is not suitable as a restraint. Do not tie it on people or animals. While this knot is chosen, the caution always stays above its steps.
- Compare (handcuff knot): there are no forms to compare. It cannot be chosen in the Compare tab, and opening that tab with it chosen asks you to choose the bowline or the square knot.
- About this knot (handcuff knot): a bowline’s loop keeps its size when pulled, but the two loops of this knot tighten when the ends are pulled. Only uses unrelated to people or animals are listed (a handle for awkward objects, hanging herbs upside down to dry).
- Freehand: for a drawn line or an example line, the page checks whether a knot remains when both ends are pulled.
- Freehand: when two moves undo the line, “Step by step” shows, move by move on the drawn line, which crossings disappear and which stretches move.
- Freehand: when the line can be three-colored, “Paint in three colors”, right under the reason, shows it colored in three colors.
- Freehand: when the tool cannot decide, the reason says what happened, why that stops the check, and what to do.
- Reference: 27 cards in seven sections (Getting started, Reading the diagrams, About the bowline, Knot theory and the Freehand check, Checking and preparedness, Locks and seals, Knot trivia), each opened by pressing its heading.
- When half or more of a changed diagram is off the screen, the page scrolls just enough to bring it back; while more than half of it shows, the page does not move.
- Japanese and English screens, light and dark, usable from 320 px wide, and the reduced-motion setting is respected

## 📖 Using Freehand

The Freehand tab checks, for one line, whether a knot remains when both ends are pulled.
Load a line with an “Examples” button, or draw one by tracing the frame with a finger or mouse.
The check appears to the right of the frame on screens 900 px wide or more, and below the frame on narrower screens.
The pictures below are of a screen 1280 px wide.

### Example 1: a knot remains (overhand knot)

1. Under “Examples”, press “Overhand knot”.
2. The check says “A knot remains even when both ends are pulled”.
   The reason says “The number worked out from the over and under at the crossings (the determinant) was 3.”
3. Press “Paint in three colors” under the reason.
   The line is colored in three colors, and a key, “Color 1”, “Color 2” and “Color 3”, appears under the frame.

![The overhand knot loaded, with “Paint in three colors” pressed](img/readme-freehand-1-en.png)

### Example 2: swapping one crossing undoes it

1. Under “Examples”, press “Overhand knot”.
2. In “Crossings”, press “Swap over and under” beside “Crossing 1: the earlier line is over”.
3. The check changes to “It comes undone”.
   The reason says “Only two moves, “undo a twist” and “pull apart two overlapping strands”, removed every crossing.”

Even a real overhand knot comes undone when both ends are pulled if just one crossing has over and under the other way round.
The overhand knot has three crossings, and swapping any one of them gives “It comes undone”.
Only when crossing 2 is swapped does the earlier line pass over at every crossing, so the reason then begins “At every crossing, the earlier line passes over.”

![The overhand knot with crossing 1 swapped](img/readme-freehand-2-en.png)

### Example 3: the tangle, move by move

1. Under “Examples”, press “Tangle that comes undone”.
2. Under the frame, “It looks like a knot, but it comes undone when both ends are pulled.” appears, and the check says “It comes undone”.
3. “Step by step” shows “Move 1: pull apart the two strands that overlap at crossings 1 and 2.”
   In the drawing, crossings 1 and 2 are ringed and the stretches that move are banded.
4. Press “Next”.
   It changes to “Move 2: undo the twist at crossing 3.”, and the numbers of crossings 1 and 2, removed in move 1, fade.

This is the same line as the overhand knot with crossing 1 swapped in example 2.

![The tangle loaded, showing move 1](img/readme-freehand-3-en.png)

### Example 4: the figure-eight knot (no three-coloring)

1. Under “Examples”, press “Figure-eight knot”.
2. The check says “A knot remains even when both ends are pulled”.
   The reason says “The number worked out from the over and under at the crossings (the determinant) was 5.” and “This shape is the figure-eight knot.”

Five is not a multiple of three, so the line cannot be three-colored.
“Paint in three colors” does not appear.
Open “Details” and it reads “Three-coloring: not possible”.

![The figure-eight knot loaded](img/readme-freehand-4-en.png)

### Example 5: draw your own

1. Press “Clear all” to empty the frame.
2. Press about a third of the way down, toward the right of the frame, and keep pressing as you draw straight left to near the frame’s left edge.
3. Still pressing, draw down to near the bottom of the frame, then right to a little left of where you started.
4. Still pressing, draw up across the first straight line to near the top of the frame.
5. Still pressing, draw left to about the middle of the frame, turn down and cross the first straight line again.
   Once inside the square closed in by the line, lift your finger (or release the mouse button).
6. There are now two crossings, and both say “the later line is over” in “Crossings”.
   Where you draw over a line, the later line goes over.
   The check says “It comes undone”, and the reason begins “At every crossing, the later line passes over.”
7. In “Crossings”, press “Swap over and under” for crossing 1 (pressing the crossing in the drawing also swaps it).
   The check changes to “This tool cannot decide”.
   The reason gives, in order, “The “End” of the line lies inside a region closed in by the line.”, that it is the end circled with a dashed line, why the tool cannot decide, and “Extend the end until it is outside every closed-in region.”
8. Press the dot at the “End”, and keep pressing as you draw down across the bottom of the square to outside it, then release.
   The end is now outside every closed-in region, so the check appears (for this line, “It comes undone”).

Only the “End” of the line can be extended.
When the “Start” is closed in, it cannot be extended, so press “Clear all” and draw again.

![Step 7: the “End” is closed in and the tool cannot decide](img/readme-freehand-5-en.png)

## 📚 Reference cards

Cards are numbered in one series, the same numbers as on the page.
There are gaps in the numbering.
Within each section, cards are listed in number order.

| No. | Section | Title |
|---|---|---|
| 1 | Getting started | Ropework terms: parts and shapes |
| 2 | Getting started | Ropework terms: types of knots |
| 3 | Getting started | Ropework terms: actions, states, and rope construction |
| 4 | Getting started | Where ropework helps |
| 5 | Reading the diagrams | Names used in these diagrams |
| 6 | Reading the diagrams | Reading crossings |
| 7 | About the bowline | Bowline strengths and limitations |
| 8 | About the bowline | A look-alike: the cowboy bowline |
| 9 | About the bowline | What happens if the small loop is twisted the other way |
| 10 | About the bowline | About safety |
| 11 | Knot theory and the Freehand check | An introduction to knot theory |
| 12 | Knot theory and the Freehand check | How the Freehand check works, and where it stops |
| 35 | Knot theory and the Freehand check | The mathematics of braids: write the crossings, join the ends |
| 38 | Knot theory and the Freehand check | The bowline seen through topology |
| 13 | Checking and preparedness | Decide what to check, then check it |
| 14 | Checking and preparedness | A knot that was not finished |
| 15 | Checking and preparedness | Fewer knots, known well |
| 16 | Checking and preparedness | How much tail to leave |
| 17 | Checking and preparedness | Rope properties change with the material |
| 18 | Checking and preparedness | Storing a rope and spotting damage |
| 19 | Checking and preparedness | 550 cord: named after 550 pounds |
| 37 | Checking and preparedness | Rope in the go-bag: the link with Ops Loadout (Day098) |
| 20 | Locks and seals | Mark, reveal, and block: three ways to protect |
| 27 | Locks and seals | From rope to handcuffs: restraints became locks |
| 29 | Knot trivia | The name “bowline” |
| 32 | Knot trivia | The Inka Empire kept its accounts in knots |
| 36 | Knot trivia | Okinawan warazan: straw knots that recorded taxes |

## 🎯 Use cases

### Ways of using this tool in particular

- Turn checking a knot into a fixed list of places to look: for the bowline, check 8 crossings from the standing part and 6 from the working end, 14 in all (over, under, under, over, over, under, under, over / under, over, under, over, over, under), in order. It is practice in inspecting a knot as 14 places to compare, not by how it looks.
- Ask whether a checklist is complete, with the thief knot: every one of its six crossings has the same over and under as the square knot; only the standing part and the tip of end A trade places. The diagram shows that a check of over and under alone misses this difference. The Compare tab also tells the legend that a bag opened and retied with a square knot was found out.
- Show with numbers how one difference changes what a knot does: the granny knot has crossings 4 to 6 reversed compared with the square knot. In Freehand, the overhand knot has determinant 3, and swapping any one of its crossings changes the result to “It comes undone”. It makes an opening for talking about how one small setting can undo a protection.
- Think about protection that reveals opening, through knots: card 20 reads the knot for tea jars, which only the person who tied it could tie again, as the same “reveal” protection as a seal. Together with Day061 Seal Tamper Lab, which is about tamper-evident seals, it helps you learn how tampering is detected.
- See what a lock does, with a knot that has none: the handcuff knot makes two loops in a form with eight crossings, but it has no lock, so it comes off when the ends are loosened. With card 27, “From rope to handcuffs”, you can read why restraints became locks.

### Other uses

- Before a camping trip or a disaster drill, go through the bowline and the square knot one step at a time, then tie them in a real rope on the day.
- Check with “Back” under “View” how a knot looks when you face the person teaching you.
- In a knot theory class, check the determinants (3 and 5) and three-coloring of the trefoil and the figure-eight knot on a drawn line.
- Read the incident on card 14 and discuss, in training, how to check by eye and by hand that a knot is finished.

### Limits

- This tool is for learning knot shapes. It cannot be used as a final check that a real knot is tied correctly.
- Only three knots are tied step by step: the bowline, the square knot and the handcuff knot. Other knots are only named in Reference.
- The diagrams are shapes for showing over and under at the crossings. They do not show how tight a real knot is, friction, or a short tail pulling out.
- The Freehand check assumes that both ends of the line are pulled far away. It does not decide when an end lies inside a region closed in by the line.

## 🔬 Technical notes

- The core (`js/knot-core.js`) does not touch the DOM. From the knot data (`js/knots.js`) it builds the form at each step and works out the position and over and under of each crossing, the order of over and under along the rope, the differences between two compared forms, the order in which crossings form when tying, and the reading and writing of the address. The tests call it directly.
- Crossing numbers belong to places. In the diagram of another form in Compare, the standard form’s numbers are put at the same places, so they may not follow the order in which that form is tied. That order is shown in the “Tying order” line under the diagram.
- The Illustration diagrams (`js/diagram.js`) are drawn in SVG, with a gap in the rope that passes under. The rotated and Realistic diagrams (`js/tube.js`) are drawn with WebGL, where depth decides which rope is in front. When WebGL is not available, only the front and back views are shown.
- The Freehand core (`js/freehand-core.js`) finds the crossings of the drawn points, swaps over and under, and goes through the five tests of the check in order (can the crossings be counted, which line passes over, where the endpoints are, two moves, the determinant). The determinant comes from a table with one row for each crossing and one column for each piece of the line. When the line can be three-colored, it also returns the coloring.
- Japanese text is put on the screen in phrases so that no word is broken across lines (`js/i18n.js`).

## 🔒 Security

- Everything is calculated in the page, and there is no code that talks to the outside (no fetch). The CSP also sets `connect-src 'none'`.
- The CSP starts from `default-src 'none'` and allows scripts and styles only from files in the same place. There are no inline scripts, styles or event handlers.
- Text goes on the screen only through `textContent` and building elements, never interpreted as HTML.
- Only the language and the light or dark choice are saved (localStorage).
- External links on the page (GitHub, related tools, sources) open in a new tab with `target="_blank" rel="noopener noreferrer"`.

## 🔗 References

- Clifford W. Ashley, The Ashley Book of Knots (bowline #1010, cowboy bowline #1034½, square knot #1204, handcuff knot #1140)
- Animated Knots, “Bowline” (photos of the tying steps)
- Wikimedia Commons (the paths of the standard and cowboy bowlines, and the photos in Reference)
- Tadashi Seki, Rope Knots (Scout Library), Scout Association of Japan (Japanese book; English title translated here)
- Osamu Haneda, Outdoor Ropework (Japanese book; English title translated here)
- The sources of each reference card are listed under “Sources” below the card on the page.
- Related tools: [Seal Tamper Lab](https://ipusiron.github.io/seal-tamper-lab/), [Physical Key Ledger](https://ipusiron.github.io/physical-key-ledger/), [DialSafe Simulator](https://ipusiron.github.io/dialsafe-simulator/), [Ops Loadout](https://ipusiron.github.io/ops-loadout/), [PatternLock Security Trainer](https://ipusiron.github.io/patternlock-security-trainer/)

## 🧪 Tests

```bash
npm test
```

- Runs on Node.js 22 or later, with no dependencies. GitHub Actions checks the syntax and runs `npm test` on every push and pull request.
- The tests check the core (number and over and under of crossings, how the crossings grow step by step, the differences of compared forms, the tying order, the address), the Freehand check (crossings, swapping, undo, determinant, three-coloring), the square knot and handcuff knot data, the Japanese and English dictionaries, the rules for the wording, the structure and CSP of index.html, color contrast, US spelling in the English text, and line length.
- The screen checks (`test/interface.browser.py`) and the startup checks (`test/startup.browser.py`) drive browsers with Playwright for Python (Chromium, Firefox and WebKit for the screen checks, Chromium and WebKit for the startup checks). They are not part of CI.

## 📁 Directory structure

```text
ropework-crossing-trainer/         # repository root
|-- .gitattributes                 # keeps line endings as LF
|-- .gitignore                     # leaves out Python cache files
|-- .github/                       # GitHub settings
|   `-- workflows/                 # automatic tests
|       `-- test.yml               # syntax check and npm test (Node 22) on every push and pull_request
|-- LICENSE                        # MIT
|-- README.md                      # Japanese description (the only one with YAML)
|-- README.en.md                   # English description (same sections as README.md)
|-- index.html                     # page (CSP, OGP, four tabs, help)
|-- style.css                      # look, light and dark colors, layout on narrow screens
|-- theme-init.js                  # sets light or dark before drawing
|-- app.js                         # page logic (tabs, steps, compare, rotate, Freehand, Reference, help)
|-- favicon.svg                    # tab icon
|-- package.json                   # npm test (no dependencies)
|-- js/                            # core, diagrams and wording
|   |-- knot-core.js               # core (forms, crossings, order of over and under, differences, address; UMD, no DOM)
|   |-- knots.js                   # knot data (bowline, square knot, handcuff knot)
|   |-- freehand-core.js           # Freehand core (crossings, check, determinant, three-coloring)
|   |-- diagram.js                 # Illustration diagrams in SVG (numbers, labels, marks)
|   |-- tube.js                    # Realistic and rotated diagrams in WebGL
|   |-- messages.js                # Japanese and English dictionaries
|   `-- i18n.js                    # language choice and line breaks between words
|-- assets/                        # images for sharing and the README
|   |-- screenshot.png             # the Steps tab right after opening (OGP and README)
|   `-- en/                        # English screen
|       `-- screenshot.png         # the Steps tab right after opening (English)
|-- img/                           # photos for Reference and README images
|   |-- card2-*.jpg                # card 2 photos (hitch, bend, loop knot)
|   |-- card3-*.jpg                # card 3 photos (laid, braided, kernmantle)
|   |-- card14-*.jpg               # card 14 photos (a bowline partly tied and finished)
|   |-- card17-*.jpg               # card 17 photos (nylon, polyester, manila)
|   |-- card18-damage.jpg          # card 18 photo (worn rope)
|   |-- card19-paracord.jpg        # card 19 photo (paracord)
|   |-- readme-unique-*-{ja,en}.png # screens for “What sets this tool apart”
|   |-- readme-handcuff-photo-{ja,en}.jpg # photo of a real rope and the diagram of step 4
|   `-- readme-freehand-*-{ja,en}.png # screens for examples 1 to 5 of “Using Freehand”
`-- test/                          # automatic tests
    |-- core.test.js               # forms, crossings, over and under, differences, tying order, address
    |-- reef.test.js               # square knot, granny knot, thief knot
    |-- handcuff.test.js           # handcuff knot
    |-- freehand.test.js           # Freehand crossings, undo and check
    |-- i18n.test.js               # dictionary keys, reference cards, words not used
    |-- wording.test.js            # rules for the wording and display on the page
    |-- rope-book.test.js          # sentences and sources added from a book
    |-- rope-musubi.test.js        # sentences and sources added from Rope Knots
    |-- restraint-card.test.js     # cards on locks and seals
    |-- structure.test.js          # structure of index.html, CSP, no sending or storing
    |-- contrast.test.js           # contrast of text, background and tiles
    |-- spelling.test.js           # US spelling in the English text
    |-- format.test.js             # longest line and statement breaks
    |-- interface.browser.py       # screen checks (Playwright for Python; not in CI)
    `-- startup.browser.py         # startup checks (Playwright for Python; not in CI)
```

## 💻 Requirements

- Runs on HTML, CSS and plain JavaScript (UMD) alone. Nothing to build and no external libraries at run time.
- Open `index.html` in a browser. It works the same when downloaded and opened with `file://` and on GitHub Pages.
- The rotated and Realistic diagrams use WebGL. Without it, only the front and back views are shown.
- The tests need Node.js 22 or later (`npm test`). The screen checks need Python and Playwright (Chromium, Firefox, WebKit).

## 📄 License

The source code is released under the MIT License ([LICENSE](LICENSE), Copyright (c) 2026 ipusiron). No external library is loaded at run time. The materials listed in the references remain under their own rights.

The photo on the left of `img/readme-handcuff-photo-ja.jpg` and `img/readme-handcuff-photo-en.jpg` was taken for this repository, of a real rope tied for the purpose, and is under the MIT License like the code.

The photos on reference cards 2, 3, 14, 17, 18 and 19 come from Wikimedia Commons and are resized to 800 px wide (not cropped or recolored).
Each photo stays under its own license.

| File | Shows | Photographer | Original | License |
|---|---|---|---|---|
| `img/card2-hitch.jpg` | A rope tied to a wooden rod with a clove hitch | USCG PTC Developer | [File:Clove_Hitch_-_ABoK_11_-_USCG.jpg](https://commons.wikimedia.org/wiki/File:Clove_Hitch_-_ABoK_11_-_USCG.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card2-bend.jpg` | Two ropes joined with a sheet bend | Markus Bärlocher | [File:Schotstek_rechts.jpg](https://commons.wikimedia.org/wiki/File:Schotstek_rechts.jpg) | [Public domain](https://commons.wikimedia.org/wiki/File:Schotstek_rechts.jpg) |
| `img/card2-loop.jpg` | A loop tied with a bowline | Markus Bärlocher | [File:Palstek_innen.jpg](https://commons.wikimedia.org/wiki/File:Palstek_innen.jpg) | [Public domain](https://commons.wikimedia.org/wiki/File:Palstek_innen.jpg) |
| `img/card3-laid.jpg` | A three-strand laid rope | The Metropolitan Museum of Art | [File:Rope_MET_DP228247.jpg](https://commons.wikimedia.org/wiki/File:Rope_MET_DP228247.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card3-braid.jpg` | A close-up of a hollow braided rope | Justsail | [File:LIROS_Dyneema_hollow.jpg](https://commons.wikimedia.org/wiki/File:LIROS_Dyneema_hollow.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), resized |
| `img/card3-kernmantle.jpg` | The cut end of a kernmantle rope | David J. Fred | [File:Kernmantle_climbing_rope_dynamic_Sterling_10.7mm_cut_end.jpg](https://commons.wikimedia.org/wiki/File:Kernmantle_climbing_rope_dynamic_Sterling_10.7mm_cut_end.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), resized |
| `img/card18-damage.jpg` | A three-strand rope with a worn, fuzzy surface | Wynand van Poortvliet | [File:Frayed_rope_(Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Frayed_rope_(Unsplash).jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card19-paracord.jpg` | Paracord with its seven inner yarns pulled out | Rawkhopper | [File:MIL-C-5040_Type_III_550_Paracord.jpg](https://commons.wikimedia.org/wiki/File:MIL-C-5040_Type_III_550_Paracord.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), resized |
| `img/card14-bowline-unfinished.jpg` | A bowline partly tied | Patricio.lorente | [File:As_de_guia_3.jpg](https://commons.wikimedia.org/wiki/File:As_de_guia_3.jpg) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), resized |
| `img/card14-bowline-finished.jpg` | A finished bowline | Patricio.lorente | [File:As_de_guia_5.jpg](https://commons.wikimedia.org/wiki/File:As_de_guia_5.jpg) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/), resized |
| `img/card17-nylon.jpg` | Nylon rope | Angelsharum | [File:Nylon_Rope.JPG](https://commons.wikimedia.org/wiki/File:Nylon_Rope.JPG) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), resized |
| `img/card17-polyester.jpg` | A polyester mooring rope | Bernard Spragg. NZ | [File:The_mooring_rope._(16291085142).jpg](https://commons.wikimedia.org/wiki/File:The_mooring_rope._(16291085142).jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card17-manila.jpg` | Manila rope | Ditlev Petersen | [File:Manilavarer.jpg](https://commons.wikimedia.org/wiki/File:Manilavarer.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), resized |

## 🛠️ About this tool

This tool was developed as part of the "200 Security Tools with Generative AI" project.
The project creates and publishes a variety of security-related tools over 100 days, with the help of AI.

For details of the project and the other tools, see the following page.

🔗 [https://akademeia.info/?page_id=44607](https://akademeia.info/?page_id=44607)

The list of tools and the starting points for learning are on [Hacking Lab Online](https://hackinglab.online/?lang=en).

You can mark your progress with this tool on [its card at Hacking Lab Online](https://hackinglab.online/?lang=en#day131).
