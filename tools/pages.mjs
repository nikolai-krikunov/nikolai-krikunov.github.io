import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {lstatSync,readFileSync,readdirSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

// SHA-256 of the reviewed site.sha256, including final LF. Never update on build.
const approved='7e4436b4b61a442404a0ad6e0b54845f10991bd354b048766a4db46fbcb91500'
const sha=data=>createHash('sha256').update(data).digest('hex')

export function pagesManifest(root){
 const hashes=new Map()
 function visit(directory,relative=''){
  assert(lstatSync(directory).isDirectory(),'Expected a real directory: '+directory)
  const entries=readdirSync(directory)
  assert(entries.length,'Empty directory: '+directory)
  for(const name of entries){
   const file=path.join(directory,name),key=relative+name
   const info=lstatSync(file)
   assert(/^[A-Za-z0-9_-][A-Za-z0-9._-]*$/.test(name)||key==='.nojekyll','Unexpected name: '+key)
   if(info.isDirectory()){visit(file,key+'/');continue}
   assert(info.isFile()&&info.nlink===1,'Expected a regular, unlinked file: '+key)
   hashes.set(key,sha(readFileSync(file)))
  }
 }
 visit(root)
 assert(hashes.get('.nojekyll')===sha(''),'Missing or changed .nojekyll')
 return [...hashes.keys()].sort().map(k=>hashes.get(k)+'  '+k+'\n').join('')
}

export function checkPages(root){
 const manifest=pagesManifest(root)
 const digest=sha(manifest)
 assert.equal(digest,approved,'Изменён состав или содержание сайта. Сверьте новую опись перед выпуском.')
 return digest
}

if(path.resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
 assert(lstatSync('.generated').isDirectory(),'Expected a real build directory')
 const dir='.generated/pages-offline'
 if(process.argv[2]==='--manifest')process.stdout.write(pagesManifest(dir))
 else{
  assert.equal(process.argv.length,2,'Unexpected arguments')
  console.log('Pages SHA-256 OK',checkPages(dir))
 }
}
