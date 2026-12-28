# Campus and character

**Status:** implemented · **Updated:** 2026-12-28 · [GDD](../../GDD.md)

The campus is the front door and the hub of the game. You walk it with the keys or by clicking, talk to the people who run it, and enter their buildings. What you do there changes the campus. It replaces the earlier tap-to-walk design, because the author asked for a character that moves freely and interacts.

## How it fits together
1. **Title:** a page of its own ([design](../title-page/design.md)). About and credits are linked at its foot, and nowhere else in play.
2. **Walk:** nine SC4x buildings, each with a person who has a problem.
3. **Mission:** every building has one. They open in order, because each story starts from the one before. Whoever is at a later door sends you to the right one first, but you can go in anyway.
4. **Change:** all nine buildings send a report to the board on Dome Hall. A finished mission repairs its report, and the player watches the line and the board change.
5. **The queue:** five customers wait outside Dome Hall. Each has a real order from the story, and leaves with a parcel only when that order truly arrives.
6. **Ending:** once all nine are repaired, Halden has a parcel for you.

## Rules
1. A report is either "not looked at" or repaired. Only a finished mission repairs it.
2. The board shows only what finished missions support. The [story](../../story.md#the-orders-behind-the-number) lists the order behind every change. No invented figures.
3. One person at a time is the goal, marked by a large orange pin, or by an arrow at the edge of the screen when out of view. Anyone whose idea is due back has a small amber one, and so does Halden when there are [letters to answer](../morning-post/design.md). No tree or building may hide any of them.
4. Every person can also be reached from Places, without walking and without 3D.
5. Courses SC0x to SC3x are built and coloured, but closed. Their notice boards say what they cover.
6. Traffic stops for the player. Nothing on campus can hurt or delay them.
7. With reduced motion on, nothing moves except you and what you change.
8. An idea due for review comes before anything new.
9. If the computer draws slowly, shadows go first and then sharpness.

## The queue
The board shows a number. The queue shows who it's about. You can talk to anyone in it, and what they say changes as you go.

| Customer | Order | Gets it after | A clue they give you |
|---|---|---|---|
| Felix | 102 | Sorting Lab | It's been counted as delivered since the first day |
| Lena | 107 | Dispatch Tower | Somebody wrote the order in a notebook |
| Gus | 106 | Procurement Office | It's packed, and it isn't moving |
| Marta | 105 | The Works | The board says it has arrived. Marta is still in the queue |
| Omar | 108 | The Works | It's being stamped, and then stamped again |

- The corner of the screen says how many are still waiting, beside the board's number.
- Some missions don't shorten the queue, because they don't deliver anything. They only make the number honest. That difference is the point.
- Nobody in the queue explains a mission's answer. They only say what they've noticed.
- For anyone who can't use the 3D campus, the people waiting are listed at the top of Places.

## Coming back from a mission
1. The camera goes to the building you helped, and its flag goes up, in the same teal as a repaired report.
2. Then it goes to Dome Hall. Only once it's there does the board change, and anyone whose parcel has come walks off with it while the rest move up.
3. **Carry on**, or Escape, works at any moment. With reduced motion, everything is simply in its new place.

Parcel 104 disappears from the dock after Query Yard, and one small robot starts its rounds after The Works.

## Numbers

| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Walking speed | 10.5 | metres a second | Is the walk to Query Yard dull? Do players use Places instead? |
| Reach | 3.4 | metres | Do players press E too early? |
| Zoom | 24 to 74 | metres of height shown | Does anyone find the scroll wheel? |

## Edge cases
- **No 3D in the browser:** the game says so, and Places still opens every conversation.
- **Back button after a mission:** the page reloads, so an old campus never overwrites newer progress.
- **Saved spot is inside a wall:** the player starts at the court.

## Non-goals
Combat, random encounters, character customisation, currencies, and walking inside lessons.

## Open questions
- Does walking add anything after the fifth visit? AWS Cloud Quest added teleporting, which is why Places exists.

## History
- 2026-12-28: a desk for letters added beside Halden.
- 2026-12-28: the queue, the flags and the return from a mission added, after the author chose to let the campus show their progress.
- 2026-12-28: walk-in problems removed, because every building now has a mission. The ending was added.
- 2026-12-27: rebuilt as a full 3D campus with free walking, after the author asked for the whole campus and a character who can interact.
- 2026-12-27: tap-to-walk designed, inspired by [LennyRPG](https://www.lennysnewsletter.com/p/how-i-built-lennyrpg).
