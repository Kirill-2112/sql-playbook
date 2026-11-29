import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { localDate, streak, useProgress } from '../progress/store'

const WEEKDAY = new Intl.DateTimeFormat('en', { weekday: 'short' })

const FLAME = 'M12 2c1 3.5 5 5.5 5 10.5A5 5 0 0 1 7 12.5c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9z'

/**
 * This calendar week, Monday to Sunday, as circles: a flame on each day practised, a ring on today, days still to
 * come left empty. Then the streak and today's XP against the goal.
 */
export function WeekCard() {
  const progress = useProgress()
  const days = streak(progress.days)
  const today = progress.days[localDate()] ?? 0
  const share = Math.min(1, today / progress.dailyGoal)
  const now = new Date()
  const todayIndex = (now.getDay() + 6) % 7 // Monday = 0
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() + i - todayIndex)
    const when = i < todayIndex ? 'past' : i === todayIndex ? 'today' : 'future'
    return { key: localDate(d), label: when === 'today' ? 'Today' : WEEKDAY.format(d), active: (progress.days[localDate(d)] ?? 0) > 0, when } as const
  })

  return (
    <Card to="/progress" aria-label={`${days}-day streak; today ${today} of ${progress.dailyGoal} XP`}>
      <Days aria-hidden="true">
        {week.map((d) => (
          <Day key={d.key} $active={d.active} $when={d.when}>
            <i>
              {d.active && (
                <svg width="18" height="18" viewBox="0 0 24 24">
                  <path fill="currentColor" d={FLAME} />
                </svg>
              )}
            </i>
            {d.label}
          </Day>
        ))}
      </Days>
      <Line aria-hidden="true">
        <strong>{days > 0 ? `${days}-day streak` : 'Start a streak today'}</strong>
        <span>
          {today} / {progress.dailyGoal} XP
        </span>
      </Line>
      <Bar aria-hidden="true">
        <b style={{ width: `${share * 100}%` }} />
      </Bar>
    </Card>
  )
}

const Card = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
  padding: 14px ${({ theme }) => theme.space.md} ${({ theme }) => theme.space.md};
  border: 2px solid ${({ theme }) => theme.color.line};
  border-radius: 20px;
  background: ${({ theme }) => theme.color.surface};
  color: ${({ theme }) => theme.color.ink};
  text-decoration: none;
`

const Days = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
  margin-bottom: ${({ theme }) => theme.space.xs};
`

const Day = styled.span<{ $active: boolean; $when: 'past' | 'today' | 'future' }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  font-size: ${({ theme }) => theme.size.xs};
  font-weight: ${({ $when }) => ($when === 'today' ? 700 : 400)};
  color: ${({ theme, $when }) => ($when === 'today' ? theme.color.ink : theme.color.muted)};

  i {
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    /* Days practised: filled orange. Today: an orange ring (the flame inside once practised). Days missed: grey.
       Days to come: an empty outline. */
    background: ${({ theme, $active, $when }) =>
      $when === 'today' || $when === 'future' ? theme.color.surface : $active ? theme.color.streak : theme.color.locked};
    box-shadow: inset 0 0 0 ${({ theme, $when }) =>
      $when === 'today' ? `3px ${theme.color.streak}` : $when === 'future' ? `2px ${theme.color.line}` : `0 transparent`};
    color: ${({ theme, $when }) => ($when === 'today' ? theme.color.streak : theme.color.surface)};
  }
`

const Line = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: ${({ theme }) => theme.size.sm};

  span {
    font-weight: 600;
    color: ${({ theme }) => theme.color.muted};
  }
`

const Bar = styled.div`
  height: 12px;
  border-radius: 999px;
  background: ${({ theme }) => theme.color.accentSoft};
  overflow: hidden;

  b {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: ${({ theme }) => theme.color.accent};
  }
`
