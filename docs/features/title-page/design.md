# Title page: the number is a lie

**Status:** implemented · **Updated:** 2026-12-28 · [GDD](../../GDD.md) · [Story](../../story.md) · [Style](../../style-and-credits.md)

The first thing anyone sees, and the page the author shows as a portfolio piece. Its job is to get a stranger playing. It scrolls like any other page, and one customer, Marta, holds it together.

## The page
| Part | Ground | What it does |
|---|---|---|
| **Opening** | The live campus | The board says 100%. The camera pulls back past the queue until you can see the whole campus. **Play the game** is there from the first moment |
| **Marta** | Parcel amber | "They keep telling me there's no order for me there." Your job, in two sentences |
| **Change one word** | Query Yard, live | Press INNER. It turns to LEFT, the board drops to 75%, and the view closes in on the parcel nobody counted |
| **Nine buildings** | Lawn green | What goes wrong in each, and what you learn. Pressing one opens it: you meet whoever works there |
| **It hasn't.** | Alarm red | One day the board says Marta's parcel has arrived. **Find Marta's parcel** |

## Rules
1. **Scrolling only scrolls.** It never drives the camera, holds the page still or makes words fly in.
2. **Three things move:** the opening, once by itself; the close-up when you press the word; and a building's panel, which grows out of the building when you press it. The first two are GSAP, which loads after the first picture. The third is plain CSS.
3. **Every part has its own ground.** Never two alike in a row, and never flat blue.
4. **Big lines are strips of cut paper**, with uneven edges. Amber is for things you can press.
5. **Nothing is made up for the page.** Tests run both queries, and compare Marta's lines with the game.
6. **It keeps the game's surprises.** Only INNER and LEFT are given away. It doesn't say why any other report is wrong, and it doesn't say where Marta's parcel is.
7. **Facts stay honest.** The page says no beginner has tested the game. Change it on the day that stops being true.
8. **Your own campus is safe.** The page always shows an untouched one, and yours comes back when you start.

## Inside a building
- **Who works there**, beside their building, saying what they say at the door in the game. The words come from the same place, so they can't drift apart.
- **How it starts** is the first thing you do in the mission. It never says what you'll find.
- **The button always works.** An open mission plays. A later one says which to start with, because the missions tell one story in order, and has a quiet **Go in anyway** beside it.
- **Someone who has played before** sees **Continue**, and a small link to **Start over** on the About page, which asks before it clears anything.
- Previous, Next and the arrow keys go through all nine. Escape, the cross or a press outside leaves, and puts you back where you were.

## How it's built
- There's one live campus. It moves to whichever part needs it, and rests when neither is in sight.
- Marta and the buildings are pictures of the game's own models. Run `node scripts/cutouts.mjs` after changing how any of them looks.
- The picture for shared links is the opening without its button. Run `node scripts/share.mjs` after changing the opening.
- **With reduced motion**, the camera is simply in its new place. **Without 3D**, a still picture stands in, and everything else works.

## Non-goals
Testimonials, statistics, sign-ups, links to every mission, and a separate website.

## Open questions
- What name, contact link and code link should the page show? They stay hidden until they're filled in, in `src/landing/links.ts`.

## History
- 2026-12-28, third version: normal scrolling, a ground for each part, paper cut-outs. The author liked the big type of the second version, but called its scroll-driven camera overused, a cliché, and not a good experience. It took 17 windows of scrolling to reach the button.
- 2026-12-28, second version: Marta's story, told by a camera that followed the scrollbar.
- 2026-12-28, first version: a map with cards on it. The author called it mediocre.
