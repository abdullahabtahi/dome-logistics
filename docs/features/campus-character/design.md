# Campus and character

**Status:** in progress · **Updated:** 2026-12-28 · [GDD](../../GDD.md)

The campus is the front door and the hub of the game. You walk it with the keys or by clicking, talk to the people who run it, and enter their buildings. What you do there changes the campus. It replaces the earlier tap-to-walk design, because the user asked for a character that moves freely and interacts.

## How it fits together
1. **Title:** the live campus, seen from above. About and credits are linked here and nowhere else in play.
2. **Walk:** nine SC4x buildings, each with a person who has a problem.
3. **Mission:** every building has one. They open in order, because each story starts from the one before.
4. **Change:** all nine buildings send a report to the board on Dome Hall. A finished mission repairs its report, and the player watches the line and the board change.
5. **Ending:** once all nine are repaired, Halden has a parcel for you.

## Rules
1. A report is either "not looked at" or repaired. Only a finished mission repairs it.
2. The board shows only what finished missions support. The [story](../../story.md#the-orders-behind-the-number) lists the order behind every change. No invented figures.
3. One person at a time is the goal, marked by a large orange pin, or by an arrow at the edge of the screen when out of view. Anyone whose idea is due back has a small amber one. No tree or building may hide any of them.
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

## History
- 2026-12-28: walk-in problems removed, because every building now has a mission. The ending was added.
- 2026-12-27: rebuilt as a full 3D campus with free walking, after the user asked for the whole campus and a character who can interact.
- 2026-12-27: tap-to-walk designed, inspired by [LennyRPG](https://www.lennysnewsletter.com/p/how-i-built-lennyrpg).
