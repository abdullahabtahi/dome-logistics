# Style and credits

**Updated:** 2026-12-27 · [Design](GDD.md) · [Story](story.md) · [Concept map](sc4x-concept-map.md)

## Style: papercraft campus

A tabletop model of a riverside campus: flat colours, crisp folds, almost no texture. The scene stays calm so that the one thing that's wrong stands out.

| Element | Rule |
|---|---|
| View | One fixed 2:1 isometric angle. No rotation, except on the [title page](features/title-page/design.md) |
| Light | From the left. Top is lightest, left side is mid, right side is darkest |
| Shapes | Boxes, simple domes, folded-paper trees. No outlines |
| People | Small folded-paper figures, seen from four directions, told apart by colour and one prop each |
| Texture | Only to identify a material: brick courses, dock shutters |
| Shadows | Cast by the sun, everywhere |
| Text | Real web text, never drawn into the art |
| Motion | Only to show a result. With reduced motion on, show the end state instead |
| Closed courses | Full colour, like the rest of the campus. A notice board outside says what they cover and that they open later |
| Beyond the campus | Plain, pale paper blocks, so the eye stays on the campus |
| Campus view | Real-time 3D from one fixed angle, with a real sun and soft shadows |

### Colours

| Role | Top | Left | Right |
|---|---|---|---|
| Limestone | `#F7F1E3` | `#E3D9C3` | `#C9BDA3` |
| Brick | `#D9795D` | `#B9523B` | `#94402F` |
| Slate roof | `#5F7D8C` | `#46626F` | `#364E5A` |
| River and trucks | `#4E9BB0` | `#3B8197` | `#2F6C80` |
| Parcel | `#F2B25C` | `#DB9340` | `#B87530` |

Ground `#EFE6D2` · grass `#A9C6A0` · road `#8C9196` · trees `#6FA287` and `#4C7F67`

**Alert `#C2410C` is reserved.** It means "something is wrong here" and nothing else. Always pair it with a symbol or words, because brick is a similar red and some players can't tell them apart.

### Interface rules
Set while polishing mission 1, on 2026-12-27.

| Element | Rule |
|---|---|
| Background | The live campus, always. Never a flat colour. Its edges fall into evening shade so the work stands out |
| Text over the scene | On a white slip or a dark tag, never straight on the picture. On the title page, big lines are strips of white paper |
| Progress | A truck on a road, dropping a parcel at each finished step. No plain step bars |
| Paper | Flat white sheets with crisp 3 px corners, for the desk and for speech |
| Things you can press | The only elements with thickness: a darker front edge, lit like the yard. They sink when pressed |
| The board | A split-flap sign on the warehouse roof, never a floating number. It is the one bold element, so everything near it stays quiet |
| People | Every line of speech has a face and a name. Hints come from a person, not from the panel |
| Carriers | One colour each, on their trucks and beside their name: Northway teal, Harbor blue, Ridge plum. The name is always written too |
| Query results | Always a real table, with column names |
| Type | Atkinson Hyperlegible Next for words, and its Mono version for SQL and data only |
| Contrast | Text at least 4.5:1, and control edges at least 3:1 |

### Avoid
Pixel art, realistic 3D, dark dashboard screens, and any building that copies a real one. The main hall needs its own landmark feature, such as a glass dome or a clock.

## Using Magnific

Default: draw it in code. Use Magnific only where code is weak, and check the price first.

| Use | Price when checked, 2026-12-27 | Verdict |
|---|---|---|
| Short sound effects | 10 credits for one 2-second sound | **Best use.** About 10 sounds covers M1 |
| Background music | 80 credits per track with Lyria 3 | Later, optional, off by default |
| Concept image for a hard building | about 135 credits | At most one or two, for reference only |
| SVG generation | 375 credits | Skip. Code gives better consistency |
| Stock vectors | 40 credits, or 150 for premium | Skip for game art, for the reasons below |

- **Budget:** 300 credits for M1 [ASSUMPTION]. Don't go over it without a decision.
- **Stock limits:** in games, stock must be a [secondary element](https://www.magnific.com/ai/docs/usage-rights-digital), not something players interact with directly. Original or edited source files must never be shared, so keep them out of a public repository.
- **Generated content:** its terms weren't checked. Check them before shipping any generated sound or image.
- **Records:** list every outside asset in the table at the bottom, with its source and licence.

## Course content and licence

The [SCM Key Concepts PDF](https://scx-static-assets.s3.amazonaws.com/SCx%20Key%20Concept%20Documents/MITx_MicroMasters_SCM_KeyConcepts.pdf) (version 20 September 2026) is by the MITx MicroMasters Program in Supply Chain Management at the MIT Center for Transportation & Logistics, licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). In practice:

- **Credit** it, link the licence and say what changed.
- **No commercial use:** no ads, sales or paid access.
- **Share alike:** mission text adapted from it carries the same licence. The code has its own: see the [content licence](../LICENSE-CONTENT.md).
- **Never use** graded questions, exam material, videos or slides.

### Wording for the About page
Built into the game at `?about`, linked only from the title page. Keep the two in step.
> An unofficial, non-commercial study project. Not affiliated with, endorsed by or sponsored by MIT, MITx or edX.
>
> Some learning content is adapted from "MITx MicroMasters Program in SCM Key Concepts" (version 20 September 2026) by the MIT Center for Transportation & Logistics, used under CC BY-NC-SA 4.0. It has been rewritten, corrected and turned into puzzles.

This credit names MIT because the licence requires it. [MIT's rules](https://comms.mit.edu/brand/institute-use-name) ask for written permission to use its name, so keep it out of the title, web address, logo and promotion. For certainty before a public launch, ask ioc-useofname@mit.edu. This is a practical reading, not legal advice.

## Outside assets

| Asset | Source | Licence | Added |
|---|---|---|---|
| None. Every picture is drawn from the game's own models, by `scripts/cutouts.mjs` | | | |
