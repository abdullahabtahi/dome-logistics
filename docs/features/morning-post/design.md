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
4. **At least two people should be a fair guess.** A wrong one says what their idea is for, and why that isn't this problem. What they say is true of the table on the desk.
5. **Knowing who is left must not give the answer away.** Halden says that somebody may get two letters, and somebody none.
6. **Help waits for two misses,** as in every week-later problem. The same answer again isn't another miss.
7. **Goals appear after the first try.** Before it, they cross out the wrong answers for you.
8. **The room doesn't point at the answer.** In Swim, nobody stands apart until something has been tried.
9. **It never touches the nine reports, the board, the queue or the ending.**
10. Nothing is scored. A missed idea comes back sooner, and nobody is told off for it.

## The first three letters
All three use the first four missions, so they can be played early.

| Letter | The problem | Goes to | The tempting mistake | What it does |
|---|---|---|---|---|
| **Tea** | A pot of tea costs 2 in the window and 3 at the till | Juno: one fact, one place | Changing the two that are wrong | It works until the price changes again |
| **Swim** | Five children paid, and the bus list has four names | Ines: keep the ones with no match | Putting the missing child under any teacher | Five names, and one of them is false |
| **Ferry** | A trainee got ten out of ten on the signs they had studied | Teo: test on something new | Asking about the same signs again | Ten out of ten, and nobody knows any more than before |

Mina gets no letter this time, but "gave a town a single spelling" is a fair guess for Tea.

**Ferry** has no machine in it on purpose. The idea came from machine learning, and it's just as true of a person.

## Three harder letters
They open after the first three. More than one person looks right, and the table decides.

| Letter | The problem | Goes to | Who else looks right | What decides |
|---|---|---|---|---|
| **Inn** | A guest isn't on the cook's list, and a stranger is | Mina: one name for one thing | Ines, because somebody seems left out | Peggy and Margaret have the same room, and each room has one guest |
| **Rain** | A weather rule that fits every day in the diary it was made from | Teo: test on something new | Ines, because of the eleven missed days | It was only ever tried on days it was changed to fit |
| **Alex** | A name is on the guest list twice, and the innkeeper wants to cross one out | Ines: keep the ones with no match | Mina and Juno, because it looks like one person written twice | They have different rooms, and each room has one guest |

**Inn and Alex are a pair.** The same writer sends almost the same table, and the answers are opposite. Someone who goes by how a letter looks will send both to the same person. Rain sits between them.

**The room shows only two lists until a fix is tried.** Two guests called Alex standing in the hall would answer the letter.

**Juno has a point in Inn.** One list would stop it happening again. Juno says so, and says what has to come first.

## New people, and quick answers
Six letters in two bags of three. Each bag has its own four people behind the trays, so there are still only four to choose from.

| Letter | The problem | Goes to | The tempting mistake | What it does |
|---|---|---|---|---|
| **Washing** | Two houses have blue sheets, and the street blames the soap | Rafi: trace it back | Throwing out the soap | Still blue, and a white house has no soap |
| **Posters** | A party is "arranged", because everybody has been asked | Odell: asking isn't booking | Booking spares, just in case | Two cakes to pay for |
| **Jam** | One batch is salty, and jars have been sold all week | Rafi: trace it forward | Ringing whoever bought on the day it was made | Misses one salty jar, and wastes a good one |
| **Tin** | Three people have three numbers for one tin of coins | Imre: one shared record | Opening the tin and counting | Right until the next bottle of milk |
| **Museum** | A nephew can halve the hour it takes to close | Nell: stop it before you speed it up | Saying yes | Half an hour, most of it for nobody |
| **Boat** | The cheapest boat costs the most to keep | Sol: needs first, and every cost | Buying the lowest price | £1,200 in a year, with £1,000 to spend |

**Rafi gets two letters in one bag.** Until now, each person had at most one in each bag, so the last letter could be won by crossing people off. Washing and Jam are also the same idea in both directions.

**Two pairs never share a bag, because both could be right:** Juno and Imre (one fact in one place, one record for everyone), and Rafi and Ines on what's missing. If a second person has a fair point, their reply says so.

## On the campus
Letters come to a desk beside Halden, at the foot of Dome Hall's steps.

| Bag | Comes after | Why then |
|---|---|---|
| Tea, Swim, Ferry | Sorting Lab, the 4th mission | All four people in it have been helped |
| Inn, Rain, Alex | Dispatch Tower, the 6th | Same four people, two missions later, so the ideas have had time to fade a little |
| Washing, Posters, Jam | Your own parcel, at the very end | It needs four of the five later people |
| Tin, Museum, Boat | The same | It needs Nell, whose mission is the last |

