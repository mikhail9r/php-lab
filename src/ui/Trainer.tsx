import { nextUnfinished } from '../progress/next.ts'
import { LessonRail } from './LessonRail.tsx'
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { edition } from '@edition'
import type { Lesson, Value } from '../course/types.ts'
import { empty, editorSizes, type Progress } from '../progress/store.ts'
import { Runtime, type RuntimeStatus } from '../runtime/client.ts'
import type { Execution } from '../runtime/protocol.ts'
import { check, type TestResult } from '../checker/checker.ts'
import { Icon } from './Icons.tsx'
import { LessonPanel } from './LessonPanel.tsx'
import { Output, TestReport } from './Console.tsx'
import { display } from './Visual.tsx'
import { Modal } from './Modal.tsx'

const CodeEditor = lazy(()=>import('@editor'))

type Props = {
  lesson?: Lesson
  progress: Progress
  saveCode: (code:string)=>void
  onAttempt: (id:number,score:number,passed:boolean)=>void
  go: (route:string)=>void
  resize: (width:number,height:number)=>void
  setFontSize: (size:number)=>void
}
type Tab = 'console'|'tests'|'input'
type Mode = 'run'|'check'
const modifier = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl'

function parseValue(s:string): Value | undefined {
  try {return JSON.parse(s)} catch {return s || undefined}
}
const clamp = (n:number,min:number,max:number)=>Math.min(max,Math.max(min,n))

