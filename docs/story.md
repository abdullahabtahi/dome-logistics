# Story: The Honest Number

**Updated:** 2026-12-28 · [Design](GDD.md) · [Concept map](sc4x-concept-map.md) · [Style and credits](style-and-credits.md)

## In one breath
A big board under the old dome says **100% delivered**. Yet people keep turning up to ask where their parcels are. You're the new analyst. Every chapter uncovers one honest mistake that makes the board wrong, until it shows a number that everyone can finally trust.

**Theme:** nobody is lying. The question was wrong.

## Why this story
- **The clues are the data.** Players learn what happened by running queries, not by watching scenes. The story can't be solved without the course idea.
- **It stays short.** In a large meta-analysis, games with no story or a thin one taught better than games with a medium, evolving plot. Other experiments found that story neither helped nor hurt. The evidence is in [finding 10 of the review](../educational-games-literature-review.md#10-keep-the-story-thin-and-useful).
- **Explaining is part of the job.** Adding an in-game worksheet to a story game improved explanations and transfer. Here, the player answers one question: what do we tell Halden?

Whether this story makes *our* game more fun or more effective is untested. M1 will compare it with a plain version.

## Writing rules
1. At most **40 words** before the player can act.
2. At most **two short sentences** per speech bubble.
3. Never explain the concept in dialogue before the first attempt.
4. Every line does a job: sets the problem, reacts to the result, or points to evidence.
5. No cutscenes. Everything can be skipped and reread.
6. No villains and no mocking wrong answers. People made sensible choices in a hurry.

## People

| Who | Role | Voice | Their blind spot |
|---|---|---|---|
| **You** | New systems analyst | Speaks only through queries and log entries | — |
| **Ines** | Runs the dock | Few words. Trusts what they can see | "If it's not in the yard, it's not my problem" |
| **Halden** | Director, proud of the board | Warm, busy, loves a round number | "The board says we're fine" |
| **Juno** | Customer desk | Quick, kind, tired of apologising | Takes every complaint one at a time |
| **Odell** | Dispatch | Precise, speaks in schedules | Thinks a plan is the same as a fact |
| **Mina, Teo, Imre, Sol, Rafi, Nell** | Archive, lab, books, buying, signals, machines | Each runs one building | Each trusts one thing too much: a spelling, a score, a notebook, a demo, a scan, a robot |
| **Felix, Marta, Gus, Lena, Omar** | Customers in the queue | Patient, puzzled, funny | None. They're right all along |

## The hook: parcel 104
In the first mission, one parcel is stuck because the query that lists the orders drops any order with no carrier. Once it's found, it goes out with Ridge. Ines mentions that it's **addressed to you**. In Intake Hall it is still "on its way". It comes back in the ending.

The first version had the player open it and find a logbook from a missing analyst, Wren, who then gave the hints. It was cut on 2026-12-27, when the first player said they didn't see the point. It cost a whole screen and taught nothing.

**The numbers are real.** On the practice data, the board's `INNER JOIN` gives 100% shipped, and the `LEFT JOIN` gives 75%. Tested in `sql.js`.

## The arc

| # | Chapter | Someone's problem | Why the board was wrong |
|---|---|---|---|
| 1 | Query Yard | **Ines:** "Three trucks left. I count four parcels." | It skipped orders with no carrier |
| 2 | Intake Hall | **Juno:** "I rang the number on file. Wrong person. Again." | The same fact was stored in several places |
| 3 | The Archive | **Mina:** "The board says two orders. I'm sure there were more." | Misspelled towns were never counted |
| 4 | Sorting Lab | **Halden:** "100%! Switch it on!" | The machine was tested on parcels it had already seen |
| 5 | Ledger House | **Imre:** "Sales says we have 12 chairs. The warehouse says 4. My books say 9." | Each department counted only its own part |
| 6 | Dispatch Tower | **Odell:** "Three trucks are booked. So where are they?" | An offer was counted as an answer |
| 7 | Procurement Office | **Sol:** "One of them had fireworks. I'm choosing today." | Nobody had written down what was needed |
| 8 | Signal Point | **Rafi:** "My screen says 105 has arrived. The customer says it hasn't." | A scan at the gate was counted as a delivery |
| 9 | The Works | **Nell:** "I'm building a robot to do it." | Most of the work was for nobody |

### The orders behind the number
Every change on the board is a real order, so the number can always be explained.

| After | Board | What changed |
|---|---|---|
| The start | 100% | Only orders that match are counted |
| Query Yard | 75% | 104 had no carrier. 3 of 4 |
| Intake Hall | 50% | A bakery had confirmed 102. 2 of 4 |
| The Archive | 33% | 105 and 106 had misspelled towns. 2 of 6 |
| Sorting Lab | 50% | 102 is sent first, and arrives. 3 of 6 |
| Ledger House | 38% | Sales had 107 and 108 in its own notebook. 3 of 8 |
| Dispatch Tower | 63% | 105 and 107 arrive. 5 of 8 |
| Procurement Office | 75% | 106 gets its label. 6 of 8 |
| Signal Point | 63% | 105 was at the gate, not the door. 5 of 8 |
| The Works | 88% | 105 and 108 arrive. 7 of 8 |
| The ending | 100% | 104 arrives. It's yours |

**Ending:** Halden has a parcel for you: order 104, the first one you found. Inside is a badge that says "Systems analyst". The board says 100% again, and this time it's true. Halden hopes it goes down tomorrow, because then we'd know it works.

Chapters open in order. A mission's own address still works for a tester who is sent straight to it.

## Mission 1 script: "The fourth parcel" (Q4)

| Beat | What happens |
|---|---|
| **Match** | **Ines:** "Morning! Help me load." The player matches three orders to their carriers by number, and then learns that this is called a join |
| **Arrive** (26 words) | The board reads *100% delivered*. **Ines:** "Three trucks left. I count four parcels." **Halden:** "The board says we're fine." *Find every order, and the carrier taking it.* |
| **Try** | The board's own query is loaded, with `INNER JOIN`. The player runs it. Three rows appear and three trucks leave |
| **Notice** | Parcel 104 stays put. **Ines:** "That one. Why isn't it on your list?" |
| **Fix** | The player edits the query. `LEFT JOIN` brings back order 104 with an empty carrier. The parcel lights up |
| **Reveal** | The board changes from 100% to 75%. **Halden:** "It went *down*?" **Ines:** "It went *true*." |
| **Name it** | A two-line explanation: `INNER JOIN` keeps only pairs. `LEFT JOIN` keeps every row on the left, matched or not |
| **Why** | *Why was 104 missing?* Halden is going to ask, and Ines needs an answer |
| **Swap** | Two gaps: *list every truck, and its driver.* The player decides which table goes on the left |
| **Alone** | No hints: *list every carrier and its orders, including carriers with none.* `INNER JOIN` loses Ridge, and so does putting orders on the left |
| **Days later** | A new setting: *list every dock door, including those with nothing booked* |

### Hints
They come from whoever works there: Ines in the yard, Juno in the hall.

1. **Nudge:** "How many parcels came in? How many rows have you got?"
2. **Pointer:** "Your list only shows orders with a partner. Which one hasn't got one?"
3. **Worked example:** the same fix on a different pair of tables, not the answer itself.

### Wrong answers get a reply

| The player's result | What the yard does | What Ines says |
|---|---|---|
| Still three rows | 104 stays on the dock | "Still three. Still one on my dock." |
| Twelve rows (no join condition) | Twelve trucks jam the gate | "I've got four parcels. Who sent twelve trucks?" |
| `LEFT JOIN`, then filtered with `WHERE carrier <> …` | 104 appears, then vanishes | "It was there. Then you filtered it." |
| The query won't run | The gate stays shut | The database's message in plain words |

## Intake Hall script: "The wrong number" (I2, I3)

| Beat | What happens |
|---|---|
| **Ring** | **Juno:** "Northway has a new number. I changed it on order 101." The player makes the calls. Order 102 still has the old number, and Elm Bakery answers: "Yes, all fine" |
| **Sort** | Juno has put the carrier's name on a card of its own. The player moves facts between an order card and a carrier card, and links them with a key. Every layout is filed and rung for real |
| **Name** | The board drops to 50%. Northway says 102 is still on their shelf. The bakery had said yes to be nice, and the board counted it. Primary and foreign keys get their names |
| **Why** | *Why was order 102 counted as delivered?* Juno has to explain it to Halden |
| **Share** | **Ines:** "My drivers share trucks." One space on a card loses somebody, until each pair gets a card of its own |
| **Alone** | A returns sheet with customers and products mixed in. No hints |
| **Days later** | Dock bookings, with drivers and doors mixed in |

Hints come from Juno.

## The Archive script: "One town, three names" (A1, A2, A5)

| Beat | What happens |
|---|---|
| **Look** | **Mina:** "The board says two orders went to Port Elm. Can you count them for me?" The player finds four |
| **Tidy** | "Pt Elm" and "P. Elm" get their real name, and the piles merge. The board drops to 33% |
| **Name, Why** | Data cleaning and pick lists. Halden will ask how two orders were missed |
| **Find** | Eight drawers for one town, then three for another, once Mina has a list |
| **Alone** | Three people ask three questions. Which lists are worth keeping? |
| **Days later** | Product names, typed in a hurry |

## The Sorting Lab script: "The perfect score" (M2, M3)

| Beat | What happens |
|---|---|
| **Guess** | **Teo:** "If I know which parcels will be late, I can send them first. Can you guess?" |
| **Teach** | The player draws one line. It gets 7 of 8, because one truck had a flat tyre |
| **Test** | Teo adds a rule for that parcel and gets 8 of 8. **Halden:** "100%! Switch it on!" On new parcels, Teo's machine gets 4 and the player's gets 7 |
| **Name, Why** | The board rises to 50%. The player's machine flagged 102, so it went first and arrived |
| **Alone** | Eight crates of fruit. Which ones do you hide until the test? |
| **Days later** | Scanner batteries |

## How we'll know it works
In M1 playtests, compare the story version with one that has the same puzzle and plain instructions.
- **Learning:** can players explain why 104 was missing, and solve the dock-door version days later?
- **Fun:** do they choose to start the next mission?
- **Warning sign:** players talk about the story but not the idea. It happened: the first player asked what the logbook was for, so it was cut.

With only a handful of testers, this shows problems, not proof.
