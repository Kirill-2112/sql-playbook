import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { DATASETS } from '../content/datasets'
import { findLab } from '../content/labs'
import { recordLabStep, recordPractice, useProgress } from '../progress/store'
import { BackButton } from './BackButton'
import { DatabaseButton } from './DatabaseButton'
import { LabIcon } from './LabIcon'
import { Screen } from './LessonPlayer'
import { WriteTask } from './WriteTask'

// A lab: the story, then one query per step with a short lead, then what we learned. Solved steps are remembered,
// so a lab can be left and resumed; XP is given at the end, like a practice drill. Labs are green, like their stop
// on the path; the frame (close, progress bar, Database, button at the bottom) is the lessons' one.
export function LabPage() {
  const { labId = '' } = useParams()
  const lab = findLab(labId)
  const progress = useProgress()
  // -1: the story; steps.length: the conclusion.
  const [step, setStep] = useState(-1)
  const [right, setRight] = useState(0)
  const [xp, setXp] = useState<number | null>(null)
  if (!lab) return <Navigate to="/path" replace />

  const solved = progress.labs[lab.id] ?? []
  const total = lab.steps.length
  const kind = `Lab · Level ${lab.level} · ${DATASETS[lab.dataset].name}`

  if (step === -1) {
    const allDone = solved.length >= total
    return (
      <Screen>
        <Top>
          <BackButton to="/path" label="Back to the path" />
        </Top>
        <Body>
          <Badge aria-hidden="true">
            <LabIcon done={allDone} />
          </Badge>
          <Kind>{kind}</Kind>
          <h1>{lab.title}</h1>
          <Story>{lab.story}</Story>
          {/* Only numbers here: the leads tell what the previous step found, so they appear one at a time. */}
          <Steps aria-label={`${total} steps, one query each; ${solved.length} solved`}>
            {lab.steps.map((s, i) => (
              <li key={s.exerciseId} data-done={solved.includes(s.exerciseId)}>
                {i + 1}
              </li>
            ))}
          </Steps>
          <Note>
            {total} steps, one query each{solved.length > 0 ? ` · ${solved.length} solved` : ''}
          </Note>
        </Body>
        <Footer>
          <Go type="button" onClick={() => setStep(allDone ? 0 : Math.min(solved.length, total - 1))}>
            {solved.length === 0 ? 'Start the lab' : allDone ? 'Do it again' : `Continue with step ${solved.length + 1}`}
          </Go>
        </Footer>
      </Screen>
    )
  }

  if (step >= total) {
    return (
      <Screen>
        <EndBody>
          <Badge aria-hidden="true">
            <LabIcon done />
          </Badge>
          <Kind>Lab solved · +{xp ?? 0} XP</Kind>
          <h1>What we learned</h1>
          <Story>{lab.conclusion}</Story>
        </EndBody>
        <Footer>
          <Go as={Link} to="/path">
            Back to the path
          </Go>
        </Footer>
      </Screen>
    )
  }

  const current = lab.steps[step]!
  return (
    <Screen>
      <Top>
        <Close to="/path" aria-label="Leave the lab">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </Close>
        <Bar role="progressbar" aria-label="Lab progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={step}>
          <Fill style={{ width: `${(100 * step) / total}%` }} />
        </Bar>
        <DatabaseButton exerciseId={current.exerciseId} />
      </Top>
      {/* The lead carries the story from one step to the next. */}
      <Lead>
        <small>
          Step {step + 1} of {total}
        </small>
        {current.lead}
      </Lead>
      <WriteTask
        key={current.exerciseId}
        exerciseId={current.exerciseId}
        dialect={progress.dialect}
        onDone={(correct) => {
          const nowRight = right + (correct ? 1 : 0)
          if (correct) recordLabStep(lab.id, current.exerciseId)
          setRight(nowRight)
          if (step + 1 >= total) setXp(recordPractice(nowRight))
          setStep(step + 1)
        }}
      />
    </Screen>
  )
}

const Top = styled.header`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.sm};
  width: 100%;
  max-width: 672px;
  margin: 0 auto;
  padding: calc(${({ theme }) => theme.space.sm} + env(safe-area-inset-top)) ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.sm};

  /* The back arrow's own negative margins line it up with page text; here the header already pads. */
  > a:first-child:only-child {
    margin: 0;
  }
`

const Close = styled(Link)`
  width: 44px;
  height: 44px;
  flex: none;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.color.muted};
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
  background: ${({ theme }) => theme.color.good};
  transition: width 0.3s;
`

const Body = styled.main`
  flex: 1;
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.space.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};

  h1 {
    font-size: ${({ theme }) => theme.size.xl};
    line-height: 1.2;
  }
`

// The end has no header: the same room above it as the lesson's end screen.
const EndBody = styled(Body)`
  padding-top: calc(${({ theme }) => theme.space.xl} + env(safe-area-inset-top));
`

// The lab's stop on the path, as the page's sign.
const Badge = styled.span`
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  border-radius: 22px;
  background: ${({ theme }) => theme.color.good};
  box-shadow: 0 5px 0 ${({ theme }) => theme.color.goodStrong};
  color: ${({ theme }) => theme.color.surface};
`

const Kind = styled.span`
  font-size: ${({ theme }) => theme.size.xs};
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: ${({ theme }) => theme.color.goodStrong};
`

const Story = styled.p`
  font-size: ${({ theme }) => theme.size.md};
  line-height: 1.6;
`

const Steps = styled.ol`
  list-style: none;
  margin: ${({ theme }) => theme.space.sm} 0 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space.sm};

  li {
    width: 40px;
    height: 40px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: ${({ theme }) => theme.color.locked};
    color: ${({ theme }) => theme.color.muted};
    font-weight: 700;
  }

  li[data-done='true'] {
    background: ${({ theme }) => theme.color.good};
    color: ${({ theme }) => theme.color.surface};
  }
`

const Note = styled.p`
  font-size: ${({ theme }) => theme.size.sm};
  color: ${({ theme }) => theme.color.muted};
`

// The lead of a step: what the previous step found and what to look at next.
const Lead = styled.p`
  width: calc(100% - 2 * ${({ theme }) => theme.space.md});
  max-width: 608px;
  margin: ${({ theme }) => theme.space.sm} auto 0;
  padding: 12px ${({ theme }) => theme.space.md};
  display: flex;
  flex-direction: column;
  gap: 2px;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.goodSoft};
  color: ${({ theme }) => theme.color.ink};
  line-height: 1.5;

  small {
    font-size: ${({ theme }) => theme.size.xs};
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: ${({ theme }) => theme.color.goodStrong};
  }
`

const Footer = styled.footer`
  position: sticky;
  bottom: 0;
  border-top: 1px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.surface};
  padding: ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md} calc(${({ theme }) => theme.space.lg} + env(safe-area-inset-bottom));
  display: flex;
  justify-content: center;
`

const Go = styled.button`
  width: 100%;
  max-width: 640px;
  min-height: 52px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.good};
  box-shadow: 0 4px 0 ${({ theme }) => theme.color.goodStrong};
  color: ${({ theme }) => theme.color.surface};
  font: inherit;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
`
