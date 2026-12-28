# What makes educational games effective and fun: a short literature review

27 December 2026. A narrative review for game design, not a systematic review.

## Short answer

Games can teach better than ordinary instruction, but the average advantage is modest and depends on design. The best-supported approach is to make the learning itself the thing players do, start with winnable challenges, bring ideas back over several weeks, and give help that keeps the player thinking. Points and badges are optional. AI characters do not improve learning just by being there.

The weakest area is long-term learning. Few of the game studies read here tested players weeks later on new problems.

## How this review was done

- **Search:** seven alphaXiv searches on 27 December 2026 (listed at the end). alphaXiv mainly covers preprints, so older journal studies came from earlier web searches.
- **Read:** 16 papers found through alphaXiv, chosen for relevance to design decisions. I read the methods, results and limitations passages the tool returned, not every page.
- **Background:** eight journal studies. Two were read as excerpts and six only as abstracts, marked † below. Three of these, on story, were added later from a web search the same day.
- **Limits:** one reviewer, no formal quality scoring, no screening counts. Several papers are preprints.

**Evidence labels:** *Stronger* means a meta-analysis or a sizeable randomized study. *Moderate* means one reasonable experiment or a consistent pattern with clear limits. *Early* means small, self-reported or indirect evidence.

## Findings

### 1. Games help, but design matters more than the label

**Stronger.** A meta-analysis found that digital games beat non-game teaching by a modest amount (g = 0.33). Games played over several sessions did better (0.44) than single sessions (0.08) [1].

A trial with 326 software engineering students found that a virtual escape room beat a lecture of the same length (r = 0.25) [2]. Three cautions apply: whole classes were randomized, the test came immediately afterwards, and the activity revised material students had already covered.

A review of 95 robotics education studies found no reliable difference between full games and gamified lessons in how often they reported learning gains. It included no randomized trials, and many studies relied on self-report [3].

### 2. Make the learning the main action

**Moderate.** In one experiment, building the content into the game's core action improved recognition (d = 0.74) without changing motivation. The authors point to attention as the reason [4]. Earlier studies of a maths game found that children learned more when the maths was built into the mechanic (58 children), and chose to play that version seven times longer (16 children) [5]†.

This is not an absolute rule. The escape room mixed modelling tasks with jigsaws and hidden symbols and still worked [2].

### 3. Start easy, then stretch

**Moderate, for young children.** In experiments with 6–8-year-olds, starting with hard puzzles raised anxiety and lowered confidence. Children who started with easy puzzles were more likely to choose a harder challenge later [6]. The paper stresses effects on girls, but for that choice the gender difference was only marginal. Whether this holds for adults is untested here.

### 4. Let players try before explaining

**Moderate overall, early for programming.** A meta-analysis found an advantage for problem-solving before instruction (g = 0.36), although younger children (grades 2–5) did better with instruction first [7]†.

In a small Python study, all 7 students who struggled first solved the same task two weeks later, against 6 of 9 who were taught first [8]. That is too few people to prove much.

This fits with finding 3 if the first problem is easy to *start*, even when players cannot fully solve it.

### 5. Bring ideas back, and vary them

**Stronger for memory, weak for transfer.** Over a semester with 230 students, spaced quizzing beat rereading on repeated questions three weeks later. Students also reported more mastery and motivation. It gave no overall benefit on *related* questions, and students sometimes picked the old answer out of familiarity [9].

In a seven-week study of 89 students, adaptive spaced quizzing beat open-ended AI study (d = 0.92). Fixed quizzing did not differ significantly from either [10].

For a game, this means repeating the idea in changed situations, not repeating the same puzzle.

### 6. Points and badges are an unreliable lever with side effects

**Moderate.** A meta-analysis found small positive effects on learning (g = 0.49), motivation (0.36) and behaviour (0.25). In the more rigorous studies the learning effect stayed stable, while the other two were less stable [11]†.

- **Engagement:** in a trial of 873 students, badges, a progress bar and unlockables did not raise completion overall. Among people who had already started, the gain was small (d = 0.17). This was a self-esteem programme, not a learning game [12].
- **Harms:** a mapping of 87 papers most often linked problems to badges, leaderboards, competition and points. The most common "negative effect" was no effect at all [13]. It only looked for negative results, so it cannot say how often they happen.
- **Misuse:** Duolingo users described repeating easy lessons for points and cheating to keep a league position. They wanted optional features and rewards tied to difficulty [14]. All 15 people interviewed were chosen because they had misused the features.

### 7. AI help: show, limit and vary

