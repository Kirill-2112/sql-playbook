import { Link, Navigate } from 'react-router-dom'
import styled, { css } from 'styled-components'
import { useCourse } from '../hooks/useCourse'
import { useReference } from '../hooks/useReference'
import { lessonDraft } from '../progress/lessonDraft'
import { dueReviewKeys, pathProgress } from '../progress/path'
import { localDate, useProgress } from '../progress/store'
import { lessonSnippet } from '../utils/lessonSnippet'
import { Mascot } from './Mascot'
import { ProfileButton } from './ProfileButton'
import { WeekCard } from './WeekCard'

/**
 * The home of the app. The guide says hello; the week shows the streak and today's goal; then the next lesson, with a
 * real query from it in the background; then the two other ways in, Practice and the Reference, as coloured tiles.
 */
export function HubPage() {
  const course = useCourse()
  const progress = useProgress()
  const reference = useReference()
  // First visit: a few steps before anything else.
  if (!progress.onboarded) return <Navigate to="/welcome" replace />

  const units = course ? pathProgress(course, progress) : []
  const due = course ? dueReviewKeys(course, progress.review).length : 0
  const unit = units.find((u) => u.skills.some((s) => s.status === 'current'))
  const next = unit?.skills.find((s) => s.status === 'current')
  const started = next ? next.completed > 0 || lessonDraft(next.nextLessonId) !== null : false
  const lesson = next?.skill.lessons.find((l) => l.id === next.nextLessonId)
  const snippet = lesson ? lessonSnippet(lesson, progress.dialect) : []
  const today = progress.days[localDate()] ?? 0
  const left = progress.dailyGoal - today

  return (
    <Page>
      <Hello>
        <Mascot size={56} />
        <div>
          <h1>{greeting()}</h1>
          <p>{left > 0 ? `${left} XP to today's goal` : "Today's goal reached"}</p>
        </div>
        <ProfileButton />
      </Hello>

      <WeekCard />

      <Lessons aria-labelledby="hub-lessons">
        <Head to="/path">
          {course === null ? (
            <small>Loading…</small>
          ) : next && unit ? (
            <>
              <small>
                Level {unit.level} · lesson {next.completed + 1} of {next.skill.lessons.length}
              </small>
              <h2 id="hub-lessons">{next.skill.name}</h2>
            </>
          ) : (
            <h2 id="hub-lessons">Every lesson is done</h2>
          )}
        </Head>
        {snippet.length > 0 && <Code aria-hidden="true">{snippet.join('\n')}</Code>}
        {next && (
          <Go to={`/learn/${next.nextLessonId}`} aria-label={`${started ? 'Continue' : 'Start'}: ${next.skill.name}`}>
            {started ? 'Continue' : 'Start'}
          </Go>
        )}
      </Lessons>

      {due > 0 && (
        <Review to="/review">
          <strong>
            {due} task{due === 1 ? '' : 's'} to review
          </strong>
          <b>Review</b>
        </Review>
      )}

      <Pair>
        <Tile to="/practice" $tone="solve">
          <Icon aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />
            </svg>
          </Icon>
          <Count aria-label={`${Object.keys(progress.written).length} solved`}>{Object.keys(progress.written).length}</Count>
          <strong>Practice</strong>
          <small>Write whole queries</small>
          <Chip aria-hidden="true">SELECT …</Chip>
        </Tile>
        <Tile to="/reference" $tone="reference">
          <Icon aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7" />
            </svg>
          </Icon>
          {reference && <Count aria-label={`${reference.entries.length} functions`}>{reference.entries.length}</Count>}
          <strong>Reference</strong>
          <small>Every function, with an example</small>
          <Chip aria-hidden="true">COALESCE()</Chip>
        </Tile>
      </Pair>
    </Page>
  )
}

function greeting(hour = new Date().getHours()): string {
  if (hour < 5) return 'Good night!'
  if (hour < 12) return 'Good morning!'
  if (hour < 18) return 'Good afternoon!'
  return 'Good evening!'
}

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  max-width: 560px;
  margin: 0 auto;

  /* On phones the page fills the screen above the tabs, the lesson card taking the height left over.
     (Layout's main: 40px + 96px of padding.) */
  @media (max-width: 900px) {
    min-height: calc(100dvh - 136px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  }
`

const Hello = styled.header`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};

  > div {
    flex: 1;
    min-width: 0;
  }

  h1 {
    font-size: 26px;
    line-height: 1.15;
  }

  p {
    font-size: ${({ theme }) => theme.size.sm};
    color: ${({ theme }) => theme.color.muted};
  }
