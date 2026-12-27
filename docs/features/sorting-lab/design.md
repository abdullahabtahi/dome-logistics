# Sorting Lab: The perfect score

**Status:** in progress · **Updated:** 2026-12-28 · [GDD](../../GDD.md) · [Story](../../story.md)

The fourth full mission. It covers overfitting (M2) and testing on unseen data (M3) from the [concept map](../../sc4x-concept-map.md), pages 288, 289 and 292 of the course document. Labels (M1) are named, but unsupervised learning isn't covered. Everything is clicking.

## Rules
1. The player does the machine's job by hand first: seven old parcels, three new ones to guess.
2. The room is the chart. The two belts are what really happened, and further along the belt means further to travel. The rule is a line across both.
3. The odd parcel has a cause anyone can picture: a flat tyre. Teo writes a rule about it, and that rule is the overfitting.
4. Choosing a machine to trust is a bet, not a test. Neither choice is marked wrong.
5. The new words come after the machine has failed.
6. On the solo step, the machine really learns from what the player leaves it. It finds the best line, and its score is real.
7. Each step where someone can be wrong has hints, and then "Show me". The week-later problem offers them after two misses.

## What each mistake does

| The player | What happens |
|---|---|
| Guesses against the pattern | Teo asks what happened to parcels that went about as far |
| Draws the line too early or too late | The parcels on the wrong side turn orange |
| Keeps nothing back | A perfect 8 of 8, which Teo recognises as their own mistake |
| Keeps back only one | Teo says it could just be lucky |
| Keeps back only one kind | Teo says a machine that always gives that answer would look perfect |
| Leaves too few of one kind to learn from | Teo says it hardly saw one kind |

## The board
It rises from 33% to 50%, the first honest rise. The player's machine says 102 will be late, so it goes first and arrives. That makes 3 of 6. The change shows what a prediction is for: acting early.

## Checked
Tests try every line from 0 to 100 km, and all 256 ways to split each set of eight. No line gets all eight old parcels right. The simple machine scores 7 and 7, and Teo's scores 8 and 4.

## Non-goals
Clustering (M4), sensitivity and specificity (M5), and the names of algorithms.

## Open questions
- Is one number (distance) too easy, or right for a first meeting with the topic?
- Do players see that the sticker colour means nothing before they are told?
- A kept-back set of two is small. The game asks for two so the step stays short; real tests need many more.

## History
- 2026-12-28: a fair test now needs both kinds, after the [outside review](../../reviews/antigravity-qa.md) got through with two fresh crates.
- 2026-12-28: designed and built.
