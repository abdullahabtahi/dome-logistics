# SC0x concept map

**Updated:** 2026-12-28 · [Design](GDD.md) · [SC4x map](sc4x-concept-map.md) · [First mission](features/bead-room/design.md)

What Supply Chain Analytics teaches, and which ideas would make a good mission. Only the first is built.

- **Source:** printed page numbers in the [SCM Key Concepts PDF](https://scx-static-assets.s3.amazonaws.com/SCx%20Key%20Concept%20Documents/MITx_MicroMasters_SCM_KeyConcepts.pdf), version 20 September 2026. SC0x is Part I, pages 1–55. To find the PDF page, add 15.
- **[ASSUMPTION] "Easy mistake" is a design guess**, except where a source is given. Playtests should check it.

## Five rows of beads
The SC0x building is a giant abacus with five rows. Every row waits on the right. Each finished mission slides one across, so the building itself shows how far you've got.

| Row | Mission | The question somebody got wrong | Easy mistake | What the player sees | Pages | State |
|---|---|---|---|---|---|---|
| 1 | **Averages and spread** | "The average is four days, so the sign promises four days" | Treating an average as a promise | Four of ten beads land past the sign | 12–14 | Built |
| 2 | **Luck and samples** | "One good week proves the new route works" | Trusting a small sample | Draw another week, and the answer moves | 19–24 | Idea |
| 3 | **Lines through data** | "Every extra stop costs ten minutes, so twenty stops is easy" | Stretching a line past the data | The van leaves the line after the last known point | 25–29 | Idea |
| 4 | **The best plan within limits** | "We need a bigger van" | Buying more of what isn't running out | The new van leaves half empty, because packing was the limit | 31–33 | Idea |
| 5 | **Routes** | "Always drive to the nearest stop next" | Judging each step, not the trip | A long, lonely drive home | 38–39 | Idea |

**Why this order:** 2 needs spread from 1, and 3 needs both. 4 and 5 stand alone, so they could be built sooner if playtests want a change of pace.

## What the rest of the course would use from mission 1
Percentiles and spread come back in normal distributions (p. 16–17), confidence intervals (p. 21–22), and simulation (p. 52–54). In SC1x they become safety stock and service level. That is the reason to build this one first.

## Not missions
| Topic | Pages | Why not |
|---|---|---|
| Linear and quadratic functions | 6–9 | Needed, but a mission would be a maths exercise with parcels on it |
| Poisson, uniform and triangle distributions | 14–18 | Shapes to recognise once spread makes sense. They suit review cards |
| Chi-square, t-tests, R² | 22–29 | Need mission 2 or 3 first |
| Integer and non-linear programmes | 33–41 | A twist inside mission 4, not a mission |
| Approximating distances | 47–52 | A formula to use, with no mistake worth watching |

## Corrections to the course PDF
Don't copy these into the game.

| Page | The PDF says | Use instead | Basis |
|---|---|---|---|
| 14 | Sample variance and deviation in Google Sheets are `VARA` and `STDEVA` | `VAR.S` and `STDEV.S`. The versions ending in A count text as 0 | Google Sheets help; confirm before use |
| 19 | With a big enough sample "we can assume a normal distribution" | That's true of the sample's **average**, not of the data itself | The same page's own formulas |
| 26–27 | Repeats β₀ as the first slope with several variables | The first slope is β₁ | The one-variable formula on p. 26 |
