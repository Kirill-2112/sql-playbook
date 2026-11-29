import type { Lesson } from '../content/types'
import { inDialect } from '../progress/dialect'
import type { Dialect } from '../progress/store'

/**
 * A few lines of a real query from a lesson, in the learner's dialect: the faint code behind the lesson card on the
 * home screen. Taken from the first task that shows a whole query (a blank filled with its answer, a bug fixed).
 */
export function lessonSnippet(lesson: Lesson, dialect: Dialect, maxLines = 4): string[] {
  for (const original of lesson.tasks) {
    const { task } = inDialect(original, dialect)
    let code: string | null = null
    if (task.kind === 'predict' || task.kind === 'rows') code = task.code
    else if (task.kind === 'gap') code = task.code.replace('⟦?⟧', task.options[task.answer] ?? '')
    else if (task.kind === 'bug') code = task.lines.map((line, i) => (i === task.answer ? task.fixed : line)).join('\n')
    else if (task.kind === 'plan') code = task.query
    if (code) return code.split('\n').filter((line) => line.trim()).slice(0, maxLines)
  }
  return []
}
