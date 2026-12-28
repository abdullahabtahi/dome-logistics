# Playtest guide: mission 1

> This guide tests **Query Yard** on its own, and is still right for that. All nine missions now exist. For a test of the whole game, start people at `http://localhost:5173/` and ask the same three questions at the end. If time is short, prefer `?archive` and `?lab`, which are the gentlest.

**Updated:** 2026-12-27 · [Plan](history/mission-1-build-plan.md) · [Design](GDD.md)

Five people, about 25 minutes each, then 5 minutes a week later. The question: **does watching your own query play out teach you why a row went missing?**

## Before the first session
- [ ] Start the game with `pnpm dev`, then play both versions yourself, start to finish.
- [ ] Find five classmates who know supply chain words but have **never written a join**. Ask them; don't guess.
- [ ] Decide where they'll play. On your laptop, use the addresses below. For anyone remote, the game has to be put online first.
- [ ] Before each person, open the notes page and press **Delete them**. If the game isn't on its first screen, use a new private window.

| Tester | Version | Address |
|---|---|---|
| 1, 3, 5 | Story | `http://localhost:5173/?play` |
| 2, 4 | Plain | `http://localhost:5173/?plain` |

These addresses go straight to the mission, so both groups start in the same place. The campus is at `http://localhost:5173/` and needs its own test.

Don't send testers to the title page first. It shows what changing INNER to LEFT does, which is what this test is about.

Don't tell anyone there are two versions until they've finished.

## Invitation
> Hi! I'm making a small study game for SC4x and need five people who are new to SQL. It takes about 25 minutes, with one short question a week later. I'm testing the game, not you. Nothing is recorded except notes on your screen, which you can read before deciding to share. Would you try it?

## The session

**1. Say this (1 minute).** "I'm testing the game, not you. Please think out loud. I won't help much, because I need to see where it gets confusing. You can stop at any time."

**2. Watch the first three screens and stay quiet.** If they're stuck for two minutes, say "What would you try next?" and write down that you did.

**3. Stop them before they press "Update the board".** Ask:

> **"In your own words, why was parcel 104 missing?"**

This is the most important moment. The next screen explains the answer, so asking later would only test their memory. Write down their exact words. Don't say if they're right.

**4. Let them finish.** On the last screen, note whether they type, use the tiles or ask for help.

**5. Ask three questions (5 minutes).**
1. "What was the game trying to teach you?"
2. "Was there a moment you felt lost, or felt clever?"
3. "If there were another mission, would you play it now?"

**6. Notes.** Open **Copy your notes** on the final screen. Let them read it, then ask if they're happy to share it.

## Scoring "why was it missing?"

| Score | What they say | Example |
|---|---|---|
| **2** | It had no carrier **and** the join only keeps matches | "It's got no carrier, so the inner join dropped it" |
| **1** | One half of that | "It didn't have a carrier" |
| **0** | Something else, or a guess | "The system lost it" |

## Record sheet

| | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Version | Story | Plain | Story | Plain | Story |
| Why was it missing? (0–2) | | | | | |
| Wrong tries on Fix | | | | | |
| Last query: typed, tiles or help | | | | | |
| Finished? | | | | | |
| Minutes played | | | | | |
| Would play another? | | | | | |
| Times I stepped in | | | | | |
| **A week later:** solved without help? | | | | | |

### Reading the notes
Each query ends with what the game made of it.

| Word | Meaning |
|---|---|
| `missing` | A row they needed wasn't there |
| `stray` | A row from the other table that didn't belong |
| `everything` | No join condition, so all rows were paired |
| `wrong match` | Joined on the wrong column |
| `only today` | The answer was typed in by hand |
| `error`, `slow` | The query didn't run, or never finished |

## A week later
Ask them to open the review **without practising first**, on the same browser if possible:
- Story: `http://localhost:5173/?review`
- Plain: `http://localhost:5173/?review&plain`

Then ask for their notes again. A correct first try is the strongest sign of learning in the whole test.

## What the results mean

**Go ahead to mission 2 if** all five finish, at least four score 2 on the question, and at least three solve the review without help. These numbers are targets we chose, not research findings.

| If you see | Do this |
|---|---|
| Low scores, but everyone solves Fix | They're guessing the block. Make Fix harder to guess |
| Most people ask for help on the last screen | Add another gap step before it |
| Tiles used by nearly everyone | Good for now. Ask for typing in mission 2 |
| They talk about the story, not the join | Cut the story back |
| Nobody notices the board fall | Slow it down, and point to it |
| Fine on the day, lost a week later | Add more spaced reviews before adding missions |

**Be careful with story against plain.** Three people against two can reveal a problem, but it can't show which version is better.

## Being fair to testers
- Don't write down names. Use numbers.
- Ask before recording sound or screen.
- Delete their notes from your laptop's browser when you're done.
