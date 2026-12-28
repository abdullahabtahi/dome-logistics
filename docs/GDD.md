# Dome Logistics — Game Design Document

**Version:** 0.34 · **Updated:** 2026-12-28 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log) · [Story](story.md) · [SC4x map](sc4x-concept-map.md) · [SC0x map](sc0x-concept-map.md) · [Style and credits](style-and-credits.md) · [Mission 1 plan](history/mission-1-build-plan.md)

## Summary
You are the new systems analyst on a riverside campus that runs on data. The big board says 100% delivered, but parcels keep going missing. Someone arrives with a problem, you fix it with a real query or decision, and the campus acts out your answer. A wrong answer isn't marked with a red cross: the wrong thing visibly happens, so you can see why and try again. Each fix makes the board a little more honest.

| | |
|---|---|
| Genre and camera | Puzzle game on a fixed isometric map |
| Audience | People learning the whole SC4x curriculum, with no experience assumed. SQL is one chapter of nine, not the point of the game |
| Platforms and input | Web browser. Mission 1 is laptop only; phones are undecided after that |
| Session | One mission in 5–10 minutes [ASSUMPTION] |
| Engine | React. The campus and every mission are real-time 3D with `three.js`, and `sql.js` is the database for SQL missions |
| Scope | Unofficial, non-commercial portfolio project. v1 covers SC4x; other courses are visible but closed |
| References | Brilliant (small steps, act first), AWS Cloud Quest (a person with a problem, then a solo task), Duolingo (mistakes come back), Pokémon (one place, one leader, something to show for it) |

## Pillars
1. **The answer moves the world.** Every mission needs a wrong answer worth watching. If a mistake can't be shown, the idea becomes a quick review card, not a mission.
2. **Try first, name it after.** The player acts before reading an explanation. No video or long text before the first move.
3. **Prove it alone.** A mission counts as learned only after a new version is solved without help, days later.
4. **Nothing unfair or untrue.** Every puzzle is tested to be solvable, and every fact is checked beyond the course PDF.
5. **The story lives in the data.** Clues are found by querying, not by reading scenes. At most 40 words before the player can act.

## Core loop
The player zooms in from campus to building to lesson, then back out. Details are in [mission flow](features/mission-flow/design.md).
```
someone has a problem → try → watch what happens → fix it → learn its name → solve a new one alone → come back days later
```
- **Seconds:** edit the query, run it, watch the yard.
- **Minutes:** finish one mission: guided attempt, short explanation, then an unguided variation.
- **Between sessions:** a few earlier ideas return in new situations. Solved missions repair the building.

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Mission flow | implemented | MVP | Campus, building, lesson. Support fades from blocks to typing to solo | [design](features/mission-flow/design.md) |
| SQL workbench | implemented | MVP | Tap blocks, fill gaps or type a query, run it on a real in-browser database, see the rows | — |
| Consequence scene | implemented | MVP | Plays the player's own result in the yard, right or wrong | — |
| Answer checker | implemented | MVP | Compares results, then explains missing, extra or repeated rows | — |
| Goals | implemented | MVP | Three things the list still needs, ticking as you go | — |
| Hint ladder | implemented | MVP | A nudge, then a pointer, then a worked example, in a character's voice. No AI | — |
| Story | implemented | MVP | A short data mystery. Hints come from the people you're helping | [story](story.md) |
| Ideas to revise | implemented | v1 | Each idea you've worked out, its page in the course notes, and a new problem to try | — |
| Campus | implemented | v1 | The whole campus in 3D: nine SC4x buildings, four closed courses, traffic, and a title page | [design](features/campus-character/design.md) |
| Building check | idea | v1 | Mixed problems from this building and earlier ones. Finds the missing foundation | — |
| Title page | implemented | v1 | One customer, one word to change, and a button that starts the game | [design](features/title-page/design.md) |
| Campus character | implemented | v1 | Walk with keys or clicks, and talk to ten people | [design](features/campus-character/design.md) |
| Review | implemented | v1 | Each chapter's idea comes back once, a week later, as a new problem. More visits come later | [design](features/mission-flow/design.md) |
| Progress | implemented | MVP | Saved in the browser. Export and import come later | — |
| Intake Hall | implemented | v1 | Sort a messy sheet into cards, link them with keys, and handle shared trucks. No SQL | [design](features/intake-hall/design.md) |
| The Archive | implemented | v1 | Tidy town names, open drawers, and choose which indexes to keep. No SQL | [design](features/archive/design.md) |
| Sorting Lab | implemented | v1 | Teach a machine to spot late parcels, and find out why a perfect score can be wrong. No SQL | [design](features/sorting-lab/design.md) |
| Ledger House | implemented | v1 | Three desks, three numbers. Find out what one shared record fixes, and what it spreads | [design](features/ledger-house/design.md) |
| Dispatch Tower | implemented | v1 | Tell an offer from an answer, pay only what's owed, and put a shipment in order | [design](features/dispatch-tower/design.md) |
| Procurement Office | implemented | v1 | Buy software by needs and total cost, and start small | [design](features/procurement-office/design.md) |
| Signal Point | implemented | v1 | Find a parcel that "has arrived", judge readings, and trace bad milk both ways | [design](features/signal-point/design.md) |
| The Works | implemented | v1 | Cut a pointless process, then choose what robots should do | [design](features/the-works/design.md) |
| Bead Room | implemented | v2 | SC0x's first mission. Stack last week's parcels, and find a promise the sign can keep | [design](features/bead-room/design.md) |
| Morning post | in progress | v2 | Letters from outside the campus. Decide whose idea each one needs, then use it | [design](features/morning-post/design.md) |
| Ending | implemented | v1 | Order 104 arrives, and the board says 100% honestly | [story](story.md) |
| Sound | implemented | v1 | Small sounds made in the browser, with a mute button | — |
| Course stubs | implemented | v1 | Four closed course buildings with notice boards | [design](features/campus-character/design.md) |

