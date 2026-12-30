import { edition } from '@edition'
import { modules, type Lesson } from '../course/types.ts'
import type { Progress } from '../progress/store.ts'

export const pad = (n: number) => String(n).padStart(2, '0')
export const number = (lesson: Lesson) => pad(edition.lessons.indexOf(lesson) + 1)
export const sectionList = modules.map((m, id) => ({
  ...m, id, lessons: edition.lessons.filter(l => l.module === id)
})).filter(m => m.lessons.length > 0)

export function lessonState(p: Progress, item: Lesson) {
  if (p.attempts[item.id]?.passed) return 'done'
  if (p.attempts[item.id] || p.drafts[item.id] !== undefined || p.last === item.id) return 'started'
  return 'new'
}
export const completedCount = (p: Progress, list = edition.lessons) =>
  list.filter(l => p.attempts[l.id]?.passed).length

export function resumePoint(p: Progress) {
  const last = edition.lessons.find(l => l.id === p.last)
  if (last && !p.attempts[last.id]?.passed) return last
  const unfinished = (l: Lesson) => !p.attempts[l.id]?.passed
  return edition.lessons.find(l => l.id > (p.last || 0) && unfinished(l))
    ?? edition.lessons.find(unfinished) ?? edition.lessons[0]
}

export function plural(n: number, names: [string, string, string]) {
  const d = n % 10
  return n + ' ' + names[n % 100 >= 11 && n % 100 <= 14 ? 2 : d === 1 ? 0 : d >= 2 && d <= 4 ? 1 : 2]
}
export const testsCount = (n: number) => plural(n, ['тест', 'теста', 'тестов'])
export const lessonCount = (n: number) => plural(n, ['задание', 'задания', 'заданий'])
