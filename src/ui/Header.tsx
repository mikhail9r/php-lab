import { edition } from '@edition'
import { modules, type Lesson } from '../course/types.ts'
import { number } from './courseMap.ts'
import { Icon } from './Icons.tsx'

type Props = {
  route: string
  lesson?: Lesson
  theme: 'dark' | 'light'
  go: (path:string) => void
  toggleTheme: () => void
  show: (dialog:'about'|'help') => void
}
const links = [
  ['', 'Обзор'],
  ['map', 'Карта курса'],
  ['sandbox', 'Песочница'],
  ['completed', 'Результаты']
] as const

export function Header({ route, lesson, go, theme, toggleTheme, show }: Props) {
  const mode = theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'
  const index = lesson ? edition.lessons.indexOf(lesson) : -1
  const prev = edition.lessons[index - 1]
  const next = edition.lessons[index + 1]
  return <header className="top">
    <div className="top-inner">
      <button className="brand" onClick={()=>go('')} aria-label="PHP Lab, главная">
        <img src="./mark.svg" width="28" height="28" alt=""/>
        <strong>PHP Lab</strong><small>{edition.name}</small>
      </button>
      {lesson ? <>
        <nav className="crumbs" aria-label="Навигация по курсу">
          <button onClick={()=>go('map')}><Icon name="back" size={16}/>Карта курса</button>
          <span><Icon name="chevron" size={14}/>{modules[lesson.module].title}</span>
        </nav>
        <div className="pager">
          <button className="icon-btn" disabled={!prev} onClick={()=>go('lesson/'+prev.id)} aria-label="Предыдущее задание" title={prev?.title}><Icon name="left"/></button>
          <span title={lesson.title}>{number(lesson)} <span>/ {edition.lessons.length}</span></span>
          <button className="icon-btn" disabled={!next} onClick={()=>go('lesson/'+next.id)} aria-label="Следующее задание" title={next?.title}><Icon name="chevron"/></button>
        </div>
      </> :
      <nav className="top-links" aria-label="Разделы">
        {links.map(([path,label])=><button key={path} onClick={()=>go(path)} aria-current={route === path?'page':undefined}>
          {label}
        </button>)}
      </nav>}
      <div className="utilities">
        <button className="icon-btn" onClick={toggleTheme} title={mode} aria-label={mode}><Icon name={theme==='dark'?'sun':'moon'} size={20}/></button>
        <button className="icon-btn" onClick={()=>show('help')} title="Справка" aria-label="Справка"><Icon name="help" size={20}/></button>
        {!lesson && <button className="icon-btn" title="О программе" aria-label="О программе" onClick={()=>show('about')}>
          <Icon name="info" size={19}/>
        </button>}
      </div>
    </div>
  </header>
}
