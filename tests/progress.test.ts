import { test } from 'node:test'
import assert from 'node:assert/strict'
import { edition } from '../src/editions/web.ts'
import { nextUnfinished } from '../src/progress/next.ts'
import { empty, load, record } from '../src/progress/store.ts'

test('Next skips completed tasks and wraps at the end of the course', () => {
  const lessons = edition.lessons.slice(0, 3)
  const [a,b,c] = lessons
  const p = record(empty(), b.id, 100, true)
  assert.equal(nextUnfinished(lessons, p, a.id), c)
  assert.equal(nextUnfinished(lessons, p, c.id), a)
  assert.equal(nextUnfinished(lessons, record(p,a.id,100,true), c.id), undefined)
})

test('Salvage valid drafts if one item in local storage is corrupted', () => {
  const profile = {version:1, sandbox:42, drafts:{1:'text',2:{}}, attempts:{3:{passed:'yes'}}, last:'bad'}
  const p = load(edition.id,{getItem:()=>JSON.stringify(profile)})
  assert.deepEqual(p.drafts, {1:'text'})
  assert.deepEqual(p.attempts, {})
  assert.equal(p.sandbox, empty().sandbox)
  assert.equal(p.last, null)
})
