import { useEffect, useRef, useState, type KeyboardEvent as KeyInput } from 'react'
import { edition } from '@edition'
import type { Lesson } from '../course/types.ts'
import type { Progress } from '../progress/store.ts'
import { completedCount, lessonCount, lessonState, number, pad, plural, resumePoint, sectionList, testsCount } from './courseMap.ts'
import { Icon } from './Icons.tsx'
import { ModuleMark } from './ModuleMark.tsx'
import { Diagram } from './Diagram.tsx'

interface Props {
  progress: Progress
  go: (path: string) => void
}

const total = edition.lessons.length
const filters = { all: 'Все статусы', new: 'Не начаты', started: 'В работе', done: 'Пройдены' }
type Filter = keyof typeof filters
const normalize = (s: string) => s.trim().toLowerCase().replaceAll('ё', 'е')
const statuses = {done:'Пройдено',started:'В работе',new:'Не начато'}

function Overview({ progress, go }: Props) {
  const done = completedCount(progress)
  const current = resumePoint(progress)
  const complete = done === total
  const section = sectionList.find(m=>m.id===current.module)!
  const percent = Math.round(done/total*100)
  const modules = sectionList.filter(m=>completedCount(progress,m.lessons)===m.lessons.length).length
  return <div className="overview">
    <section className="resume">
      <div className="context-line">{complete ? 'PHP Lab '+edition.name : <>
        <ModuleMark name={section.icon} size={19}/>{section.title}<span>/</span>Задание {number(current)}</>}</div>
      <h1>{complete?'Курс завершён':current.title}</h1>
      <p>{complete?'Все задания пройдены. В результатах можно посмотреть свои оценки и выбрать тему для повторения.':current.task}</p>
      <button className="primary cta" onClick={()=>go(complete?'completed':'lesson/'+current.id)}>
        {complete?'Итоги курса':progress.last || done?'Продолжить':'Начать обучение'}<Icon name="arrow" size={18}/>
      </button>
    </section>
    <Diagram module={complete?6:current.module}/>
    <aside className="snapshot">
      <button className="stats-link" onClick={()=>go('completed')}>Прогресс курса<Icon name="external" size={17}/></button>
      <div className="stats-value"><strong>{percent}%</strong><span>{done} из {total} заданий</span></div>
      <div className="lesson-scale" role="progressbar" aria-label="Прогресс курса" aria-valuenow={percent} aria-valuetext={done+' из '+total}>
        {edition.lessons.map(l=><i key={l.id} className={lessonState(progress,l)} title={number(l)+'. '+l.title+', '+statuses[lessonState(progress,l)]}/>)}
      </div>
      <span className="module-total">Освоено модулей <b>{modules} / {sectionList.length}</b></span>
    </aside>
  </div>
}

function LessonRow({item,progress,go,next}:Props & {item:Lesson;next:boolean}) {
  const state=lessonState(progress,item)
  return <button className={'lesson-row '+state} onClick={()=>go('lesson/'+item.id)} aria-current={next?'step':undefined}>
    <span className="row-index">{number(item)}</span>
    <span className="row-title">{item.title}</span>
    <span className="test-count">{testsCount(item.cases.length)}</span>
    <span className="row-state" title={statuses[state]}>
      <span className="sr">{statuses[state]}</span>
      <Icon name={state==='done'?'check':next?'arrow':state==='started'?'dot':'chevron'} size={16}/>
    </span>
  </button>
}

