# Halden's morning post

**Status:** in progress · **Updated:** 2026-12-28 · [GDD](../../GDD.md) · [Mission flow](../mission-flow/design.md) · [Story](../../story.md)

People outside the campus have heard that you fix things, so they write to Halden. Each letter is a new problem from ordinary life. You decide whose idea it needs, then use that idea. Serves pillars 1, 3 and 4.

**Why build it?** Every mission tells you which idea it's about, because you're standing in its building. Real problems don't. Until now nothing in the game checks whether a player can tell the ideas apart.

## One letter
| Beat | The player | What happens |
|---|---|---|
| **Read** | Reads a short letter and one small table | The problem stands on the floor of Dome Hall as a paper model |
| **Send** | Carries the letter to one of four people | A wrong person looks, and says why their idea doesn't fit. The letter can move again |
| **Fix** | Chooses what to do | The model acts it out, right or wrong |
| **Name** | Reads which building the idea came from | Only now, and never before |

## Rules
1. **A letter never names a building, a course word or a person on campus.**
2. **Each person is described by something they did,** such as "found a parcel with no carrier". The player has to see that two different stories have the same shape.
3. **A reminder never shares a telling word with the letter it fits.** Otherwise it's a word search. A test checks this.
4. **Every wrong person is a fair guess, and their reply is true of the table on the desk.**
5. **Knowing who is left must not give the answer away.** Halden says that somebody may get two letters, and somebody none.
6. **Help waits for two misses,** as in every week-later problem.
7. **It never touches the nine reports, the board, the queue or the ending.**
8. Nothing is scored. A missed idea comes back sooner, and nobody is told off for it.

## The first three letters
All three use the first four missions, so they can be played early.

| Letter | The problem | Goes to | The tempting mistake | What it does |
|---|---|---|---|---|
| **Tea** | A pot of tea costs 2 in the window and 3 at the till | Juno: one fact, one place | Going with what most of them say | Everyone agrees on the old price |
| **Swim** | Five children paid, and the bus list has four names | Ines: keep the ones with no match | Making up a teacher for the missing child | Five names, and one of them is false |
| **Ferry** | A trainee got ten out of ten on the signs they had studied | Teo: test on something new | Giving the same test again | Ten out of ten, and nobody knows any more than before |

Mina gets no letter this time. "One town, two spellings" is a fair guess for Tea and for Swim.

**Ferry** has no machine in it on purpose. The idea came from machine learning, and it's just as true of a person.

## Borrowed ideas
| From | Idea | Left behind |
|---|---|---|
| **Brilliant** | Checks that mix one idea with earlier ones | Scores and levels |
| **Duolingo** | What you missed comes back | Streaks, hearts, reminders |
| **AWS Cloud Quest** | A person brings the problem | Long briefings |
| **Pokémon** | At the end, every leader's speciality matters at once | Battles, and luck |

**What the research does and doesn't say.** In our [literature review](../../literature-review.md), repeating the same question helped memory and gave no overall benefit on related ones. So a letter never repeats a mission's own story. Whether these letters help anyone is untested.

## Stages
1. **Three letters, at `?post`.** The author plays them and decides whether to go on. ← here
2. About 30 letters, three for each finished mission.
3. What comes back, and when.
4. Halden's desk on the campus.
5. Reviews and polish.

## Numbers
| Name | Value | What to watch |
|---|---|---|
| People to choose from | 4 | Is it a choice, or a guess? |
| Misses before help | 2 | Same as the week-later problems |
| Words before the first move | up to 40, plus one table | Do players read the table? |
| Letters in one visit | 3 [ASSUMPTION] | Do they want one more? |
| When an idea returns | 7 and 21 days [ASSUMPTION] | To settle in stage 3, beside the week-later problems that exist |

## Edge cases
- Leaving in the middle: the same letter is there when you come back.
- No 3D: the desk has every move and every fact.
- Someone who hasn't finished the four missions: only a direct link gets there for now. Stage 4 decides when the post opens.

## Non-goals
Scores, a timer, an exam at the end of the game, and a letter written by AI.

## Open questions
- Is choosing the person the interesting part, or does it feel like an extra step before the real puzzle?
- Do players use the reminders, or remember without them?
- Does the paper model help, or is the table enough?

## Code
`src/post/`: `letters.ts` holds the letters and what each answer does, `view.ts` the hall, `room.ts` its furniture, `Post.tsx` the desk.

## History
- 2026-12-28: designed, and the first three letters built.
