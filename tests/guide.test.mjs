import {test} from 'node:test'
import assert from 'node:assert/strict'
import {languages} from '../tools/model.mjs'
import {ui} from '../i18n/ui.mjs'
import {community} from '../i18n/community.mjs'
import {guide} from '../i18n/contribution-guide.mjs'

test('all reader guides name the curator and identify the local edition of the biography',()=>{
 assert.deepEqual(Object.keys(guide).sort(),[...languages].sort())
 for(const lang of languages){
  const g=guide[lang]
  assert(g.intro.includes(community[lang].name),lang)
  assert(g.correctionTitle.includes(ui(lang).brand),lang)
  assert.equal(g.steps.length,3,lang)
  assert(g.privacy.includes('GitHub'),lang)
  for(const step of g.steps)assert.equal(step.length,2,lang)
  for(const field of [g.title,g.intro,...g.steps.flat(),g.privacy,g.example,g.correctionTitle,g.aboutLinks]){
   assert(field.trim(),lang)
   assert.doesNotMatch(field,/https?:|mailto:|@[a-zA-Z0-9]|[<>]/,lang)
  }
 }
})
