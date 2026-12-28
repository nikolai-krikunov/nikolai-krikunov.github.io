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
  id:'formaldehyde', years:'1976', status:'reference', refs:['s-0011#e-01'],
  ru:['Определение формальдегида в воздухе','В библиографии USDA (FPL-8, с. 19, запись Bc) первым указан Krikunov, N. I. Чтобы сверить русское заглавие и авторов, нужны титульный лист, оглавление и страницы 32–33 выпуска № 2 за 1976 год.'],
  en:['Measuring formaldehyde in air','The USDA bibliography (FPL-8, p. 19, entry Bc) lists Krikunov, N. I. first. We need the title page, contents and pages 32–33 of issue 2 from 1976 to check the Russian title and byline.'],
  de:['Bestimmung von Formaldehyd in der Luft','Die Bibliografie des USDA (FPL-8, S. 19, Eintrag Bc) nennt „Krikunov, N. I.“ an erster Stelle. Für den Abgleich des russischen Titels und der Autorennamen suchen wir das Titelblatt, das Inhaltsverzeichnis und die Seiten 32–33 von Heft 2 des Jahrgangs 1976.'],
  es:['Determinación de formaldehído en el aire','La bibliografía del USDA (FPL-8, p. 19, entrada Bc) menciona en primer lugar a «Krikunov, N. I.». Para cotejar el título en ruso y los nombres de los autores, buscamos la portada, el índice y las páginas 32–33 del n.º 2 de 1976.'],
  ja:['空気中のホルムアルデヒドの測定','米国農務省（USDA）の文献目録（FPL-8、19ページ、項目Bc）の著者欄には「Krikunov, N. I.」が最初に記されています。ロシア語の原題と著者名を照合するため、1976年第2号の標題紙、目次、32〜33ページを探しています。']
 },
 {
  id:'intab', years:'1985', status:'reference', refs:['r-2635'],
  ru:['Тезисы ИНТАБ-85 об индикаторных трубках','В списке работ В. В. Растоскуева под № 31 указаны шесть авторов, включая Н. И. Крикунова. Ищем титульный лист и страницы 176–178 сборника, чтобы проверить инициалы и места работы авторов.'],
  en:['INTAB-85 abstract on detector tubes','Entry 31 in V. V. Rastoskuev’s list of publications names six authors, including N. I. Krikunov. We are looking for the title page and pages 176–178 of the proceedings to check the authors’ initials and affiliations.'],
  de:['Tagungsabstract über Prüfröhrchen im Band ИНТАБ-85','Unter Nr. 31 in seinem Schriftenverzeichnis nennt W. W. Rastoskujew sechs Autoren, darunter N. I. Krikunow. Wir suchen das Titelblatt und die Seiten 176–178 des Tagungsbands, um die Initialen und die Angaben zu den Arbeitsstellen der Autoren zu prüfen.'],
  es:['Resumen sobre tubos detectores en ИНТАБ-85','La entrada n.º 31 de la lista de publicaciones de V. V. Rastoskuyev menciona a seis autores, entre ellos N. I. Krikunov. Buscamos la portada y las páginas 176–178 de las actas para cotejar las iniciales y las afiliaciones de los autores.'],
  ja:['検知管に関するИНТАБ-85の発表要旨','V・V・ラストスクエフの業績一覧の第31項には、N・I・クリクノフを含む6人の著者名が記されています。著者のイニシャルと所属を照合するため、要旨集の標題紙と176〜178ページを探しています。']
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
