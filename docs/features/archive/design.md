# The Archive: One town, three names

**Status:** implemented · **Updated:** 2026-12-27 · [GDD](../../GDD.md) · [Story](../../story.md)

The third full mission. It covers cleaning data (A5) and what an index gives and costs (A1, A2) from the [concept map](../../sc4x-concept-map.md), pages 274, 283 and 284 of the course document. It is built to be easy: every step is clicking, and nothing needs typing.

## Rules
1. **Every step holds one idea.** Count, rename, name it, explain it, search, choose.
2. The player counts the files first, and only then learns why the board found fewer.
3. Piles are made exactly as a computer would make them, from the letters alone. Renaming moves the cards at once.
4. The player opens drawers without a list, then with one. The numbers they compare, 8 and 3, are their own.
5. "That's all of them" isn't accepted until every drawer is open, because without an index you can't know.
6. The room can be used directly: click a file, a drawer or a list, and carry a misspelled file to its pile. The desk offers every one of these moves as a button too.
7. Each step where someone can be wrong has hints, and then "Show me".

## What each mistake does

| The player | What happens |
|---|---|
| Counts only exact matches | Mina asks which names mean the same place |
| Puts a file under the wrong town | It joins that pile, and Mina asks them to read it again |
| Leaves a spelling alone | Its pile stays separate, marked in orange |
| Leaves out a list people need | Somebody waits for eight drawers |
| Keeps a list nobody asks for | It stands in the room, unused, and every new file has to go on it |

## The board
It falls from 50% to 33%. Two orders with misspelled towns were never counted, so 2 of 4 becomes 2 of 6.

## Checked
Tests try every way to rename the files and every set of lists. Each puzzle has one right answer, and no renaming loses a file.

## Non-goals
Transaction and analysis databases (A3), NoSQL (A4), and writing `CREATE INDEX`.

## Open questions
- Do players find out by themselves that the room can be touched? Things stir a little until the first touch.
- Is carrying a file better than choosing a name, or only slower?
- Is opening eight drawers long enough to feel slow, without being dull? "Open the rest" appears after three.
- Does "list" carry over to "index" a week later?

## History
- 2026-12-28: the room made touchable, after the author chose that as the first way to improve the feel. It's a trial before the other missions.
- 2026-12-27: designed and built, after the author asked for easier early missions.
