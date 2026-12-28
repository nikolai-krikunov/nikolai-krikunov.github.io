import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createHash} from 'node:crypto'
import {pagesManifest,checkPages} from '../tools/pages.mjs'
import {read} from '../tools/model.mjs'

function demo(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'pages-test-'))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 fs.writeFileSync(path.join(root,'index.html'),'text')
 fs.writeFileSync(path.join(root,'.nojekyll'),'')
 return root
}

test('manifest is ordered, includes hidden marker and binds both names and bytes',t=>{
 const root=demo(t)
 const digest=s=>createHash('sha256').update(s).digest('hex')
 const original=pagesManifest(root)
 assert.equal(original,digest('')+'  .nojekyll\n'+digest('text')+'  index.html\n')
 assert.throws(()=>checkPages(root),/Изменён состав/)
 const page=path.join(root,'index.html')
 fs.writeFileSync(page,'Text')
 assert.notEqual(pagesManifest(root),original)
 fs.writeFileSync(page,'text')
 fs.renameSync(page,path.join(root,'other.html'))
 assert.notEqual(pagesManifest(root),original)
 fs.rmSync(path.join(root,'.nojekyll'))
 assert.throws(()=>pagesManifest(root),/nojekyll/)
})

test('Pages artifact rejects hidden paths, empty directories and both types of links',t=>{
 const root=demo(t),page=path.join(root,'index.html')
 fs.mkdirSync(path.join(root,'nested'))
 assert.throws(()=>pagesManifest(root),/Empty directory/)
 fs.writeFileSync(path.join(root,'nested/.nojekyll'),'')
 assert.throws(()=>pagesManifest(root),/Unexpected name/)
 fs.rmSync(path.join(root,'nested'),{recursive:true})
 const alias=path.join(root,'alias')
 fs.symlinkSync(page,alias)
 assert.throws(()=>pagesManifest(root),/unlinked/)
 fs.unlinkSync(alias)
 fs.linkSync(page,alias)
 assert.throws(()=>pagesManifest(root),/unlinked/)
})

test('Pages has a single manual workflow with build checks before upload',()=>{
 assert.deepEqual(fs.readdirSync('.github/workflows'),['pages.yml'])
 const workflow=read('.github/workflows/pages.yml')
 const {githubOwner,repository}=JSON.parse(read('site/publication.json'))
 const guards=[...workflow.matchAll(/github\.repository == '([^']+)'/g)].map(m=>m[1])
 assert.deepEqual(guards,Array(2).fill(githubOwner+'/'+repository))
 assert.match(workflow,/^on:\n  workflow_dispatch:/m)
 assert.match(workflow,/default: check/)
 assert.equal((workflow.match(/github\.ref == 'refs\/heads\/main'/g)||[]).length,2)
 const actions=[...workflow.matchAll(/uses: (\S+)/g)].map(m=>m[1])
 assert.equal(actions.length,4)
 for(const action of actions)assert.match(action,/^actions\/[a-z-]+@[a-f0-9]{40}$/)
 const steps=[`test "$GITHUB_REF" = 'refs/heads/main'`,
              `test "$PAGES_MODE" = 'check' || test "$PAGES_MODE" = 'publish'`,
              'actions/checkout@','npm run check','npm test','npm run build:pages-offline','npm run pages:verify',
              "if: inputs.mode == 'publish'",'actions/upload-pages-artifact@','path: .generated/pages-offline',
              'needs: build',"needs.build.result == 'success'","inputs.mode == 'publish'",'actions/deploy-pages@']
 let previous=-1
 for(const step of steps){
  const n=workflow.indexOf(step,previous+1)
  assert(n>previous,step)
  previous=n
 }
 assert(!workflow.includes('--local-bio'))
})
