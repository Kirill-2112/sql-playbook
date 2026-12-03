import { useCallback, useMemo } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { useCourse } from '../hooks/useCourse'
import { useExplanations } from '../hooks/useExplanations'
import { findLesson } from '../progress/path'
import { recordLesson } from '../progress/store'
import { LessonPlayer, Screen, type PlayerTask } from './LessonPlayer'
import { Loader } from './Loader'

// A lesson of the path. XP counts first-try answers; missed tasks go into review, due tomorrow.
export function LessonPage() {
  const { lessonId = '' } = useParams()
  const course = useCourse()
  const explanations = useExplanations()
  const found = course ? findLesson(course, lessonId) : null
  // Leaving goes back where the lesson was started: home passes its address, the path is the default.
  const from = (useLocation().state as { from?: string } | null)?.from
  const exitTo = from?.startsWith('/') ? from : '/path'

  const tasks = useMemo<PlayerTask[]>(
    () => found?.lesson.tasks.map((task, i) => ({ key: `${found.lesson.id}#${i}`, task })) ?? [],
    [found],
  )
  const finish = useCallback(
    (results: { key: string; correct: boolean }[]) =>
      recordLesson(
        lessonId,
        results.filter((r) => r.correct).length,
        results.length,
        results.filter((r) => !r.correct).map((r) => r.key),
      ),
    [lessonId],
  )

  if (course && !found) return <Navigate to="/path" replace />
  if (!found || !explanations) return <Screen><Loader fill label="Loading the lesson" /></Screen>

  const { lesson, skill } = found
  // The skill's first lesson starts with its explanation, when it has one.
  const cards = lesson.index === 1 ? explanations[skill.topic]?.cards : undefined
  return (
    <LessonPlayer
      key={lesson.id}
      title={skill.name}
      step={`${lesson.index}/${skill.lessons.length}`}
      tasks={tasks}
      onFinish={finish}
      intro={cards?.length ? { cards, kind: `Level ${lesson.level} · ${skill.name}` } : undefined}
      resumeKey={lesson.id}
      exitTo={exitTo}
    />
  )
}
