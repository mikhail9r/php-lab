import { test } from 'node:test'
import assert from 'node:assert/strict'
import { edition } from '../src/editions/web.ts'
import { modules } from '../src/course/types.ts'
import { check, evaluate, equal } from '../src/checker/checker.ts'
import { empty, save, load, record } from '../src/progress/store.ts'

const lessons = edition.lessons
const output = (stdout: string) => ({stdout, stderr: '', duration: 0, exitCode: 0})

test('Six modules, twenty unique lessons, 77 cases', () => {
  assert.equal(edition.id, 'web')
  assert.equal(lessons.length, 20)
  assert.equal(new Set(lessons.map(l => l.id)).size, 20)
  assert.equal(new Set(lessons.map(l => l.title)).size, 20)
  assert.deepEqual(modules.map((_, i) => lessons.filter(l => l.module === i).length), [4,4,4,3,2,3])
  assert.equal(lessons.flatMap(l => l.cases).length, 77)
})

for (const lesson of lessons) {
  test(lesson.title, () => {
    for (const text of [lesson.task, lesson.theory, lesson.explanation, lesson.pitfalls, ...lesson.hints])
      assert.ok(text.trim())
    assert.equal(lesson.hints.length, 3)
    assert.ok(lesson.starter.startsWith('<?php'))
    assert.ok(new Set(lesson.cases.map(t => JSON.stringify(t.input))).size >= 3)
    for (const t of lesson.cases) {
      const expected = lesson.mode === 'text' ? String(t.expected) : JSON.stringify(t.expected)
      const result = {...output(expected), status: t.status ?? 200}
      assert.equal(evaluate(lesson, t, result).passed, true)
      assert.equal(evaluate(lesson, t, {...result, stderr: 'Syntax error'}).passed, false)
      assert.equal(evaluate(lesson, t, {...result, stdout: expected+'!'}).passed, false)
    }
  })
}

test('JSON object key order is irrelevant, array order and types matter', () => {
  assert.ok(equal({name:'a',id:1}, {id:1,name:'a'}))
  assert.ok(!equal([1,2], [2,1]))
  assert.ok(!equal([1], ['1']))
})

test('Stop after the first interrupted run', async () => {
  const lesson = lessons[0]
  const results = await check(lesson, lesson.starter, async () =>
    ({...output(''), interrupted: true, exitCode: 1}))
  assert.equal(results.length, 1)
  assert.equal(results[0].passed, false)
})

test('Draft and best result persist across attempts', () => {
  const data = new Map<string,string>()
  const storage = {
    getItem: (key:string) => data.get(key) ?? null,
    setItem: (key:string, value:string) => data.set(key, value),
  }
  const p = empty()
  p.drafts[1] = 'draft'
  const updated = record(record(p,1,100,true),1,33,false)
  assert.ok(save(edition.id, updated, storage))
  const restored = load(edition.id, storage)
  assert.equal(restored.drafts[1], 'draft')
  assert.equal(restored.attempts[1].best, 100)
  assert.equal(restored.attempts[1].tries, 2)
  assert.ok(restored.attempts[1].passed)
})

test('Unavailable storage does not prevent starting a session', () => {
  const storage = {getItem(){throw Error('blocked')}, setItem(){throw Error('blocked')}}
  assert.deepEqual(load(edition.id, storage), empty())
  assert.equal(save(edition.id, empty(), storage), false)
})