**Moderate.** Four experiments point the same way: AI can make a task easier without improving learning.

| Study | Result |
|---|---|
| Quantum puzzle game, 152 players [15] | All groups learned. AI help added no measurable learning. Chat plus demonstration felt less complex than chat alone. |
| AI vs scripted characters, 130 players [16] | Free-text AI characters took more mental effort, with no significant gain in enjoyment. |
| ChatGPT for essay revision, 117 students [17] | Better essays, but no significant difference in knowledge or transfer. |
| Four AI tutor styles, 132 students [18] | A tutor that only asked questions, despite seeing the student's work, was rated least helpful for finishing tasks. Differences in understanding were not significant. |

In the quantum game, players mostly asked what to do next and never offered a hypothesis. That study also regrouped players by whether they used the AI, which weakens its comparison between groups [15].

### 8. Build reflection into play

**Early.** In a survey of 12 programming games, 11 replayed the player's solution, but only one supported reflection *during* play, and none helped players look back across levels [19]. This describes what games do. It does not show that adding reflection improves learning.

### 9. Pair playful intuition with a realistic model

**Early.** Of 55 physics students, 30 preferred a game and 17 a simulation. They described the game as good for intuition and the simulation for formal understanding [20]. Learning was not measured.

### 10. Keep the story thin and useful

**Moderate that a big plot isn't needed, early on what works best.** In the main meta-analysis, games with no story (g = 0.44) or a thin one (0.47) taught better than games with a medium, evolving story (−0.03). There were too few rich-story games to judge them [1]. Games whose story matched the learning did *worse* than games with unrelated stories, but that difference disappeared once other features were controlled for.

Removing a detective story from one learning game made no significant difference to test scores [22]†. Two results are more encouraging. Adding a worksheet *inside* a story game improved explanations (d = 0.59) and transfer (d = 0.67) [23]†. In a programming game that wove the story into the learning goals, players with the richer version made fewer errors and were more engaged [24]†.

For a game, this suggests a short story that gives the problem a reason, plus a moment to explain what was learned.

## If the game is about logistics

SupplyNet is the closest match found: a supply chain simulation with a visible network, disruptions, difficulty levels and a branching timeline for "what if" comparisons. In interviews, students said a classic supply chain game left them lost about how they were doing, unable to compare decisions, and bored once they knew the pattern [21].

Users rated SupplyNet above that classic game, but the study had only 14 participants and measured *perceived* understanding, not test results. Treat it as a source of design ideas, not proof.

## Design rules

These are my interpretation of the evidence.

1. Make the player's main decision the skill being taught.
2. Open with a quick win, then a problem they can start but not fully solve.
3. Show the consequences of a choice, and let players rewind and compare.
4. Explain the concept after they have tried it.
5. Bring each idea back days later in a different situation.
6. Reward harder or new work, not repetition. Make streaks and leaderboards optional.
7. Use scripted choices for clear tasks. Save open AI chat for role-play, and let helpers demonstrate as well as talk.
8. Plan for several short sessions, not one long one.
9. Keep the story short, tie it to the task, and use it to prompt reflection.

## What to test in our own game

- **Main measure:** can players solve a *new* problem, without help, one to two weeks later?
- **Compare against:** a good non-game version of the same lesson, not nothing.
- **Track separately:** enjoyment, return visits and learning. In several of these studies they did not move together.

## References

alphaXiv links open the version read.

