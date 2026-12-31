import fs from 'node:fs'
import {checkHistoryTargets} from './history.mjs'
import {researchTypes} from './evidence.mjs'
import assert from 'node:assert/strict'
import {load,validate,inspectFiles,readiness,all,read,stamp,write,hash,bibliographyHash,languages} from './model.mjs'
import {graph,walk,diff,indexes,find,checkDocs} from './graph.mjs'
import {build,verify} from '../site/render.mjs'
import {publication,channels} from './community.mjs'
import {pagesLocation,sitemap} from '../site/indexing.mjs'
const [cmd,...args]=process.argv.slice(2)
const root='.generated/'
fs.mkdirSync(root,{recursive:true})
const db=load(), baseArg=args.indexOf('--base')
const baseline=baseArg<0?'baseline':args[baseArg+1]
assert(/^[\w-]+$/.test(baseline))
const file=root+baseline+'.json'
if(cmd==='impact'){
 const before=JSON.parse(read(file)),current=graph(db)
 const result=diff(before,current)
 write(root+'impact.json',result)
 console.log('Изменения',result.changes)
 for(const k of result.affected)console.log(k,(current[k]||before[k]).name)
 console.log('Сверка',readiness(db))
 validate(db)
}else if(cmd==='where'){
 const q=args.join(' '), g=graph(db),matches=find(db,q)
 assert(matches.length,'Нет совпадений')
 for(const [label,ids] of [['Найдено',matches],['Основания',walk(g,matches,false)],['Зависимости',walk(g,matches)]]){
  console.log(label)
  for(const id of ids)console.log(id,g[id].name)
 }
}else{
 inspectFiles()
 validate(db)
 if(cmd==='statistics'){
  const {exportStats}=await import('./statistics.mjs')
  exportStats(db)
 }else if(cmd==='review-sources'){
  assert(args.length>1&&args.shift()==='--reviewed')
  const file='i18n/source-checks.json'
  const states=fs.existsSync(file)?JSON.parse(read(file)):{}
  for(const k of args){
   const [lang,id]=k.split(':')
   assert(languages.includes(lang)&&db[id]?.type==='s'&&!db[id].scope)
   ;(states[id]??={})[lang]=bibliographyHash(db,id,lang)
  }
  write(file,states)
 }else if(cmd==='review'){
  assert(args.length>1&&args.shift()==='--reviewed','Перечислите сверенные блоки явно')
  stamp(db,args)
  console.log(args.length,'блоков привязано к версии текста. Одобрение для публикации не выдавалось.')
 }else{
  const local=['check','index','snapshot'].includes(cmd)||(cmd==='build'&&args.includes('--impact-preview'))
  indexes(db,cmd==='index',{preview:local})
  if(cmd!=='index')checkDocs()
  const g=graph(db),status=readiness(db)
  const counts=Object.fromEntries(['w','s','r','p','ev','f','b','a',...researchTypes,'rel'].map(t=>[t,all(db,t).length]))
  write(root+'dependencies.json',g)
  write(root+'languages.json',status)
  if(cmd==='snapshot'){
   assert(!fs.existsSync(file),'Снимок уже существует. Дайте новое имя с --base')
   write(file,g)
   console.log(file,hash(g))
  }else if(cmd==='build'){
   const origin=process.env.PREVIEW_ORIGIN||'https://preview.invalid'
   const base=process.env.BASE_PATH||'/'
   const cfg={origin,base}
   if(args.includes('--local-bio')){
    assert(!process.env.PREVIEW_ORIGIN&&!process.env.BASE_PATH,'Дополнение доступно только в локальном предпросмотре')
    const source='../biography-preview.ru.md'
    assert(fs.lstatSync(source).isFile(),'Проверьте файл дополнения')
    cfg.localBio=read(source)
   }
   cfg.literature=args.includes('--literature-preview')
   cfg.impact=args.includes('--impact-preview')
   const pagesPreview=args.includes('--pages-preview')
   const release=args.includes('--pages-offline')
   assert(!(release&&pagesPreview),'Укажите один режим Pages')
   if(cfg.literature)assert(!release&&!pagesPreview&&!cfg.localBio&&!process.env.PREVIEW_ORIGIN&&!process.env.BASE_PATH,'Режим для локальной вычитки главы')
   if(cfg.impact)assert(!cfg.literature&&!release&&!pagesPreview&&!cfg.localBio&&!process.env.PREVIEW_ORIGIN&&!process.env.BASE_PATH,'Для исследования нужен отдельный локальный просмотр')
   cfg.edition=!cfg.impact&&!cfg.literature&&!cfg.localBio
   const output=cfg.impact?'.generated/impact-preview':cfg.literature?'.generated/literature-preview':pagesPreview?'.generated/pages-preview':release?'.generated/pages-offline':'dist'
   if(pagesPreview||release){
    assert(!cfg.localBio&&!process.env.PREVIEW_ORIGIN&&!process.env.BASE_PATH,'Сборка Pages несовместима с семейной вставкой и подменой адреса')
    channels()
    Object.assign(cfg,pagesLocation(publication),{indexable:release})
   }
   const pages=build(db,output,cfg)
   if(cfg.impact){
    const files=fs.readdirSync(output,{recursive:true}).filter(f=>f.endsWith('index.html'))
    const {origin,base}=pagesLocation(publication)
    write(root+'impact-sitemap-candidate.xml',sitemap(files,origin,base,languages.filter(l=>status[l].preview),true))
   }
   if(release)console.log('Ссылки журнала на страницы и фрагменты',checkHistoryTargets(db,output))
   if(pagesPreview){
    const files=fs.readdirSync(output,{recursive:true}).filter(f=>f.endsWith('index.html'))
    write(root+'pages-sitemap-candidate.xml',sitemap(files,cfg.origin,cfg.base,languages.filter(l=>status[l].preview)))
    console.log('Локальный макет Pages ·',cfg.origin+cfg.base,'·',files.length,'адресов для сверки. Индексация отключена.')
   }
   console.log(pages,'HTML',verify(output,db,cfg.base,cfg.impact||cfg.edition))
  }else if(cmd==='check'){
   for(const [lang,s] of Object.entries(status))assert.equal(s.stale.length+s.sourceChanges.length,0,lang+' · устарели '+[...s.stale,...s.sourceChanges].join(', '))
   console.log('Схемы, индексы, источники, внутренние связи и статусы сверены')
  }else assert(cmd==='index')
  console.log(counts)
 }
}