- **A bag never needs somebody you haven't helped.** Their mission is where you'd have learned the idea. A test checks this for every bag.
- **How you find out:** one sentence when you come back from the mission that brought them, a small amber marker over Halden, letters on the desk, and "Letters to answer" at the top of Places.
- **It never becomes the goal.** The big pin and the arrow stay with the next mission. At the end, your own parcel comes before any post.
- **A direct link still works.** `?post` opens the bag that's due. A tester can go on to the next one early, from the note for testers.
- **The desk is always there,** bare until something comes. Clicking it means talking to Halden, who says something different for the first letters, for more, and for ones you've begun.
- **At the end:** the story keeps its last line, and the letters are offered below it.

## Borrowed ideas
| From | Idea | Left behind |
|---|---|---|
| **Brilliant** | Checks that mix one idea with earlier ones | Scores and levels |
| **Duolingo** | What you missed comes back | Streaks, hearts, reminders |
| **AWS Cloud Quest** | A person brings the problem | Long briefings |
| **Pokémon** | At the end, every leader's speciality matters at once | Battles, and luck |

**What the research does and doesn't say.** In our [literature review](../../literature-review.md), repeating the same question helped memory and gave no overall benefit on related ones. So a letter never repeats a mission's own story. Whether these letters help anyone is untested.

## Stages
1. **Three letters, at `?post`.** Done. The author said to go on.
2. **More letters.** Twelve built of about 30, in batches of six. The author has said to go on after each batch. The rest wait until beginners have tried these.
3. What comes back, and when.
4. **Halden's desk on the campus.** Built, ahead of stage 3, because nobody could find the post without it. ← here
5. Reviews and polish.

## Numbers
| Name | Value | What to watch |
|---|---|---|
| People to choose from | 4 | Is it a choice, or a guess? |
| Misses before help | 2 | Same as the week-later problems |
| Words before the first move | up to 40, plus one table | Do players read the table? |
| Letters in one bag | 3 [ASSUMPTION] | Do they open the next bag? |
| When an idea returns | 7 and 21 days [ASSUMPTION] | To settle in stage 3, beside the week-later problems that exist |

## Edge cases
- Leaving in the middle: the same letter is there when you come back. Each bag of three keeps its own place, and the first unfinished bag opens.
- No 3D: the desk has every move and every fact.
- Missions done out of order: each bag looks at who has been helped, not at how many. What Halden offers and what opens come from the same rule, and a test tries every order.
- The plain version has no campus, so every bag is open there.
- Someone who finished the game before the post existed: letters are waiting when they come back.

## Non-goals
Scores, a timer, an exam at the end of the game, and a letter written by AI.

## Open questions
- Is choosing the person the interesting part, or does it feel like an extra step before the real puzzle?
- Do players use the reminders, or remember without them?
- Does the paper model help, or is the table enough?
- Is Swim too easy? Its odd row is easy to spot.
- Do players compare the room numbers in Inn and Alex, or guess and read the replies?
- Does Juno's fair point in Inn feel like being told off for a good idea?

## Code
`src/post/`: `bags.ts` says when each bag comes and what the campus shows, `letters.ts` holds the first letters and what each answer does, `second.ts`, `third.ts` and `fourth.ts` the bags after them, `models.ts` what the newest six look like in the hall, `view.ts` the hall, `room.ts` its furniture, `Post.tsx` the desk.

## History
- 2026-12-28: Halden's desk added to the campus.
- 2026-12-28: the six new letters changed after a beginner's review. What a fix needs from the letter is now in the table's name, because the letter is put away by then. Jam's answers are names, so the table has to be read. Museum no longer repeats Nell's own story.
- 2026-12-28: six letters added for the people from the later missions, in two bags.
- 2026-12-28: the harder letters changed after a beginner's review. The table now says that each room has one guest, so the rooms settle it. Rain's rule misses eleven days at first, because two special rules couldn't explain a fall from 30 to 17. The right people no longer give the fix away.
- 2026-12-28: three harder letters added, in a bag of their own.
- 2026-12-28: changed after a code review and a beginner's review. The goals gave every fix away, so they now wait for a try. Three wrong fixes that nobody would choose were replaced. Swim's table no longer says who is missing. Each wrong person now says why their idea doesn't fit.
- 2026-12-28: designed, and the first three letters built.
