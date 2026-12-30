import { createWorker } from '@runtime-factory';
import { INIT_TIMEOUT, TIMEOUT } from './program.ts';
import type { Execution, RunRequest, WorkerReply } from './protocol.ts';
export type RuntimeStatus = 'idle'|'loading'|'ready'|'running'|'error';
const fail=(stderr:string, interrupted=false, unavailable=false):Execution=>({stdout:'',stderr,exitCode:1,duration:0,interrupted,unavailable});
export class Runtime {
  private worker?:Worker;
  private timer?:ReturnType<typeof setTimeout>;
  private pending?: (r:Execution)=>void;
  private initPromise?:Promise<string>;
  private rejectInit?: (error:Error)=>void;
  version='';
  status:RuntimeStatus='idle';
  constructor(private notify:(status:RuntimeStatus,version:string)=>void){}
  private set(status:RuntimeStatus){this.status=status;this.notify(status,this.version);}
  private clear(){clearTimeout(this.timer);this.timer=undefined;}
  private disposeWorker(){this.clear();this.worker?.terminate();this.worker=undefined;this.initPromise=undefined;this.rejectInit=undefined;}
  async init():Promise<string>{
    if(this.status==='ready'&&this.worker)return this.version;
    if(this.initPromise)return this.initPromise;
    this.set('loading');
    try{this.worker=createWorker();}catch(e){this.set('error');throw e;}
    const worker=this.worker;
    this.initPromise=new Promise<string>((resolve,reject)=>{
      this.rejectInit=reject;
      const rejectLoad=(message:string)=>{this.disposeWorker();this.set('error');reject(new Error(message));};
      this.timer=setTimeout(()=>rejectLoad('Не удалось загрузить локальную среду PHP (тайм-аут).'),INIT_TIMEOUT);
      worker.onerror=(e)=>{if(this.status==='loading')rejectLoad('Ошибка загрузки PHP.wasm. '+(e.message||'Проверьте локальные ресурсы.'));else this.stop('Среда PHP завершилась аварийно.');};
      worker.onmessage=(e:MessageEvent<WorkerReply>)=>{
        if(e.data.type==='ready'){this.clear();this.version=e.data.version;this.set('ready');this.rejectInit=undefined;resolve(this.version);}
        else if(e.data.type==='init-error')rejectLoad(e.data.message);
        else if(e.data.type==='result'){
          this.clear();const result=e.data.result;const done=this.pending;this.pending=undefined;

          this.disposeWorker();this.set('idle');done?.(result);
        }
      };
      worker.postMessage({type:'init'});
    });
    return this.initPromise;
  }
  async run(request:RunRequest):Promise<Execution>{
    if(this.pending)return fail('Другая операция уже выполняется.');
    try{await this.init();}catch(e){return fail(e instanceof Error?e.message:String(e),false,true);}
    if(!this.worker)return fail('Запуск отменён.',true);
    if(this.pending)return fail('Другая операция уже выполняется.');
    return new Promise(resolve=>{
      this.pending=resolve;this.set('running');
      this.timer=setTimeout(()=>this.stop('Лимит времени: 3 секунды. Выполнение остановлено.'),TIMEOUT);
      this.worker!.postMessage({type:'run',request});
    });
  }
  stop(message='Выполнение остановлено пользователем.'){
    const end=this.pending;this.pending=undefined;
    this.rejectInit?.(new Error(message));this.disposeWorker();this.set('idle');end?.(fail(message,true));
  }
  dispose(){this.stop();}
}
