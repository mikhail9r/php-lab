import { useEffect, useLayoutEffect, useState } from 'react'
import { edition } from '@edition'
import { empty, load, save, record } from '../progress/store.ts'
import { Icon } from './Icons.tsx'
import { Dashboard } from './Home.tsx'
import { Results } from './Results.tsx'
import { Header } from './Header.tsx'
import { Trainer } from './Trainer.tsx'
import { Modal } from './Modal.tsx'

const path = () => location.hash.replace(/^#\/?/,'')
type Dialog = 'help' | 'about' | 'reset' | null

export default function App() {
  const [route, setRoute] = useState(path)
  const [progress, setProgress] = useState(()=>load(edition.id))
  const [saveError, setSaveError] = useState(false)
  const [dialog, setDialog] = useState<Dialog>(null)
  const lesson = edition.lessons.find(l => route==='lesson/'+l.id)
  const training = !!lesson || route==='sandbox'
  const go = (target: string) => {
    location.hash = target
    setRoute(target)
    setDialog(null)
  }
  useEffect(()=>{
    const listener = () => {setRoute(path()); setDialog(null)}
    window.addEventListener('hashchange',listener)
    return ()=>window.removeEventListener('hashchange',listener)
  },[])
  useLayoutEffect(()=>{
    document.documentElement.dataset.theme = progress.theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', progress.theme==='light'?'#fbfbfd':'#121214')
  },[progress.theme])
  useEffect(()=>{setSaveError(!save(edition.id,progress))},[progress])
  useLayoutEffect(()=>{
    if(lesson) setProgress(p=>p.last===lesson.id?p:{...p,last:lesson.id})
    const name=lesson?.title ?? (route==='sandbox'?'Песочница':route==='completed'?'Результаты':route==='map'?'Карта курса':'Обзор')
    document.title=name+' — PHP Lab '+edition.name
    window.scrollTo(0,0)
  },[lesson, route])

  return <div className={'app'+(training?' training':'')+(lesson?' in-lesson':'')}>
    <Header route={route} lesson={lesson} theme={progress.theme} go={go} show={setDialog}
      toggleTheme={()=>setProgress(p=>({...p,theme:p.theme==='dark'?'light':'dark'}))}/>
    {saveError && <div className="save-error" role="alert">Хранилище недоступно. После закрытия страницы изменения могут потеряться.</div>}
    <main>
      {training ? <Trainer key={lesson?.id||'sandbox'} progress={progress} lesson={lesson} go={go}
        saveCode={code=>setProgress(p=>lesson?{...p,drafts:{...p.drafts,[lesson.id]:code}}:{...p,sandbox:code})}
        onAttempt={(id,score,passed)=>setProgress(p=>record(p,id,score,passed))}
        setFontSize={fontSize=>setProgress(p=>({...p,fontSize}))}
        resize={(width,height)=>setProgress(p=>({...p,width,height}))}/>
        : route==='completed' ? <Results progress={progress} go={go}/>
        : <Dashboard key={route} map={route==='map'} progress={progress} go={go} reset={()=>setDialog('reset')}/>}
    </main>
    {dialog==='about' && <Modal title="О программе" onClose={()=>setDialog(null)}>
      <div className="about-brand"><img src="./mark.svg" width="40" height="40" alt=""/><div><h2>PHP Lab {edition.name}</h2><span>Версия 1.0.0</span></div></div>
      <p>Практический мини-курс из 20 заданий по программированию на PHP.</p>
      <h3>Сторонние компоненты</h3>
      <p className="muted text-small">PHP.wasm (GPL-2.0-or-later / PHP License), React и CodeMirror (MIT), Lucide (ISC), Onest и JetBrains Mono (OFL), Vite (MIT). Лицензии входят в каталог licenses статической сборки.</p>
    </Modal>}
    {dialog==='reset' && <Modal title="Сбросить прогресс?" onClose={()=>setDialog(null)}>
      <p>Все черновики, попытки и завершённые задания PHP Lab {edition.name} будут удалены.</p>
      <div className="dialog-actions">
        <button className="secondary" onClick={()=>setDialog(null)}>Отмена</button>
        <button className="primary danger" onClick={()=>{setProgress(p=>({...empty(),theme:p.theme,fontSize:p.fontSize,width:p.width,height:p.height}));go('')}}>Сбросить</button>
      </div>
    </Modal>}
    {dialog==='help' && <Modal title="Как работать в PHP Lab" onClose={()=>setDialog(null)}>
      <p>Выберите модуль и задание. Прочитайте условие и измените код в редакторе. «Запустить» выполняет один пример, «Проверить» запускает все тесты.</p>
      <p>Черновики и прогресс хранятся на вашем устройстве. В песочнице можно экспериментировать без оценки.</p>
      <dl className="shortcut-list">
        <dt>/</dt><dd>Поиск на карте</dd>
        <dt>↑ ↓ или Home / End</dt><dd>Перейти между модулями на маршруте</dd>
        <dt>Ctrl / ⌘ + Enter</dt><dd>Запустить код</dd>
        <dt>Ctrl / ⌘ + Shift + Enter</dt><dd>Проверить задание</dd>
        <dt>Esc</dt><dd>Остановить выполнение или выйти из режима фокуса</dd>
        <dt>Esc, затем Tab</dt><dd>Выйти из редактора</dd>
        <dt>← → или ↑ ↓</dt><dd>Сдвинуть разделитель в фокусе</dd>
      </dl>
    </Modal>}
  </div>
}
