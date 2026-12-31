// Year ranges identify the search window. They do not establish dates of study or employment.
export const questions = [
 {
  id:'photos', years:'', status:'wanted', refs:[],
  ru:['Портреты Николая Крикунова','Если у вас сохранился снимок, расскажите, откуда он у вас и кто узнал Николая Ивановича. Особенно ценны подписи на обороте и указание, где он стоит или сидит на общем фото.'],
  en:['Portraits of Nikolai Krikunov','If you have a photograph, tell us where it came from and who identified Krikunov. Inscriptions on the back and his position in a group portrait are especially helpful.'],
  de:['Porträts von Nikolai Krikunow','Woher stammt das Foto und wer hat Krikunow darauf erkannt? Besonders hilfreich sind Notizen auf der Rückseite und ein Hinweis, wo er auf einem Gruppenbild steht oder sitzt.'],
  es:['Retratos de Nikolái Krikunov','Si conserva una fotografía, cuéntenos de dónde procede y quién reconoció a Krikunov. Nos interesan especialmente las anotaciones del reverso y su posición en las fotos de grupo.'],
  ja:['ニコライ・クリクノフの肖像写真','写真の来歴と、誰がクリクノフ本人だと確認したのかをお知らせください。裏面の書き込みや、集合写真のどこに写っているかも大切な手がかりです。']
 },
 {
  id:'albums', years:'1950–1959', status:'check', refs:[],
  ru:['Выпускные альбомы Новочеркасского политехнического института','Пока неизвестно, учился ли здесь Крикунов. Если вы встретили его фамилию в списке студентов или в альбоме, укажите год, факультет и номер группы.'],
  en:['Graduation albums from Novocherkassk Polytechnic Institute','We have yet to establish whether Krikunov studied here. If you find his surname on a student list or in an album, please give the year, faculty and student group number.'],
  de:['Abschlussalben des Polytechnischen Instituts Nowotscherkassk','Ob Krikunow hier studiert hat, ist noch offen. Wenn Sie den Namen in einer Studierendenliste oder einem Album finden, nennen Sie bitte Jahr, Fakultät und Nummer der Studiengruppe.'],
  es:['Álbumes de graduación del Instituto Politécnico de Novocherkassk','Aún no sabemos si Krikunov estudió allí. Si encuentra su apellido en una lista de estudiantes o en un álbum, indique el año, la facultad y el número de grupo.'],
  ja:['ノヴォチェルカッスク工科大学の卒業アルバム','クリクノフがこの大学で学んだかどうかは未確認です。学生名簿やアルバムに同じ姓があれば、年度、学部、学生グループの番号をお知らせください。']
 },
 {
  id:'institute', years:'1965–1989', status:'wanted', refs:['s-0012#e-01','s-0002#e-01'],
  ru:['Сотрудники и лаборатории ВНИИТБХП в Северодонецке','Ищем фотографии сотрудников за работой, на испытаниях и у здания института. Уточните, если можете, год съёмки, название лаборатории и имена тех, кого вы узнали.'],
  en:['Staff and laboratories at VNIITBKhP in Severodonetsk','We are looking for photographs of staff at work, during tests or outside the institute. If possible, give the year, the name of the laboratory and the names of anyone you recognise.'],
  de:['Personal und Labore des Instituts ВНИИТБХП in Sewerodonezk','Wir suchen Fotos der Beschäftigten bei der Arbeit, bei Versuchen oder vor dem Institut. Hilfreich sind das Aufnahmejahr, die Bezeichnung des Labors und die Namen der Personen, die Sie erkennen.'],
  es:['Personal y laboratorios del instituto ВНИИТБХП en Severodonetsk','Buscamos fotografías del personal en el trabajo, durante los ensayos o delante del instituto. Si puede, indique el año de la toma, el nombre del laboratorio y los nombres de las personas que reconozca.'],
  ja:['セヴェロドネツクの研究所（ВНИИТБХП）の職員と研究室','職員が仕事や試験をしている写真や、研究所の建物の前で撮った写真を探しています。分かる範囲で撮影年、研究室名、写っている方のお名前をお知らせください。']
 },
 {
  id:'film', years:'1968', status:'check', refs:[],
  catalogue:{label:'№ 643 · PDF 168',index:'https://tsdaea.archives.gov.ua/kinolitopysy-3/',url:'https://tsdaea.archives.gov.ua/wp-content/uploads/2023/02/1966-1975.pdf#page=168'},
  ru:['Фильм «Северодонецк»','Ищем копию фильма М. Д. Романова «Северодонецк» (архивный № 4988), чтобы проверить, есть ли в нём кадры ВНИИТБХП. Если вы узнали здание или сотрудников, укажите, где посмотреть фильм и на какой минуте.'],
  en:['The film Severodonetsk','We are looking for a copy of M. D. Romanov’s film «Северодонецк» (archive no. 4988) to check whether it shows VNIITBKhP. If you recognise the building or any staff, please share a viewing link or location and a timecode.'],
  de:['Der Film „Sewerodonezk“','Wir suchen eine Kopie des Films „Северодонецк“ von M. D. Romanow (Archivnr. 4988), um zu prüfen, ob darin das Institut ВНИИТБХП zu sehen ist. Wenn Sie das Gebäude oder Beschäftigte erkennen, nennen Sie uns bitte Fundort und Zeitmarke.'],
  es:['La película Severodonetsk','Buscamos una copia de «Северодонецк», de M. D. Románov (n.º de archivo 4988), para comprobar si aparece el instituto ВНИИТБХП. Si reconoce el edificio o a alguien del personal, indique dónde se puede ver la película y en qué minuto aparece.'],
  ja:['映画『セヴェロドネツク』','研究所（ВНИИТБХП）が映っているか確かめるため、M・D・ロマノフ監督の『Северодонецк』（資料番号4988）を探しています。建物や職員に見覚えがあれば、視聴できる場所と該当する場面の再生時刻をお知らせください。']
 },
 {
  id:'battery', years:'1960–1962', status:'check', refs:[],
  links:[{ref:'s-0126#e-01',label:'РГБ 01002742064 · № 58'},{ref:'s-0125#e-01',label:'МЭИ · Кх 504713'}],
  ru:['Кто указан в ссылке на «Новое в производстве аккумуляторов»?','В поисковом тексте диссертации Т. Е. Кузиной под № 58 читается «Крикунов Н. И.», Саратов, 1960 год. В каталоге МЭИ есть московский сборник с тем же заглавием за 1962 год. Неизвестно, об одном ли издании идёт речь и кто автор. Ищем титульный лист, оглавление и сведения об авторе. Полезно сверить и с. 141, хотя «-141 с.» может обозначать объём издания.'],
  en:['Who was cited in connection with «Новое в производстве аккумуляторов»?','In the indexed text of T. E. Kuzina’s dissertation, reference 58 reads “Крикунов Н. И.”, Saratov, 1960. The Moscow Power Engineering Institute lists a collection of the same title published in Moscow in 1962. It is unclear whether these are the same edition or who the author was. We seek the title page, contents and details of the author. Page 141 is worth checking, though “-141 с.” may be the page count.'],
  de:['Wer steht im Verweis auf „Новое в производстве аккумуляторов“?','Im Suchindex zur Dissertation von T. E. Kusina steht unter Nr. 58 „Крикунов Н. И.“, Saratow, 1960. Der Katalog des Moskauer Energetischen Instituts verzeichnet einen gleichnamigen Sammelband aus Moskau von 1962. Ob dieselbe Ausgabe gemeint ist und wer der Autor war, ist offen. Wir suchen das Titelblatt, das Inhaltsverzeichnis und Angaben zum Autor. Auch S. 141 wäre hilfreich, obwohl „-141 с.“ den Gesamtumfang bezeichnen kann.'],
  es:['¿A quién se cita en la referencia a «Новое в производстве аккумуляторов»?','En el texto indexado de la tesis de T. E. Kuzina, la referencia n.º 58 dice «Крикунов Н. И.», Sarátov, 1960. El catálogo del Instituto de Energía de Moscú recoge un volumen colectivo con el mismo título publicado en Moscú en 1962. Desconocemos si es la misma edición y quién era el autor. Buscamos la portada, el índice y datos del autor. Conviene revisar también la p. 141, aunque «-141 с.» podría indicar el total de páginas.'],
  ja:['『Новое в производстве аккумуляторов』の引用にある著者は誰か','T・E・クジナの学位論文の検索索引には、文献番号58に「Крикунов Н. И.」、サラトフ、1960年とあります。モスクワ動力工科大学の目録には同名の論文集があり、1962年にモスクワで刊行されています。同じ版かどうかも、著者が誰かも未確認です。標題紙、目次と著者情報を探しています。「-141 с.」は総ページ数の可能性がありますが、141ページも確認したいところです。']
 },
 {
  id:'gost-005', years:'1976', status:'check', refs:['s-0007#e-01','s-0007#e-02'],
  links:[{ref:'s-0124#e-01',label:'ГОСТ 12.1.005-76 · РГБ 01006705634'}],
  ru:['Чьи инициалы напечатаны в ГОСТ 12.1.005-76?','На обороте титула в группе ВНИИТБХП под руководством М. И. Буковского указан Л. И. Крикунов. В ГОСТ 12.1.007-76, принятом в тот же день, указан Н. И. Крикунов. Возможны опечатка и совпадение фамилий. Ищем исправленный перечень или документ с полными именами исполнителей.'],
  en:['Whose initials appear in GOST 12.1.005-76?','The back of the title page lists L. I. Krikunov in the VNIITBKhP team led by M. I. Bukovsky. GOST 12.1.007-76, adopted the same day, names N. I. Krikunov. This may be a misprint or two people with the same surname. We seek a corrected list or a record with full names.'],
  de:['Wessen Initialen stehen in GOST 12.1.005-76?','Auf der Rückseite des Titelblatts steht L. I. Krikunow in der Arbeitsgruppe des ВНИИТБХП unter Leitung von M. I. Bukowski. In der am selben Tag verabschiedeten Norm GOST 12.1.007-76 steht N. I. Krikunow. Es könnte sich um einen Druckfehler oder zwei Personen gleichen Nachnamens handeln. Wir suchen eine berichtigte Liste oder ein Dokument mit vollständigen Namen.'],
  es:['¿De quién son las iniciales que aparecen en GOST 12.1.005-76?','En el reverso de la portada figura L. I. Krikunov en el equipo del ВНИИТБХП dirigido por M. I. Bukovski. En GOST 12.1.007-76, aprobada el mismo día, aparece N. I. Krikunov. Podría ser una errata o tratarse de dos personas del mismo apellido. Buscamos una lista corregida o un documento con los nombres completos.'],
  ja:['GOST 12.1.005-76に記されたイニシャルは誰のものか','標題紙の裏にはM・I・ブコフスキーが率いたВНИИТБХПの担当者としてL・I・クリクノフとあります。同じ日に採択されたGOST 12.1.007-76にはN・I・クリクノフとあります。誤植の可能性と、同姓の別人の可能性があります。訂正された名簿か担当者のフルネームが分かる資料を探しています。']
 },
 {
  id:'formaldehyde', years:'1976', status:'reference', refs:['s-0011#e-01'],
  links:[{url:'https://ndlsearch.ndl.go.jp/books/R100000002-I000000118827-i30767182',label:'Chemical Abstracts · NDL Z53-A495 · 85(12)–85(14)'}],
  ru:['Оригинал публикации об определении формальдегида в воздухе','В библиографии USDA (FPL-8, с. 19, запись Bc) первым из четырёх авторов указан Krikunov, N. I. Ищем титульный лист, оглавление и с. 32–33 выпуска № 2 за 1976 год, а также реферат Chemical Abstracts 85:98632. Это поможет уточнить серию, вид публикации и русское заглавие.'],
  en:['Original publication on measuring formaldehyde in air','The USDA bibliography (FPL-8, p. 19, entry Bc) lists Krikunov, N. I. first among four authors. We seek the title page, contents and pp. 32–33 of issue 2 from 1976, as well as Chemical Abstracts 85:98632, to verify the series, publication type and Russian title.'],
  de:['Originalveröffentlichung zur Bestimmung von Formaldehyd in der Luft','Die USDA-Bibliografie (FPL-8, S. 19, Eintrag Bc) nennt „Krikunov, N. I.“ als ersten von vier Autoren. Wir suchen das Titelblatt, das Inhaltsverzeichnis und S. 32–33 von Heft 2 aus dem Jahr 1976 sowie das Referat in Chemical Abstracts 85:98632. Damit lassen sich Reihe, Publikationsart und russischer Titel prüfen.'],
  es:['Publicación original sobre la determinación de formaldehído en el aire','La bibliografía del USDA (FPL-8, p. 19, entrada Bc) menciona a «Krikunov, N. I.» como primero de cuatro autores. Buscamos la portada, el índice y las pp. 32–33 del n.º 2 de 1976, además del resumen en Chemical Abstracts 85:98632, para comprobar la serie, el tipo de publicación y el título en ruso.'],
  ja:['空気中のホルムアルデヒドの測定に関する原資料','米国農務省の文献目録（FPL-8、19ページ、項目Bc）では著者4人の筆頭に「Krikunov, N. I.」とあります。シリーズ名、資料の種類、ロシア語の原題を確かめるため、1976年第2号の標題紙、目次、32〜33ページと、Chemical Abstracts 85:98632の抄録を探しています。']
 },
 {
  id:'tube-tests', years:'1983', status:'check', refs:['r-1007','s-0002#e-01'],
  ru:['Какие трубки испытывали в Ленинграде?','По статье 1983 года ВНИИОТ ВЦСПС испытал в числе прочих трубки на диэтиламин. ВНИИТБХП подготовил документацию на трубки для бутилацетата и хлора. Ищем протокол комиссии с обозначением образца и составом индикаторной массы, чтобы проверить возможную связь со свидетельством № 593140.'],
  en:['Which tubes were tested in Leningrad?','A 1983 article reports that the trade unions’ occupational safety institute (ВНИИОТ ВЦСПС) tested tubes for diethylamine, among others. VNIITBKhP prepared documentation for butyl acetate and chlorine tubes. We seek the commission’s report with the sample designation and indicator composition to check a possible link to inventor’s certificate No. 593140.'],
  de:['Welche Prüfröhrchen wurden in Leningrad getestet?','Laut einem Aufsatz von 1983 prüfte das Arbeitsschutzinstitut der Gewerkschaften (ВНИИОТ ВЦСПС) unter anderem Röhrchen für Diethylamin. Das ВНИИТБХП erstellte Unterlagen für Röhrchen für Butylacetat und Chlor. Wir suchen das Prüfprotokoll der Kommission mit der Probenbezeichnung und der Zusammensetzung der Indikatormasse, um einen möglichen Bezug zum Urheberschein Nr. 593140 zu prüfen.'],
  es:['¿Qué tubos se ensayaron en Leningrado?','Según un artículo de 1983, el instituto sindical de seguridad laboral (ВНИИОТ ВЦСПС) ensayó, entre otros, tubos para detectar dietilamina. El ВНИИТБХП preparó la documentación de los tubos para acetato de butilo y cloro. Buscamos el acta de la comisión con la identificación de la muestra y la composición del material indicador para comprobar una posible relación con el certificado de inventor n.º 593140.'],
  ja:['レニングラードで試験した検知管はどれか','1983年の論文によると、労働組合の労働安全研究所（ВНИИОТ ВЦСПС）がジエチルアミン用などの検知管を試験しました。一方、ВНИИТБХПが書類を作成したのは酢酸ブチル用と塩素用の検知管です。発明者証第593140号との関連を確かめるため、試料の識別記号と検知剤の組成が記された委員会の試験記録を探しています。']
 },
 {
  id:'intab', years:'1985', status:'reference', refs:['r-2635'],
  links:[{ref:'s-0102#e-01',label:'РГБ 01000189087 · 1997'},{ref:'s-0123#e-01',label:'ИНТАБ-85 · РГБ 01008940238'}],
  ru:['Тезисы ИНТАБ-85 об индикаторных трубках','У В. В. Растоскуева под № 31 среди шести авторов назван Н. И. Крикунов. В поисковом тексте диссертации Л. А. Конопелько читается Н. М. Нужны обложка, титул, оглавление и с. 176–178 сборника с фамилиями и местами работы авторов. Присутствие в Казани поможет проверить список участников, а выступление — программа с именем докладчика или отчёт.'],
  en:['INTAB-85 abstract on detector tubes','Entry 31 in V. V. Rastoskuyev’s list names N. I. Krikunov among six authors. The indexed text of L. A. Konopelko’s dissertation reads N. M. We seek the cover, title page, contents and pp. 176–178 of the proceedings with the byline and affiliations. An attendance list could show who was in Kazan. A programme naming the speaker or a report would help us check who presented the work.'],
  de:['Tagungsabstract über Prüfröhrchen im Band ИНТАБ-85','Unter Nr. 31 nennt W. W. Rastoskujew N. I. Krikunow als einen von sechs Autoren. Im Suchindex zur Dissertation von L. A. Konopelko steht N. M. Wir suchen den Einband, das Titelblatt, das Inhaltsverzeichnis und S. 176–178 mit Namen und Instituten der Autoren. Für die Anwesenheit in Kasan wäre eine Teilnehmerliste hilfreich, für den Vortrag ein Programm mit dem Namen des Vortragenden oder ein Bericht.'],
  es:['Resumen sobre tubos detectores en ИНТАБ-85','V. V. Rastoskúyev menciona a N. I. Krikunov entre los seis autores en la entrada n.º 31. El texto indexado de la tesis de L. A. Konopelko dice N. M. Buscamos la cubierta, la portada, el índice y las pp. 176–178 de las actas con los nombres y afiliaciones. Una lista de asistentes ayudaría a comprobar la presencia en Kazán y un programa con el nombre del ponente o un informe permitiría verificar quién presentó el trabajo.'],
  ja:['検知管に関するИНТАБ-85の発表要旨','V・V・ラストスクエフは業績一覧の第31項で6人の著者の一人としてN・I・クリクノフを挙げています。L・A・コノペリコの学位論文の検索索引にはN・Mとあります。要旨集の表紙、標題紙、目次、著者名と所属が記された176〜178ページを探しています。カザンでの出席の確認には出席者名簿が、発表者の確認には氏名入りのプログラムや報告書が役立ちます。']
 },
 {
  id:'applications', years:'1970–1989', status:'wanted', refs:['s-0004#e-01','s-0002#e-01'],
  ru:['Испытания и внедрение на предприятиях','Где испытывали или применяли изобретения по авторским свидетельствам № 276492 и № 593140? Особенно полезны акты испытаний и внедрения с номером свидетельства, названием предприятия и датой.'],
  en:['Industrial trials and use','Where were the inventions described in inventor’s certificates 276492 and 593140 tested or used? We are especially interested in records of trials or industrial use that give the certificate number, plant name and date.'],
  de:['Erprobung und Einsatz in der Industrie','Wo wurden die in den Urheberscheinen Nr. 276492 und Nr. 593140 beschriebenen Erfindungen erprobt oder eingesetzt? Besonders hilfreich sind Prüfberichte oder Einsatznachweise mit der Nummer des Urheberscheins, dem Namen des Betriebs und dem Datum.'],
  es:['Ensayos y uso en la industria','¿Dónde se probaron o utilizaron las invenciones de los certificados de inventor n.º 276492 y n.º 593140? Interesan especialmente las actas de ensayo o de puesta en servicio que indiquen el número del certificado, la empresa y la fecha.'],
  ja:['工場での試験と実用化','発明者証第276492号と第593140号に記載された発明は、どこで試験され、どこで使われたのでしょうか。発明者証の番号、事業所名、日付が記された試験報告書や導入記録が特に役立ちます。']
 },
 {
  id:'memoirs', years:'', status:'wanted', refs:[],
  ru:['Воспоминания коллег и их близких','Как проходил обычный рабочий день Николая Ивановича? Опишите запомнившийся эпизод, хотя бы примерно укажите время и место и уточните, что вы видели сами, а что слышали от других.'],
  en:['Recollections of colleagues and their families','What was a typical working day like for Krikunov? Describe an incident, give the approximate time and place, and say what you witnessed yourself and what others told you.'],
  de:['Erinnerungen von Kollegen und ihren Familien','Wie sah ein typischer Arbeitstag von Krikunow aus? Schildern Sie eine Begebenheit mit ungefähren Angaben zu Zeit und Ort und erzählen Sie, was Sie selbst erlebt und was Sie von anderen erfahren haben.'],
  es:['Recuerdos de colegas y familiares','¿Cómo era una jornada habitual de trabajo de Krikunov? Cuéntenos alguna anécdota, indique aproximadamente cuándo y dónde ocurrió y distinga lo que presenció de lo que le contaron.'],
  ja:['同僚やそのご家族の思い出','クリクノフは普段どのように仕事をしていましたか。印象に残った出来事について、おおよその時期と場所を添え、ご自身で見聞きしたことと人から聞いた話を分けてお聞かせください。']
 }
]
