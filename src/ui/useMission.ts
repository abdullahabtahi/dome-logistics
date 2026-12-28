import { useEffect, useState } from 'react'
import { CHAPTERS, finishChapter, finishReview, loadCampus, showing } from '../campus/progress'
import { MISSIONS, type MissionPage } from '../game/missions'
import { MISSES, REVIEWING } from '../game/mode'
import { record } from '../game/notes'
import type { ChapterSave, chapterSave } from '../game/save'
import { play } from '../game/sound'
import type { Cell } from '../sql/engine'
import type { Line } from './Speech'

type Setup<S extends string, W> = {
  page: MissionPage
  steps: readonly S[]
  save: ReturnType<typeof chapterSave<S>>
  /** What people say when a step opens. */
  entering: Record<S | 'Done', readonly Line[]>
  /** The step that comes back a week later, and what is said then. */
  review: { screen: S; lines: readonly Line[] }
  /** Everything a step can hold. A step always starts from this. */
  fresh: W
}

/** What the board said just before a chapter, and what it says after. A week later, it says whatever it says on campus today. */
export function boards(page: MissionPage) {
  const today = showing(loadCampus()).delivered
  if (REVIEWING) return { before: today, after: today }
  const at = CHAPTERS.findIndex(({ place }) => place === page)
  return { before: CHAPTERS[at - 1]!.board, after: CHAPTERS[at]!.board }
}

/** Everything the clicking missions share: progress, reset, replies, and the week-later version. */
export function useMission<S extends string, W extends object>({ page, steps, save: chapter, entering, review, fresh }: Setup<S, W>) {
  const { title, notes } = MISSIONS[page]
  const [save, setSave] = useState<ChapterSave<S>>(chapter.load)
  const screen: S | 'Done' = REVIEWING ? review.screen : save.screen
  const [work, setWork] = useState(fresh)
  const [misses, setMisses] = useState(0)
  /** Goes up on every reset, so the step is built again from nothing. */
  const [attempt, setAttempt] = useState(0)
  const [lines, setLines] = useState<readonly Line[]>(REVIEWING ? review.lines : entering[screen])
  const [linked, onLink] = useState<Cell>(null)

  useEffect(() => record('open', REVIEWING ? `${notes} review` : `${notes} ${chapter.load().screen}`), [notes, chapter])

  const begin = (said: readonly Line[]) => {
    setWork(fresh)
    setMisses(0)
    setLines(said)
  }
  const goTo = (next: S | 'Done') => {
    const saved = chapter.move(save, next)
    setSave(saved)
    chapter.store(saved)
    record('enter', `${notes} ${next}`)
    if (next === 'Done') finishChapter(page)
    begin(entering[next])
  }
  const say = (...next: Line[]) => setLines(next)

  return {
    screen,
    work,
    change: (part: Partial<W>) => setWork((now) => ({ ...now, ...part })),
    say,
    goTo,
    /** An answer was tried. Plays how it went, notes it down, and somebody replies. */
    answer(right: boolean, detail: string, reply: Line, part: Partial<W> = {}) {
      setWork((now) => ({ ...now, ...part }))
      if (!right) setMisses(misses + 1)
      play(right ? 'right' : 'wrong')
      record('run', detail)
      say(reply)
    },
    /** Something was left out. A week later that counts as a miss, so help still comes to someone who is stuck. */
    unfinished(reply: Line) {
      if (REVIEWING) setMisses(misses + 1)
      say(reply)
    },
    /** Help is always there in a mission. A week later, it waits for two misses. */
    helped: !REVIEWING || misses >= MISSES,
    endReview() {
      finishReview(page)
      location.assign('?campus')
    },
    attempt,
    shell: {
      title: REVIEWING ? 'One new problem' : title,
      steps: REVIEWING ? undefined : steps,
      furthest: save.furthest,
      onStep: (step: string) => goTo(step as S),
      onReset() {
        record('reset')
        if (REVIEWING) begin(review.lines)
        else goTo(screen)
        setAttempt(attempt + 1)
      },
      screen,
      lines,
      linked,
      onLink,
    },
  }
}
