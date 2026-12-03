import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import type { ExplainCard, LessonTask } from '../content/types'
import { datasetOf } from '../content/exercises'
import { inDialect } from '../progress/dialect'
import { clearLessonDraft, lessonDraft, saveLessonDraft } from '../progress/lessonDraft'
import { localDate, markDatasetSeen, streak, useProgress } from '../progress/store'
import { BugTask } from './BugTask'
import { BuildTask } from './BuildTask'
import { ChoiceTask } from './ChoiceTask'
import { LessonComplete } from './LessonComplete'
import { MeetDatabase } from './MeetDatabase'
import { OrderTask } from './OrderTask'
import { PlanTask } from './PlanTask'
import { PredictTask } from './PredictTask'
import { WriteTask } from './WriteTask'
import { DatabaseButton } from './DatabaseButton'
import { ExplainCardView } from './ExplainCardView'

export interface PlayerTask {
  /** Stable id of the task, used for reviews: "lessonId#index". */
  key: string
  task: LessonTask
}

interface Props {
  title: string
  /** Shown before the title and never cut off, e.g. "2/3" for the second lesson of a skill. */
  step?: string
  tasks: PlayerTask[]
  /** Called once at the end with what was right the first time; returns the XP to show. */
  onFinish: (results: { key: string; correct: boolean }[]) => number
  /** Cards that explain the skill before its first lesson; "Skip to tasks" skips them. `kind`: "Level 1 · NULL". */
  intro?: { cards: ExplainCard[]; kind: string }
  /** Called after every task, so progress is kept even if the session is left halfway. */
  onTaskDone?: (key: string, correct: boolean) => void
  /** Where the close button and the final Continue lead (the path by default): back where the session started. */
  exitTo?: string
  /** The end screen's heading and line; a lesson gets "Lesson complete" and a line about its skill. */
  ending?: { heading: string; line?: string }
  /** A lesson's id: the place reached is saved after every answer, and a lesson left halfway goes on from there. */
  resumeKey?: string
}

/**
 * Plays a list of tasks full screen: lessons, reviews and practice drills. A task answered wrongly comes back once
 * at the end (except a full query, which offers its own retry), so a session always ends on a right answer.
 */
export function LessonPlayer({ title, step: lessonStep, tasks, onFinish, intro, onTaskDone, exitTo = '/path', ending, resumeKey }: Props) {
  const progress = useProgress()
  // A lesson left halfway starts where it was left, past the explanation already read.
  const [draft] = useState(() => (resumeKey ? lessonDraft(resumeKey, tasks.length) : null))
  const [introStep, setIntroStep] = useState<number | null>(intro?.cards.length && !draft ? 0 : null)
  const [queue, setQueue] = useState<number[]>(() => draft?.queue ?? tasks.map((_, i) => i))
  const [step, setStep] = useState(draft?.step ?? 0)
  const [firstTry, setFirstTry] = useState<Set<number>>(() => new Set(draft?.firstTry))
  const [missed, setMissed] = useState<Set<number>>(() => new Set(draft?.missed))
  const [earned, setEarned] = useState<number | null>(null)
  const finishedOnce = useRef(false)
  const finished = step >= queue.length
  // The current task's database, introduced once the first time it appears.
  const current = queue[step] === undefined ? undefined : tasks[queue[step]!]
  const dataset = current ? datasetOf(current.task.exerciseId) : undefined
  const meet = dataset && !progress.seenDatasets.includes(dataset) ? dataset : null

  useEffect(() => {
    if (!resumeKey) return
    if (finished) clearLessonDraft(resumeKey)
    else if (step > 0) saveLessonDraft(resumeKey, { queue, step, firstTry: [...firstTry], missed: [...missed], taskCount: tasks.length })
  }, [resumeKey, finished, queue, step, firstTry, missed, tasks.length])

  useEffect(() => {
    if (finished && !finishedOnce.current) {
      finishedOnce.current = true
      setEarned(onFinish(tasks.map((t, i) => ({ key: t.key, correct: firstTry.has(i) }))))
    }
  }, [finished, onFinish, tasks, firstTry])

  if (intro && introStep !== null) {
    const count = intro.cards.length
    return (
      <TaskFocus taskKey={`intro-${introStep}`}>
        <Screen>
          <Top>
            <Close to={exitTo} aria-label="Leave">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </Close>
            <Bar role="progressbar" aria-label="Explanation" aria-valuemin={0} aria-valuemax={count} aria-valuenow={introStep + 1}>
              <Fill style={{ width: `${(100 * (introStep + 1)) / count}%` }} />
            </Bar>
            <Count>
              <b>
                {introStep + 1}/{count}
              </b>
              <span>Explanation</span>
            </Count>
            <Skip type="button" onClick={() => setIntroStep(null)}>
              Skip to tasks
            </Skip>
          </Top>
          <ExplainCardView
            key={introStep}
            card={intro.cards[introStep]!}
            kind={intro.kind}
            dialect={progress.dialect}
            onBack={introStep > 0 ? () => setIntroStep(introStep - 1) : undefined}
            onNext={() => setIntroStep(introStep + 1 < count ? introStep + 1 : null)}
            last={introStep + 1 === count}
          />
        </Screen>
      </TaskFocus>
    )
  }

  if (finished) {
    return (
      <Screen>
        <LessonComplete
          heading={ending?.heading ?? 'Lesson complete'}
          line={ending ? ending.line : `${title} is one step closer to second nature.`}
          to={exitTo}
          xp={earned ?? 0}
          correct={firstTry.size}
          total={tasks.length}
          streak={streak(progress.days)}
          goal={progress.dailyGoal}
          today={progress.days[localDate()] ?? 0}
        />
      </Screen>
    )
  }

  const index = queue[step]!
  // In MySQL mode a task shows its MySQL version; a task without one stays in PostgreSQL, and says so.
  const { task, fallback } = inDialect(tasks[index]!.task, progress.dialect)

  function done(correct: boolean) {
    onTaskDone?.(tasks[index]!.key, correct)
    if (correct && !missed.has(index)) setFirstTry(new Set(firstTry).add(index))
    if (!correct && !missed.has(index) && task.kind !== 'write') {
      setMissed(new Set(missed).add(index))
      // Back before a "write the query" still ahead, so the lesson ends on the full query; otherwise at the end.
      const write = queue.findIndex((i, at) => at > step && tasks[i]!.task.kind === 'write')
      setQueue(write < 0 ? [...queue, index] : [...queue.slice(0, write), index, ...queue.slice(write)])
    } else if (!correct) setMissed(new Set(missed).add(index))
    setStep(step + 1)
  }

  const key = `${step}-${index}`
  return (
    <TaskFocus taskKey={meet ? `meet-${meet}` : key}>
      <Screen>
        <Top>
          <Close to={exitTo} aria-label="Leave">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </Close>
          <Bar role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={step}>
            <Fill style={{ width: `${(100 * step) / queue.length}%` }} />
          </Bar>
          <Count>
            {lessonStep && <b>{lessonStep}</b>}
            <span>{title}</span>
          </Count>
          {/* The database of the current task: schema, tables and rows, one tap away in every task. */}
          {!meet && current && <DatabaseButton exerciseId={current.task.exerciseId} />}
        </Top>
        {!meet && fallback && <Fallback>No MySQL version of this task yet, so it is in PostgreSQL.</Fallback>}
        {meet ? (
          <MeetDatabase dataset={meet} onStart={() => markDatasetSeen(meet)} />
        ) : task.kind === 'write' ? (
          <WriteTask key={key} exerciseId={task.exerciseId} dialect={progress.dialect} onDone={done} />
        ) : task.kind === 'bug' ? (
          <BugTask key={key} task={task} onDone={done} />
        ) : task.kind === 'plan' ? (
          <PlanTask key={key} task={task} onDone={done} />
        ) : task.kind === 'predict' ? (
          <PredictTask key={key} task={task} onDone={done} />
        ) : task.kind === 'build' ? (
          <BuildTask key={key} task={task} onDone={done} />
        ) : task.kind === 'order' ? (
          <OrderTask key={key} task={task} onDone={done} />
        ) : (
          <ChoiceTask key={key} task={task} onDone={done} />
        )}
      </Screen>
    </TaskFocus>
  )
}

