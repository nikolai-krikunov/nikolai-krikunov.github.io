import assert from 'node:assert/strict'
const locales=['ru','en','de','es','ja']
const lines=`Применение|Applications|Anwendung|Aplicaciones|実用例
Проекты, экспертизы и работа оборудования|Design, expert reviews and equipment in use|Planung, Gutachten und Anlagenbetrieb|Proyectos, dictámenes y equipos en funcionamiento|設計・審査・機器の運用
Происшествия|Incidents|Unfälle|Incidentes|事故
Как действовала защита при авариях|How safeguards performed in accidents|Schutzmaßnahmen bei Unfällen|Cómo actuaron los sistemas de protección|事故時の保護措置
География|Locations|Standorte|Lugares|地域
География предприятий и происшествий|Industrial sites and incident locations|Standorte der Betriebe und Unfallorte|Instalaciones y lugares de los incidentes|事業所と事故の発生場所
Статистика|Statistics|Statistik|Estadísticas|統計
Последствия для людей и методика подсчёта|Effects on people and how we counted them|Folgen für Menschen und Zählweise|Consecuencias para las personas y método de recuento|人的被害と集計方法
Литература|Literature|Literatur|Bibliografía|文献
Научные упоминания и зарубежные аналоги|Citations and related technologies abroad|Fachliteratur und vergleichbare Verfahren im Ausland|Citas científicas y técnicas similares en otros países|学術文献での言及と海外の類似技術
Справки|Research notes|Dossiers|Fichas|調査資料
Справки и первоисточники|Research notes and primary sources|Dossiers und Originalquellen|Fichas de investigación y fuentes primarias|調査資料と一次資料
История|History|Verlauf|Historial|更新履歴
История изменений|Change history|Änderungsverlauf|Historial de cambios|更新履歴
Разделы исследования|Research sections|Untersuchungsbereiche|Secciones de la investigación|調査項目
Документы о Коврове и Иркинской ГТЭС|Documents on Kovrov and the Irkinskaya plant|Dokumente zu Kowrow und zum Gasturbinenkraftwerk Irkinskaja|Documentos sobre Kóvrov y la central de Irkínskaya|コヴロフとイルキンスカヤ発電所の資料
Ковров|Kovrov|Kowrow|Kóvrov|コヴロフ
Иркинская ГТЭС|Irkinskaya power plant|Gasturbinenkraftwerk Irkinskaja|Central de Irkínskaya|イルキンスカヤ発電所
Что известно о последствиях для людей|What we know about the effects on people|Was über die Folgen für Menschen bekannt ist|Qué sabemos de las consecuencias para las personas|人的被害について分かっていること
Хронология публикаций и изобретений →|Timeline of publications and inventions →|Publikationen und Erfindungen im Zeitverlauf →|Cronología de publicaciones e inventos →|刊行物と発明の年表 →
Версия|Version|Version|Versión|版
Последние изменения|Recent changes|Letzte Änderungen|Cambios recientes|最近の更新
Вся история публикаций →|Full publication history →|Alle früheren Fassungen →|Historial completo de publicaciones →|すべての更新履歴 →
Опубликовано|Published|Veröffentlicht|Publicación|公開日
Предложение на GitHub|Proposal on GitHub|Vorschlag auf GitHub|Propuesta en GitHub|GitHub での提案
Основания|Supporting sources|Belege|Fuentes de respaldo|根拠資料
← Все версии|← All versions|← Alle Fassungen|← Todas las versiones|← すべての版
← К биографии|← Back to the biography|← Zur Biografie|← Volver a la biografía|← 略歴に戻る
неполный текст|partial text|Textauszug|texto parcial|本文の一部
Работа коллектива|Team publication|Arbeit der Gruppe|Trabajo del equipo|共同研究
Упоминание в литературе|Literature citation|Literaturverweis|Cita bibliográfica|文献での言及
Патентный поиск|Patent search|Patentrecherche|Búsqueda de patentes|特許調査
Методика или проектирование|Method or design|Verfahren oder Planung|Método o diseño|手法・設計
Технологическая параллель|Comparable technology|Vergleichbare Technik|Tecnología similar|類似技術
Для сопоставления|For comparison|Zum Vergleich|Para comparar|比較用
Отраслевая инструкция|Industry guidelines|Branchenrichtlinie|Instrucción sectorial|業種別指針
Япония и Gastec|Japan and Gastec|Japan und Gastec|Japón y Gastec|日本とガステック
Места в источниках|Where to look in the sources|Fundstellen|Pasajes de las fuentes|出典の該当箇所
Публикации и аналоги|Publications and parallels|Literatur und Parallelen|Publicaciones y técnicas similares|刊行物と類似技術
Франция|France|Frankreich|Francia|フランス
Россия|Russia|Russland|Rusia|ロシア
Казахстан|Kazakhstan|Kasachstan|Kazajistán|カザフスタン
Эстония|Estonia|Estland|Estonia|エストニア
СССР|USSR|UdSSR|URSS|ソ連
Канада|Canada|Kanada|Canadá|カナダ
Украина|Ukraine|Ukraine|Ucrania|ウクライナ
США|USA|USA|EE. UU.|米国
Беларусь|Belarus|Belarus|Bielorrusia|ベラルーシ
Химическая промышленность|Chemicals|Chemische Industrie|Industria química|化学工業
Энергетика и теплоснабжение|Power and heating|Strom- und Wärmeversorgung|Energía y calefacción|電力・熱供給
Автостоянки|Car parks|Parkgaragen|Aparcamientos|駐車場
Добыча и переработка руд|Mining and ore processing|Bergbau und Erzaufbereitung|Minería y tratamiento de minerales|鉱業・選鉱
Обращение с отходами|Waste management|Abfallwirtschaft|Gestión de residuos|廃棄物処理
Пищевая промышленность|Food processing|Lebensmittelindustrie|Industria alimentaria|食品工業
Нефть и газ|Oil and gas|Öl und Gas|Petróleo y gas|石油・ガス
Транспорт и порты|Transport and ports|Verkehr und Häfen|Transporte y puertos|運輸・港湾
Спортивные объекты|Sports facilities|Sportstätten|Instalaciones deportivas|スポーツ施設
Водоотведение|Wastewater|Abwasserentsorgung|Saneamiento|下水道
Благоустройство|Municipal maintenance|Kommunale Dienste|Servicios municipales|都市環境整備
Не установлена|Unknown|Unbekannt|Sin determinar|不明
Проект|Design|Planung|Proyecto|設計
Экспертиза|Expert review|Begutachtung|Dictamen técnico|専門審査
Приложенный регламент|Appended procedure|Beigefügte Verfahrensvorschrift|Procedimiento adjunto|添付規程
Эксплуатация|Operation|Betrieb|Funcionamiento|運用
Срабатывание|Activation|Auslösung|Activación|作動
Упоминание в деле|Cited in proceedings|Erwähnung im Verfahren|Mención en el expediente|事件記録での言及
Обстоятельства|Circumstances|Umstände|Circunstancias|状況
Оценка|Assessment|Bewertung|Evaluación|評価
Действия персонала|Staff response|Maßnahmen des Personals|Actuación del personal|従業員の対応
Укрытие|Sheltering|Schutz im Gebäude|Refugio|屋内退避
Год|Year|Jahr|Año|年
Страна|Country|Land|País|国
Отрасль|Industry|Branche|Sector|業種
Связь с работами|Link to the work|Bezug zu den Arbeiten|Vínculo con los trabajos|研究との関連
Этап или действие|Stage or action|Phase oder Maßnahme|Etapa o actuación|段階・対応
Год неизвестен|Year unknown|Jahr unbekannt|Año desconocido|年不明
Все|All|Alle|Todos|すべて
Фильтры подборки|Filter records|Einträge filtern|Filtrar registros|絞り込み
Сбросить|Reset|Zurücksetzen|Restablecer|リセット
Показано {n} из {m}|Showing {n} of {m}|{n} von {m} angezeigt|Se muestran {n} de {m}|全{m}件中{n}件を表示
Совпадений нет. Сбросьте фильтры.|No matches. Reset the filters.|Keine Treffer. Filter zurücksetzen.|Sin resultados. Restablezca los filtros.|該当なし。条件をリセットしてください。
изучен фрагмент|excerpt consulted|Auszug geprüft|fragmento consultado|抜粋を確認
запись каталога|catalogue record|Katalogeintrag|registro de catálogo|目録情報
доступ к оригиналу требует проверки|access to the original needs checking|Zugang zum Original ungeklärt|acceso al original pendiente de verificación|原資料の閲覧可否は要確認
Копии и справки|Copies and notes|Kopien und Dossiers|Copias y fichas|複製と調査資料
По теме|Related notes|Passende Dossiers|Fichas relacionadas|関連資料
другой записи об этом случае|another account of this incident|einem anderen Eintrag zu diesem Vorfall|otro registro de este incidente|同じ事故の別の記録
ВСН 64-86 · п. 2.14|VSN 64-86 · clause 2.14|WSN 64-86 · Ziff. 2.14|VSN 64-86 · apartado 2.14|VSN 64-86 第2.14項
Год относится к происшествию или, для объекта без происшествия, к документу. Связь и этап проверяются вместе по одной записи.|The year refers to the incident or, for sites without an incident, the document. Link and stage must match the same record.|Das Jahr bezieht sich auf den Unfall, sonst auf das Dokument. Bezug und Phase müssen im selben Eintrag übereinstimmen.|El año corresponde al incidente o, si no lo hay, al documento. El vínculo y la etapa deben coincidir en un mismo registro.|年は事故の発生年、事故がない場合は資料の年です。関連と段階は同じ記録内で照合します。
Год относится к публикации или утверждению документа. Ссылка в патентной экспертизе и сходство методов сами по себе не доказывают внедрения изобретения.|The year is that of publication or approval. A citation during patent examination or a similarity in methods alone does not establish that an invention was put into use.|Angegeben ist das Jahr der Veröffentlichung oder Genehmigung. Ein Verweis in der Patentprüfung oder eine ähnliche Methode allein belegt keine praktische Anwendung.|El año corresponde a la publicación o aprobación del documento. Una cita en un examen de patentes o una semejanza entre métodos no demuestra por sí sola que el invento se haya aplicado.|年は資料の刊行年または承認年です。特許審査での引用や手法の類似だけでは、発明の実用化を証明できません。
Авторские справки на русском языке можно скачать без входа в Google. Ссылки на исходные документы и номера страниц приведены отдельно. Часть публикаций доступна лишь во фрагментах.|These English research notes can be downloaded without signing in to Google. Original documents and page references are listed separately. Some publications are available only in part.|Die deutschsprachigen Dossiers lassen sich ohne Google-Anmeldung herunterladen. Originalquellen und Seitenangaben sind gesondert aufgeführt. Einige Publikationen liegen nur in Auszügen vor.|Las fichas en español se pueden descargar sin iniciar sesión en Google. Los documentos originales y las páginas se indican por separado. Algunas publicaciones solo están disponibles en parte.|日本語の調査資料は Google にログインせずにダウンロードできます。原資料へのリンクと該当ページは別記しています。一部の文献は抜粋のみ閲覧できます。
Документы и пределы выводов в научной биографии Н. И. Крикунова.|Sources and limits of the evidence in the scientific biography of N. I. Krikunov.|Quellen und Grenzen der Aussagen in der wissenschaftlichen Biografie von N. I. Krikunow.|Fuentes y límites de las conclusiones en la biografía científica de N. I. Krikunov.|N・I・クリクノフの研究活動に関する資料とその解釈の限界。`
const table=new Map(lines.split('\n').map(line=>{
 const row=line.split('|')
 assert(row.length===5&&row.every(Boolean),line)
 return [row[0],row]
}))
export function translator(lang){
 const column=locales.indexOf(lang)
 assert(column>=0)
 return key=>{assert(table.has(key),'Missing impact label '+key);return table.get(key)[column]}
}
