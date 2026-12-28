// Editorial forms for discovery. Source spellings and evidence belong in catalog/persons.
// The short names follow i18n/glossary.md and b-0006. Initials follow the language
// versions of s-0005, s-0012, the journal notes and the GOST 1999 research note.
// "Bukowskij" is an additional search spelling. Never substitute it in a citation.
const names={
 'Елена Константиновна Бовкун':{
  en:['Elena Bovkun','E. K. Bovkun'],de:['Jelena Bowkun','E. K. Bowkun'],
  es:['Yelena Bovkun','E. K. Bovkun'],ja:['エレーナ・ボフクン','E・K・ボフクン']
 },
 'Михаил Иванович Буковский':{
  en:['Mikhail Bukovsky','M. I. Bukovsky'],de:['Michail Bukowski','M. I. Bukowski','M. I. Bukowskij'],
  es:['Mijaíl Bukovski','M. I. Bukovski'],ja:['ミハイル・ブコフスキー','M・I・ブコフスキー']
 },
 'Лидия Григорьевна Алфимова':{
  en:['Lidia Alfimova','L. G. Alfimova'],de:['Lidija Alfimowa','L. G. Alfimowa'],
  es:['Lidia Alfímova','L. G. Alfímova'],ja:['リディヤ・アルフィモワ','L・G・アルフィモワ']
 },
 'Н. И. Кожухов':{
  en:['N. I. Kozhukhov'],de:['N. I. Koschuchow'],es:['N. I. Kozhújov'],ja:['N・I・コジュホフ']
 },
 'М. И. Ведерников':{
  en:['M. I. Vedernikov'],de:['M. I. Wedernikow'],es:['M. I. Vedérnikov'],ja:['M・I・ヴェデルニコフ']
 },
 'В. Н. Масленников':{
  en:['V. N. Maslennikov'],de:['W. N. Maslennikow'],es:['V. N. Máslennikov'],ja:['V・N・マスレンニコフ']
 },
 'Т. В. Кожухова':{
  en:['T. V. Kozhukhova'],de:['T. W. Koschuchowa'],es:['T. V. Kozhújova'],ja:['T・V・コジュホワ']
 },
 'М. И. Колесник':{
  en:['M. I. Kolesnik'],de:['M. I. Kolesnik'],es:['M. I. Kolésnik'],ja:['M・I・コレスニク']
 },
 'И. В. Саноцкий':{
  en:['I. V. Sanotsky'],de:['I. W. Sanozki'],es:['I. V. Sanotski'],ja:['I・V・サノツキー']
 },
 'К. К. Сидоров':{
  en:['K. K. Sidorov'],de:['K. K. Sidorow'],es:['K. K. Sídorov'],ja:['K・K・シドロフ']
 },
 'Г. П. Саверский':{
  en:['G. P. Saversky'],de:['G. P. Sawerski'],es:['G. P. Saverski'],ja:['G・P・サヴェルスキー']
 }
}

export function personForms(person,l){
 const forms=names[person.name]
 if(!forms)return []
 const lang=l==='ru'?'en':l
 return [...new Set([...(forms[lang]||[]),...forms.en])]
}