`

// The main way in: the next lesson, with the button that starts it.
const Lessons = styled.section`
  flex: 1 1 auto;
  min-height: 310px;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space.md};
  padding: 20px;
  border-radius: 22px;
  background: linear-gradient(160deg, ${({ theme }) => theme.color.accent} 40%, ${({ theme }) => theme.color.accentStrong});
  color: ${({ theme }) => theme.color.surface};

  small {
    font-size: ${({ theme }) => theme.size.sm};
    opacity: 0.88;
  }

  h2 {
    font-size: ${({ theme }) => theme.size.xxl};
    line-height: 1.05;
  }
`

// The lesson's name: a tap opens the whole path.
const Head = styled(Link)`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: inherit;
  text-decoration: none;
`

// A real query from the lesson, faint, behind the title: what the lesson is about, at a glance.
const Code = styled.pre`
  flex: 1 1 0;
  min-height: 0;
  margin: 0;
  overflow: hidden;
  font-family: ${({ theme }) => theme.font.mono};
  font-size: ${({ theme }) => theme.size.sm};
  line-height: 1.7;
  white-space: pre;
  opacity: 0.32;
  /* Long lines and extra lines fade out instead of ending in a hard cut. */
  mask-image: linear-gradient(to right, #000 70%, transparent), linear-gradient(to bottom, #000 60%, transparent);
  mask-composite: intersect;
  pointer-events: none;
`

const Go = styled(Link)`
  position: relative;
  margin-top: auto;
  min-height: 56px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  background: ${({ theme }) => theme.color.surface};
  box-shadow: 0 4px 0 ${({ theme }) => theme.color.accentStrong};
  color: ${({ theme }) => theme.color.accentStrong};
  font-size: 18px;
  font-weight: 700;
  text-decoration: none;
`

const Pair = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  padding-bottom: 5px;
`

const Icon = styled.span`
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.2);
`

const Count = styled.span`
  position: absolute;
  top: 14px;
  right: 14px;
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  font-size: ${({ theme }) => theme.size.sm};
  font-weight: 700;
`

const Chip = styled.span`
  align-self: flex-start;
  margin-top: auto;
  padding: 5px 8px;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.18);
  font-family: ${({ theme }) => theme.font.mono};
  font-size: ${({ theme }) => theme.size.xs};
  font-weight: 600;
`

// Practice green, the Reference orange: a bold tile each, pressed down on tap.
const Tile = styled(Link)<{ $tone: 'solve' | 'reference' }>`
  position: relative;
  min-height: 180px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: ${({ theme }) => theme.space.md};
  border-radius: 20px;
  color: ${({ theme }) => theme.color.surface};
  text-decoration: none;
  transition: transform 0.1s;

  strong {
    margin-top: 4px;
    font-size: ${({ theme }) => theme.size.lg};
  }

  small {
    font-size: ${({ theme }) => theme.size.sm};
    opacity: 0.92;
  }

  ${({ theme, $tone }) => {
    const [fill, edge] = $tone === 'solve' ? [theme.color.good, theme.color.goodStrong] : [theme.color.missStrong, theme.color.miss]
    return css`
      background: ${fill};
      box-shadow: 0 5px 0 ${edge};

      &:active {
        transform: translateY(3px);
        box-shadow: 0 2px 0 ${edge};
      }
    `
  }}
`

const Review = styled(Link)`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space.md};
  padding: ${({ theme }) => theme.space.md};
  border-radius: 18px;
  border: 2px solid ${({ theme }) => theme.color.streak};
  background: ${({ theme }) => theme.color.missSoft};
  color: ${({ theme }) => theme.color.ink};
  text-decoration: none;

  strong {
    flex: 1;
  }

  b {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    padding: 0 16px;
    border-radius: ${({ theme }) => theme.radius.md};
    background: ${({ theme }) => theme.color.missStrong};
    color: ${({ theme }) => theme.color.surface};
  }
`
