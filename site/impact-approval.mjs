import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {languages} from '../tools/model.mjs'
import {noteFingerprint} from '../tools/evidence.mjs'

// The subject of review is the data, including verbatim source text, and the
// translated presentation. The independent Pages digest also checks final HTML.
const inputs=[
 'case-list.mjs','geography.mjs','outcomes.mjs','impact-data.mjs','impact.mjs',
 'impact-strings.mjs','impact.css','impact.js','impact-notes.json','impact-briefs.json'
].map(f=>'site/'+f).concat(
 ['impact-cases','impact-geo','impact-ui','impact-outcomes','statistics'].map(f=>'i18n/'+f+'.mjs'),
 languages.filter(l=>l!=='ru').map(l=>'i18n/impact/'+l+'.json'),
 ['tools/history.mjs','tools/statistics.mjs','tools/statistics-policy.json','tools/statistics-view.mjs']
)
const selected=['note-0011','note-0012']
export function reviewStamp(db){
 const digest=createHash('sha256')
 for(const k of Object.keys(db).sort()){
  const row=db[k]
  if(row.type!=='note'||selected.includes(row.id))digest.update(JSON.stringify([k,row])+'\n')
 }
 for(const file of inputs)digest.update(file+'\0').update(readFileSync(file)).update('\0')
 return digest.digest('hex')
}
export function assertApproved(db){
 const approval=JSON.parse(readFileSync('site/impact-approved.json','utf8'))
 const version=JSON.parse(readFileSync('package.json','utf8')).version
 assert.equal(approval.version,version)
 assert.equal(approval.status,'approved')
 assert(Object.values(db).some(r=>r.type==='rel'&&r.version===version&&r.published===approval.date))
 for(const id of selected)for(const lang of languages){
  const note=db[lang+':'+id]
  assert.equal(note.status,'review',note.key)
  assert.equal(note.fingerprint,noteFingerprint(db,note),note.key)
 }
 assert.equal(reviewStamp(db),approval.fingerprint,'Изменились сверенные материалы. Нужна повторная проверка редакции.')
}
