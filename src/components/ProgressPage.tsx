import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { LABS } from '../content/labs'
import { INTERVIEW_IDS } from '../content/writeTrack'
import { useCourse } from '../hooks/useCourse'
import { pathProgress, type UnitProgress } from '../progress/path'
import { localDate, streak, useProgress } from '../progress/store'
import { ProfileButton } from './ProfileButton'

const WEEKDAY = new Intl.DateTimeFormat('en', { weekday: 'short' })
const FLAME = 'M12 2c1 3.5 5 5.5 5 10.5A5 5 0 0 1 7 12.5c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9z'

/**
 * Progress, and only progress: the streak and the week, three numbers, each level of the path, and what was written in
 * Practice. Every line is one short label and a number; the levels and the practice rows open where they are played.
 */
export function ProgressPage() {
  const progress = useProgress()
  const course = useCourse()
  const days = streak(progress.days)
  const best = Math.max(days, longestStreak(progress.days))
  const lessonsDone = Object.keys(progress.lessons).length
  const daysPractised = Object.values(progress.days).filter((xp) => xp > 0).length
  const units = course ? pathProgress(course, progress) : []
  const written = Object.keys(progress.written).length
  const interview = INTERVIEW_IDS.filter((id) => progress.written[id]).length
  const labsSolved = LABS.filter((lab) => (progress.labs[lab.id]?.length ?? 0) >= lab.steps.length).length

  // This calendar week, Monday to Sunday, like the week on home; days still to come stay empty.
  const now = new Date()
  const todayIndex = (now.getDay() + 6) % 7
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(d.getDate() + i - todayIndex)
    const key = localDate(d)
    return { key, label: WEEKDAY.format(d), xp: i <= todayIndex ? (progress.days[key] ?? 0) : 0, today: i === todayIndex, future: i > todayIndex }
  })
  const max = Math.max(progress.dailyGoal, ...week.map((d) => d.xp))
  // An empty week draws nothing worth showing: the chart appears with the first XP.
  const active = week.some((d) => d.xp > 0)

  return (
    <Page>
      <Head>
        <h1>Progress</h1>
        <ProfileButton />
      </Head>

      <Card>
        <Streak>
          <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d={FLAME} />
          </svg>
          <span>
            <strong>{days}-day streak</strong>
            <small>{days === 0 ? 'Finish a lesson to start one.' : best > days ? `Best: ${best} days` : 'Your best so far'}</small>
          </span>
        </Streak>
        {active && (
          <Chart role="img" aria-label={`XP this week: ${week.map((d) => `${d.label} ${d.xp}`).join(', ')}`}>
            {week.map((d) => (
              <Day key={d.key}>
                <small>{d.xp || ''}</small>
                {!d.future && <Column style={{ height: `${Math.max(3, (88 * d.xp) / max)}px` }} $met={d.xp >= progress.dailyGoal} $today={d.today} />}
                <span>{d.label}</span>
              </Day>
            ))}
          </Chart>
        )}
      </Card>

      <Numbers>
        <Stat>
          <strong>{progress.xp}</strong>
          <small>Total XP</small>
        </Stat>
        <Stat>
          <strong>{lessonsDone}</strong>
          <small>Lessons</small>
        </Stat>
        <Stat>
          <strong>{daysPractised}</strong>
          <small>Days</small>
        </Stat>
      </Numbers>

      {units.length > 0 && (
        <Section aria-labelledby="progress-levels">
          <h2 id="progress-levels">Levels</h2>
          <Rows>
            {units.map((unit) => (
              <li key={unit.level}>
                <Row to="/path">
                  <span>
                    <small>Level {unit.level}</small>
                    <strong>{unit.name}</strong>
                  </span>
                  <Meter value={unit.done} total={unit.skills.length} tone={levelTone(unit)} label={levelLabel(unit)} />
                </Row>
              </li>
            ))}
          </Rows>
        </Section>
      )}

      <Section aria-labelledby="progress-practice">
        <h2 id="progress-practice">Practice</h2>
        <Rows>
          <li>
            <Row to="/practice">
              <span>
                <strong>Queries written</strong>
              </span>
              <Big>{written}</Big>
            </Row>
          </li>
          <li>
            <Row to="/write/interview">
              <span>
                <strong>Interview patterns</strong>
              </span>
              <Meter value={interview} total={INTERVIEW_IDS.length} tone={interview >= INTERVIEW_IDS.length ? 'done' : 'now'} label={`${interview} of ${INTERVIEW_IDS.length}`} />
            </Row>
          </li>
          <li>
            <Row to="/path">
              <span>
                <strong>Labs solved</strong>
              </span>
              <Meter value={labsSolved} total={LABS.length} tone="done" label={`${labsSolved} of ${LABS.length}`} />
            </Row>
          </li>
        </Rows>
      </Section>
    </Page>
  )
}