export function Trainer({lesson,progress,saveCode,onAttempt,go,resize,setFontSize}:Props) {
  const code = lesson ? progress.drafts[lesson.id] ?? lesson.starter : progress.sandbox
  const [status,setStatus] = useState<RuntimeStatus>('idle')
  const [version,setVersion] = useState('')
  const [busy,setBusy] = useState<Mode|null>(null)
  const [output,setOutput] = useState<Execution|null>(null)
  const [results,setResults] = useState<TestResult[]>([])
  const [tab,setTab] = useState<Tab>('console')
  const [sampleIndex,setSampleIndex] = useState(0)
  const [reset,setReset] = useState(false)
  const [focus,setFocus] = useState(false)
  const beforeFocus = useRef(false)
  const editorPane = useRef<HTMLDivElement>(null)
  function changeFocus() {
    if(!focus)beforeFocus.current=collapsed
    setCollapsed(focus?beforeFocus.current:true)
    setFocus(!focus)
    editorPane.current?.querySelector<HTMLElement>('.cm-content')?.focus()
  }
  const [caret,setCaret] = useState({line:1,column:1})
  const [list,setList] = useState(false)
  const [mobileCode,setMobileCode] = useState(!lesson)
  const [input,setInput] = useState('null')
  const [inputError,setInputError] = useState('')
  const [collapsed,setCollapsed] = useState(false)
  useEffect(()=>{
    const mobile=matchMedia('(max-width:760px)')
    const exit=()=>{
      if(mobile.matches&&focus){
        setFocus(false)
        setMobileCode(true)
        setCollapsed(beforeFocus.current)
      }
    }
    mobile.addEventListener('change',exit)
    return ()=>mobile.removeEventListener('change',exit)
  },[focus])
  const [revision,setRevision] = useState(0)
  const cancel = useRef(false)
  const runtime = useRef<Runtime|null>(null)
  const inFlight = useRef(false)
  const mounted = useRef(true)
  const latest = useRef(code)
  latest.current = code
  useEffect(()=>{
    mounted.current=true
    const r = new Runtime((s,v)=>{if(mounted.current){setStatus(s);setVersion(v)}})
    runtime.current=r
    return ()=>{mounted.current=false;cancel.current=true;r.dispose();runtime.current=null}
  },[])

  const sample = lesson?.cases[sampleIndex]
  const next = lesson && nextUnfinished(edition.lessons, progress, lesson.id)
  const passed = results.filter(r=>r.passed).length
  const finished = !!lesson && results.length===lesson.cases.length && !busy &&
    !results.some(r=>r.result.interrupted || r.result.unavailable)
  const clear = () => {setOutput(null);setResults([]);setInputError('');setRevision(n=>n+1)}
  const stop = () => {cancel.current=true;runtime.current?.stop()}

  async function execute(mode:Mode) {
    const worker=runtime.current
    if(inFlight.current || !worker || (mode==='check'&&!lesson))return
    setMobileCode(true)
    setCollapsed(false)
    let data=sample?.input ?? null
    if(!lesson) {
      try {data=JSON.parse(input)}
      catch {setInputError('Проверьте синтаксис JSON во входных данных.');setTab('input');return}
    }
    clear()
    inFlight.current=true
    cancel.current=false
    setBusy(mode)
    setTab(mode==='run'?'console':'tests')
    try {
      if(mode==='check' && lesson) {
        const res = await check(lesson,code,req=>worker.run(req),
          r=>{if(mounted.current && latest.current===code)setResults(r)},()=>cancel.current)
        if(mounted.current && latest.current===code && !cancel.current && res.length===lesson.cases.length &&
          !res.some(r=>r.result.unavailable || r.result.interrupted)) {
          const score = Math.round(res.filter(r=>r.passed).length/res.length*100)
          onAttempt(lesson.id,score,score===100)
        }
      } else {
        const run=await worker.run({code,input:data,invoke:sample?.invoke??lesson?.invoke})
        if(mounted.current && latest.current===code)setOutput(run)
      }
    } finally {inFlight.current=false;if(mounted.current)setBusy(null)}
  }
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(document.querySelector('dialog[open]'))return
      if(e.key==='Escape' && busy){e.preventDefault();stop()}
      else if(e.key==='Escape' && focus) changeFocus()
      if((e.ctrlKey||e.metaKey) && e.key==='Enter'){
        e.preventDefault()
        e.stopPropagation()
        if(!e.repeat)void execute(e.shiftKey && lesson?'check':'run')
      }
    }
    window.addEventListener('keydown',key,true)
    return ()=>window.removeEventListener('keydown',key,true)
  })
  function change(value:string){
    if(value===code)return
    if(inFlight.current)stop()
    if(output||results.length)clear()
    saveCode(value)
  }
  function changeInput(value:string){
    if(inFlight.current)stop()
    if(output || results.length || inputError)clear()
    setInput(value)
  }
  function startDrag(e:PointerEvent<HTMLDivElement>,vertical:boolean) {
    if(!e.isPrimary || e.button !== 0)return
    const node=e.currentTarget
    const area=node.parentElement?.getBoundingClientRect()
    if(!area)return
    e.preventDefault()
    node.setPointerCapture(e.pointerId)
    const move=(event:globalThis.PointerEvent)=>{
      if(vertical)resize(clamp((event.clientX-area.left)/area.width*100,28,65),progress.height)
      else resize(progress.width,clamp(area.bottom-event.clientY,140,480))
    }
    const end=()=>{
      node.removeEventListener('pointermove',move)
      node.removeEventListener('lostpointercapture',end)
    }
    node.addEventListener('pointermove',move)
    node.addEventListener('lostpointercapture',end)
  }
  function divider(vertical:boolean) {
    return <div role="separator" aria-label={vertical?'Ширина панели условия':'Высота консоли'}
      aria-orientation={vertical?'vertical':'horizontal'} aria-valuenow={Math.round(vertical?progress.width:progress.height)}
      aria-valuemin={vertical?28:140} aria-valuemax={vertical?65:480} tabIndex={0}
      className={'splitter '+(vertical?'vertical':'horizontal')}
      onPointerDown={e=>startDrag(e,vertical)}
      onDoubleClick={()=>resize(vertical?empty().width:progress.width,vertical?progress.height:empty().height)}
      onKeyDown={e=>{
        if(vertical && ['ArrowLeft','ArrowRight'].includes(e.key)) {
          e.preventDefault();resize(clamp(progress.width+(e.key==='ArrowRight'?2:-2),28,65),progress.height)
        } else if(!vertical && ['ArrowUp','ArrowDown'].includes(e.key)){
          e.preventDefault();resize(progress.width,clamp(progress.height+(e.key==='ArrowUp'?20:-20),140,480))
        }
      }}/>
  }
  const loading = status==='loading'?'Загрузка PHP…':status==='running'?'Выполнение…':''
  const showTab = (name:Tab) => {setTab(name);setCollapsed(false)}
  const settings = {'--left-width':progress.width+'%','--console-height':progress.height+'px'} as CSSProperties
  const value = output && !output.exitCode && !output.stderr ? lesson?.mode==='json' ? parseValue(output.stdout) : output.stdout : results.find(r=>r.test===sample)?.actual
  return <div className={'trainer'+(!lesson?' scratch':'')+(focus?' focus-mode':'')+(mobileCode?' mobile-editor':'')}>
    <nav className="mobile-tabs" aria-label="Область тренажёра">
      <button aria-pressed={!mobileCode&&!list} onClick={()=>{setList(false);setMobileCode(false)}}><Icon name="book" size={16}/>{lesson?'Условие':'Параметры'}</button>
      {lesson&&<button aria-pressed={!mobileCode&&list} onClick={()=>{setList(true);setMobileCode(false)}}><Icon name="list" size={16}/>Задания</button>}
      <button aria-pressed={mobileCode} onClick={()=>setMobileCode(true)}><Icon name="code" size={17}/>Редактор</button>
    </nav>
    {lesson&&<LessonRail lesson={lesson} progress={progress} go={go}/>}
    <div className="workspace" style={settings}>
      <LessonPanel list={list} setList={setList} lesson={lesson} progress={progress} sample={sample} select={i=>{clear();setSampleIndex(i)}} result={value}
        input={input} setInput={changeInput} inputError={inputError} busy={!!busy} finished={finished} go={go} showCode={()=>setMobileCode(true)}/>
      {divider(true)}
      <section className={'ide'+(collapsed?' collapsed':'')} aria-label="Редактор и консоль">
        <div className="source-pane">
          <div className="file-bar">
            <div className="file-label"><Icon name="file" size={16}/>{!lesson?'sandbox.php':'solution.php'}</div>
          <div className="editor-actions">
            {busy ? <button className="primary danger" onClick={stop}><Icon name="stop" size={15}/>Остановить <kbd>Esc</kbd></button> :
              <>
                <button className={lesson?'secondary':'primary'} onClick={()=>void execute('run')} title={modifier+' + Enter'}>
                  <Icon name="play" size={16}/>Запустить <kbd aria-hidden="true">{modifier} ↵</kbd>
                </button>
                {lesson && <button className="primary" onClick={()=>void execute('check')} title={modifier+' + Shift + Enter'}>
                  <Icon name="tests" size={18}/>Проверить <kbd aria-hidden="true">{modifier} ⇧ ↵</kbd>
                </button>}
              </>}
          </div>
          </div>
          <div className="editor-tools">
            <div className="editor-note" title="Позиция курсора">
              <Icon name="code" size={16}/>Стр. {caret.line}, ст. {caret.column}
            </div>
            <span className="engine" title="Локальный интерпретатор PHP"><i className={status}/>
              {status==='error'?'Ошибка среды':loading || 'PHP '+(version || '8.4')}
            </span>
            <label className="font-setting" title="Размер шрифта в редакторе">
              <span aria-hidden="true">Aa</span><Icon name="down" size={13}/>
              <select aria-label="Размер шрифта в редакторе" value={progress.fontSize} onChange={e=>setFontSize(Number(e.target.value))}>
                {editorSizes.map(size=><option key={size} value={size}>{size} px</option>)}
              </select>
            </label>
            <button className="icon-btn" onClick={()=>setReset(true)} disabled={!!busy} aria-label="Сбросить код" title="Сбросить код"><Icon name="reset" size={17}/></button>
            <button className="icon-btn focus-toggle" onClick={changeFocus} aria-pressed={focus}
              aria-label={focus?'Выйти из фокуса (Esc)':'Фокус на коде'} title={focus?'Выйти из фокуса (Esc)':'Фокус на коде'}>
              <Icon name={focus?'minimize':'maximize'} size={17}/>
            </button>
          </div>
          <div className="editor-wrap" ref={editorPane}>
            <Suspense fallback={<div className="editor-skeleton" role="status"><span className="sr">Загрузка редактора…</span><i/><i/><i/><i/></div>}>
              <CodeEditor value={code} onChange={change} theme={progress.theme} label="Редактор PHP"
                fontSize={progress.fontSize} onCursor={(line,column)=>setCaret({line,column})}/>
            </Suspense>
          </div>

        </div>
        {divider(false)}
        <div className="console-pane">
          <div className="console-tabs">
            <div className="panel-tabs">
              <button aria-pressed={tab==='console'} onClick={()=>showTab('console')}><Icon name="terminal" size={16}/>Консоль</button>
              {lesson && <button aria-pressed={tab==='tests'} onClick={()=>showTab('tests')}><Icon name="tests" size={16}/>
                Тесты{results.length>0 && <span>{passed}/{lesson.cases.length}</span>}
              </button>}
              <button aria-pressed={tab==='input'} onClick={()=>showTab('input')}><Icon name="layers" size={15}/>Вход</button>
            </div>
            <button className="icon-btn" disabled={!!busy || (!results.length && !output)} title="Очистить консоль" aria-label="Очистить консоль" onClick={clear}><Icon name="trash" size={16}/></button>
            <button className="icon-btn" onClick={()=>setCollapsed(!collapsed)} aria-label={collapsed?'Развернуть консоль':'Свернуть консоль'} aria-expanded={!collapsed}>
              <Icon name={collapsed?'up':'down'} size={17}/>
            </button>
          </div>
          {!collapsed && <div className="console-content" key={tab==='input'?tab:tab+revision} aria-live="polite">
            {tab==='input' ? lesson ? <pre>{display(sample?.input)}</pre> : <div className="console-input">
              <label htmlFor="console-in">Вход для $input (JSON)</label>
              <textarea id="console-in" spellCheck={false} aria-invalid={!!inputError} className="input-editor" value={input} onChange={e=>changeInput(e.target.value)}/>
              {inputError && <p className="error-text">{inputError}</p>}
            </div> : tab==='tests' && lesson ?
              <TestReport lesson={lesson} results={results} busy={busy==='check'} finished={finished} next={next} go={go}/> :
              <Output output={output} loading={busy==='run'?loading:''} shortcut={modifier}/>}
          </div>}
        </div>
      </section>
    </div>
    {reset && <Modal title="Сбросить код?" onClose={()=>setReset(false)}>
      <p>Начальный код заменит ваш черновик. Результаты завершённых заданий сохранятся.</p>
      <div className="dialog-actions">
        <button className="secondary" onClick={()=>setReset(false)}>Отмена</button>
        <button className="primary danger" onClick={()=>{saveCode(lesson?.starter??empty().sandbox);clear();setReset(false)}}>Сбросить</button>
      </div>
    </Modal>}
  </div>
}
