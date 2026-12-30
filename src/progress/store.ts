export type Attempt={tries:number; passed:boolean; best:number; updated:number};
export type Progress={version:1; last:number|null; drafts:Record<string,string>; attempts:Record<string,Attempt>; sandbox:string; theme:'dark'|'light'; width:number; height:number; fontSize:number};
export const editorSizes = [12,13,14,15,16,17,18,20,22] as const;
export const keyFor=(edition:string)=>'php-lab:'+edition+':v1';
export const empty=():Progress=>({version:1,last:null,drafts:{},attempts:{},sandbox:'<?php\n\necho "PHP ".PHP_VERSION;\n',theme:'dark',width:39,height:220,fontSize:15});
export function load(edition:string,storage?:Pick<Storage,'getItem'>):Progress{
 try {
  const raw=JSON.parse((storage ?? localStorage).getItem(keyFor(edition))||'null');
  if(!raw||raw.version!==1)return empty();
  const base=empty()
  const drafts: Progress['drafts'] = {}
  const attempts: Progress['attempts'] = {}
  for(const [id, code] of Object.entries(raw.drafts ?? {})) {
    if(/^[1-9]\d*$/.test(id) && typeof code === 'string') drafts[Number(id)] = code
  }
  for(const [id, entry] of Object.entries(raw.attempts ?? {})) {
    const a=entry as Attempt | null
    if(!/^[1-9]\d*$/.test(id) || !a || typeof a.passed !== 'boolean' ||
       !Number.isSafeInteger(a.tries) || a.tries < 1 || !Number.isFinite(a.best) ||
       a.best < 0 || a.best > 100) continue
    attempts[Number(id)] = {tries:a.tries,passed:a.passed,best:a.best,updated:Number.isFinite(a.updated)?a.updated:0}
  }
  return {
   ...base, drafts, attempts,
   last:Number.isSafeInteger(raw.last) && raw.last > 0 ? raw.last : null,
   sandbox:typeof raw.sandbox === 'string' ? raw.sandbox : base.sandbox,
   theme:raw.theme==='light'?'light':'dark',
   width:Math.min(65,Math.max(28,Number(raw.width)||base.width)),
   height:Math.min(480,Math.max(140,Number(raw.height)||base.height)),
   fontSize:editorSizes.includes(raw.fontSize)?raw.fontSize:base.fontSize,
  }
 }catch{return empty();}
}
export function save(edition:string,progress:Progress,storage?:Pick<Storage,'setItem'>){try{(storage ?? localStorage).setItem(keyFor(edition),JSON.stringify(progress));return true;}catch{return false;}}
export function record(progress:Progress,id:number,score:number,passed:boolean):Progress{
 const old=progress.attempts[id];return {...progress,last:id,attempts:{...progress.attempts,[id]:{tries:(old?.tries||0)+1,passed:!!old?.passed||passed,best:Math.max(old?.best||0,score),updated:Date.now()}}};
}
