import { useState } from 'react'
import type { Lesson, Value } from '../course/types.ts'
import { Icon } from './Icons.tsx'
import { plural } from './courseMap.ts'

export const display = (v:unknown) => JSON.stringify(v,null,2)
type Props = {lesson:Lesson;input:Value;actual?:Value}
const objectValue=(v:Value)=>v && typeof v==='object' && !Array.isArray(v)?v:{}

function ObjectMap({lesson,input,actual}:Props) {
  const declarations = [...lesson.starter.matchAll(/\b(class|interface)\s+(\w+)(?:\s+(extends|implements)\s+(\w+))?/g)]
  const types = declarations.map(([,kind,name,relation,parent])=>({kind,name,relation,parent}))
  const inheritance = types.some(t=>!!t.parent)
  const base = types.find(t=>!t.parent)
  const values = objectValue(input)
  const match = String(values.kind ?? values.type ?? '').toLowerCase()
  const relevant = match ? types.find(t=>t.name.toLowerCase().startsWith(match)) : undefined
  const [picked,setPicked] = useState(relevant ?? base)
  if(!picked)return null
  const methods=[...new Set([...lesson.task.matchAll(/\b(\w+)\(/g)].map(r=>r[1]+'()'))]
  const typeButton=(item:typeof picked)=>
    <button className={'class-node'+(picked.name===item.name?' active':'')} key={item.name} aria-pressed={picked.name===item.name} onClick={()=>setPicked(item)}>
      <small>{item.kind}</small><code>{item.name}</code>
    </button>
  return <section className="visual">
    <div className="visual-head"><Icon name="box" size={16}/><strong>Связи объектов</strong><span>{plural(types.length,['тип','типа','типов'])}</span></div>
    {inheritance && base ? <div className="family">
      {typeButton(base)}
      <span className="relation">{types.find(t=>t.parent)?.relation}</span>
      <div>{types.filter(t=>t.parent).map(typeButton)}</div>
    </div> : <div className="class-map">
      {types.map((t,i)=><div className="type-link" key={t.name}>
        {i>0 && <Icon name="arrow" size={16}/>}{typeButton(t)}
      </div>)}
    </div>}
    <div className="class-description">
      {picked.parent ? <code>{picked.name} {picked.relation} {picked.parent}</code> : inheritance ?
        <span>{picked.kind==='interface'?'Реализации':'Наследники'}: {types.filter(t=>t.parent===picked.name).map(t=>t.name).join(', ')}</span>
        : <code>{picked.name}: {methods.filter(m=>types.length===1||m!=='add()'||picked.name===types.at(-1)?.name).join(', ')}</code>}
      {relevant && <div>{values.kind?"kind":"type"} = {match} → <b>{relevant.name}</b></div>}
    </div>
    <div className="input-output"><div><small>Вход</small><code>{JSON.stringify(input)}</code></div>
      <Icon name="arrow"/><div><small>Результат PHP</small><code>{actual===undefined?'Ожидает запуска':JSON.stringify(actual)}</code></div>
    </div>
  </section>
}

function Loop({lesson,input}:Props) {
  const [step,setStep]=useState(0)
  const n=typeof input==='number'?Math.max(0,input):0
  const max=n
  const values=Array.from({length:max},(_,i)=>i+1)
  const sum=values.slice(0,step).reduce((a,b)=>a+b,0)
  return <section className="visual">
    <div className="visual-head"><Icon name="workflow" size={16}/><strong>Итерации цикла</strong><span>$input = {n}</span></div>
    <div className="iteration-track">
      {max?values.map((v,i)=><button key={i} aria-label={'Итерация '+(i+1)} aria-pressed={i<step} className={i<step?'visited':''} onClick={()=>setStep(i+1)}>{v}</button>):<span>Нет итераций</span>}
    </div>
    <div className="visual-foot">
      <div><small>Шаг {step}/{max}</small>
        <strong>{'$sum = '+sum}</strong></div>
      <button className="small-button" onClick={()=>setStep(0)} disabled={step===0} aria-label="Сбросить визуализацию"><Icon name="reset" size={14}/></button>
      <button className="small-button" onClick={()=>setStep(s=>s+1)} disabled={step>=max}>Шаг <Icon name="chevron" size={14}/></button>
    </div>
    <p className="text-small">Учебная модель для выбранного примера. Фактический вывод кода появится в консоли.</p>
  </section>
}

function ArrayView({input,actual}:Props) {
  const [step,setStep]=useState(0)
  const data=objectValue(input)
  const arr = Array.isArray(input) ? input : Array.isArray(data.items) ? data.items : data
  const entries = Object.entries(arr)
  const selected = entries[step]
  return <section className="visual">
    <div className="visual-head"><Icon name="layers" size={16}/><strong>Структура данных</strong>
      <span>{plural(entries.length,['элемент','элемента','элементов'])}</span>
    </div>
    <div className="data-grid">{entries.length?entries.map(([key,val],i)=>
      <button key={key} className="cell-button" onClick={()=>setStep(i)} aria-pressed={i===step}>
        <span className={'data-cell '+(i===step?'active':'')}><small>{key}</small><code>{JSON.stringify(val)}</code></span>
      </button>):<span className="muted text-small">Пустой массив []</span>}</div>
    {selected && <div className="visual-foot">
      <code>$input{arr===data.items && '["items"]'}[{Array.isArray(arr)?step:JSON.stringify(selected[0])}] = {JSON.stringify(selected[1])}</code>
      {entries.length>1 && <button className="small-button" onClick={()=>setStep(s=>(s+1)%entries.length)}>Следующий <Icon name="chevron" size={14}/></button>}
    </div>}
    {actual!==undefined && <div className="visual-result"><Icon name="arrow" size={14}/>Результат PHP <code>{JSON.stringify(actual)}</code></div>}
  </section>
}

function RequestView({input,actual}:Props) {
  const [step,setStep]=useState(0)
  const data=objectValue(input)
  const request = data.get || data.post || data.method
  const phases = request ? ['Запрос','PHP','Ответ'] : ['Данные','PHP','Ответ']
  return <section className="visual">
    <div className="visual-head"><Icon name="globe" size={16}/><strong>{request?'Учебный HTTP-запрос':'Обработка JSON'}</strong><span>Локально</span></div>
    <div className="http-flow">
      {phases.map((name,i)=><div key={name}>
        {i>0 && <Icon name="arrow" size={14}/>}
        <button aria-pressed={step===i} className={step===i?'active':''} onClick={()=>setStep(i)}>
          <Icon name={i===0?'globe':i===1?'code':'terminal'} size={17}/>{name}
        </button>
      </div>)}
    </div>
    <pre className="flow-details">{step===0?
      request?display({method:data.method??'GET',get:data.get??{},post:data.post??{}}):display(input)
      : step===1?request?display({$_GET:data.get??{},$_POST:data.post??{},$input:input}):'$input = '+display(input)
      : actual===undefined?'Запустите код, чтобы увидеть ответ.':display(actual)}</pre>
  </section>
}

export function Visual(props:Props) {
  switch(props.lesson.visual){
    case 'array': return <ArrayView {...props}/>
    case 'loop': return <Loop {...props}/>
    case 'class': return <ObjectMap {...props}/>
    case 'http': return <RequestView {...props}/>
    default: return null
  }
}
