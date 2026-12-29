// Placeholders are filled by the renderer with a link, a document number or a count.
export const caseLabels = {
 ru: {
  locale: 'ru-RU',
  grades: {documented:'По документу', reported:'По сообщению источника', disputed:'Источники расходятся', unknown:'Нет подтверждения'},
  qualifications: {
   uncertain:'Приблизительная оценка', repeat:'Повтор сведений об одной группе',
   alternate:'Другая оценка той же ситуации', context:'Для сопоставления', unquantified:'Численность неизвестна'
  },
  incidents: 'Что произошло между обнаружением утечки и выходом людей из опасной зоны? В каждом случае важно установить, кто заметил опасность, что сделала автоматика и как действовали люди. Сходство с задачами, которыми занимался Николай Крикунов, само по себе не доказывает применения его изобретений.',
  practice: 'Эксперты и проектировщики ссылались на документы, над которыми работал Николай Крикунов. По одним источникам можно установить, как выбирали места для датчиков. В других описано оборудование, которое уже работало на предприятии.',
  sampleHeading: 'Чем анализ пробы отличается от автоматической сигнализации',
  sample: 'Индикаторная трубка Крикунова и соавторов служила для анализа отдельной пробы газа. О концентрации паров моноэтаноламина судили по длине участка, изменившего цвет.',
  narbonne: 'Нарбонне',
  alarm: 'Стационарная система может сама подать сигнал и запустить защиту. Так произошло при разгрузке цистерны в {place}. В сообщении об утечке аммиака описано действие автоматики. Изготовитель приборов не назван.',
  standardsHeading: 'Как связаны Крикунов и нормативные документы',
  standards: 'В ГОСТ 12.1.007-76 о вредных веществах Крикунов назван среди разработчиков. В ВСН 64-86 он указан как один из исполнителей. Эти указания касались выбора мест отбора проб воздуха и установки датчиков.',
  evidence: 'Ссылка на норму в проекте показывает, на что опирался проектировщик. Для вывода о монтаже, работе прибора или его роли при аварии нужны отдельные свидетельства. Составитель нормы мог и не участвовать в проектировании конкретного объекта.',
  dateUnknown: 'Дата неизвестна', yearUnknown: 'Год документа неизвестен', industryUnknown: 'Отрасль не установлена',
  reference: 'Ссылка на {document}', loss: 'К какой потере относится оценка', counter: 'Другая версия',
  people: 'Данные о людях', sameSite: 'На той же площадке', details: 'Подробности и источники', roles: 'Организации и их роли',
  index: 'Объекты со ссылкой на ВСН или ГОСТ',
  coverage: 'Мы учитываем все объекты из разделов «Применение» и «Происшествия», для которых в документах названа хотя бы одна из двух норм. Объектов с доступным полным текстом хотя бы одного такого документа — {count}.',
  lab: 'лаборатории на месторождении «Песчанка»',
  overlap: 'В проекте {lab} упомянуты оба документа. В общем итоге лаборатория учтена один раз. По этим ссылкам нельзя определить, сколько предприятий внедрили изобретения Крикунова.'
 },
 en: {
  locale: 'en-GB',
  grades: {documented:'Documented', reported:'Reported by a source', disputed:'Sources disagree', unknown:'Unconfirmed'},
  qualifications: {
   uncertain:'Approximate figure', repeat:'Repeat report on the same group',
   alternate:'Another estimate for the same case', context:'For comparison', unquantified:'Number of people unknown'
  },
  incidents: 'What happened between the detection of a leak and people leaving the danger zone? In each case we need to establish who noticed the danger, what the automatic systems did and how people responded. A similarity to the problems Nikolai Krikunov worked on does not in itself show that anyone used his inventions.',
  practice: 'Technical reviewers and designers cited documents that Nikolai Krikunov helped prepare. Some sources show how designers chose where to place sensors. Others describe equipment already in use at a plant.',
  sampleHeading: 'How sample analysis differs from an automatic alarm',
  sample: 'Krikunov and his co-inventors designed their detector tube to analyse a single gas sample. The length of the band that changed colour indicated the concentration of monoethanolamine vapour.',
  narbonne: 'Narbonne',
  alarm: 'A fixed system can sound an alarm and activate protective equipment automatically. This happened while a tank car was being unloaded in {place}. The report on the ammonia leak describes how the system responded. It does not name the manufacturer of the instruments.',
  standardsHeading: 'Krikunov’s role in drawing up the standards',
  standards: 'The standard on harmful substances, GOST 12.1.007-76, lists Krikunov among its authors. VSN 64-86 names him as one of those responsible for carrying out the work. These guidelines covered the choice of locations for taking air samples and installing sensors.',
  evidence: 'A reference to a standard in a design shows what the designer drew on. Separate evidence is needed to establish whether an instrument was installed, how it operated or what part it played in an incident. Someone who drafted a standard may have had no part in designing a particular facility.',
  dateUnknown: 'Date unknown', yearUnknown: 'Year of document unknown', industryUnknown: 'Sector unknown',
  reference: 'Reference to {document}', loss: 'The death covered by this assessment', counter: 'Another account',
  people: 'Figures for the people involved', sameSite: 'At the same site', details: 'Details and sources', roles: 'Organisations and their roles',
  index: 'Sites with references to VSN or GOST',
  coverage: 'We count every site in the Applications and Incidents sections for which the documents cite at least one of the two standards. For {count} sites, at least one such document is available in full.',
  lab: 'laboratory at the Peschanka deposit',
  overlap: 'The design for the {lab} cites both documents. The laboratory counts only once in the total. These references cannot tell us how many plants used Krikunov’s inventions.'
 },
 de: {
  locale: 'de-DE',
  grades: {documented:'Dokumentarisch belegt', reported:'Laut Quelle', disputed:'Widersprüchliche Quellenangaben', unknown:'Unbestätigt'},
  qualifications: {
   uncertain:'Ungefähre Angabe', repeat:'Erneute Angabe zu derselben Gruppe',
   alternate:'Andere Schätzung zum selben Fall', context:'Zum Vergleich', unquantified:'Personenzahl unbekannt'
  },
  incidents: 'Was geschah zwischen der Entdeckung des Lecks und dem Verlassen des Gefahrenbereichs? Für jeden Fall ist zu klären, wer die Gefahr bemerkte, wie die Automatik reagierte und wie die Menschen handelten. Die Ähnlichkeit mit den Aufgaben, an denen Nikolai Krikunow arbeitete, belegt für sich genommen keinen Einsatz seiner Erfindungen.',
  practice: 'Gutachter und Planer verwiesen auf Dokumente, an denen Nikolai Krikunow mitgearbeitet hatte. Einige Quellen zeigen, wie die Standorte der Sensoren ausgewählt wurden. Andere beschreiben Geräte, die im Betrieb bereits im Einsatz waren.',
  sampleHeading: 'Wie sich die Analyse einer Probe von der automatischen Alarmierung unterscheidet',
  sample: 'Das Prüfröhrchen von Krikunow und seinen Miterfindern diente zur Analyse einer einzelnen Gasprobe. Die Konzentration des Monoethanolamindampfs ließ sich an der Länge der verfärbten Schicht ablesen.',
  narbonne: 'Narbonne',
  alarm: 'Eine ortsfeste Anlage kann selbsttätig Alarm auslösen und Schutzmaßnahmen einleiten. So geschah es beim Entladen eines Kesselwagens in {place}. Der Bericht über den Ammoniakaustritt beschreibt, wie die Automatik reagierte. Der Gerätehersteller wird nicht genannt.',
  standardsHeading: 'Krikunows Mitarbeit an Normen und Richtlinien',
  standards: 'Die Norm GOST 12.1.007-76 über Schadstoffe nennt Krikunow als einen ihrer Verfasser. In der Branchenrichtlinie WSN 64-86 ist er als einer der ausführenden Mitarbeiter aufgeführt. Die Richtlinie regelte die Wahl der Stellen für die Entnahme von Luftproben und die Installation von Sensoren.',
  evidence: 'Ein Normverweis in den Planungsunterlagen zeigt, worauf sich die Planung stützte. Einbau, Betrieb und Funktion eines Geräts bei einem Unfall müssen gesondert belegt werden. Wer an einer Norm mitwirkte, war nicht zwangsläufig an der Planung einer bestimmten Anlage beteiligt.',
  dateUnknown: 'Datum unbekannt', yearUnknown: 'Jahr des Dokuments unbekannt', industryUnknown: 'Branche unbekannt',
  reference: 'Verweis auf {document}', loss: 'Auf welchen Todesfall sich die Einschätzung bezieht', counter: 'Abweichende Darstellung',
  people: 'Angaben zu den betroffenen Personen', sameSite: 'Am selben Standort', details: 'Einzelheiten und Quellen', roles: 'Organisationen und ihre Aufgaben',
  index: 'Standorte mit Verweisen auf WSN oder GOST',
  coverage: 'Wir zählen alle Standorte aus den Abschnitten „Anwendung“ und „Unfälle“, für die in den Unterlagen mindestens eines der beiden Regelwerke genannt wird. Für {count} Standorte liegt mindestens ein solches Dokument im Volltext vor.',
  lab: 'Labors an der Lagerstätte „Pestschanka“',
  overlap: 'Die Planungsunterlagen des {lab} nennen beide Regelwerke. In der Gesamtzahl ist das Labor nur einmal enthalten. Aus den Verweisen lässt sich nicht ableiten, wie viele Betriebe Krikunows Erfindungen einsetzten.'
 },
 es: {
  locale: 'es-ES',
  grades: {documented:'Consta en un documento', reported:'Según la fuente', disputed:'Las fuentes discrepan', unknown:'Sin confirmar'},
  qualifications: {
   uncertain:'Cifra aproximada', repeat:'Datos repetidos sobre el mismo grupo',
   alternate:'Otra estimación para el mismo caso', context:'Para comparar', unquantified:'Número de personas desconocido'
  },
  incidents: '¿Qué ocurrió entre la detección de la fuga y la salida de las personas de la zona de peligro? En cada caso importa saber quién advirtió el peligro, cómo reaccionaron los sistemas automáticos y cómo actuaron las personas. La semejanza con los problemas que estudió Nikolái Krikunov no demuestra por sí sola que se utilizaran sus invenciones.',
  practice: 'Peritos y proyectistas citaron documentos en cuya elaboración participó Nikolái Krikunov. Algunas fuentes permiten saber cómo se elegían los lugares donde instalar los sensores. Otras describen equipos que ya funcionaban en la planta.',
  sampleHeading: 'En qué se diferencia el análisis de una muestra de una alarma automática',
  sample: 'El tubo detector de Krikunov y sus coautores servía para analizar una sola muestra de gas. La longitud de la franja que cambiaba de color indicaba la concentración de vapor de monoetanolamina.',
  narbonne: 'Narbona',
  alarm: 'Un sistema fijo puede dar la alarma y activar los mecanismos de protección de forma automática. Así ocurrió durante la descarga de un vagón cisterna en {place}. El informe sobre la fuga de amoníaco describe la actuación del sistema automático. No identifica al fabricante de los instrumentos.',
  standardsHeading: 'La participación de Krikunov en la elaboración de las normas',
  standards: 'Krikunov figura entre quienes elaboraron la norma GOST 12.1.007-76 sobre sustancias nocivas. En las VSN 64-86 se le menciona como uno de los responsables de la ejecución del proyecto. Estas directrices trataban de la elección de los puntos de toma de muestras de aire y de instalación de sensores.',
  evidence: 'La cita de una norma en un proyecto indica en qué se basó el proyectista. Para saber si se instaló un instrumento, cómo funcionó o qué papel desempeñó en un accidente hacen falta pruebas específicas. Quien redactó una norma pudo no intervenir en el diseño de una instalación concreta.',
  dateUnknown: 'Fecha desconocida', yearUnknown: 'Año del documento desconocido', industryUnknown: 'Sector desconocido',
  reference: 'Referencia a {document}', loss: 'A qué fallecimiento se refiere la estimación', counter: 'Otra versión',
  people: 'Datos sobre las personas', sameSite: 'En las mismas instalaciones', details: 'Detalles y fuentes', roles: 'Organizaciones y sus funciones',
  index: 'Instalaciones con referencias a las VSN o a la norma GOST',
  coverage: 'Contamos todas las instalaciones de los apartados «Aplicaciones» e «Incidentes» cuya documentación cita al menos una de las dos normas. Para {count} instalaciones se dispone del texto íntegro de al menos uno de esos documentos.',
  lab: 'laboratorio del yacimiento de Peschanka',
  overlap: 'El proyecto del {lab} menciona ambos documentos. En el total, el laboratorio se cuenta una sola vez. Estas referencias no permiten saber cuántas empresas utilizaron las invenciones de Krikunov.'
 },
 ja: {
  locale: 'ja-JP',
  grades: {documented:'文書で確認', reported:'資料の記載による', disputed:'資料間で相違あり', unknown:'未確認'},
  qualifications: {
   uncertain:'概数', repeat:'同じ集団についての重複報告',
   alternate:'同じ事例についての別の推計', context:'比較用', unquantified:'人数不明'
  },
  incidents: '漏えいの発見から人々が危険区域を離れるまでに何が起きたのでしょうか。事例ごとに、誰が危険に気づき、自動装置がどう作動し、人々がどう行動したかを確かめる必要があります。ニコライ・クリクノフが取り組んだ課題と似ているだけでは、彼の発明が使われたとは言えません。',
  practice: '審査担当者や設計者は、ニコライ・クリクノフが作成に携わった文書を引用しています。センサーの設置場所をどのように選んだかが分かる資料もあれば、工場ですでに稼働していた機器を記述した資料もあります。',
  sampleHeading: '試料の分析と自動警報の違い',
  sample: 'クリクノフらが開発した検知管は、採取した気体の試料を一つずつ分析するためのものでした。変色した部分の長さからモノエタノールアミン蒸気の濃度を読み取りました。',
  narbonne: 'ナルボンヌ',
  alarm: '固定式のシステムは、自動で警報を出し、保護装置を作動させることができます。{place}でのタンク貨車の荷下ろし中に、実際にこうした動作がありました。アンモニア漏えいの報告には自動装置の動作が記されていますが、機器の製造元は記載されていません。',
  standardsHeading: '規格や指針の作成にクリクノフがどう関わったか',
  standards: '有害物質に関する規格GOST 12.1.007-76には、作成者の一人としてクリクノフの名があります。VSN 64-86では実務担当者の一人として記載されています。この指針は、空気の採取場所とセンサーの設置場所の選び方を定めたものです。',
  evidence: '設計資料に規格の引用があれば、設計者が何を参考にしたかが分かります。機器の設置や稼働の実態、事故時に果たした役割を確かめるには、それぞれ別の裏付けが必要です。規格の作成者が個々の施設の設計に関わったとは限りません。',
  dateUnknown: '日付不明', yearUnknown: '文書の作成年不明', industryUnknown: '業種不明',
  reference: '{document}を引用', loss: 'この評価の対象となった死亡事例', counter: '異なる記述',
  people: '人数と被害の記録', sameSite: '同じ施設での事故', details: '詳細と出典', roles: '関係組織とその役割',
  index: '資料にVSNまたはGOSTの引用がある施設',
  coverage: '「実用例」と「事故」の両方から、資料に二つの規格・指針の少なくとも一方が明記された施設をすべて数えています。そのうち、該当する資料を少なくとも1件、全文で確認できる施設は{count}か所です。',
  lab: 'ペスチャンカ鉱床の分析実験棟',
  overlap: '{lab}の設計資料は両方の文書を引用しています。総数ではこの分析実験棟を1か所と数えています。こうした引用からは、クリクノフの発明を採用した企業の数は分かりません。'
 }
}