## Milestones
1. **M1, missing order (Q4):** mission flow, workbench, scene, checker, hints and story for one mission · done when: 5 people who are new to joins finish it, and at least 4 can say why the order was missing when asked before screen 3 [ASSUMPTION]. See the [playtest guide](playtest-guide.md)
2. **M2, Query Yard (Q1–Q7):** plus progress and review · done when: players solve a new, unaided join or NULL problem one week later
3. **M3, data chapters:** chapters for Intake Hall and The Archive, on the campus that is already built · done when: a player can go from first visit to a finished chapter without outside help
4. **M4, v1:** a mission in all nine buildings, which are now built · done when: 3 to 5 beginners have played them, all v1 facts have a second source, and every puzzle passes its automatic check
5. **M5, a second course:** one SC0x mission · done when: beginners finish it, and we know whether the format works for numbers. No second one before then

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-27 | v1 teaches SC4x only | all five courses | The author's brief; they are taking the course | everything |
| D-002 | 2026-12-27 | Drop the EOQ and safety stock engine | Gemini's plan | Those topics aren't in the SC4x PDF | missions |
| D-003 | 2026-12-27 | Run real SQL in the browser with `sql.js` | fake SQL; a server database | Real practice, no server cost; about 360 KB compressed | SQL workbench |
| D-004 | 2026-12-27 | No AI tutor in v1 | Workers AI, Gemini, Groq | Comparing rows gives exact feedback. In the studies we read, AI help often improved the result, not the learning | answer checker, hints |
| D-005 | 2026-12-27 | Papercraft isometric art, drawn in code | pixel art; realistic 3D; stock art | Clear at small sizes and consistent. Stock may only be a secondary element in games | [style](style-and-credits.md) |
| D-006 | 2026-12-27 | Fictional campus, no MIT name or map | copying the real map | MIT's name needs written permission, and its map is copyrighted | map, title |
| D-007 | 2026-12-27 | No streaks, leaderboards or currencies in v1 | points and badges | Motivation effects are unstable and misuse is well documented | progress |
| D-008 | 2026-12-27 | Use the September 2026 course document | the 2019 PDF | It is newer. Automation is added, visibility is rewritten and warehousing moves to SC1x | [concept map](sc4x-concept-map.md) |
| D-009 | 2026-12-27 | One thin mystery told through data | no story; a rich plot with cutscenes | Thin stories did better than medium ones in the research, and reflection prompts helped | [story](story.md) |
| D-010 | 2026-12-27 | Final name: Dome Logistics | — | Confirmed by the author | title |
| D-011 | 2026-12-27 | Three zoom levels: campus, building, lesson | a walkable world; a plain course list | The campus gives a reason, the lesson keeps focus, and walking adds no learning | [mission flow](features/mission-flow/design.md) |
| D-012 | 2026-12-27 | Start with tap blocks and fade to typed SQL | typing from the start | Easier for beginners and phones; the solo step still proves the skill | [mission flow](features/mission-flow/design.md) |
| D-013 | 2026-12-27 | Add a tap-to-walk character in M3 | free movement; no character | The author wants a character. Tapping keeps the charm without steering or delay. Refines D-011, which still rules out a walkable world | [campus character](features/campus-character/design.md) |
| D-014 | 2026-12-27 | Draw mission 1 in SVG, with no game engine | Phaser 4.3 | The author's choice. The sample worked without an engine, which saves about 410 KB | [plan](history/mission-1-build-plan.md) |
| D-015 | 2026-12-27 | Mission 1 is laptop only | phone support | The author's choice. Typing SQL on a phone needs extra work | [plan](history/mission-1-build-plan.md) |
| D-016 | 2026-12-27 | The solo step uses only `LEFT JOIN` | `COUNT` and `GROUP BY` | Players new to SQL haven't been taught those yet | [story](story.md) |
| D-017 | 2026-12-27 | Borrow goals and word tiles from CodeCombat, not its heroes, gems or arenas | copying more of it | Goals show which part is wrong, and tiles soften the jump to typing. Fantasy rewards would pull attention from the supply chain | [plan](history/mission-1-build-plan.md) |
| D-018 | 2026-12-27 | Later buildings use rule-building and trade-off missions | SQL everywhere | Only about 10 of 41 missions need SQL | choice missions |
| D-019 | 2026-12-27 | Build the full campus now, in `three.js` | SVG map; Phaser | The author asked for the whole campus at a higher standard. Real light and shadow need 3D. Adds about 160 KB compressed. Replaces D-014 for the campus | [campus](features/campus-character/design.md) |
| D-020 | 2026-12-27 | Free walking, plus click to walk and a list of places | tap-to-walk only | The author wants a character who moves and interacts. Replaces D-013 and the "no walkable world" part of D-011 | [campus](features/campus-character/design.md) |
| D-021 | 2026-12-27 | Every SC4x building opens with a walk-in problem | locked buildings until their chapter exists | The game is about the curriculum, and SQL is a small part of it | [campus](features/campus-character/design.md) |
| D-022 | 2026-12-27 | About and credits live on the title page | a link inside missions | The author's choice. Nothing in play should pull attention from it | title |
| D-023 | 2026-12-27 | Intake Hall is one mission about storing each fact once, with keys and junction tables | four short missions | One connected story. The delete rules (I4) and CRISP-DM (I1) wait for later missions | [Intake Hall](features/intake-hall/design.md) |
| D-024 | 2026-12-27 | Missions happen at their real place on the live campus | a separate scene on a flat background | The author found the blue background dull and empty. Staying in one world also keeps the story in place. Replaces D-014 | [mission flow](features/mission-flow/design.md) |
| D-025 | 2026-12-27 | Progress is a delivery run: a truck drives on and drops a parcel at each finished step | a plain step bar | The author found the bar generic. This one could only belong to this game | [mission flow](features/mission-flow/design.md) |
| D-026 | 2026-12-27 | Delight comes from the world reacting: people, board, trucks and sound | streaks, coins, confetti | Reactions show what an answer did. Rewards for clicking would pull against pillar 3 | all missions |
| D-027 | 2026-12-27 | Assume no prior experience. Each mission goes by hand, name, worked example, finish one, alone, later | assuming players know tables and queries | The author asked for CS50's approach and a clear teaching method. Mission 1 used to open on a wall of SQL | [mission flow](features/mission-flow/design.md) |
| D-028 | 2026-12-27 | Small windows stack the place above the desk | a message asking for a wider window | At 200% zoom the message locked people out. Refines D-015: laptops are still the target | [mission flow](features/mission-flow/design.md) |
| D-029 | 2026-12-27 | Sorting uses real cards with crossed-out values, one decision at a time, and a way to be shown | abstract column names on two cards | The author got stuck. They couldn't see what their choice had overwritten, or how to undo it | [Intake Hall](features/intake-hall/design.md) |
| D-030 | 2026-12-27 | Cut the logbook, Wren, and the write-your-own box | keeping them as story and reflection | The author, playing, didn't see the point. The box was optional and nothing answered it. The "why" question stays | [story](story.md) |
| D-031 | 2026-12-27 | Any step you've reached can be opened again | forward only | The author expected to go back. Looking again is part of learning | [mission flow](features/mission-flow/design.md) |
| D-032 | 2026-12-27 | A week after a chapter, its person asks for you again with a new problem | a sentence saying "come back in a week" | Nobody remembers a sentence. Spaced practice only works if it happens | [mission flow](features/mission-flow/design.md) |
| D-033 | 2026-12-27 | Tables, results and word meanings open in a panel beside the desk | replacing the task on the desk | The author's request. You need them while you work, not instead of it | [mission flow](features/mission-flow/design.md) |
| D-034 | 2026-12-27 | Early missions are easy. Query Yard's solo step is three gaps, with writing the query as an option. Intake Hall's solo sheet starts partly sorted | typing a whole query; six facts to sort | The author, playing, found them hard | [mission flow](features/mission-flow/design.md) |
| D-035 | 2026-12-27 | The Archive covers cleaning and indexes, and leaves NoSQL and OLAP for later | all five ideas | One connected story, short enough for a study break | [Archive](features/archive/design.md) |
| D-036 | 2026-12-27 | Aim for one strong mission in each of the nine buildings | all 41 mapped missions | Covers every main topic of SC4x. Build each around the week it is studied | milestones |
| D-037 | 2026-12-28 | Sorting Lab covers overfitting and test data, using one number and one line | clustering, thresholds and algorithm names | One idea a beginner can see in the room | [Sorting Lab](features/sorting-lab/design.md) |
| D-038 | 2026-12-28 | The board rises honestly after Sorting Lab | falling after every mission | A prediction is only useful if somebody acts on it, and a board that only falls gets predictable | [story](story.md) |
| D-039 | 2026-12-28 | Every week-later problem starts without help, and offers it after two misses | no help at all; help from the start | It measures what stuck, and still nobody stays stuck | [mission flow](features/mission-flow/design.md) |
| D-040 | 2026-12-28 | Build a mission for all nine buildings before going online | testing four with beginners first | The author chose to keep building. The outside review advised testing first, so the risk is known | milestones |
| D-041 | 2026-12-28 | Missions share one hook for progress, reset, replies and reviews | a copy in each mission | A fifth copy would have multiplied mistakes. Query Yard and Intake Hall keep their own, because they also save half-finished work | code |
| D-042 | 2026-12-28 | Walk-in problems are removed | keeping them beside missions | Every building has a mission, and a question that gives the answer away would spoil it. Replaces D-021 | [campus](features/campus-character/design.md) |
| D-043 | 2026-12-28 | The story ends at an honest 100%, with your own parcel | ending on a lower number | It closes the circle with the first order the player ever found | [story](story.md) |
| D-044 | 2026-12-28 | New missions are reviewed by two separate reviewers, one for design and one for code | the builder checking their own work | They found about 40 points in five missions, including replies that weren't true | [mission flow](features/mission-flow/design.md) |
| D-045 | 2026-12-28 | Things in the room can be clicked and carried, tried first in The Archive | rooms that only act out the buttons; changing all nine at once | Doing it by hand should feel more like a game, and less like a form. One mission first, so the two can be compared | [mission flow](features/mission-flow/design.md), [Archive](features/archive/design.md) |
| D-046 | 2026-12-28 | The touchable room goes to all nine missions. Click to choose, and carry only when the idea is about where something belongs | carrying everything; keeping it to one mission | The author tried The Archive and said it felt better | [mission flow](features/mission-flow/design.md) |
| D-047 | 2026-12-28 | The queue at Dome Hall is made of the real customers behind the board's number. It gets shorter only when an order truly arrives | a crowd that shrinks after every mission | Marta still waiting while the board says "delivered" teaches the game's theme better than any line could | [campus](features/campus-character/design.md), [story](story.md) |
| D-048 | 2026-12-28 | Later missions can drop **Name** or **Why** when play already does that job. Tried on Signal Point and The Works before any others | the same six or seven steps in all nine | By the fifth mission a player can feel what comes next. Early missions keep the pattern, because it helps beginners | [mission flow](features/mission-flow/design.md), [Signal Point](features/signal-point/design.md), [The Works](features/the-works/design.md) |
| D-049 | 2026-12-28 | Code under the MIT License, words under CC BY-NC-SA 4.0 | one licence for everything | The course notes ask for adaptations to keep their licence. Code can be shared more freely | [content licence](../LICENSE-CONTENT.md) |
| D-050 | 2026-12-28 | The title page is about one customer, Marta, and scrolls like a normal page | a map with cards on it; a story told by a camera that follows the scrollbar | A person waiting for a parcel is easier to care about than a list of features. The scroll-driven version put 17 windows between a visitor and the game | [title page](features/title-page/design.md) |
| D-051 | 2026-12-28 | Use GSAP for two camera moves on the title page, and nothing else | GSAP on everything; no motion | The author asked for it, then found it overused. Two moves that each show something are enough | [title page](features/title-page/design.md) |
| D-052 | 2026-12-28 | Keep the story order as the main path, but let anyone go into a later mission with a quiet "Go in anyway" | locked doors; no order at all | The game is for people learning the whole course, who may only want this week's topic. The story still leads back to whatever comes first | [title page](features/title-page/design.md), [campus](features/campus-character/design.md) |
| D-053 | 2026-12-28 | Open SC0x with one mission, on averages and spread | all five at once; more SC4x | Most of SC0x and SC1x rests on it, and the format hasn't been tried on numbers | [SC0x map](sc0x-concept-map.md) |
| D-054 | 2026-12-28 | A course building shows progress on itself, and never touches the nine reports or the ending | a tenth report; a new board | The SC4x story is finished and true. Another number on its board would break both | [Bead Room](features/bead-room/design.md) |
| D-055 | 2026-12-28 | Mix the finished ideas in letters to Halden, before any second SC0x mission. Three letters first, for the author to try | a second SC0x mission now; more SC4x missions | Every mission gives its idea away by where it happens. This reuses what is built, needs no testers to start, and keeps D-053 | [Morning post](features/morning-post/design.md) |
| D-056 | 2026-12-28 | Letters come to Halden's desk once everyone they need has been helped, and never become the goal | a new button in the toolbar; all twelve letters at once; making them part of the story's order | A letter is only fair if you've met its ideas. The nine missions stay the main path | [Morning post](features/morning-post/design.md) |

