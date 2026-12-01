# Ropework Crossing Trainer

[日本語](README.md)

Follow each crossing of a knot step by step, and tell look-alike knots apart.

This page is for learning knot shapes.
It does not guarantee safety when supporting people or loads.
Before practical use, take training and have an experienced person check your knot.

## What sets this tool apart

### Checking crossing by crossing

Each crossing of the knot has a number, and you read, one at a time along the steps, which rope passes over at each.
You check whether the knot is tied by its order of over and under (for the bowline, over, under, under, over, over, under, under, over, under, over, under, over, over, under), not by how the shape looks.
For the square knot, the two ends of the cord (end A and end B) are each followed from the standing part to the tip: end A reads under, over, under, under, over, under, and end B over, under, over, over, under, over.
For the handcuff knot, the rope is followed from the left end to the right end: over, under, over, over, under, over, over, under, over, under, under, over, under, under, over, under.

![Step 4 of the Steps tab: the diagram with crossings 1 to 7 and the over-and-under tiles in the order the rope is followed](img/readme-unique-1-en.png)

### Look-alikes side by side

The standard bowline and the cowboy bowline, which looks very like it, are shown side by side with the same numbers at the same places.
You can see, crossing by crossing, that every crossing has the same over and under, while the order in which the crossings form when tying (1→7→6→5→4→3→2) and the side the tail comes out differ.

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

![Reference card 20: the three figures for mark (shimenawa), reveal (broken seal) and block (lock)](img/readme-unique-4-en.png)

## Features

- Knot: use “Knot” under the tabs to choose the bowline, the square knot, or the handcuff knot. The choice applies to both the Steps and Compare tabs and stays in the address (`?knot=reef` for the square knot, `?knot=handcuff` for the handcuff knot).
- Steps (square knot): the two ends of one cord bind a parcel, in the order preparation, first half knot, second half knot, tighten. The tip of end A has stripes and the tip of end B has dots.
- Compare (square knot): the square knot is shown beside the granny knot and the thief knot. How to tie those two is not shown.
- About this knot (square knot): its true purpose is binding; on using it to join two ropes, the sources differ, and both are given as they are written.
- Steps (handcuff knot): two identical loops are made in the middle of one rope, overlapped, and each pulled through the other; the loops then go on two posts side by side and are drawn up. It is tied on the posts in the diagram, not on people. Six steps follow the preparation, and the crossings grow 0, 1, 2, 4, 8, 8, 8. The tip of the left end has stripes and the tip of the right end has dots. The posts appear from step 5, and choosing this knot turns “Show post” on.
- Caution (handcuff knot): this knot has no lock; loosen the ends and it comes off. It is not suitable as a restraint. Do not tie it on people or animals. While this knot is chosen, the caution always stays above its steps.
- Compare (handcuff knot): there are no forms to compare. It cannot be chosen in the Compare tab, and opening that tab with it chosen asks you to choose the bowline or the square knot.
- About this knot (handcuff knot): a bowline’s loop keeps its size when pulled, but the two loops of this knot tighten when the ends are pulled. Only uses unrelated to people or animals are listed (a handle for awkward objects, hanging herbs upside down to dry).
- Freehand: for a drawn line or an example line, the page checks whether a knot remains when both ends are pulled.
- Freehand: when two moves undo the line, “Step by step” shows, move by move on the drawn line, which crossings disappear and which stretches move.
- Freehand: when the line can be three-coloured, “Paint in three colours”, right under the reason, shows it coloured in three colours.
- Freehand: when the tool cannot decide, the reason says what happened, why that stops the check, and what to do.

## Using Freehand

The Freehand tab checks, for one line, whether a knot remains when both ends are pulled.
Load a line with an “Examples” button, or draw one by tracing the frame with a finger or mouse.
The check appears to the right of the frame on screens 900 px wide or more, and below the frame on narrower screens.
The pictures below are of a screen 1280 px wide.

### Example 1: a knot remains (overhand knot)

1. Under “Examples”, press “Overhand knot”.
2. The check says “A knot remains even when both ends are pulled”.
   The reason says “The number worked out from the over and under at the crossings (the determinant) was 3.”
3. Press “Paint in three colours” under the reason.
   The line is coloured in three colours, and a key, “Colour 1”, “Colour 2” and “Colour 3”, appears under the frame.

![The overhand knot loaded, with “Paint in three colours” pressed](img/readme-freehand-1-en.png)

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

### Example 4: the figure-eight knot (no three-colouring)

1. Under “Examples”, press “Figure-eight knot”.
2. The check says “A knot remains even when both ends are pulled”.
   The reason says “The number worked out from the over and under at the crossings (the determinant) was 5.” and “This shape is the figure-eight knot.”

Five is not a multiple of three, so the line cannot be three-coloured.
“Paint in three colours” does not appear.
Open “Details” and it reads “Three-colouring: not possible”.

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

## Reference cards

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

## License

The code is released under the MIT License ([LICENSE](LICENSE)).

The photos on reference cards 2, 3, 14, 17, 18 and 19 come from Wikimedia Commons and are resized to 800 px wide (not cropped or recoloured).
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
