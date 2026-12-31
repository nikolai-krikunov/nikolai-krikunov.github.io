import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {all,languages,readiness} from '../tools/model.mjs'
import {validateReleases} from '../tools/releases.mjs'
import {noteFingerprint} from '../tools/evidence.mjs'

// The subject of review is the data, including verbatim source text, and the
// translated presentation. The independent Pages digest also checks final HTML.
const inputs=[
 'case-list.mjs','geography.mjs','outcomes.mjs','impact-data.mjs','impact.mjs',
 'render.mjs','indexing.mjs','people.mjs','community.mjs','style.css','search.js',
 'impact-strings.mjs','impact.css','impact.js','impact-notes.json','impact-briefs.json'
].map(f=>'site/'+f).concat(
 ['impact-cases','impact-geo','impact-ui','impact-outcomes','statistics'].map(f=>'i18n/'+f+'.mjs'),
 languages.filter(l=>l!=='ru').map(l=>'i18n/impact/'+l+'.json'),
 ['i18n/research.mjs','i18n/source-summaries.json','tools/history.mjs','tools/statistics.mjs','tools/statistics-policy.json','tools/statistics-view.mjs']
)
const selected=['note-0011','note-0012']
export function reviewStamp(db,approval){
 const digest=createHash('sha256')
 if(approval?.stage==='candidate'){
  digest.update(JSON.stringify([approval.stage,approval.release,approval.version,approval.date])+'\n')
 }
 for(const k of Object.keys(db).sort()){
  const row=db[k]
  if(row.type!=='note'||selected.includes(row.id))digest.update(JSON.stringify([k,row])+'\n')
 }
 for(const file of inputs)digest.update(file+'\0').update(readFileSync(file)).update('\0')
 return digest.digest('hex')
}
// An owner may approve an exact local build before Pages assigns the deployment ID.
// This check does not add the candidate to any published history or set a release date.
export function checkEdition(approval,editions,version){
 assert.equal(approval.version,version)
 assert.equal(approval.status,'approved')
 assert(typeof approval.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(approval.date)&&
  Number.isFinite(Date.parse(approval.date))&&new Date(approval.date).toISOString().slice(0,10)===approval.date)
 const current=editions.at(-1)
 assert.equal(current.version,version)
 if(approval.stage==='candidate'){
  assert.equal(approval.release,current.id)
  assert.equal(editions.filter(r=>r.published===null).length,1)
  assert.deepEqual([current.published,current.tag,current.commit,current.deployment],[null,null,null,null])
  assert(current.changes.every(c=>c.date<=approval.date))
 }else{
  assert(approval.stage===undefined&&approval.release===undefined)
  assert.equal(current.published,approval.date)
 }
}
export function assertApproved(db){
 const approval=JSON.parse(readFileSync('site/impact-approved.json','utf8'))
 const version=JSON.parse(readFileSync('package.json','utf8')).version
 validateReleases(db)
 checkEdition(approval,all(db,'rel'),version)
 const status=readiness(db)
 assert(languages.every(l=>status[l].approved&&status[l].preview),'Требуется сверка и утверждение всех языков')
 for(const id of selected)for(const lang of languages){
  const note=db[lang+':'+id]
  assert.equal(note.status,'review',note.key)
  assert.equal(note.fingerprint,noteFingerprint(db,note),note.key)
 }
 assert.equal(reviewStamp(db,approval),approval.fingerprint,'Изменились сверенные материалы. Нужна повторная проверка редакции.')
}
