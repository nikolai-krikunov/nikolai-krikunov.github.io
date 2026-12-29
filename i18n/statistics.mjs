// Numeric values and links come exclusively from the common calculation.
const lang=['ru','en','de','es','ja']
const table=`title|Что показывают документы|What the records show|Was die Quellen belegen|Qué demuestran los documentos|資料から分かること
topic|Николай Крикунов · Практическое значение работ|Nikolai Krikunov · Impact of the work|Nikolai Krikunow · Bedeutung der Arbeiten|Nikolái Krikunov · Aplicación de sus trabajos|ニコライ・クリクノフの研究とその応用
lead|Сколько жизней спасли разработки Крикунова, установить пока нельзя. В Колумбусе пострадавших спасли пожарные. Комиссия отдельно оценила, что могло изменить раннее оповещение. Связь с Крикуновым не доказана.|The number of lives saved by Krikunov’s work remains unknown. In Columbus, firefighters rescued injured workers. Investigators separately assessed what earlier warning might have changed. No link to Krikunov has been established.|Wie viele Menschenleben Krikunows Arbeiten gerettet haben, ist unbekannt. In Columbus rettete die Feuerwehr Verletzte. Die Untersuchungsbehörde bewertete getrennt, was eine frühere Warnung hätte ändern können. Ein Bezug zu Krikunow ist nicht belegt.|Se desconoce cuántas vidas salvaron los trabajos de Krikunov. En Columbus, los bomberos rescataron a trabajadores heridos. La comisión evaluó por separado qué habría podido cambiar una alerta temprana. No se ha demostrado un vínculo con Krikunov.|クリクノフの研究によって救われた人数は不明です。コロンバスでは消防隊が負傷者を救出しました。調査委員会は早期警報で被害を防げた可能性を別に評価しました。クリクノフの研究との関連は確認されていません。
scope|Выборка из архива проекта. Категории могут пересекаться. Прочерк означает, что число не установлено. Ноль в счётчике означает отсутствие записей в выборке.|Project archive sample. Categories can overlap. A dash means unknown. A count of zero means no matching record.|Stichprobe aus dem Projektarchiv. Kategorien können sich überschneiden. Ein Strich bedeutet unbekannt. Ein Zählerstand von null bedeutet keine passenden Einträge.|Muestra del archivo del proyecto. Las categorías se solapan. La raya indica un dato desconocido. Un recuento de cero indica que no hay registros coincidentes.|プロジェクトの収集資料を対象とし、分類には重複があります。横線は人数不明、件数のゼロは該当記録なしを示します。
all|Вся выборка|Whole sample|Gesamte Auswahl|Toda la muestra|全資料
name|Имя|Name|Name|Nombre|氏名
work|Номер изобретения|Invention number|Erfindungsnummer|Número de invención|発明番号
standard|ГОСТ 12.1.007-76|GOST 12.1.007-76|GOST 12.1.007-76|GOST 12.1.007-76|GOST 12.1.007-76
rule|ВСН 64-86|VSN 64-86|WSN 64-86|VSN 64-86|VSN 64-86
analogy|Сходная задача или принцип|Similar task or principle|Ähnliche Aufgabe oder Funktionsweise|Función o principio similar|類似の目的・原理
substance|Совпадение вещества|Same substance|Gleicher Stoff|Misma sustancia|同一物質
unknown|Связь не установлена|Link unknown|Bezug ungeklärt|Vínculo desconocido|関連不明
facilities|Объекты|Sites|Objekte|Instalaciones|対象施設
applications|Сопоставления|Comparisons|Zuordnungen|Comparaciones|照合記録
events|Происшествия|Incidents|Ereignisse|Sucesos|事故
death|Погибли|Deaths|Todesfälle|Fallecidos|死者
rescue|Спасли пожарные|Rescued by firefighters|Von der Feuerwehr gerettet|Rescatados por bomberos|消防隊による救出
preventable|Смерти, которые, по оценке комиссии, можно было предотвратить|Potentially preventable deaths|Möglicherweise vermeidbare Todesfälle|Muertes posiblemente evitables|防げた可能性のある死亡
activation|События со срабатыванием|Incidents with activation|Ereignisse mit Auslösung|Sucesos con activación|装置作動のあった事故
signals|Сработала сигнализация или другая система|Alarm or other system activated|Alarm oder anderes System ausgelöst|Se activó una alarma u otro sistema|警報などが作動した事故
observations|Наблюдения|Observations|Beobachtungen|Observaciones|観察記録
sources|Источники в обоснованиях|Supporting sources|Belegquellen|Fuentes de respaldo|根拠資料
origins|Группы происхождения источников|Source groups|Quellengruppen|Grupos de fuentes|出典グループ
participants|Организации с указанной ролью|Organisations with a stated role|Organisationen mit belegter Rolle|Entidades con función identificada|役割が分かる組織
eventSites|Объекты с происшествиями|Sites with incidents|Objekte mit Ereignissen|Instalaciones con sucesos|事故があった施設
normSites|Объекты с упоминанием ГОСТ или ВСН|Sites with GOST or VSN references|Objekte mit Bezug auf GOST oder VSN|Instalaciones con referencias a GOST o VSN|GOST・VSNへの言及がある施設
normFull|Из них с полным текстом хотя бы одной публикации|Of these, sites with at least one full text|Davon mit mindestens einem Volltext|De ellas, con al menos un texto completo|うち少なくとも1件の全文を確認した施設
normPairs|Пары «объект и документ»|Site–standard pairs|Paare aus Objekt und Norm|Pares de instalación y norma|施設と規格の組合せ
normEvents|Происшествия с упоминанием нормы|Incidents with a standards reference|Ereignisse mit Normverweis|Sucesos con mención de una norma|規格への言及がある事故
atExit|Случаи выхода или перемещения людей|Incidents involving exit or relocation|Ereignisse mit Verlassen oder Verlegung|Sucesos con salida o traslado de personas|退出・移動を伴う事故
exitKnown|Из них с числом вышедших или перемещённых|Of these, with a stated headcount|Davon mit Angabe zur Personenzahl|De ellos, con cifra de personas|うち人数の記載あり
withLoss|Происшествия с числом погибших|Incidents with a death count|Ereignisse mit Todeszahlen|Sucesos con cifra de fallecidos|死亡人数の記録がある事故
withCount|События с числом спасённых|Incidents with a rescue count|Ereignisse mit Zahl der Geretteten|Sucesos con cifra de rescatados|救出人数の記録がある事故
withEstimate|События с оценкой комиссии в людях|Incidents with a quantitative assessment|Ereignisse mit bezifferter Einschätzung|Sucesos con evaluación cuantitativa|調査で人数の推定がある事故
signalRecords|Отдельные записи о срабатывании|Individual activation records|Einträge zur Auslösung|Registros de activación|作動の個別記録
directSignal|Срабатывание с прямой связью с работой|Activations directly linked to the work|Auslösung mit direktem Bezug zur Arbeit|Activaciones vinculadas directamente al trabajo|研究と直接関連づけられた作動
design|Предметный проект|Site-specific design|Objektbezogene Planung|Proyecto específico|個別設計
annex|Регламент в приложении|Procedure in an annex|Regelwerk im Anhang|Procedimiento anexo|付録の規定
review|Проверка проекта или объекта|Project or site review|Prüfung|Revisión del proyecto o instalación|計画・施設の審査
operation|Действующий контроль|Monitoring in operation|Überwachung in Betrieb|Control en funcionamiento|稼働中の監視
purchase|Закупка|Procurement|Beschaffung|Compra|調達
acceptance|Приёмка|Acceptance|Abnahme|Recepción|検収
mention|Упоминание в материалах дел|Mention in case records|Erwähnung in Verfahrensakten|Mención en expedientes|事件資料への記載
full|полный текст|full text|Volltext|texto completo|全文
gostContext|Погибли в делах с упоминанием ГОСТ, причина не установлена по этой ссылке|Deaths in cases citing GOST, no causal link established by the citation|Todesfälle in Akten mit GOST-Verweis, kein Kausalnachweis durch den Verweis|Muertes en casos que citan GOST, sin causalidad demostrada por la cita|GOSTに言及した事例の死亡者数（因果関係は未確認）
personalSaved|Спасены благодаря работам Крикунова|Lives saved by Krikunov’s work|Durch Krikunows Arbeiten gerettete Menschen|Vidas salvadas por los trabajos de Krikunov|クリクノフの研究で救われた人数
personalPreventable|Можно было спасти благодаря его работам|Lives potentially savable through his work|Durch seine Arbeiten möglicherweise vermeidbare Todesfälle|Muertes que sus trabajos podrían haber evitado|研究で防げた可能性のある死亡者数
shift|Персонал на площадке в смену|Staff on site during the shift|Personal auf dem Gelände während der Schicht|Personal presente durante el turno|当該勤務時間帯の在場者
present|На объекте|Present on site|Vor Ort|Presentes|施設内にいた人
zone|В опасной зоне|In the danger zone|Im Gefahrenbereich|En la zona de peligro|危険区域内
task|На конкретной работе|On a specific task|Bei einer bestimmten Tätigkeit|En una tarea concreta|特定の作業
responders|Участники ликвидации|Responders|Einsatzkräfte|Personal de intervención|対応要員
self_exit|Самостоятельный выход|Self-evacuation|Selbstständiges Verlassen|Salida por cuenta propia|自主避難
transfer|Перевод в другое место|Relocated|Verlegung|Traslado|別の場所へ移動
assisted_exit|Выход с помощью коллеги|Exit with a colleague’s help|Verlassen mit Hilfe eines Kollegen|Salida con ayuda de un compañero|同僚の助けによる退出
evacuation|Эвакуация|Evacuation|Evakuierung|Evacuación|避難
injury|Травмы и поражения|Injuries and harmful exposure|Verletzungen und Gesundheitsschäden|Lesiones y daños a la salud|負傷・健康被害
affected|Пострадавшие, включая погибших|Casualties including fatalities|Betroffene einschließlich Todesopfern|Víctimas, incluidos los fallecidos|死亡者を含む被災者
hospital|В больнице|Hospital cases|Im Krankenhaus|En el hospital|病院での処置
care|Медицинский осмотр|Medical assessment|Ärztliche Untersuchung|Evaluación médica|診察
finding|Обстоятельства|Findings|Feststellungen|Circunstancias|状況
assessment|Оценка|Assessment|Einschätzung|Evaluación|評価
intervention|Вмешательство|Intervention|Eingriff|Intervención|対応
shelter|Укрытие|Sheltering|Schutz vor Ort|Refugio|屋内退避
observed|Отдельная группа|Separate measure|Eigene Kennzahl|Medida separada|別指標
loss|Учтено в потерях|Included in deaths|Als Todesfall gezählt|Incluido en fallecidos|死亡者数に算入
conditional|Условная оценка, входит в потери|Conditional, already in deaths|Bedingt, bereits unter Todesfällen|Condicional, incluido en fallecidos|条件付き推定、死亡者数に含む
uncertain|Округлённая оценка|Approximate figure|Näherungswert|Cifra aproximada|概数
repeat|Повтор, исключено|Duplicate, excluded|Duplikat, ausgeschlossen|Repetido, excluido|重複のため除外
alternate|Другая сводка, отдельно|Alternative report, separate|Abweichende Angabe, separat|Otra versión, por separado|別資料、別記
context|Только контекст|Context only|Nur Kontext|Solo contexto|参考値
unquantified|Без числа|Not quantified|Ohne Zahl|Sin cifra|人数不明
evidence|По документу|Documented|Belegt|Documentado|資料で確認
reported|По сообщению|Reported|Berichtet|Según información publicada|報告による
disputed|Спорно|Disputed|Strittig|En disputa|異論あり
connection|Связь|Connection|Bezug|Relación|関連性
points|Показатели|Measures|Kennzahlen|Indicadores|指標
cases|Разбор по людям|People by incident|Personen je Ereignis|Personas por suceso|事故別の人数
records|Проверить основания|Inspect evidence|Belege prüfen|Ver fuentes|根拠を確認
local|Местная копия|Local copy|Lokale Kopie|Copia local|保存資料
details|Тексты источников и пояснения редактора доступны на русском языке. Число рядом с типом связи относится только к данной категории. Не складывайте строки.|Source notes and editorial comments are in Russian. Counts refer to the selected category only. Do not add the rows.|Quellenhinweise und Erläuterungen sind auf Russisch. Die Zahlen gelten nur für die jeweilige Kategorie. Zeilen nicht addieren.|Las notas y los comentarios están en ruso. Las cifras se refieren a cada categoría. No sume las filas.|出典注記・解説はロシア語です。数値は各分類に限ったもので、行を合計しないでください。
contextOnly|Карточки с пометкой «Только контекст» помогают проверить связь. Их числа в этот итог не входят.|Context records help check the link. Their figures are excluded from this total.|Kontextbelege dienen der Prüfung des Zusammenhangs. Ihre Zahlen fließen nicht in diese Summe ein.|Las fichas de contexto permiten comprobar la relación. Sus cifras se excluyen del total.|背景資料は関連性の検討用です。記載された数値はこの合計に含めません。
caseLabel|Выберите происшествие|Choose an incident|Ereignis auswählen|Seleccione un suceso|事故を選択
amount|Человек|People|Personen|Personas|人数
trace|Основания и другие версии|Evidence and other accounts|Belege und weitere Angaben|Fuentes y otras versiones|根拠とその他の記録
caseHelp|Каждая строка описывает одну группу. Один человек может входить в несколько строк. Прочерк при наличии ссылки ведёт к объяснению, почему число не выбрано.|Each row describes a group. People can appear in more than one row. If a dash has a reference, follow it to see why no figure was selected.|Jede Zeile beschreibt eine Gruppe. Personen können in mehreren Zeilen vorkommen. Die Belege neben einem Strich erklären, warum keine Zahl übernommen wurde.|Cada fila describe un grupo. Una persona puede figurar en varias filas. Las referencias junto a un guion explican por qué no se eligió una cifra.|各行は一つの集団を示します。同じ人が複数の行に含まれる場合があります。数値が「—」で参照先がある場合は、採用しなかった理由を確認できます。
noProof|В этой выборке нет численного подтверждения с требуемой связью. Прочие исходы приведены отдельно.|No quantified outcome with this link in the sample. Other outcomes are listed separately.|Kein bezifferter Nachweis mit diesem Bezug. Andere Folgen sind separat aufgeführt.|No hay resultados cuantificados con este vínculo en la muestra. Los demás resultados se muestran por separado.|該当する関係を裏付ける人数は確認できません。ほかの結果は別記しています。
noRecord|В этой выборке нет записей по данному критерию.|No matching records in this sample.|Keine passenden Einträge in dieser Auswahl.|No hay registros que cumplan este criterio.|該当する記録はありません。
back|Сбросить фильтры|Reset filters|Filter zurücksetzen|Restablecer filtros|絞り込みを解除
opposed|Возражение|Counterevidence|Gegenbeleg|Prueba en contra|反証
search|Поиск по русскому тексту или ID|Search Russian text or ID|Im russischen Text oder nach ID suchen|Buscar texto en ruso o ID|ロシア語本文・IDを検索
related|Связанные записи|Related records|Verknüpfte Einträge|Registros relacionados|関連記録`
export const labels=Object.fromEntries(lang.map((l,i)=>{
 const d={}
 for(const line of table.split('\n')){
  const a=line.split('|')
  if(a.length!==6||!a[i+1]||d[a[0]])throw Error(line)
  d[a[0]]=a[i+1]
 }
 for(const k of ['design','annex','review','operation','purchase','acceptance','mention'])d[k+'Full']=d[k]+' · '+d.full
 return [l,d]
}))