Evidence for these choices is in the [literature review](literature-review.md).

## Not in v1
Accounts, leaderboards, multiplayer, AI characters, certificates, and any graded course question.

## Open questions
- **To check in January:** compare the missions with the Week 0 syllabus when the January 2027 run opens (6 January to 26 March).
- **Assumptions to confirm:** phone support after M1, mission length, and the M1 pass mark.
- **Risks:**
  - *Do blocks lead to real SQL skill?* M1 tells us: watch how many players can type the solo query.
  - *Is 41 missions too many for one person?* Probably. M4 ships only the ones that test well.
  - *Do non-SQL topics have strong consequences?* Test one, such as the blocked robot lane (R2), before M4.
  - *Does the story distract?* The M1 comparison checks this. If it does, cut it further.

## Change log
**0.34 (2026-12-28):** the morning post is on the campus, at a desk beside Halden; D-056 logged.
**0.33 (2026-12-28):** six more letters in the morning post, for the people from the five later missions.
**0.32 (2026-12-28):** three harder letters in the morning post, two of them a pair that look alike and need different ideas.
**0.31 (2026-12-28):** Halden's morning post designed, with three letters to try at `?post`; D-055 logged.
**0.30 (2026-12-28):** dragging in the Bead Room fixed after an outside review; its board starts blank, its building shows progress clearly, and the title page mentions it.
**0.29 (2026-12-28):** SC0x mapped, and its first mission designed and built; D-053 and D-054 logged.
**0.28 (2026-12-28):** online at [dome-logistics.pages.dev](https://dome-logistics.pages.dev), with the author's name and links at the foot of the title page.
**0.27 (2026-12-28):** a third outside review checked in the game. On phones, the campus controls and Query Yard's desk now fit; the keyboard shows on the title page's word; Places follows the story; Reset asks before it clears a query.
**0.26 (2026-12-28):** later missions can be played first, and there is a way to start over; a second outside review checked and its real findings fixed; D-052 logged.
**0.25 (2026-12-28):** ready to host on Cloudflare Pages: security headers, caching, a page for wrong addresses, the sql.js licence in the build, a message while a mission loads, and a share picture that matches the title page.
**0.24 (2026-12-28):** a new title page, built around one customer ([design](features/title-page/design.md)); D-050 and D-051 logged.
**0.23 (2026-12-28):** the repository prepared for the public: Query Yard has its own folder, code and words have separate licences, and early plans moved to [history](history/mission-1-build-plan.md); D-049 logged.
**0.22 (2026-12-28):** Signal Point and The Works each lose a step, to break up the rhythm; D-048 logged.
**0.21 (2026-12-28):** the campus shows your progress with a queue of real customers, flags and a closer return from each mission; D-047 logged.
**0.20 (2026-12-28):** every mission's room can be used directly; D-046 logged.
**0.19 (2026-12-28):** The Archive's room can be used directly, as a trial; D-045 logged.
**0.18 (2026-12-28):** Ledger House, Dispatch Tower, Procurement Office, Signal Point and The Works built, so every building has a mission. The ending added and walk-in problems removed; D-040 to D-044 logged.
**0.17 (2026-12-28):** fixes from an [outside review](history/outside-review.md): fair tests need both kinds, Escape works everywhere, week-later problems hold help back; D-039 logged.
**0.16 (2026-12-28):** Sorting Lab built; the board rises for the first time; D-037 and D-038 logged.
**0.15 (2026-12-27):** The Archive built; both earlier solo steps made easier; Reset and hints on every solo step; D-034 to D-036 logged.
**0.14 (2026-12-27):** the remaining review issues fixed; ideas come back after a week; extra information opens beside the task; D-032 and D-033 logged.
**0.13 (2026-12-27):** logbook cut, steps clickable, revision list added; D-030 and D-031 logged.
**0.12 (2026-12-27):** Intake Hall's sorting rebuilt after the first real player got stuck; D-029 logged.
**0.11 (2026-12-27):** five review findings fixed; missions now assume no experience and follow one teaching sequence; D-027 and D-028 logged.
**0.10 (2026-12-27):** Intake Hall built as a full mission without SQL ([design](features/intake-hall/design.md)); both missions moved onto the live campus; delivery-run progress and sound added; D-023 to D-026 logged.
**0.9 (2026-12-27):** the whole campus built in 3D with free walking, ten people and eight walk-in problems across the curriculum; About moved to the title page; D-019 to D-022 logged.
**0.8 (2026-12-27):** playtest prepared: plain version, private notes, About page and [guide](playtest-guide.md). The M1 question now comes before the answer is shown.
**0.7 (2026-12-27):** mission 1 built from start to finish; D-017 and D-018 logged.
**0.6 (2026-12-27):** screens 1–3 of mission 1 built; see the [plan](history/mission-1-build-plan.md).
**0.5 (2026-12-27):** [mission 1 plan](history/mission-1-build-plan.md) written; audience, devices and scene technology settled; D-014 to D-016 logged.
**0.4 (2026-12-27):** campus character designed for M3 ([design](features/campus-character/design.md)); D-013 logged.
**0.3 (2026-12-27):** mission flow designed ([design](features/mission-flow/design.md)); D-011 and D-012 logged.
**0.2 (2026-12-27):** story added ([story](story.md)), map moved to the 2026 course document, name confirmed; D-008 to D-010 logged.
**0.1 (2026-12-27):** first draft.
