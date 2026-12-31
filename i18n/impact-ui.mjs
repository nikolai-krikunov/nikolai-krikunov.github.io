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

// Contextual references on work pages and in the literature index.
export const referenceText={
 "ru": {
  "norm": "Где ссылались на стандарт и указания",
  "scope": "Эти источники показывают, как специалисты ссылались на коллективные работы. Сама ссылка не доказывает применения конкретного изобретения Крикунова.",
  "patent": "Ссылки в патентном поиске",
  "tubes": "ВНИИОТ ВЦСПС испытал в Ленинграде трубки на диэтиламин. ВНИИТБХП подготовил документацию на трубки для бутилацетата и хлора.",
  "slide": "В презентации НПФ «Полисервис» под схемой размещения сигнализаторов оксида углерода на автостоянке приведена ссылка на ВСН 64-86. На схеме говорится о датчиках, а пункт 2.14 указаний различает датчики и пробоотборные устройства.",
  "amendment": "Изменение № 2 к ГОСТ 12.1.007-76",
  "field56": "Что именно указано в поле 56",
  "indexNote": "Отметки 249 и 359–360 относятся к поисковому индексу РГБ. Сканы этих страниц не проверены. В двух версиях списка литературы Яковлева одна и та же статья получила разные номера.",
  "standardNote": "В разделе 14.8 монографии авторы сослались на ГОСТ. Номер 170 указывает на место в поисковом индексе РГБ. Полная страница не проверена.",
  "compare": "Сопоставить две записи",
  "otherGOST": "Где ещё приведён ГОСТ",
  "amendmentShort": "Изменение № 2",
  "indexBackup": "Старая ссылка на выпуск 1982 года в PDF недоступна. Открыть запись № 135703 в «Летописи»"
 },
 "en": {
  "norm": "References to the standard and the guidelines",
  "scope": "These sources cite collective works. A citation alone does not show that a particular invention by Krikunov was used.",
  "patent": "Patent search citations",
  "tubes": "ВНИИОТ ВЦСПС tested tubes for diethylamine in Leningrad. VNIITBKhP prepared documentation for butyl acetate and chlorine tubes.",
  "slide": "A presentation by Poliservis cites VSN 64-86 below a diagram showing the placement of carbon monoxide alarms in a car park. The diagram refers to sensors, while clause 2.14 of the guidelines distinguishes sensors from sampling devices.",
  "amendment": "Amendment No. 2 to GOST 12.1.007-76",
  "tubeNote": "The authors, who co-wrote the 1982 article with Krikunov, describe the work of two institutes. In Leningrad the trade unions’ occupational safety institute (ВНИИОТ ВЦСПС) developed detector tubes for several substances, including diethylamine, and conducted state acceptance tests on them. VNIITBKhP prepared technical documentation for such tests on tubes for butyl acetate and chlorine. The article also mentions the UG-2 and GKh-4.",
  "tubeLimit": "This page does not establish the composition of the indicator material tested in Leningrad or a link to inventor’s certificate No. 593140.",
  "field56": "What field 56 lists",
  "indexNote": "The numbers 249 and 359–360 refer to positions in the Russian State Library search index. The page scans were not checked. The same article has different numbers in two versions of Yakovlev’s bibliography.",
  "standardNote": "The authors cite GOST in section 14.8 of the monograph. The number 170 is a location in the Russian State Library search index. The full page was not checked.",
  "compare": "Compare the two entries",
  "otherGOST": "Other references to GOST",
  "amendmentShort": "Amendment No. 2",
  "indexBackup": "The original link in the PDF to the 1982 issue is unavailable. Open index entry No. 135703"
 },
 "de": {
  "norm": "Verweise auf die Norm und die Richtlinien",
  "scope": "Diese Quellen verweisen auf Gemeinschaftsarbeiten. Ein Verweis allein belegt keinen Einsatz einer bestimmten Erfindung Krikunows.",
  "patent": "Zitate in Patentrecherchen",
  "tubes": "ВНИИОТ ВЦСПС prüfte in Leningrad Röhrchen für Diethylamin. ВНИИТБХП erstellte Unterlagen für Röhrchen für Butylacetat und Chlor.",
  "slide": "Eine Präsentation von Poliservis verweist unter einer Skizze zur Anordnung von Kohlenmonoxidwarngeräten auf einem Parkplatz auf WSN 64-86. Die Skizze spricht von Sensoren, während Ziffer 2.14 der Richtlinien zwischen Sensoren und Probenahmeeinrichtungen unterscheidet.",
  "amendment": "Änderung Nr. 2 zu GOST 12.1.007-76",
  "tubeNote": "Die beiden Mitautoren Krikunows von 1982 beschreiben die Arbeit zweier Institute. Das Arbeitsschutzinstitut der Gewerkschaften (ВНИИОТ ВЦСПС) entwickelte in Leningrad Prüfröhrchen unter anderem für Diethylamin und führte staatliche Abnahmeprüfungen durch. Das ВНИИТБХП erstellte die technischen Unterlagen für solche Prüfungen an Röhrchen für Butylacetat und Chlor. Der Aufsatz erwähnt auch die Geräte УГ-2 und ГХ-4.",
  "tubeLimit": "Aus dieser Seite gehen weder die Zusammensetzung der in Leningrad geprüften Indikatormasse noch ein Bezug zum Urheberschein Nr. 593140 hervor.",
  "field56": "Was in Feld 56 steht",
  "indexNote": "249 und 359–360 sind Fundstellen im Suchindex der Russischen Staatsbibliothek. Die Scans dieser Seiten wurden nicht geprüft. In zwei Fassungen von Jakowlews Literaturverzeichnis hat derselbe Aufsatz unterschiedliche Nummern.",
  "standardNote": "In Abschnitt 14.8 der Monografie verweisen die Autoren auf die GOST-Norm. Die Zahl 170 bezeichnet eine Fundstelle im Suchindex der Russischen Staatsbibliothek. Die vollständige Seite wurde nicht geprüft.",
  "compare": "Beide Einträge vergleichen",
  "otherGOST": "Weitere Verweise auf die GOST-Norm",
  "amendmentShort": "Änderung Nr. 2",
  "indexBackup": "Der ursprüngliche Link in der PDF-Datei zur Ausgabe von 1982 ist nicht erreichbar. Eintrag Nr. 135703 öffnen"
 },
 "es": {
  "norm": "Referencias a la norma y las directrices",
  "scope": "Estas fuentes citan trabajos colectivos. Una cita por sí sola no demuestra el uso de una invención concreta de Krikunov.",
  "patent": "Citas en informes de búsqueda de patentes",
  "tubes": "En Leningrado, ВНИИОТ ВЦСПС ensayó tubos para dietilamina. ВНИИТБХП preparó la documentación de los tubos para acetato de butilo y cloro.",
  "slide": "Una presentación de Poliservis cita las VSN 64-86 al pie de un esquema de distribución de alarmas de monóxido de carbono en un aparcamiento. El esquema habla de sensores y el apartado 2.14 de las directrices distingue entre sensores y dispositivos de toma de muestras.",
  "amendment": "Modificación n.º 2 de la norma GOST 12.1.007-76",
  "tubeNote": "Los dos coautores de Krikunov en el artículo de 1982 describen el trabajo de dos institutos. En Leningrado, el instituto sindical de seguridad laboral (ВНИИОТ ВЦСПС) desarrolló tubos para detectar varias sustancias, entre ellas la dietilamina, y realizó las pruebas estatales de aceptación. El ВНИИТБХП preparó la documentación técnica para esas pruebas en tubos para acetato de butilo y cloro. El artículo también menciona los equipos УГ-2 y ГХ-4.",
  "tubeLimit": "Esta página no permite determinar la composición del material indicador ensayado en Leningrado ni establecer un vínculo con el certificado de inventor n.º 593140.",
  "field56": "Qué figura en el campo 56",
  "indexNote": "Los números 249 y 359–360 indican posiciones en el índice de búsqueda de la Biblioteca Estatal de Rusia. No se cotejaron las páginas escaneadas. El mismo artículo lleva números distintos en dos versiones de la bibliografía de Yákovlev.",
  "standardNote": "Los autores citan la norma GOST en el apartado 14.8 de la monografía. El número 170 indica una posición en el índice de búsqueda de la Biblioteca Estatal de Rusia. No se cotejó la página completa.",
  "compare": "Comparar las dos entradas",
  "otherGOST": "Otras referencias a la norma GOST",
  "amendmentShort": "Modificación n.º 2",
  "indexBackup": "El enlace del PDF al número de 1982 ya no está disponible. Abrir la entrada n.º 135703"
 },
 "ja": {
  "norm": "規格と指針の引用例",
  "scope": "これらの資料は共同で作成された文書を引用しています。引用だけでは、クリクノフの特定の発明が使われたとは確認できません。",
  "patent": "特許調査報告書での引用",
  "tubes": "ВНИИОТ ВЦСПСがレニングラードでジエチルアミン用検知管を試験した。ВНИИТБХПは酢酸ブチル用と塩素用の検知管の技術文書を作成した。",
  "slide": "ポリセルヴィス社のプレゼンテーション資料では、駐車場の一酸化炭素警報器の配置図の下にVSN 64-86を引用している。図ではセンサーと表記しているが、指針の第2.14項ではセンサーと試料採取装置を区別している。",
  "amendment": "GOST 12.1.007-76の第2次改正",
  "tubeNote": "1982年にクリクノフと論文を共著した2人は、二つの研究所の仕事を紹介している。レニングラードの労働組合の労働安全研究所（ВНИИОТ ВЦСПС）は、ジエチルアミンなどの検知管を開発し、国の受入試験を実施した。ВНИИТБХПは酢酸ブチル用と塩素用の検知管について、同試験の技術文書を作成した。論文にはУГ-2とГХ-4も登場する。",
  "tubeLimit": "このページからはレニングラードで試験した検知剤の組成や発明者証第593140号との関連は確認できない。",
  "field56": "第56欄の記載内容",
  "indexNote": "249と359–360はロシア国立図書館の検索索引上の位置を示します。該当ページの画像は未確認です。ヤコヴレフの参考文献一覧には二つの版があり、同じ論文に異なる番号が付いています。",
  "standardNote": "著者らは専門書の第14.8節でGOST規格を引用しています。170はロシア国立図書館の検索索引上の位置を示します。該当ページ全体は未確認です。",
  "compare": "二つの記載を比較",
  "otherGOST": "GOST規格の他の引用例",
  "amendmentShort": "第2次改正",
  "indexBackup": "PDFに掲載された1982年の号へのリンクは現在利用できません。索引の第135703号を開く"
 }
}
