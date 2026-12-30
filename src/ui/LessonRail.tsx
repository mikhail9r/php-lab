import type { Lesson } from '../course/types.ts'
import type { Progress } from '../progress/store.ts'
import { number, sectionList, lessonState } from './courseMap.ts'
import { ModuleMark } from './ModuleMark.tsx'
import { Icon } from './Icons.tsx'

export function LessonRail({ lesson, progress, go }: {lesson:Lesson;progress:Progress;go:(path:string)=>void}) {
  const section=sectionList.find(m=>m.id===lesson.module)!
  return <nav className="lesson-rail" aria-label={'Задания модуля «'+section.title+'»'}>
    <div title={section.title}><ModuleMark name={section.icon} size={20}/></div>
    {section.lessons.map(l=><button key={l.id} title={number(l)+'. '+l.title}
      aria-label={number(l)+'. '+l.title+(progress.attempts[l.id]?.passed?', пройдено':'')}
      className={lessonState(progress,l)} aria-current={lesson===l?'step':undefined}
      onClick={()=>go('lesson/'+l.id)}>
      {number(l)}{progress.attempts[l.id]?.passed&&<Icon name="check" size={11}/>}
    </button>)}
  </nav>
}