1. Clark, Tanner-Smith & Killingsworth (2016). [Digital games, design, and learning](https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544). *Excerpts read.*
2. Gordillo & López-Fernández (2024). [Are educational escape rooms more effective than traditional lectures for teaching software engineering?](https://www.alphaxiv.org/abs/2407.12355?utm_source=alphaxiv-mcp&utm_medium=mcp)
3. Mubarrat et al. (2026). [Game-based and gamified robotics education](https://www.alphaxiv.org/abs/2601.22199?utm_source=alphaxiv-mcp&utm_medium=mcp)
4. Cutting & Iacovides (2022). [Learning by doing](https://eprints.whiterose.ac.uk/189921/1/LearningByDoingCuttingAndIacovides090822.pdf). *Excerpts read.*
5. † Habgood & Ainsworth (2011). [Motivating children to learn effectively: exploring the value of intrinsic integration in educational games](https://doi.org/10.1080/10508406.2010.508029)
6. Liu & Lourenco. [Sequencing of difficulty influences young children's engagement with spatial challenges](https://www.alphaxiv.org/abs/psyarxiv:k4znc?utm_source=alphaxiv-mcp&utm_medium=mcp). Preprint.
7. † Sinha & Kapur (2021). [When problem solving followed by instruction works: evidence for productive failure](https://doi.org/10.3102/00346543211019105)
8. Suriyaarachchi, Denny & Nanayakkara (2025). [Productive failure for introductory Python](https://www.alphaxiv.org/abs/2411.11227?utm_source=alphaxiv-mcp&utm_medium=mcp)
9. Ramgopal et al. (2026). [Benefits of spaced retrieval practice on transfer and the student experience](https://www.alphaxiv.org/abs/psyarxiv:jgqsh?utm_source=alphaxiv-mcp&utm_medium=mcp)
10. Akgun & Toker (2026). [Do gains from generative AI-enabled adaptive pretesting persist?](https://www.alphaxiv.org/abs/2606.22328?utm_source=alphaxiv-mcp&utm_medium=mcp)
11. † Sailer & Homner (2020). [The gamification of learning: a meta-analysis](https://doi.org/10.1007/s10648-019-09498-w)
12. Ozmen et al. [Does gamification enhance adherence?](https://www.alphaxiv.org/abs/psyarxiv:zve6d?utm_source=alphaxiv-mcp&utm_medium=mcp) Preprint.
13. Almeida et al. (2023). [Negative effects of gamification in education software](https://www.alphaxiv.org/abs/2305.08346?utm_source=alphaxiv-mcp&utm_medium=mcp)
14. Hadi Mogavi et al. (2022). [When gamification spoils your learning](https://www.alphaxiv.org/abs/2203.16175?utm_source=alphaxiv-mcp&utm_medium=mcp)
15. Wermann et al. (2026). [AI-based verbal and visual scaffolding in a serious game](https://www.alphaxiv.org/abs/2602.08893?utm_source=alphaxiv-mcp&utm_medium=mcp)
16. Hsu et al. (2026). [The double-edged sword of open-ended interaction](https://www.alphaxiv.org/abs/2604.10107?utm_source=alphaxiv-mcp&utm_medium=mcp)
17. Fan et al. (2024). [Beware of metacognitive laziness](https://www.alphaxiv.org/abs/2412.09315?utm_source=alphaxiv-mcp&utm_medium=mcp)
18. Eastwood et al. (2026). [Guardrails or roadblocks?](https://www.alphaxiv.org/abs/2609.29995?utm_source=alphaxiv-mcp&utm_medium=mcp)
19. Villareale et al. (2020). [Reflection in game-based learning](https://www.alphaxiv.org/abs/2006.10793?utm_source=alphaxiv-mcp&utm_medium=mcp)
20. Pohit, Hamed & Rebello (2026). [Two paths to learning physics](https://www.alphaxiv.org/abs/2606.03622?utm_source=alphaxiv-mcp&utm_medium=mcp)
21. Li et al. (2026). [SupplyNet](https://www.alphaxiv.org/abs/2606.24694?utm_source=alphaxiv-mcp&utm_medium=mcp)
22. † Adams et al. (2012). [Narrative games for learning: testing the discovery and narrative hypotheses](https://doi.org/10.1037/a0025595)
23. † Pilegard & Mayer (2016). [Improving academic learning from computer-based narrative games](https://doi.org/10.1016/j.cedpsych.2015.12.002)
24. † Jemmali et al. (2018). [Educational game design: an empirical study of the effects of narrative](https://doi.org/10.1145/3235765.3235783)

**Method support:** Kassis, T., Agarwal, V., He, Y., Patel, D., & Brueckner, A. M. (2026). Scientific Agent Skills: A Library of Procedural Knowledge for Research Agents. [arXiv:2609.00065](https://doi.org/10.48550/arXiv.2609.00065)

## Search questions used

1. What makes educational games effective for learning? Empirical studies, systematic reviews and meta-analyses of game-based learning
2. Controlled experiments on educational game design features: intrinsic integration, difficulty, feedback, hints, incentives, engagement
3. Negative effects and long-term or novelty effects of gamification in education, points, badges, leaderboards, streaks
4. Randomized studies of LLM tutors or AI characters in learning games and their effect on learning versus dependence
5. Serious games and simulation for teaching logistics, supply chain, or cloud computing and professional skills
6. Large-scale A/B tests or randomized experiments in online educational games measuring player persistence and learning, such as difficulty, growth mindset incentives, or level progression (published before 31 December 2024)
7. Productive failure, retrieval practice, spacing and interleaving effects on long-term retention and transfer in digital learning
