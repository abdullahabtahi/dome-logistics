# Mission 1 build plan: The fourth parcel

> **Since this plan:** the mission now happens in the real Query Yard on the 3D campus, not in an SVG scene (D-024). A by-hand first screen, **Match**, now comes before screen 1 (D-027). **Log** became **Why**, and **Open** was cut (D-030). The other screens, puzzles and answers are unchanged.

**Updated:** 2026-12-27 · **Status:** all seven screens built, ready for the author to play · [Design](../GDD.md) · [Mission flow](../features/mission-flow/design.md) · [Story](../story.md) · [Product](../../PRODUCT.md)

## Built so far (2026-12-27)
All seven screens can be played from start to finish. Run it with `pnpm dev`, and test it with `pnpm test` and `pnpm e2e`.

- **Works:** typed SQL with a 2-second limit, the full answer judge, goals that tick as you go, word tiles, help followed by a fresh problem, saved progress, the `?review` problem, keyboard play and reduced motion.
- **Borrowed from CodeCombat:** goals beside the scene, and a tile for every word the query needs. **From SQL Island's weakness:** progress is saved.
- **Every answer is acted out.** Screens 6 and 7 have their own scenes, with drivers, trucks and parcels.
- **Learned while building:**
  - Two queries at once could swap answers. All tests passed, and only screenshots showed it. Queries now wait their turn, and a test covers it.
  - `sql.js` remembers a failed load, so "Try again" reloads the page.
- **Ready for playtests:** `?plain` (no story), `?notes` (what a tester did, kept in their browser), and an About page with the course credit and unofficial notice.
- **Not built:** sound, and putting it online.

## What we're building
One complete mission that teaches `LEFT JOIN`, playable on a laptop in 5–10 minutes. It must answer one question: **does watching your own query play out teach you why a row went missing?**

**Done when** five classmates who are new to joins finish it, and at least four can explain why order 104 was missing. Ask them **before screen 3**, because that screen gives the answer. The steps are in the [playtest guide](../playtest-guide.md).

**Not in this build:** campus map, building path, walking character, other missions, phones, accounts, music, AI and analytics.

## The seven screens

| # | Screen | The player | Help given | Moves on when |
|---|---|---|---|---|
| 1 | **Send** | Runs the board's own `INNER JOIN` query | Query already written | It has run once |
| 2 | **Fix** | Chooses between three join blocks | One slot, three blocks | 104 is in the list |
| 3 | **Name** | Sees the board drop from 100% to 75%, and reads two lines about the two joins | — | Continue |
| 4 | **Log** | Picks why 104 was missing, and can add their own words | Three choices | A reason is picked, then right or wrong is explained |
| 5 | **Open** | Opens parcel 104 and finds Wren's logbook | — | Continue |
| 6 | **Swap** | Fills in both table names: *list every truck, and its driver* | Two gaps | Trucks are on the left |
| 7 | **Alone** | Types the whole query: *list every carrier and its orders, including carriers with none* | Table list only | The result is right |

- **Why screen 6 swaps tables:** otherwise "always pick LEFT" would win. Here the player must decide which table stays whole.
- **Asking for help on screen 7** goes back to gaps, then offers a fresh typed problem.
- **Change from the first script:** screen 7 no longer needs `COUNT` or `GROUP BY`. These players haven't learned them yet.
- **A week later:** `?review` opens one new problem, *list every dock door, including those with nothing booked*.

## Interface direction
Visitor mode: **Operate**, inside the approved papercraft world. The scene has the character; the controls stay quiet.

```
┌──────────────────────────────────────────────────────────┐
│ ×   ▬▬▬▬▬▭▭▭▭▭▭                          Board: 100%      │
├──────────────────────────────────┬───────────────────────┤
│                                  │ Ines: "Three trucks   │
│                                  │ left. I count four."  │
│        the yard (SVG)            │                       │
│   parcels · trucks · dock        │ query, with slot/gaps │
│                                  │ [INNER] [LEFT] [RIGHT]│
│                                  │ rows: 101 102 103 …   │
│                                  │ [ Send the trucks ]   │
└──────────────────────────────────┴───────────────────────┘
```

- **The memorable moment:** the board's number falls, and that is the win.
- **Linked views:** pointing at or focusing a row highlights its parcel, and the reverse.
- **Fit:** everything is visible without scrolling at 1280 × 640. Below 900 px wide, a short message asks for a larger screen.
- **Plain reading:** one line under the query says what it asks for in English, without giving away the fix.
- **One main button** per screen. Its label says what happens: "Send the trucks", not "Submit".
- **Alert orange** appears only on parcel 104 and on the row that is wrong, always with a symbol.

### States to design

| State | What the player sees |
|---|---|
| Database loading | The yard, ready to look at. The button says "Opening the yard…" |
| Database failed to load | "The yard couldn't open." and a retry button |
| Query error | Gate stays shut, with the database's message in plain words |
| Query too slow | "That query never finished." after 2 seconds |
| Too many rows | The first 20 rows, and the total |
| Reduced motion | The end result, with no movement |
| Returning player | Resumes on the same screen, with "Start over" available |