type Tone = 'done' | 'now' | 'skipped' | 'ahead'

function levelTone(unit: UnitProgress): Tone {
  if (unit.done === unit.skills.length) return 'done'
  if (unit.known) return 'skipped'
  return unit.unlocked ? 'now' : 'ahead'
}

function levelLabel(unit: UnitProgress): string {
  if (unit.done === unit.skills.length) return 'Done'
  if (unit.known) return unit.done > 0 ? `Skipped · ${unit.done} of ${unit.skills.length}` : 'Skipped'
  return `${unit.done} of ${unit.skills.length}`
}

/** The longest run of consecutive days with XP, ever. */
function longestStreak(days: Record<string, number>): number {
  const dates = Object.keys(days)
    .filter((key) => (days[key] ?? 0) > 0)
    .sort()
  let best = 0
  let run = 0
  let previous: Date | null = null
  for (const key of dates) {
    const [y, m, d] = key.split('-').map(Number) as [number, number, number]
    const date = new Date(y, m - 1, d)
    const next = previous && new Date(previous.getFullYear(), previous.getMonth(), previous.getDate() + 1)
    run = next && next.getTime() === date.getTime() ? run + 1 : 1
    best = Math.max(best, run)
    previous = date
  }
  return best
}

// A bar with its label above: "3 of 9", "Done", "Skipped".
function Meter({ value, total, tone, label }: { value: number; total: number; tone: Tone; label: string }) {
  return (
    <MeterWrap $tone={tone}>
      <b>{label}</b>
      <i aria-hidden="true">
        <em style={{ width: `${total ? (100 * value) / total : 0}%` }} />
      </i>
    </MeterWrap>
  )
}

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.lg};
  max-width: 560px;
  margin: 0 auto;

  h1 {
    font-size: ${({ theme }) => theme.size.xl};
  }

  h2 {
    font-size: ${({ theme }) => theme.size.lg};
  }
`

const Head = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space.md};
`

const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md};
  border-radius: 20px;
  border: 2px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.surface};
`

const Streak = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  svg {
    color: ${({ theme }) => theme.color.streak};
  }

  span {
    display: flex;
    flex-direction: column;
  }

  strong {
    font-size: ${({ theme }) => theme.size.xl};
    color: ${({ theme }) => theme.color.streakInk};
  }

  small {
    color: ${({ theme }) => theme.color.muted};
  }
`

const Chart = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};
  align-items: end;
  height: 130px;
`

const Day = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  height: 100%;
  font-size: ${({ theme }) => theme.size.xs};
  color: ${({ theme }) => theme.color.muted};
`

const Column = styled.div<{ $met: boolean; $today: boolean }>`
  width: 100%;
  border-radius: 6px;
  background: ${({ theme, $met }) => ($met ? theme.color.good : theme.color.accent)};
  outline: ${({ theme, $today }) => ($today ? `2px solid ${theme.color.accentSoft}` : 'none')};
`

const Numbers = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.space.sm};
`

const Stat = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 2px solid ${({ theme }) => theme.color.line};
  background: ${({ theme }) => theme.color.surface};

  strong {
    font-size: ${({ theme }) => theme.size.xl};
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
  }

  small {
    font-size: ${({ theme }) => theme.size.sm};
    color: ${({ theme }) => theme.color.muted};
  }
`

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.sm};
`

const Rows = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  border: 2px solid ${({ theme }) => theme.color.line};
  border-radius: ${({ theme }) => theme.radius.lg};
  background: ${({ theme }) => theme.color.surface};
  overflow: hidden;

  li + li {
    border-top: 1px solid ${({ theme }) => theme.color.line};
  }
`

const Row = styled(Link)`
  min-height: 60px;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: 10px ${({ theme }) => theme.space.md};
  color: ${({ theme }) => theme.color.ink};
  text-decoration: none;

  > span:first-child {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }

  small {
    font-size: ${({ theme }) => theme.size.xs};
    color: ${({ theme }) => theme.color.muted};
  }
`

const Big = styled.b`
  font-size: ${({ theme }) => theme.size.lg};
  font-variant-numeric: tabular-nums;
  color: ${({ theme }) => theme.color.good};
`

const MeterWrap = styled.span<{ $tone: Tone }>`
  flex: none;
  width: 112px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;

  b {
    font-size: ${({ theme }) => theme.size.sm};
    font-variant-numeric: tabular-nums;
    color: ${({ theme, $tone }) => ($tone === 'done' ? theme.color.good : $tone === 'now' ? theme.color.accentStrong : theme.color.muted)};
  }

  i {
    width: 100%;
    height: 8px;
    border-radius: 999px;
    background: ${({ theme }) => theme.color.locked};
    overflow: hidden;
  }

  em {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: ${({ theme, $tone }) => ($tone === 'done' ? theme.color.good : $tone === 'now' ? theme.color.accent : theme.color.lockedStrong)};
  }
`
