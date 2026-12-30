import { readFile, readdir, mkdir, writeFile, copyFile, stat } from 'node:fs/promises';
import { join,resolve } from 'node:path';
const root='dist';
const packageJson=JSON.parse(await readFile('package.json','utf8')),dest=join(root,'licenses');
await mkdir(dest,{recursive:true});
const seen=new Set(),manifest=[];
async function resolvePackage(id,from='.') {
 let dir=resolve(from);
 while(true){
  const next=join(dir,'node_modules',id);
  try{const data=JSON.parse(await readFile(join(next,'package.json'),'utf8'));return {path:next,data};}catch{}
  const parent=resolve(dir,'..');if(parent===dir)return null;dir=parent;
 }
}
async function collect(id,from='.') {
 const found=await resolvePackage(id,from);if(!found)throw Error('Missing dependency '+id);
 const {path,data}=found,key=data.name+'@'+data.version;if(seen.has(key))return;seen.add(key);
 const target=join(dest,key.replace(/[@\/]/g,'_'));await mkdir(target,{recursive:true});
 const files=(await readdir(path)).filter(n=>/^(licen[sc]e|notice|copying|ofl|third.party)/i.test(n));
 for(const file of files)if((await stat(join(path,file))).isFile())await copyFile(join(path,file),join(target,file));
 manifest.push({name:data.name,version:data.version,license:data.license??'See package notices',source:data.repository??null,files});
 for(const dep of Object.keys(data.dependencies??{}))await collect(dep,path);
}
for(const dep of Object.keys(packageJson.dependencies))await collect(dep);
await writeFile(join(dest,'manifest.json'),JSON.stringify(manifest,null,2));
await copyFile('THIRD_PARTY_NOTICES.md',join(dest,'THIRD_PARTY_NOTICES.md'));
console.log('Collected '+manifest.length+' dependency notices for '+root);
