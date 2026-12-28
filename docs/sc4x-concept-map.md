# SC4x concept map

**Updated:** 2026-12-27 · [Design](GDD.md) · [Story](story.md) · [Style and credits](style-and-credits.md)

Each row turns one course idea into a mission: a mistake the player can really make, and what that mistake visibly does to the campus.

- **Source:** page numbers are the printed ones in the [SCM Key Concepts PDF](https://scx-static-assets.s3.amazonaws.com/SCx%20Key%20Concept%20Documents/MITx_MicroMasters_SCM_KeyConcepts.pdf), version 20 September 2026. SC4x is Part V, pages 267–319. To find the PDF page, add 15.
- **[ASSUMPTION] The "easy mistake" column is a design guess**, not research. Playtests should confirm that learners really make these mistakes.
- **Checked** means:
  - **Ran:** the outcome was reproduced in `sql.js` 1.17 (SQLite 3.54), in the game's own tests, or by calculation.
  - **PDF:** it follows the course PDF only. Check it against a second source before building.

## 1. Intake Hall: understanding and modelling data

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| I1 | CRISP-DM is a loop, not a line | Building a model before understanding the problem | The finished machine solves a problem nobody had, and the client walks out | p. 271–272 | PDF |
| I2 | One fact lives in one place | Storing the carrier's phone number on every order | One copy is updated, and half the calls go to an old number. **Built.** | p. 273 | Ran |
| I3 | Many-to-many needs a junction table | One "driver" column per truck | The second driver overwrites the first and is stranded. **Built.** | p. 274 | Ran |
| I4 | Referential integrity and cascades | Choosing "cascade delete" for a carrier | Northway is removed and both of its orders vanish from the yard (4 → 2) | p. 274 | Ran |

## 2. Query Yard: SQL

Shared practice data: four orders worth 1,000 in total, three carriers, four shipments. Order 104 has no carrier and never shipped. It is also the start of the [story](story.md).

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| Q1 | `IN`, `AND`, `OR` | `city='Elm' OR city='Oak' AND late=1` | An on-time order (101) is pulled into the late lane | p. 278 | Ran |
| Q2 | `NULL` is unknown | `carrier_id <> 1` to find "everyone except Northway" | Order 104 is skipped although it isn't Northway's | p. 279 | Ran |
| Q3 | `WHERE` filters rows, `HAVING` filters groups | `WHERE COUNT(*) > 1` | The query is refused, and the gate stays shut with the reason shown | p. 279 | Ran |
| **Q4** | `INNER` vs `LEFT JOIN` | `INNER JOIN` to list every order | Three trucks leave and order 104 stays on the dock. **First prototype.** | p. 282 | Ran |
| Q5 | Every join needs a condition | Listing two tables with no condition | 4 orders × 3 carriers = 12 trucks jam the gate | p. 281 | Ran |
| Q6 | A join can multiply rows | Adding up order value after a `LEFT JOIN` to shipments | Order 103 has two shipments, so the total reads 1,300, not 1,000. The fix from Q4 sets a new trap | p. 281–282 | Ran |
| Q7 | A view is a saved question, not a copy | Expecting a view to stay frozen | The board changes as soon as an order becomes late | p. 282 | Ran |

Q6 goes slightly beyond the PDF, which explains joins but not this trap.

## 3. The Archive: databases in practice

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| A1 | An index speeds up finding | Searching by city with no index | The archivist checks every shelf (`SCAN`), then walks straight there (`SEARCH`). **Built.** | p. 283 | Ran |
| A2 | Every index slows down writing | Indexing every column | New files queue while every catalogue is updated. **Built.** | p. 283 | Ran |
| A3 | OLTP runs the day, OLAP studies it | Running a yearly report on the live checkout database | Checkout queues grow while the report runs | p. 283–284 | PDF |
| A4 | Match the NoSQL type to the data | Forcing a web of connections into key-value boxes | Each question about connections means opening every box | p. 283, 285 | PDF |
| A5 | Clean data before loading it | Loading "NYC", "New York" and "N.Y." as they are | One city becomes three piles. **Built.** | p. 284, 286 | Ran |

## 4. Sorting Lab: machine learning

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| M1 | Labels decide supervised or unsupervised | Asking for "late or on time" with no past answers | The sorter makes neat groups, but nobody can say which is late | p. 288 | PDF |
| M2 | Overfitting | Growing the tree until it gets every past parcel right | Perfect on yesterday's parcels, poor on today's. **Built.** | p. 289 | Ran |
| M3 | Test on data the model hasn't seen | Scoring it on its own training data | The lab celebrates, then the real belt goes wrong. **Built.** | p. 292 | Ran |
| M4 | You choose k, and starting points matter | Trusting the first k-means result | Same parcels, new starting points, different depots | p. 291 | PDF |
| M5 | Sensitivity vs specificity | Chasing accuracy alone | Moving one threshold trades missed faults for good parcels stopped | p. 293–294 | Ran |

## 5. Ledger House: ERP

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| E1 | Shared data replaces silos | Letting each department keep its own stock count | Sales promises stock the warehouse doesn't have. **Built.** | p. 295 | Ran |
| E2 | Organisation, master and transaction data | Typing a new customer record for every order | One customer appears as five. **Built.** | p. 296 | Ran |
| E3 | Errors ripple through an ERP | Fixing a symptom in one department | The same wrong weight causes a new problem next door. **Built.** | p. 295 | Ran |
| E4 | Sharing real demand dampens the bullwhip effect | Ordering from the next link's orders instead of customer sales | Small ripples at the shop become waves at the factory | p. 297 | PDF |

## 6. Dispatch Tower: planning and execution systems

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| D1 | Planning (APS) vs execution (TMS, WMS, MES) | Asking the planning system where a truck is now | It answers with next quarter's plan | p. 298–299 | PDF |
| D2 | Plans freeze as the date nears | Changing this week's production | The line stops for a change that would have been cheap in week 9 | p. 300 | PDF |
| D3 | Plan → execute → monitor → reconcile | Paying invoices without checking them | The office pays for a trip that never happened. **Built.** | p. 300 | Ran |
| D4 | EDI 204, 990 and 214 | Treating an offer (204) as an accepted load | No truck comes, because no acceptance (990) arrived. **Built.** | p. 301 | Ran |

## 7. Procurement Office: choosing software

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| P1 | IaaS, PaaS, SaaS: who manages what | Choosing IaaS with no IT team | The machines arrive and nobody can run them | p. 304–305 | PDF |
| P2 | Needs first, vendors second | Choosing after the best demo | A beautiful system that can't print the label you need. **Built.** | p. 306 | Ran |
| P3 | Cost is one criterion of many | Taking the cheapest bid | It doesn't connect to the ERP, so staff retype everything. **Built.** | p. 306–307 | Ran |
| P4 | Big bang, parallel, pilot or phased rollout | Switching everything overnight with no testing | Every desk stops at once, and nobody can tell which change did it. **Built.** | p. 307–308 | Ran |

## 8. Signal Point: visibility

Rewritten in the 2026 edition.

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| V1 | Traceability follows a product back to its origin | Clearing the shop shelf and stopping there | The source keeps shipping the bad batch. **Built.** | p. 309 | Ran |
| V2 | Internal, one-up/one-down and end-to-end visibility | Watching only your own gate | A supplier's supplier shuts down, and nobody knows until the shelves are empty | p. 309 | PDF |
| V3 | Good information is timely, accurate and complete | Trusting the newest reading | A fresh reading with half the parcels missing sends the wrong truck. **Built.** | p. 310 | Ran |
| V4 | Avoid the "Frankenstein effect" | Buying one gadget per problem | Five dashboards that don't talk to each other give five answers | p. 310 | PDF |

## 9. The Works: automation

New in the 2026 edition.

| ID | Idea | Easy mistake | What visibly goes wrong | Source | Checked |
|---|---|---|---|---|---|
| R1 | Understand, simplify, then automate (USA) | Automating the process as it is | A robot does a pointless step very fast, and the pile grows. **Built.** | p. 313–314 | Ran |
| R2 | AGVs follow set routes, AMRs adapt | Sending AGVs into a yard that changes daily | One crate in the lane stops the whole line. An AMR drives round it. **Built.** | p. 315 | Ran |
| R3 | RPA suits repetitive, rule-based digital work | Giving a bot the unusual complaints | Every odd case gets the same wrong reply. **Built.** | p. 315 | Ran |
| R4 | Automation needs good data | Automating before cleaning the records | The same mistake is now made every minute | p. 317 | PDF |

**Total:** 41 missions. That is the full map, not the first release. See the [milestones](GDD.md#milestones).

## Saved for SC1x: warehousing

The 2019 SC4x document included warehousing. The 2026 edition moves it to SC1x (Supply Chain Fundamentals), so these missions wait behind that course's paper building. SC4x still covers warehouse *systems* and automation.

- **Slotting:** put fast movers close. In a sample layout, slotting by name costs 1,950 units of walking and slotting by picks costs 1,050 (ran).
- **Handling units, picking strategies and demand spread** were drafted too.

## Corrections to the course PDF

Don't copy these lines into the game. All of them are still in the 2026 edition. One earlier error, the count of high spenders in the confusion matrix, has been fixed: it now correctly says 120 and 210.

| Page | The PDF says | Use instead | Basis |
|---|---|---|---|
| 277 | MySQL wildcards are `[list]` and `[^list]` | `LIKE` uses `%` and `_`. Bracket lists belong to regular expressions | [MySQL manual](https://dev.mysql.com/doc/refman/8.4/en/pattern-matching.html) |
| 280 | `SELECT INTO` fills an existing table | MySQL doesn't support this. Use `INSERT INTO … SELECT` | [MySQL manual](https://dev.mysql.com/doc/refman/8.4/en/ansi-diff-select-into-table.html) |
| 279 | NULLs are "NOT TRUE in all cases" | Comparing with NULL gives NULL, but `IS NULL` can be true | [MySQL manual](https://dev.mysql.com/doc/refman/8.4/en/working-with-null.html) |
| 283 | Foreign keys are indexed automatically "by SQL" | True of MySQL, but not of every database, including the SQLite engine we use | [MySQL manual](https://dev.mysql.com/doc/refman/8.4/en/create-table-foreign-keys.html); SQLite tested |
| 309 | EDI is one-directional | The PDF's own p. 301 lists the 990, a reply to a 204 | The PDF contradicts itself |
| 290 | Linear regression's solution is the first principal component | They usually differ: regression measures error in one direction, PCA across all of them | General knowledge; confirm before use |
| 291–292 | Naïve Bayes makes "very few assumptions"; random forests need no tuning | Both are overstated. Naïve Bayes assumes features are independent | General knowledge; confirm before use |

## MySQL and SQLite differences

The course teaches MySQL. The game runs SQLite in the browser.

| Feature | In the game |
|---|---|
| Joins, `GROUP BY`, `HAVING`, `NULL`, views, indexes, foreign keys | Work in the tests above. Foreign keys must be switched on with `PRAGMA foreign_keys=ON` |
| `RAND()` | Missing, but a small added function works |
| `STDDEV()`, `REGEXP` | Missing. Add a function or avoid them |
| `CREATE TABLE x AS (SELECT …)` | Fails with the brackets, works without them |
| Selecting a column that isn't grouped | SQLite allows it. MySQL [rejects it by default](https://dev.mysql.com/doc/refman/8.4/en/group-by-handling.html), so the game should warn the player |

## Not covered yet

- PCA, classification trees, data types, digital twins and the five automation levels have no mission of their own. They may suit short review cards.
- The [course page](https://learn.mit.edu/courses/course-v1:MITxT+CTL.SC4x) promises query optimisation and system upgrades. The PDF covers them only lightly.
- The January 2027 run may differ from this document. Check its Week 0 syllabus.