/**
 * Moves focus to the heading of each new task, so keyboard and screen-reader users start there instead of at the top
 * of the page (focus would otherwise be lost when the previous task's Continue button disappears). Tasks that load
 * their exercise first (write the query) get their heading a moment later, hence the observer.
 */
function TaskFocus({ taskKey, children }: { taskKey: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  useEffect(() => {
    // Not on the first task: the page has just opened and nothing had focus to lose.
    if (first.current) {
      first.current = false
      return
    }
    const root = box.current
    if (!root) return
    const focus = () => {
      const heading = root.querySelector<HTMLElement>('h1')
      if (!heading) return false
      heading.tabIndex = -1
      heading.focus({ preventScroll: true })
      return true
    }
    if (focus()) return
    const observer = new MutationObserver(() => focus() && observer.disconnect())
    observer.observe(root, { childList: true, subtree: true })
    const stop = setTimeout(() => observer.disconnect(), 5000)
    return () => {
      observer.disconnect()
      clearTimeout(stop)
    }
  }, [taskKey])
  return <FocusRoot ref={box}>{children}</FocusRoot>
}

const FocusRoot = styled.div`
  h1:focus {
    outline: none;
  }
`

export const Screen = styled.div`
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.color.surface};
`

const Top = styled.header`
  position: sticky;
  top: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  /* The notch and status bar of a phone (the app runs full screen when installed). */
  padding: calc(${({ theme }) => theme.space.sm} + env(safe-area-inset-top)) ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.sm};
  background: ${({ theme }) => theme.color.surface};
  max-width: 672px;
  width: 100%;
  margin: 0 auto;
`

const Close = styled(Link)`
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.color.muted};
  flex: none;
`

const Bar = styled.div`
  flex: 1;
  height: 14px;
  border-radius: 999px;
  background: ${({ theme }) => theme.color.locked};
  overflow: hidden;
`

const Fill = styled.div`
  height: 100%;
  border-radius: 999px;
  background: ${({ theme }) => theme.color.accent};
  transition: width 0.3s;
`

const Count = styled.span`
  flex: none;
  display: flex;
  gap: 6px;
  font-size: ${({ theme }) => theme.size.xs};
  color: ${({ theme }) => theme.color.muted};
  max-width: 35%;
  white-space: nowrap;

  b {
    flex: none;
    color: ${({ theme }) => theme.color.ink};
  }

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`

const Skip = styled.button`
  flex: none;
  min-height: 44px;
  padding: 0 ${({ theme }) => theme.space.sm};
  border: 0;
  background: none;
  font: inherit;
  font-size: ${({ theme }) => theme.size.sm};
  font-weight: 600;
  color: ${({ theme }) => theme.color.accentStrong};
  cursor: pointer;
`

const Fallback = styled.p`
  align-self: center;
  max-width: 640px;
  margin: 0 ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.xs} ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.sm};
  background: ${({ theme }) => theme.color.warnSoft};
  color: ${({ theme }) => theme.color.warn};
  font-size: ${({ theme }) => theme.size.xs};
`
