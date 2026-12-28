# Dome Logistics

**[Play it in your browser](https://dome-logistics.pages.dev)**

The big board says **100% delivered**. So why is there a queue of people outside, asking where their parcels are?

A free browser game about supply chain technology. You walk a small campus where nine reports are each wrong in their own way, and learn the ideas by putting them right. It assumes you know nothing about databases, software or logistics.

![The campus: five people queue under a board that says 63% delivered](docs/images/campus.jpg)

> **Unofficial.** A personal, non-commercial study project, made while taking the course CTL.SC4x. Not affiliated with, endorsed by or sponsored by MIT, MITx or edX. The people, companies and campus are made up.

## What you do

You try something, and the place acts out your answer. A wrong answer isn't marked with a cross. The wrong thing happens, and you can see why.

![A query that missed order 104, beside the parcel left behind on the ground](docs/images/query-yard.jpg)

| Building | The problem | What you learn |
|---|---|---|
| **Query Yard** | A parcel is missing from the list | SQL joins and missing values |
| **Intake Hall** | One wrong phone number, in many places | Storing each fact once |
| **The Archive** | One town, three names | Clean data and indexes |
| **Sorting Lab** | A machine that is never wrong | Testing machine learning fairly |
| **Ledger House** | Three desks, three numbers | Shared records (ERP) |
| **Dispatch Tower** | The truck that never came | How transport systems plan and pay |
| **Procurement Office** | The software with the fireworks | Choosing software by need and cost |
| **Signal Point** | "It says it's here" | Visibility and traceability |
| **The Works** | Forms stamped for nobody | Simplify first, then automate |

One mission from another course, SC0x (Supply Chain Analytics), is open too:

| Building | The problem | What you learn |
|---|---|---|
| **The Bead Room** | A promise that's right on average | Averages, spread and percentiles |

Every mission starts by doing the job by hand. The idea gets its name afterwards, and then you solve a new problem alone. A week later, one more turns up.

Once you've finished the first four, people outside the campus start writing to Halden. Their letters never say which idea they need. That's for you to work out.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer, and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Then open the address it prints. It's made for a laptop. Your progress stays in your browser, and nothing is sent anywhere.

| Command | What it does |
|---|---|
| `pnpm test` | Logic tests: every puzzle can be solved, and wrong answers get the right reply |
| `pnpm e2e` | Plays the game in Google Chrome. Needs a graphics card |
| `pnpm build` | Checks the types and builds the site into `dist/` |
| `pnpm run release` | Builds the site and puts it online with Cloudflare Pages |

## How it's built

React and TypeScript, with [three.js](https://threejs.org) for the campus and [SQLite](https://sqlite.org) running in the browser through [sql.js](https://github.com/sql-js/sql.js). There's no server. Everything you see is drawn in code, and the sounds are made in the browser.

```
src/
  campus/    the 3D campus, its people, and the rooms missions happen in
  landing/   the title page and building previews
  yard/ intake/ archive/ lab/ ledger/
  dispatch/ procurement/ signal/ works/ beads/     one folder for each mission
  game/      shared rules: saving, sound, playtest notes
  ui/        shared pieces of the interface
  pages/     About, starting over, and playtest notes
  sql/       the practice database
scripts/     helpers to render title-page cut-outs and the share image
tests/       browser tests
docs/        the design, the story, and why things are the way they are
```

Inside most mission folders, `puzzles.ts` holds the rules, `script.ts` the words, `view.ts` what the room shows, and `screens.tsx` the steps.

## Read more

- [Game design](docs/GDD.md), with every decision and its reason
- [How a mission teaches](docs/features/mission-flow/design.md)
- [What makes educational games work](docs/literature-review.md), a short literature review
- [The story](docs/story.md) (spoilers)

## Honest limits

- No study has shown that this game teaches better than anything else. It hasn't been tested with beginners yet.
- It's tested in Chrome only. Safari, Firefox and real phones are unchecked.
- It covers 21 of the 41 ideas mapped from SC4x, and one of the five planned for SC0x.

## Licence

The code in this repository is under the [MIT License](LICENSE). The packages it uses keep their own licences; [GSAP](https://gsap.com/standard-license) is free to use but isn't MIT. The words are under [CC BY-NC-SA 4.0](LICENSE-CONTENT.md), because some are adapted from course notes with that licence.

Built with AI assistance (Claude Code).
