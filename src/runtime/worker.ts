
import { PHP, loadPHPRuntime, setPhpIniEntries } from '@php-wasm/universal';
import { getPHPLoaderModule } from '@php-wasm/web-8-4';
import { iniEntries, makeHarness, normalizeCode, MAX_OUTPUT, MAX_SOURCE } from './program.ts';
import type { WorkerRequest, WorkerReply, Execution } from './protocol.ts';
const scope = self as DedicatedWorkerGlobalScope;
const send = (reply:WorkerReply) => scope.postMessage(reply);
let php:PHP | undefined;

const denyNetwork=()=>{throw new Error('Сеть недоступна в PHP Lab.');};
let busy=false;
async function readBounded(stream:ReadableStream<Uint8Array>):Promise<string> {
 const reader=stream.getReader(), decoder=new TextDecoder(); let output='', size=0;
 try {
   while(true) {
     const next=await reader.read(); if(next.done) break;
     size+=next.value.byteLength;
     if(size>MAX_OUTPUT) throw new Error('Превышен лимит вывода (64 КиБ).');
     output+=decoder.decode(next.value,{stream:true});
   }
   return output+decoder.decode();
 } finally {reader.releaseLock();}
}
async function initialize() {
 const loader = await getPHPLoaderModule();

 php = new PHP(await loadPHPRuntime(loader));
 php.mkdir('/lab');
 await setPhpIniEntries(php,iniEntries);
 php.writeFile('/lab/version.php','<?php echo PHP_VERSION;');
 const response=await php.runStream({scriptPath:'/lab/version.php'});
 const [version,errors,exit]=await Promise.all([readBounded(response.stdout),readBounded(response.stderr),response.exitCode]);
 if(exit!==0 || !/^8\.4\./.test(version)) throw new Error(errors || 'PHP 8.4 не запустился: '+version);

 Object.defineProperty(scope,'fetch',{value:async()=>denyNetwork(),writable:false,configurable:false});
 for(const api of ['WebSocket','EventSource','XMLHttpRequest']){if(api in scope)Object.defineProperty(scope,api,{value:denyNetwork,writable:false,configurable:false});}
 send({type:'ready',version});
}
scope.onmessage = async (e:MessageEvent<WorkerRequest>) => {
 if(busy)return;
 busy=true;
 try {
   if(e.data.type==='init'){await initialize();return;}
   if(!php)throw new Error('PHP ещё не готов.');
   const start=performance.now(), req=e.data.request;
   if(new TextEncoder().encode(req.code).length>MAX_SOURCE)throw new Error('Код превышает 128 КиБ.');
   php.writeFile('/lab/solution.php',normalizeCode(req.code));
   php.writeFile('/lab/main.php',makeHarness(req));
   const res=await php.runStream({scriptPath:'/lab/main.php'});
   const [stdout,stderr,exitCode,status]=await Promise.all([readBounded(res.stdout),readBounded(res.stderr),res.exitCode,res.httpStatusCode]);
   send({type:'result',result:{stdout,stderr,exitCode,status,duration:Math.round(performance.now()-start)}});
 } catch(error) {
   const message=error instanceof Error?error.message:String(error);
   if(e.data.type==='init')send({type:'init-error',message});
   else send({type:'result',result:{stdout:'',stderr:message,exitCode:1,duration:0} satisfies Execution});
 } finally {busy=false;}
};
