import type { Value } from '../course/types.ts';
export type Execution = {stdout:string; stderr:string; exitCode:number; duration:number; status?:number; interrupted?:boolean; unavailable?:boolean};
export type RunRequest = {code:string; input:Value; invoke?:string; request?:boolean};
export type WorkerRequest = {type:'init'} | {type:'run'; request:RunRequest};
export type WorkerReply = {type:'ready'; version:string} | {type:'init-error'; message:string} | {type:'result'; result:Execution};
