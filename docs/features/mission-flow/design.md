# Mission flow

**Status:** in progress · **Updated:** 2026-12-28 · [GDD](../../GDD.md)

The player zooms in from the campus to a building to a single lesson, then back out to see what changed. The campus gives a reason to care (Cloud Quest), the lesson teaches by touch (Brilliant), and the solo step proves it. Serves all five pillars.

## Three zoom levels

| Level | Player's question | Borrowed from | On screen |
|---|---|---|---|
| **Campus** | Who needs help? | Cloud Quest: a person with a problem, and a place that improves | Nine buildings, one pin, the board's number |
| **Building** | What comes next? | Brilliant: a short path of lessons | 3–7 missions, then a building check |
| **Mission** | What happens if I try this? | Brilliant: one idea per screen, tap and test | Instruction, live scene, query, blocks, one button |

The player walks to a building or picks it from Places. See the [campus](../campus-character/design.md).

## The teaching sequence
Every mission assumes **no experience at all**, and moves through the same six stages. The idea of starting from zero comes from [CS50](https://cs50.harvard.edu/x/), which is written for people "with or without prior programming experience" and teaches problem solving "both with and without code". The order of the stages comes from our [literature review](../../../educational-games-literature-review.md): support that fades, naming after doing, and spaced practice.

| Stage | What the player does | Query Yard | Intake Hall | The Archive | Sorting Lab |
|---|---|---|---|---|---|
| **1. By hand** | Meets the problem with no computer and no new words | **Match:** load three trucks by matching numbers | **Ring:** make four phone calls | **Look:** count the files for one town | **Guess:** will three parcels be late? |
| **2. Name it** | Hears the word for what they just did | "That's called a join" | "One fact, one place" (**Name**) | "You just cleaned some data" (**Name**) | "That's all machine learning is", then **Name** |
| **3. Worked example** | Reads or follows a finished step | **Send:** the board's query, each line in plain words | **Sort:** Juno moves the first fact | **Find:** Mina writes the list | **Test:** Teo's finished machine beside yours |
| **4. Finish one** | Completes a part-done version, with hints | **Fix**, with what each join keeps in plain words, then **Swap** | **Sort**, then **Share** | **Tidy**, then **Find** with the list | **Teach:** choose where the line goes |
| **5. Alone** | Solves a new case. Help is there, but has to be asked for | **Alone** | **Alone** | **Alone** | **Alone** |
| **6. Later** | Meets it again in a new place | Dock doors | Dock bookings | Product names | Scanner batteries |

**Why** follows the name in both. It asks one question: could you explain this to somebody else?

**Checks for a new mission**
- Is it easy enough? Early missions should need one clear idea at a time, and nothing typed.
- Could someone who has never seen a table, a query or a key finish the first screen?
- Is every new word used only after the player has done the thing it names?
- Do the task, goals and labels avoid giving the answer away?
- Can the player see real values, and see what their mistake did to them?
- Is there one decision on the screen, and can it be changed with one click?
- Is there a way forward for someone who is completely lost, before they have tried anything?

## Rules
1. **One idea per screen.** Instruction on top, scene in the middle, answer below, one main button.
2. **Two linked views.** The scene and the data always show the same thing. If a parcel is missing from the rows, it is missing from a truck.
3. **The scene plays the player's own answer**, right or wrong. Then the character reacts.
4. **Support fades inside every mission:** tap a block → fill a gap → type it → solve a new case alone.
5. **The idea is named only after a first try.**
6. **Wrong answers cost nothing.** No lives, energy, keys or timers.
7. **On the solo step, help waits to be asked for.** It starts with a question and ends with being shown a move. The week-later problems check what stuck, so help only appears there after two misses. Then nobody stays stuck.
8. **Play comes first.** No account, survey, notification request or level test before the first mission.
9. **Skipping ahead:** after mission 1, players who know a topic can take the building check straight away.

## Checking what stuck

| Check | When | What it does | If it goes wrong |
|---|---|---|---|
| **Solo step** | End of each mission | A new case, no blocks or hints | Another case, with support back |
| **Building check** | End of each building | Mixes this building's ideas with earlier ones | See the rule below |
| **Review** | Days later | One old idea in a new setting | It returns sooner |
| **Rebuild the board** | End of the game | Everything, unlabelled | Points to the building to revisit |

**Rule for a missed question:** ask the same idea in a different case. If that is missed too, test the idea it depends on. Then add the weakest one to the path. This is a simple list of prerequisites, not AI.

**Explain it:** the **Why** step asks for the reason after a correct answer, to catch lucky guesses.

## Prerequisites for Query Yard

| Mission | Needs first |
|---|---|
| Q1 `AND` / `OR` | — |
| Q2 `NULL` | Q1 |
| Q3 `HAVING` | Q1 |
| Q4 `LEFT JOIN` | — (it is the opening mission, so it teaches the `NULL` it needs) |
| Q5 Join condition | Q4 |
| Q6 Rows multiply | Q4, Q5 |
| Q7 Views | Q4 |

## Linked views for topics that aren't SQL

| Topic | What the player moves | What the campus shows | What the data shows |
|---|---|---|---|
| Sensitivity and specificity (M5) | A threshold slider | Parcels switch belts | The confusion matrix |
| Overfitting (M2) | The size of the tree | Yesterday's belt perfect, today's wrong | Two accuracy scores |
| Many-to-many (I3) | Lines between tables | Drivers find or lose their trucks | The junction table fills |
| AGV or AMR (R2) | The robot type and a crate | The line stops or drives round | Deliveries per hour |
| Rollout (P4) | Which desks switch, and when | Desks go dark or stay open | Orders processed that day |

## Numbers

| Name | Value | Unit | What to watch in playtests |
|---|---|---|---|
| Screens per mission | 6–8 [ASSUMPTION] | screens | Do players stop halfway? |
| Words before acting | ≤ 40 | words | Do they skip the text? |
| Building check | 6: four current, two earlier [ASSUMPTION] | questions | Does it feel like an exam? |
| Review gap | 7. Later visits at 21 are planned [ASSUMPTION] | days | Do players return? |

## Edge cases
- **Leaving mid-mission:** resume at the same screen.
- **Reduced motion:** show the end state without animation.
- **Small windows and 200% zoom:** the place sits above the desk, and each reply scrolls it back into view. Phones work this way too, but the game is still designed for a laptop.
- **Unfinished work:** half-typed queries and half-sorted cards survive a refresh, and are cleared once solved.
- **A correct query written another way:** accept it, because results are compared, not text.
- **A right result for the wrong reason:** also run the query on a second, hidden set of data.

## Non-goals
- Brilliant's look, mascot, artwork, wording or lesson content. We borrow ideas about teaching, not their design.
- Streaks, paywalls, discount pop-ups and energy limits.
- An AI tutor.

## Open questions
- Is "Send the trucks" clearer than "Check" on every mission, or only in the yard?
- Do blocks make the first step too easy to guess? With three blocks, a third of guesses are right. The solo step is there to catch this.

## Sources
- [Brilliant's assessments page](https://brilliant.org/assessments/): skill checks, unit checks with interleaving, reviews that ask for reasons, and prerequisite mapping.
- Seven Brilliant screenshots supplied by the user.
- [UX review by David Liao](https://medium.com/@liaoermos/ux-review-of-brilliant%E4%B8%A8turning-abstract-knowledge-into-a-hands-on-learning-experience-2ea33842de37): only the introduction was readable.
- [Literature review](../../../educational-games-literature-review.md) for fading support, spacing and varied practice.

## On the campus
- A mission opens at its own building. Intake Hall's roof lifts off, and Query Yard is seen up close. Streets, trees and traffic carry on around it.
- The edges fall into shade, so the work stays the brightest thing on screen.
- Extra information, such as both tables or what your cards said, opens beside the desk. The task never disappears, and the panel stays open while you work.
- Any step the player has reached can be opened again from the road, and going back never loses progress.
- Progress is a delivery run along a road. The truck drives to the next step and leaves a parcel at each finished one.
- A right answer makes the people there jump and plays a short rising chime. A wrong one plays two soft notes, never a buzzer.
- Without 3D, the desk alone is enough to finish.

## History
- 2026-12-27: rebuilt around the teaching sequence, with a by-hand opening for Query Yard (D-027). Missions work at 200% zoom (D-028).
- 2026-12-27: missions moved onto the live campus, with the delivery run and sound (D-024 to D-026).
- 2026-12-27: mission level built for mission 1, with goals in the yard and word tiles (D-017). Campus and building levels are still designs.
- 2026-12-27: mission 1 limited to laptops (D-015).
- 2026-12-27: tap-to-walk character replaces the "no avatar" rule (D-013).
- 2026-12-27: designed.
