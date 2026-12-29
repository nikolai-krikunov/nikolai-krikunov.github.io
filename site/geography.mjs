import {geo} from '../i18n/impact-geo.mjs'

// Editorial groups describe the function of the site. They do not identify its operator.
const industries = {
  'Химическая промышленность': [1, 13, 17, 19, 24, 27, 38],
  'Энергетика и теплоснабжение': [2, 6, 8, 28],
  'Автостоянки': [3, 4, 5, 10],
  'Добыча и переработка руд': [7, 9],
  'Обращение с отходами': [11, 12],
  'Пищевая промышленность': [14, 20, 21, 25],
  'Нефть и газ': [15, 32],
  'Транспорт и порты': [16, 23],
  'Спортивные объекты': [22, 26],
  'Водоотведение': [29, 30, 33, 34, 35, 36],
  'Благоустройство': [37]
}
const types = new Map(Object.entries(industries).flatMap(([label, ids]) =>
  ids.map(n => ['fac-' + String(n).padStart(4, '0'), label])))

// Never silently assign the latest location to a historical incident.
function location(site) {
  const names = [...new Set(site.places.map(p => p.place.trim()).filter(Boolean))]
  return names.length === 1 ? names[0] : ''
}

export function place(db, facilityId) {
  const end = location(db[facilityId]).split(',').at(-1).trim()
  const country = end === 'Литовская ССР' ? 'СССР' : end || 'Не установлена'
  return {country, industry: types.get(facilityId) || 'Не установлена'}
}

function distribution(rows, esc, copy, compare) {
  const places = new Map()
  for (const row of rows) {
    if (!places.has(row.country)) places.set(row.country, new Set())
    places.get(row.country).add(row.facility)
  }
  const counts = [...places].sort(([a, x], [b, y]) => y.size - x.size || compare(a, b))
  const total = new Set(rows.map(r => r.facility)).size
  const bars = counts.map(([name, ids]) =>
    `<li><span>${esc(name)}</span><meter aria-hidden="true" min="0" max="${total}" value="${ids.size}"></meter><b>${ids.size}</b></li>`).join('')
  return `<figure class="geo-chart"><figcaption>${esc(copy.chart(total))}</figcaption><ul class="geo-bars">${bars}</ul></figure>`
}

function dateLabel(lang, copy, esc) {
  const locale = lang === 'en' ? 'en-GB' : lang
  const format = options => new Intl.DateTimeFormat(locale, {timeZone:'UTC', ...options})
  const day = format(lang === 'ru' ? {} : {dateStyle:'medium'})
  const month = format({month:'long', year:'numeric'})
  const year = format({year:'numeric'})
  return row => {
    const value = row.date
    if (!value) return esc(row.event ? copy.unknownDate : copy.unknownYear)
    const text = value.length === 10 ? day.format(new Date(value))
      : value.length === 7 ? month.format(new Date(value + '-01'))
      : year.format(new Date(value + '-01-01'))
    return `<time datetime="${esc(value)}">${esc(text)}</time>`
  }
}

export function geography({db, rows, esc, filters, attrs, link, proof, labels, lang = 'ru', t = s => s}) {
  const copy = geo[lang]
  const {compare} = new Intl.Collator(lang)
  const when = dateLabel(lang, copy, esc)
  const unknown = t('Не установлена')
  const events = rows.filter(r => r.event)
  const sites = new Set(events.map(r => r.facility))
  const byPlace = [...rows].sort((a, b) =>
    compare(a.country, b.country) ||
    compare(location(db[a.facility]), location(db[b.facility])) ||
    compare(a.facility, b.facility) || compare(a.date || '', b.date || '') || compare(a.id, b.id))
  const body = byPlace.map(row => {
    const site = db[row.facility]
    const source = row.event ? db[row.event] : site
    const page = row.event ? 'incidents' : 'practice'
    const title = row.event ? source.name : copy.documents
    const connection = row.relation.map(key => labels.relation[key]).join(' · ')
    return `<tr id="${esc(row.id)}" ${attrs(row)}>
      <th scope="row">${esc(location(site) || copy.unknownPlace)}</th>
      <td data-label="${esc(copy.site)}">${esc(site.name)}<small>${esc(row.industry === unknown ? copy.unknownIndustry : row.industry)}</small></td>
      <td data-label="${esc(copy.analysis)}">${link(page, row.id, title)}<small>${when(row)}</small></td>
      <td data-label="${esc(copy.evidence)}"><small>${esc(connection)}</small>
        <details><summary>${esc(copy.limits)}</summary>${esc(source.limit)}</details>
        ${proof(source.support)}</td>
    </tr>`
  }).join('')
  return `<p class="intro">${esc(copy.intro(events.length, sites.size))}</p>
    ${distribution(rows, esc, copy, compare)}
    <p>${esc(copy.scope)}</p>
    <h2 id="places">${esc(copy.heading)}</h2>
    <p>${esc(copy.guide)}</p>
    ${filters(rows)}
    <div class="geo-table" role="region" aria-labelledby="geo-caption" tabindex="0">
      <table><caption id="geo-caption">${esc(copy.caption)}</caption>
        <thead><tr><th scope="col">${esc(copy.place)}</th><th scope="col">${esc(copy.site)}</th><th scope="col">${esc(copy.analysis)}</th><th scope="col">${esc(copy.evidence)}</th></tr></thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    <p>${link('statistics', 'totals', copy.totals)}</p>`
}