export function Dashboard({ progress, go, reset, map }: Props & {reset: () => void;map:boolean}) {
  const next=resumePoint(progress)
  const [opened,setOpened]=useState<number[]>(map?[next.module]:[])
  const [query,setQuery]=useState('')
  const [filter,setFilter]=useState<Filter>('all')
  const search=useRef<HTMLInputElement>(null)
  const needle=normalize(query)
  const filtering=needle.length>0 || filter!=='all'
  const clear=()=>{setQuery('');setFilter('all')}
  const entries=sectionList.map((m,i)=>({m,i,items:m.lessons.filter(item=>
    (filter==='all'||lessonState(progress,item)===filter) &&
    (!needle||normalize([number(item),item.title,m.title,item.task,item.theory].join(' ')).includes(needle))
  )})).filter(row=>row.items.length)
  function navigate(event:KeyInput<HTMLButtonElement>,i:number) {
    const target={ArrowRight:i+1,ArrowLeft:i-1,ArrowDown:i+1,ArrowUp:i-1,Home:0,End:entries.length-1}[event.key]
    if(target===undefined)return
    event.preventDefault()
    const position=Math.max(0,Math.min(entries.length-1,target))
    event.currentTarget.closest('.route-list')?.querySelectorAll<HTMLButtonElement>('.module-stop')[position]?.focus()
  }
  useEffect(()=>{
    const key=(event:KeyboardEvent)=>{
      if(event.code!=='Slash'||event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]'))return
      if(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement)return
      event.preventDefault()
      search.current?.focus({preventScroll:true})
      search.current?.scrollIntoView({block:'center'})
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[])
  const Heading=map?'h1':'h2'
  return <div className={'page catalog'+(map?' map-view':'')}>
    {!map && <Overview progress={progress} go={go}/>}
    <section aria-label="Модули курса">
      <div className="route-heading">
        <div>
          <Heading>{map?'Карта курса':'Маршрут обучения'}</Heading>
          {map && <p>Программирование на PHP: {plural(sectionList.length,['модуль','модуля','модулей'])}, {lessonCount(total)}</p>}
        </div>
        <div className="map-tools">
          <label className="search-field">
            <Icon name="search" size={16}/>
            <input ref={search} value={query} aria-label="Найти задание" type="search" placeholder="Поиск по курсу"
              onKeyDown={e=>{if(e.key==='Escape'){setQuery('');search.current?.blur()}}} onChange={e=>setQuery(e.target.value)}/>
            {!query && <kbd>/</kbd>}
          </label>
          <label className={'status-select'+(filter!=='all'?' active':'')}>
            <Icon name="sliders" size={15}/><span>{filters[filter]}</span><Icon name="down" size={14}/>
            <select aria-label="Статус задания" value={filter} onChange={e=>setFilter(e.target.value as Filter)}>
              {Object.entries(filters).map(([v,label])=><option value={v} key={v}>{label}</option>)}
            </select>
          </label>
          {map&&!filtering&&<button className="secondary fold" onClick={()=>setOpened(opened.length===sectionList.length?[]:sectionList.map(m=>m.id))}>
            <Icon name={opened.length===sectionList.length?'up':'down'} size={15}/>{opened.length===sectionList.length?'Свернуть все':'Раскрыть все'}
          </button>}
        </div>
      </div>
      {filtering && <div className="matches"><span role="status">{lessonCount(entries.reduce((sum,e)=>sum+e.items.length,0))}</span>
        <button className="quiet-button" onClick={clear}><Icon name="close" size={14}/>Сбросить</button></div>}
      <ol className="route-list">
        {entries.map(({m,i,items},pos)=>{
          const done=completedCount(progress,m.lessons)
          const passed=done===m.lessons.length
          const active=m.id===next.module&&!passed
          const open=filtering || opened.includes(m.id)
          const state=passed?'Пройден':m.lessons.some(l=>lessonState(progress,l)!=='new')?'В работе':active?'Далее':'Не начат'
          return <li key={m.id} className={(passed?'passed ':active?'current ':'')+(open?'expanded':'')}>
            <h3>
              <button className="module-stop" aria-expanded={open} aria-disabled={filtering} aria-controls={'tasks-'+i}
                aria-label={'Модуль '+pad(i+1)+'. '+m.title+'. '+state+'. Пройдено '+done+' из '+m.lessons.length}
                onClick={()=>{if(!filtering)setOpened(ids=>open?ids.filter(id=>id!==m.id):map?[...ids,m.id]:[m.id])}}
                onKeyDown={e=>navigate(e,pos)}>
                <span className="station">{passed?<Icon name="check" size={16}/>:pad(i+1)}</span>
                <span className="mod-title">{m.title}</span>
                <span className="mod-caption">{m.caption}</span>
                <span className="mod-level">{m.level}</span>
                <span className="mod-status">{state!=='Не начат' && state}</span>
                <span className="mod-count">{done}<span> / {m.lessons.length}</span></span>
                <Icon className="fold-mark" name="down" size={17}/>
              </button>
            </h3>
            <div id={'tasks-'+i} hidden={!open} className="track-lessons">
              {open&&items.map(item=><LessonRow key={item.id} item={item} progress={progress} go={go} next={next.id===item.id&&!passed}/>)}
            </div>
          </li>
        })}
      </ol>
      {!entries.length&&<div className="no-match"><strong>Заданий не найдено</strong><span>Измените запрос или выберите другой статус.</span></div>}
    </section>
    <footer className="course-footer">
      <span>Прогресс сохраняется на этом устройстве</span>
      <button onClick={reset}>Сбросить прогресс</button>
    </footer>
  </div>
}