## How answers are judged
The player's query runs on a fresh copy of the database, and its **rows** are compared, never its wording. Then it runs again on a second hidden dataset to catch answers typed in by hand.

| Verdict | Example | The yard | Ines |
|---|---|---|---|
| Correct | Any query with the right rows, in any order | 104 lights up | "There it is." |
| Missing | `INNER JOIN`, or a filter that removes 104 | 104 stays | "Still one on my dock." |
| Empty truck | `RIGHT JOIN` or `FULL JOIN` | A fourth truck waits empty | "Who's this truck for?" |
| Every combination | No join condition | Trucks jam the gate | "I've got four parcels. Who sent twelve trucks?" |
| Wrong match | Joining on the wrong column, so no carrier is found | No trucks move | "None of these have a carrier. Check what you matched." |
| Missing column | No order or no carrier shown | Gate shut | "Which order?" or "Who's taking it?" |
| Only works here | 104 typed in by hand | 104 lights, then dims | "And tomorrow's parcels?" |
| Error or too slow | Typing mistakes, endless queries | Gate shut | Plain explanation |

**Tested today, in throwaway code:** 25 different queries, all judged as expected. "Wrong match" was caught, but reported as a missing column, so it needs its own check.

## Technical choices

| Part | Choice | Reason |
|---|---|---|
| App | Vite 8, React 19, TypeScript | Small. The test build made about 68 KB of compressed script |
| Scene | SVG drawn by React | Sharp at any size, works with keyboard and tests. No game engine |
| Database | `sql.js` 1.17 in a web worker | A stuck query can be stopped. Tested: stopped at 2 seconds, and the next query ran normally |
| Query typing | A plain text box | Enough for four lines. Add a code editor only if testers struggle |
| Saving | `localStorage` | One small record. No database library |
| Tests | Vitest for logic, Playwright for playing it through | Matches the design documents |

**Smaller option:** skip the hidden dataset. It saves little, and hand-typed answers would pass.

### Files

```
src/
  main.tsx, App.tsx        which screen is showing
  mission/fourthParcel.ts  text, hints, datasets, right answers
  mission/judge.ts         rows in, verdict out (no React)
  sql/worker.ts, sql/run.ts  run a query, stop it after 2 seconds
  scene/iso.tsx, scene/Yard.tsx  shapes, and the yard for each verdict
  ui/                      query panel, rows, speech line, log
  progress.ts              save, resume, copy notes
  styles.css               colours from the style page
tests/mission.spec.ts      plays the whole mission
```

## Build steps
Each step ends with something you can check. Logic steps start with failing tests.

1. **Set up the project.** Vite, React, TypeScript, Vitest and Playwright. *Check: an empty page builds, and one test of each kind passes.*
2. **Run queries safely.** Worker, 2-second stop, fresh data each time. *Check: a normal query, a typing mistake and an endless query all behave, and dropping a table doesn't affect the next run.*
3. **Judge answers.** Turn today's 25 queries into tests, add "wrong match", and cover screens 2, 6 and 7. *Check: all pass, with at least 80% coverage of the logic files.*
4. **Draw the yard.** Move the shapes from the sample into components, one scene per verdict. *Check: a test page shows every verdict side by side, with and without motion.*
5. **Build screens 1–3.** This is the heart of the mission. Choose the typeface here. *Check: you play it and say whether it feels right.* **Stop here for your review.**
6. **Build screens 4–7,** with hints and help. *Check: the whole mission can be finished by mouse and by keyboard alone.*
7. **Save, resume and review.** Includes `?review`, `?plain` (no story) and "Copy my notes", which copies the attempts for playtests. *Check: refreshing on every screen resumes correctly.*
8. **Polish and check.** Accessibility, all states above, 1280 × 640 and larger, and a playthrough in Chrome, Safari and Firefox. Add sounds only if the budget allows: about 6, or 60 Magnific credits, after checking their terms. *Check: Playwright finishes the mission, with no console errors.*
9. **Put it online.** Cloudflare, with the unofficial notice and course credit on the About page. *Needs your account and your go-ahead.*

## Playtest
- **Who:** five SC4x classmates who are new to joins.
- **How:** follow the [playtest guide](../playtest-guide.md). Watch without helping, and ask "Why was 104 missing?" before screen 3.
- **Story or plain:** three play with the story and two without. This can show problems, but it can't prove which is better.
- **A week later:** send the `?review` link.
- **Privacy:** nothing is sent anywhere. Testers choose whether to paste you their notes.

| If we see | Then |
|---|---|
| Players guess the block and fail screen 7 | Add another gap step |
| They can't type a full query | Keep gaps for screen 7, and bring typing in at mission 2 |
| They remember the story but not the join | Cut the story |
| They don't notice the board dropping | Make the drop slower and clearer |

## Risks
- **Screen 7 is a big jump** from filling gaps to typing four lines. It's the step I'm least sure about.
- **SQLite isn't MySQL.** Nothing in this mission differs, except that MySQL has no `FULL JOIN`. If a player uses it, say so.
- **Library versions move quickly.** Pin the versions tested today.
