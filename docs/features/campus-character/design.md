# Campus and character

**Status:** in progress · **Updated:** 2026-12-27 · [GDD](../../GDD.md)

The campus is the front door and the hub of the game. You walk it with the keys or by clicking, talk to the people who run it, and enter their buildings. What you do there changes the campus. It replaces the earlier tap-to-walk design, because the user asked for a character that moves freely and interacts.

## How it fits together
1. **Title:** the live campus, seen from above. About and credits are linked here and nowhere else in play.
2. **Walk:** nine SC4x buildings, each with a person who has a problem.
3. **Walk-in problem:** one decision with three options. Each option has its own consequence, and the idea is named only after the right one. It is kept under Ideas, for revising.
4. **Mission:** a full chapter inside a building. Query Yard, Intake Hall, The Archive and Sorting Lab have one each. A building with a mission has no walk-in problem, so nothing gives the answer away. They open in that order.
5. **Change:** all nine buildings send a report to the board on Dome Hall. A finished chapter repairs its report, and the player watches the line and the board change.

## Rules
1. A walk-in problem turns a report from "not looked at" to "you know why". Only a finished chapter repairs it.
2. The board shows only what finished chapters support: 100% at first, 75% after Query Yard, 50% after Intake Hall, 33% after The Archive, then up to 50% after Sorting Lab. No invented figures.
3. One person at a time is the goal, marked by a large orange pin, or by an arrow at the edge of the screen when out of view. Everyone else with something to say has a small amber one. No tree or building may hide any of them.
4. Every person can also be reached from Places, without walking and without 3D.
5. Courses SC0x to SC3x are built and coloured, but closed. Their notice boards say what they cover.
6. Traffic stops for the player. Nothing on campus can hurt or delay them.
7. With reduced motion on, nothing moves except you and what you change.
8. An idea due for review comes before anything new.
9. If the computer draws slowly, shadows go first and then sharpness.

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
- Is one decision enough to teach an idea? Probably not alone. It opens the topic, and the chapter teaches it.

## History
- 2026-12-27: rebuilt as a full 3D campus with free walking, after the user asked for the whole campus and a character who can interact.
- 2026-12-27: tap-to-walk designed, inspired by [LennyRPG](https://www.lennysnewsletter.com/p/how-i-built-lennyrpg).
