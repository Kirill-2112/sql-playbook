import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { markPromptShown, useAccess } from '../progress/access'
import { streak, useProgress } from '../progress/store'

/**
 * For a guest, on the end screen of a lesson: "Save your progress". Shown twice at most: after the first finished
 * lesson, and once the streak reaches 3 days. Each is marked as shown at once, so it never comes back.
 */
export function SaveProgressCard() {
  const { guest, prompts } = useAccess()
  const progress = useProgress()
  const lessons = Object.keys(progress.lessons).length
  const days = streak(progress.days)
  const id = !guest ? null : lessons >= 1 && !prompts.includes('first-lesson') ? 'first-lesson' : days >= 3 && !prompts.includes('streak-3') ? 'streak-3' : null
  useEffect(() => {
    if (id) markPromptShown(id)
  }, [id])
  if (!id) return null
  return (
    <Card>
      <strong>Save your progress</strong>
      <p>Keep it if you delete the app or change phones.</p>
      <Go to="/sign-in" state={{ mode: 'create', from: '/' }}>
        Create your profile
      </Go>
    </Card>
  )
}

const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: ${({ theme }) => theme.space.md};
  border-radius: ${({ theme }) => theme.radius.lg};
  border: 2px solid ${({ theme }) => theme.color.accentSoft};
  background: ${({ theme }) => theme.color.surface};
  text-align: left;

  p {
    font-size: ${({ theme }) => theme.size.sm};
    color: ${({ theme }) => theme.color.muted};
  }
`

const Go = styled(Link)`
  margin-top: ${({ theme }) => theme.space.sm};
  min-height: 44px;
  display: grid;
  place-items: center;
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.accentSoft};
  color: ${({ theme }) => theme.color.accentStrong};
  font-weight: 700;
  text-decoration: none;
`
