import { TOPICS } from './topics'
import type { DatasetId, Exercise, Level } from './types'

/**
 * Write SQL: every exercise as a "write the query" task, by topic, like an interview (an empty editor and a question).
 * The interview set: the query patterns that public interview-prep guides repeat most (counted over 8 guides on
 * 2026-11-29: docs/interview-patterns.md has the sources and the count), easy to hard, from verified exercises.
 */
export const INTERVIEW_IDS = [
  'northwind-014', // rows with no match: anti-join (4 of 8 guides)
  'northwind-015', // self-join: employee and manager (6)
  'sakila-017', // duplicates: find them (7)
  'northwind-019', // groups that meet a condition: HAVING (3)
  'northwind-155', // the second highest (5)
  'chinook-027', // conditional aggregation: a pivot (5)
  'northwind-022', // top N per group (7)
  'employees-017', // top N per group, by department (7)
  'sakila-049', // the latest row per group (4)
  'northwind-024', // running total (7)
  'northwind-133', // compare with the previous period: LAG (6)
  'northwind-157', // moving average (4)
  'northwind-025', // percentages and ratios (3)
  'delivery-116', // retention: did the cohort come back (3)
  'delivery-130', // a date window: an order in the first 7 days (3)
  'delivery-129', // a funnel, step by step (3)
  'sakila-028', // gaps and islands (8)
  'northwind-029', // gaps and islands, per customer (8)
  'northwind-026', // recursive hierarchy (3)
  'northwind-139', // duplicates: delete them, keep one (7)
] as const

export const INTERVIEW = 'interview'
export const SESSION_SIZE = 5

// Within a topic: easier levels first, the familiar databases first, then the exercise number.
const DATASET_ORDER: DatasetId[] = ['northwind', 'chinook', 'sakila', 'employees', 'adventureworks', 'airlines', 'lahman', 'delivery']
const number = (id: string) => Number(id.split('-')[1])

/** The exercises of a set (a topic id, or INTERVIEW), in the order they are played. */
export function setExercises(all: Exercise[], set: string): Exercise[] {
  if (set === INTERVIEW) return INTERVIEW_IDS.map((id) => all.find((e) => e.id === id)).filter((e): e is Exercise => !!e)
  return all
    .filter((e) => e.topics.includes(set))
    .sort((a, b) => a.level - b.level || DATASET_ORDER.indexOf(a.dataset) - DATASET_ORDER.indexOf(b.dataset) || number(a.id) - number(b.id))
}

export function setName(set: string): string {
  return set === INTERVIEW ? 'Interview patterns' : (TOPICS.find((t) => t.id === set)?.name ?? set)
}

export function setLevel(set: string): Level | null {
  return TOPICS.find((t) => t.id === set)?.level ?? null
}
