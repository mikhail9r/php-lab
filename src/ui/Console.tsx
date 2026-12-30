import type { TestResult } from '../checker/checker.ts'
import type { Lesson } from '../course/types.ts'
import type { Execution } from '../runtime/protocol.ts'
import { Icon } from './Icons.tsx'
import { display } from './Visual.tsx'

export function Output({output,loading,shortcut}: {output:Execution|null;loading:string;shortcut:string}) {
  if(!output) return <div className="console-empty">
    {loading?<><span className="spinner"/>{loading}</>:<>
      <Icon name="terminal" size={18}/><span>Запустите код, чтобы увидеть результат</span>
      <kbd>{shortcut} ↵</kbd>
    </>}
  </div>
  const error = !!(output.exitCode || output.stderr)
  return <>
    <div className={'console-status '+(error?'error-text':'pass')}>
      <Icon name={error?'warning':'success'} size={16}/>
      <strong>{error?'Ошибка выполнения':'Выполнение завершено'}</strong>
      {!output.interrupted && !output.unavailable && <small>{output.status && 'HTTP '+output.status+', '}{output.duration} мс</small>}
    </div>
    {output.stdout && <pre className={error && !output.stderr ? "stderr" : "stdout"}>{output.stdout}</pre>}
    {output.stderr && <pre className="stderr">{output.stderr}</pre>}
    {!output.stdout&&!output.stderr && <p className="muted text-small">Код не вывел текст.</p>}
  </>
}

type TestProps = {
  lesson: Lesson
  results: TestResult[]
  busy: boolean
  finished: boolean
  next?: Lesson
  go: (target:string)=>void
}
export function TestReport({lesson,results,busy,finished,next,go}:TestProps) {
  const passed = results.filter(r=>r.passed).length
  const count = lesson.cases.length
  const success = passed===count && finished
  const stopped = results.find(r=>r.result.interrupted || r.result.unavailable)
  const renderValue = (value:unknown) => {
    if(value==='') return 'Пустая строка'
    return lesson.mode==='json' ? display(value) : String(value)
  }
  const firstFailure = results.findIndex(r=>!r.passed)
  if(!results.length && !busy) return <div className="console-empty">
    <Icon name="tests" size={18}/><span>Нажмите «Проверить», чтобы запустить все тесты</span>
  </div>
  return <>
    <div className={'test-summary'+(success?' success':'')}>
      {busy?<span className="spinner"/>:<Icon name={success?'success':'warning'} size={17}/>}
      <strong>{busy?'Проверка '+Math.min(results.length+1,count)+' из '+count:passed+' из '+count+' тестов пройдено'}</strong>
      {finished && <span className={success?'pass':''}>
        {success?'Задание выполнено':'Попробуйте ещё раз'}
      </span>}
      {success && <button className="quiet-button" onClick={()=>go(next?'lesson/'+next.id:'completed')}>
        {next?'Далее':'Результаты курса'} <Icon name="arrow" size={15}/>
      </button>}
    </div>
    {stopped && <pre className="stderr">{stopped.result.stderr}</pre>}
    {results.map((r,i)=><details key={i} className={'test-result '+(r.passed?'ok':'fail')} open={!stopped && i===firstFailure}>
      <summary><Icon name={r.passed?'success':'warning'} size={16}/>{r.test.name}
        <small>{r.passed?'Пройден':'Ошибка'}</small><Icon name="down" size={15}/></summary>
      <div className="test-detail">
        <p>{r.message}</p>
        <div className="case-input"><span>Вход</span><pre>{display(r.test.input)}</pre></div>
        <div><span>Ожидалось</span><pre>{r.test.status && 'HTTP '+r.test.status+'\n'}{renderValue(r.test.expected)}</pre></div>
        <div><span>Получено</span><pre>{r.test.status && 'HTTP '+r.result.status+'\n'}{r.actual !== undefined ? renderValue(r.actual) : r.result.stdout || '(пусто)'}</pre></div>
      </div>
    </details>)}
    {lesson.cases.slice(results.length).map((sample,i)=><div className="pending-test" key={sample.name+i}>
      {busy&&i===0?<span className="spinner"/>:<Icon name="circle" size={15}/>}{sample.name}
      <small>{busy?i===0?'Выполняется':'В очереди':'Не запущен'}</small>
    </div>)}
  </>
}
