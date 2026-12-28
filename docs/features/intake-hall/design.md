# Intake Hall: The wrong number

**Status:** implemented · **Updated:** 2026-12-27 · [GDD](../../GDD.md) · [Story](../../story.md)

The second full mission, and the first without SQL. The player sorts a messy sheet into cards, links them with keys, and learns why each fact should be written once. It covers I2 and I3 in the [concept map](../../sc4x-concept-map.md), from pages 273 and 274 of the course document.

## Rules
1. **Every answer is acted out.** The game files the player's cards, makes one change, then looks each fact up again. Nothing is compared with a stored answer.
2. **A card has one space for each fact.** A second value replaces the first. That single rule makes wrong layouts fail in their own ways.
3. The player moves facts by clicking, dragging or keyboard.
4. Three goals tick after each run: the calls arrive, the details survive, and one change is always enough. The goals say what has to work, never how.
5. The words *primary key*, *foreign key* and *junction table* appear only after the player has used one.
6. **Show real cards, not column names.** The player sees orders 101 and 102 and Northway's card, with their values. A value that gets written over stays visible, crossed out.
7. **One decision at a time.** First, which facts belong to Northway. Only then, how an order finds that card. Juno makes the first move.
8. **Plain words first.** The first sort says "carrier number". `carrier_id` arrives on the next screen.
9. **Nobody stays stuck.** Changing your mind is always one click. In the first sort, a hint is followed by "Show me". On the solo sheet, Juno gives two hints for whichever part is in the way, and then "Show me one move" appears. It also appears after two misses.
10. Phone numbers and addresses show no names until somebody answers, so the bakery is a surprise.
11. The solo sheet has three kinds of thing in it, not two. Juno has already sorted the products, so the player only does the customer. It uses the database names. The week-later problem offers help after two misses.

## What each mistake does

| The player's layout | What happens |
|---|---|
| Phone number left on every order | One call reaches the bakery |
| Facts moved, but no link | The order has no way to find its carrier |
| Link written on the carrier | Northway's card has room for only one of its two orders |
| Customer moved to the carrier | Rosa's order says "Felix" |
| Carrier's name left on every order | Every call works, and Juno asks what happens if the name changes |
| Links in both directions | Every call works, and Juno asks what the second link is for |

## Checked
Tests try every possible layout: 64 for the calls, and 19,683 each for the returns and the bookings. Each puzzle has exactly one correct layout, and no working layout writes fewer facts.

## Edge cases
- **Two ways to be tidy:** on a sheet this small, leaving products on the returns takes the same number of entries. It still repeats facts, so it isn't accepted.
- **No 3D:** the cards, tables and replies are enough to finish.

## Non-goals
Delete rules (I4), CRISP-DM (I1), crow's foot diagrams and normal forms by name.

## Open questions
- Is six facts across three cards too big a jump from four across two?
- Does the joke about the bakery help people remember, or distract them?

## What playing it has shown
- **2026-12-27, the first person to try it got stuck on the first sort.** They had written the order's number on the carrier's card. Juno said "Their card has room for one", but nothing on screen showed that, and taking the number off needed a hidden step. Rules 6 to 9 come from this.

- **The same day, the same player didn't know how to start the solo sheet.** Help appeared only after two wrong tries, so someone who couldn't begin got none. Hints are now there from the start.

## History
- 2026-12-27: first sort rebuilt with real cards and two steps, after that session.
- 2026-12-27: designed and built.
