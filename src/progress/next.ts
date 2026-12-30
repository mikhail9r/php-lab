import type { Lesson } from '../course/types.ts'
import type { Progress } from './store.ts'

export function nextUnfinished(lessons: Lesson[], progress: Progress, id: number) {
  const index = lessons.findIndex(lesson => lesson.id === id)
  for (let offset = 1; offset < lessons.length; offset++) {
    const candidate = lessons[(index + offset) % lessons.length]
    if (!progress.attempts[candidate.id]?.passed) return candidate
  }
}
