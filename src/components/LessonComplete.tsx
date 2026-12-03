import { useState } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { DAILY_GOALS, setDailyGoal, useProgress } from '../progress/store'
import { onRadioGroupKeyDown, radioTabIndex } from '../utils/radioGroup'

interface Props {
  /** The heading: "Lesson complete", or what the session was ("Review complete"…). */
  heading: string
  /** One line under the heading, or nothing. */
  line?: string
  /** Where Continue leads: back where the session was started. */
  to: string
  xp: number
  correct: number
  total: number
  streak: number
  /** The daily goal and today's XP including this lesson: crossing the goal now gets its own moment. */
  goal: number
  today: number
}

export function LessonComplete({ heading, line, to, xp, correct, total, streak, goal, today }: Props) {
  const goalReached = xp > 0 && today >= goal && today - xp < goal
  const accuracy = Math.round((100 * correct) / Math.max(total, 1))
  // The daily goal is asked once, after the first lesson: now "XP" means something.
  const ask = !useProgress().dailyGoalChosen
  const [pick, setPick] = useState(0)
  const picked = DAILY_GOALS[pick]!
  return (
    <Wrap>
      <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
        <Circle cx="48" cy="48" r="44" />
        <Check d="m30 49 12 12 25-26" />
      </svg>
      <h1>{heading}</h1>
      {line && <p>{line}</p>}
      {goalReached && (
        <Goal>
          Daily goal reached: {today} of {goal} XP today
        </Goal>
      )}
      <Stats>
        <Stat>
          <small>XP</small>
          <strong data-tone="xp">+{xp}</strong>
        </Stat>
        <Stat>
          <small>First try</small>
          <strong data-tone="good">{accuracy}%</strong>
        </Stat>
        <Stat>
          <small>Streak</small>
          <strong data-tone="streak">
            {streak} day{streak === 1 ? '' : 's'}
          </strong>
        </Stat>
      </Stats>
      {correct < total && <p>Missed tasks come back in Review tomorrow.</p>}
      {ask && (
        <Ask>
          <h2 id="daily-goal">How much a day?</h2>
          <Goals role="radiogroup" aria-labelledby="daily-goal" onKeyDown={onRadioGroupKeyDown}>
            {DAILY_GOALS.map((g, i) => (
              <GoalOption key={g.xp} type="button" role="radio" aria-checked={pick === i} tabIndex={radioTabIndex(i, pick)} $on={pick === i} onClick={() => setPick(i)}>
                <strong>{g.xp} XP</strong>
                <small>{g.name}</small>
              </GoalOption>
            ))}
          </Goals>
          <p>{picked.about}</p>
        </Ask>
      )}
      <Primary to={to} onClick={() => ask && setDailyGoal(picked.xp)}>
        Continue
      </Primary>
    </Wrap>
  )
}

const Wrap = styled.main`
  flex: 1;
  max-width: 480px;
  width: 100%;
  margin: 0 auto;
  padding: calc(${({ theme }) => theme.space.xl} + env(safe-area-inset-top)) ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.xl};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space.md};
  text-align: center;

  h1 {
    font-size: ${({ theme }) => theme.size.xl};
  }

  p {
    color: ${({ theme }) => theme.color.muted};
  }
`

const Circle = styled.circle`
  fill: ${({ theme }) => theme.color.goodSoft};
`

const Check = styled.path`
  fill: none;
  stroke: ${({ theme }) => theme.color.good};
  stroke-width: 7;
  stroke-linecap: round;
  stroke-linejoin: round;
`

const Goal = styled.p`
  width: 100%;
  padding: ${({ theme }) => theme.space.sm} ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.goodSoft};
  color: ${({ theme }) => theme.color.goodStrong};
  font-weight: 700;
`

const Ask = styled.section`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.bg};

  h2 {
    font-size: ${({ theme }) => theme.size.md};
  }

  p {
    font-size: ${({ theme }) => theme.size.sm};
  }
`

const Goals = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};
`

const GoalOption = styled.button<{ $on: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-height: 56px;
  border-radius: ${({ theme }) => theme.radius.md};
  border: 2px solid ${({ theme, $on }) => ($on ? theme.color.accent : theme.color.line)};
  background: ${({ theme, $on }) => ($on ? theme.color.accentSoft : theme.color.surface)};
  color: ${({ theme, $on }) => ($on ? theme.color.accentStrong : theme.color.ink)};
  font: inherit;
  cursor: pointer;

  small {
    font-size: ${({ theme }) => theme.size.xs};
  }
`

const Stats = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};
  width: 100%;
`

const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: ${({ theme }) => theme.space.sm};
  border-radius: ${({ theme }) => theme.radius.md};
  border: 1px solid ${({ theme }) => theme.color.line};

  small {
    font-size: ${({ theme }) => theme.size.xs};
    color: ${({ theme }) => theme.color.muted};
  }

  strong {
    font-size: ${({ theme }) => theme.size.lg};
  }

  [data-tone='xp'] {
    color: ${({ theme }) => theme.color.accentStrong};
  }

  [data-tone='good'] {
    color: ${({ theme }) => theme.color.good};
  }

  [data-tone='streak'] {
    color: ${({ theme }) => theme.color.streakInk};
  }
`

const Primary = styled(Link)`
  width: 100%;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.accent};
  box-shadow: 0 4px 0 ${({ theme }) => theme.color.accentStrong};
  color: ${({ theme }) => theme.color.surface};
  font-weight: 700;
  text-decoration: none;
`
