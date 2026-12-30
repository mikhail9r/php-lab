import type { Lesson, Value, TestCase } from './types.ts';
export function cases(...data: [string, Value, Value][]): TestCase[] {
  return data.map(([name,input,expected]) => ({name,input,expected}));
}
export const code = (body: string) => '<?php\n\n' + body + '';
export function lesson(id:number, title:string, theory:string, task:string, starter:string, hints:[string,string,string], testCases:TestCase[], explanation:string, pitfalls:string, extra:Partial<Lesson>={}):Lesson {
  return {id,module:Math.min(5,Math.floor((id-1)/8)),title,theory,task,starter:code(starter),hints,cases:testCases,explanation,pitfalls,mode:'text',...extra};
}
export function fn(id:number,title:string,theory:string,task:string,signature:string,hints:[string,string,string],testCases:TestCase[],explanation:string,pitfalls:string,extra:Partial<Lesson>={}):Lesson {
  return lesson(id,title,theory,task,signature+' {\n\n}',hints,testCases,explanation,pitfalls,{mode:'json',invoke:'solve($input)',...extra});
}
