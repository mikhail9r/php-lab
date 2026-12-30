import { useState, type CSSProperties } from 'react'
import { edition } from '@edition'
import type { Lesson } from '../course/types.ts'
import type { Progress } from '../progress/store.ts'
import { completedCount, lessonState, number, plural, resumePoint, sectionList } from './courseMap.ts'
import { Icon } from './Icons.tsx'
import { ModuleMark } from './ModuleMark.tsx'

const total = edition.lessons.length
const columns = Math.max(...sectionList.map(m=>m.lessons.length))
const states = {done:'Пройдено',started:'В работе',new:'Не начато'}

export function Results({progress, go}:{progress:Progress; go:(target:string)=>void}) {
  const count = completedCount(progress)
  const complete = total === count
  const next = resumePoint(progress)
  const finished = sectionList.filter(m=>completedCount(progress,m.lessons) === m.lessons.length)
  const checks = edition.lessons.reduce((sum,l)=>sum+(progress.attempts[l.id]?.tries || 0),0)
  const [detail,setDetail] = useState<Lesson | null>(null)
  const selected = detail ?? next
  const attempt = progress.attempts[selected.id]

  return <div className={complete?"page results graduate":"page results"}>
    <aside className="report">
      <section className="course-heading">
      <div className="result-lead">
        <div className="context-line"><Icon name={complete?'success':'chart'}/>PHP Lab {edition.name}</div>
        <h1>{complete?'Курс завершён':'Мои результаты'}</h1>
        <p>{complete?'Все задания пройдены. Выберите тему для повторения.':progress.last?'Следующее задание '+number(next)+': '+next.title:'Пройдите первое задание, чтобы увидеть свой прогресс.'}</p>
      </div>
      <button className="primary cta" onClick={()=>go(complete?'map':'lesson/'+next.id)}>
          {complete?'Карта курса':progress.last?'Продолжить':'Начать обучение'} <Icon name="arrow"/>
      </button>
    </section>
    <dl className="metrics">
        <div><dt>Прогресс</dt><dd>{Math.round(count/total * 100)}%</dd></div>
        <div><dt>Пройдено заданий</dt><dd>{count} <span>/ {total}</span></dd></div>
        <div><dt>Освоено модулей</dt><dd>{finished.length} <span>/ {sectionList.length}</span></dd></div>
        <div><dt>Всего проверок</dt><dd>{checks}</dd></div>
    </dl>
    </aside>
    <section className="topic-report">
    <div className="route-heading"><h2>{complete?'Освоенные темы':'Освоение тем'}</h2>
      {complete?<span className="mastered"><Icon name="success" size={16}/>Все модули пройдены</span>:<div className="legend"><span>Не начато</span><span className="started">В работе</span><span className="done">Пройдено</span></div>}
    </div>
    <div className="score-list" style={{'--columns':columns} as CSSProperties}>
      {sectionList.map(m=><div key={m.id} className="score-row">
        <strong><ModuleMark name={m.icon} size={20}/><span>{m.title}<small>{m.caption}</small></span></strong>
        <div className="cells">{m.lessons.map(l => {
          const status=lessonState(progress,l)
          const label=number(l)+'. '+l.title+', '+states[status]
          return <button key={l.id} onClick={()=>go('lesson/'+l.id)} aria-label={label}
            onPointerEnter={()=>setDetail(l)} onFocus={()=>setDetail(l)}
            className={status} aria-describedby={selected===l?'score-detail':undefined}>
            {number(l)}
            {status==='done' && <Icon name="check" size={14}/>}
            {status==='started' && <Icon name="dot" size={12}/>}
          </button>
        })}</div>
        <span className="score-number">{completedCount(progress,m.lessons)} / {m.lessons.length}</span>
      </div>)}
      <div id="score-detail" className="score-detail">
        <span><Icon name="file" size={17}/>{number(selected)}. {selected.title}</span>
        <small>{attempt ? 'Лучший результат '+attempt.best+'%, '+plural(attempt.tries,['проверка','проверки','проверок']) : states[lessonState(progress,selected)]}</small>
        <button className="quiet-button" onClick={()=>go('lesson/'+selected.id)}>Открыть <Icon name="arrow" size={16}/></button>
      </div>
    </div>
    </section>
  </div>
}
