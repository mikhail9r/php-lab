import type { Lesson, TestCase, Value } from '../course/types.ts';
import type { Execution, RunRequest } from '../runtime/protocol.ts';
export type TestResult={test:TestCase; passed:boolean; result:Execution; actual?:Value; message:string};
export type Run=(request:RunRequest)=>Promise<Execution>;
const norm=(s:string)=>s.replace(/\r\n/g,'\n').trimEnd();
export function equal(a:unknown,b:unknown):boolean {
 if(a===b)return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>equal(v,b[i]));
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){
   const aa=a as Record<string,unknown>,bb=b as Record<string,unknown>;return Object.keys(aa).length===Object.keys(bb).length&&Object.keys(aa).every(k=>Object.hasOwn(bb,k)&&equal(aa[k],bb[k]));
 }
 return false;
}
export function evaluate(lesson:Lesson,test:TestCase,result:Execution):TestResult{
 if(result.exitCode!==0||result.stderr.trim()||result.interrupted||result.unavailable)return {test,result,passed:false,message:result.stderr||'PHP завершился с ошибкой.'};
 let actual:Value=result.stdout;
 if(lesson.mode==='json'){try{actual=JSON.parse(result.stdout);}catch{return {test,result,passed:false,message:'Ожидался JSON без лишнего вывода.'};}}
 const outputOK=lesson.mode==='json'?equal(actual,test.expected):norm(result.stdout)===norm(String(test.expected));
 const statusOK=test.status===undefined||result.status===test.status;
 return {test,result,actual,passed:outputOK&&statusOK,message:!statusOK?'Неверный HTTP-статус.':outputOK?'Результат соответствует условию.':'Результат отличается от ожидаемого.'};
}
export async function check(lesson:Lesson,code:string,run:Run,onResult:(results:TestResult[])=>void=()=>{},cancelled=()=>false){
 const results:TestResult[]=[];
 for(const test of lesson.cases){
   if(cancelled())break;
   const result=await run({code,input:test.input,invoke:test.invoke??lesson.invoke});
   results.push(evaluate(lesson,test,result));onResult([...results]);
   if(result.interrupted||result.unavailable)break;
 }
 return results;
}
