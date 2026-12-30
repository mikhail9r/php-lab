import { useState } from 'react'
import { modules, type Lesson, type TestCase, type Value } from '../course/types.ts'
import type { Progress } from '../progress/store.ts'
import { number, sectionList, testsCount } from './courseMap.ts'
import { Icon } from './Icons.tsx'
import { Visual, display } from './Visual.tsx'

function Text({children}: {children:string}) {
  const tokens=children.split(/(<\?php|\$\w+|\b[a-zA-Z_]\w*\(\)|\b(?:echo|true|false|null|return|match|foreach|int|array|float|string|bool|class|const|switch|break|isset|public|private|json_encode|function|extends|implements|throw|catch|new)\b)/g)
  return <p>{tokens.map((s,i)=>i%2?<code key={i}>{s}</code>:s)}</p>
}

type Props = {
  list: boolean
  setList: (value:boolean)=>void
  lesson?: Lesson
  progress: Progress
  sample?: TestCase
  select: (i:number)=>void
  result?: Value
  input: string
  setInput: (s:string)=>void
  inputError: string
  busy: boolean
  finished: boolean
  go: (path:string)=>void
  showCode: ()=>void
}

export function LessonPanel({list,setList,lesson,progress,sample,select,result,input,setInput,inputError,busy,finished,go,showCode}:Props) {
  const [hint,setHint] = useState(0)
  const [showHints,setShowHints] = useState(false)
  const completed = !!lesson && progress.attempts[lesson.id]?.passed
  const index = sample && lesson ? lesson.cases.indexOf(sample) : 0
  return <aside className="lesson-panel">
    <div className="panel-tabs">
      {lesson ? <>
        <button aria-pressed={!list} onClick={()=>setList(false)}><Icon name="book" size={16}/>Условие</button>
        <button aria-pressed={list} onClick={()=>setList(true)}><Icon name="list" size={17}/>Список заданий</button>
      </> : <strong><Icon name="squareTerminal" size={17}/>Среда выполнения</strong>}
    </div>
    <div className="lesson-scroll" key={String(list)}>
      {list ? <nav className="lesson-directory" aria-label="Все задания курса">{sectionList.map(m=>
        <section key={m.id}><h3><Icon name={m.icon} size={16}/>{m.title}</h3>
          {m.lessons.map(l=><button key={l.id} aria-current={l===lesson?'page':undefined} onClick={()=>{setList(false);go('lesson/'+l.id)}}>
            <span>{number(l)}</span>{l.title}
            {progress.attempts[l.id]?.passed && <Icon name="success" size={16}/>}
          </button>)}
        </section>)}</nav> :
      lesson && sample ? <article className="instructions">
        <div className="kicker"><span>{'Задание '+number(lesson)}</span>
          <Icon name="flask" size={15}/>{testsCount(lesson.cases.length)}</div>
        <h1>{lesson.title}</h1>
        <section className="task" aria-label="Условие задачи">
          <Text>{lesson.task}</Text>
        </section>
        <section>
          <div className="example-header">
            <h3><Icon name="layers" size={17}/>Пример</h3>
            <label className="sample-picker">
              <select aria-label="Набор данных для запуска" value={index} disabled={busy} onChange={e=>select(Number(e.target.value))}>
                {lesson.cases.map((c,i)=><option value={i} key={i}>{i+1}. {c.name}</option>)}
              </select><Icon name="down" size={14}/>
            </label>
          </div>
          <div className="example">
            <div><small>Вход <code>$input</code></small><pre>{display(sample.input)}</pre></div>
            <div><small>Ожидаемый результат{sample.status && ' (HTTP '+sample.status+')'}</small>
              <pre>{lesson.mode==='text'?String(sample.expected)||'Пустая строка':display(sample.expected)}</pre></div>
          </div>
        </section>
        <details className="theory" open>
          <summary>Теория<Icon name="down" size={16}/></summary>
          <Text>{lesson.theory}</Text>
        </details>
          <Visual key={index} lesson={lesson} input={sample.input} actual={result}/>
          <section className="hints">
            <button aria-expanded={showHints} onClick={()=>{setHint(h=>Math.max(1,h));setShowHints(!showHints)}}>
              <Icon name="bulb" size={18}/>{showHints?'Скрыть подсказки':hint?'Подсказки':'Показать подсказку'}
              <span>{hint}/{lesson.hints.length}</span><Icon name={showHints?'up':'down'} size={16}/>
            </button>
            {showHints && <div>
              {lesson.hints.slice(0,hint).map((text,i)=><div className="hint" key={i}><span>{i+1}</span><Text>{text}</Text></div>)}
              {hint<lesson.hints.length && <button className="quiet-button" onClick={()=>setHint(h=>h+1)}>Следующая подсказка <Icon name="arrow" size={15}/></button>}
            </div>}
          </section>
          {finished && <section className="explanation">
            <h3>Разбор результата</h3><Text>{lesson.explanation}</Text>
            <h4>Типичная ошибка</h4><Text>{lesson.pitfalls}</Text>
          </section>}
      </article> : <article className="instructions">
        <h1>Песочница</h1>
        <p>Здесь можно запускать собственные программы без оценки.</p>
        <section><h3><label htmlFor="sandbox-in">Входные данные</label></h3>
          <p>Передайте JSON в <code>$input</code>.</p>
          <textarea id="sandbox-in" className="input-editor" spellCheck={false} aria-label="JSON вход" aria-invalid={!!inputError} value={input} onChange={e=>setInput(e.target.value)}/>
          {inputError && <p className="error-text">{inputError}</p>}
        </section>
        <section className="limits"><h3><Icon name="shield" size={17}/>Изолированная среда</h3>
          <p>Каждый запуск создаёт новую виртуальную среду без доступа к сети и файлам устройства.</p>
          <dl><dt>Время</dt><dd>3 с</dd><dt>Память PHP</dt><dd>64 МиБ</dd><dt>Вывод</dt><dd>64 КиБ</dd></dl>
        </section>
      </article>}
    </div>
    <div className="lesson-foot">
      <span className={completed?'pass':''}>
        <Icon name={completed?'success':lesson?'dot':'shield'} size={16}/>
        {lesson ? completed?'Задание пройдено':'Задание в работе':'Локальное выполнение'}
      </span>
        {lesson && <span><Icon name="bar" size={14}/>{modules[lesson.module].level}</span>}
      <button className="primary" onClick={showCode}>К редактору <Icon name="arrow" size={16}/></button>
    </div>
  </aside>
}
