# Как найти архив из Германии и других стран

[Карта](map.md) · [Подготовка GitHub Pages](pages.md) · [Что ищем](../RESEARCH.md) · [Связь](../CONTACT.md) · [Правила](../CONTRIBUTING.md)

[Архив](https://nikolai-krikunov.github.io/) опубликован на GitHub Pages. [Карта сайта](https://nikolai-krikunov.github.io/sitemap.xml) содержит адреса всех пяти языковых версий. Появление в выдаче и позицию по запросу гарантировать нельзя.

## Подтверждение прав

На главной странице выпуска в разделе `head` стоят метатеги Google Search Console и Bing Webmaster Tools. Публичные значения задаёт `verificationTags` в [генераторе метаданных](../site/indexing.mjs). Сохраняйте оба тега при следующих выпусках. После переноса домена или смены владельца повторите подтверждение в каждом кабинете. Не помещайте в репозиторий пароли и ключи API.

## Перед каждым выпуском

- [ ] Проверить путь от имени соавтора до связи с Денисом без регистрации. На немецком пример такого пути — `de/people/p-0003/` → `de/contact/`. На странице контактов должны быть доступны выбранный владельцем канал и условия передачи материалов. Убедиться, что понятна разница между личным сообщением и публичной поправкой.
- [ ] Для одного раздела сопоставить пять адресов. Например, у `de/corrections/` должны быть взаимные ссылки на переводы именно этой страницы. Для немецкоязычных читателей разных стран подходит общий код `de`. [Рекомендации Google по языковым версиям](https://developers.google.com/search/docs/specialty/international/localized-versions)

## После публикации и с разрешения владельца

- [ ] Проверить, что страницы доступны без авторизации, открыты для обхода и не содержат запрета индексации. Карта `sitemap.xml` должна включать окончательные адреса страниц. Добавить в Google Search Console ресурс с префиксом `https://nikolai-krikunov.github.io/`, подтвердить права и отправить карту. [Префикс URL](https://support.google.com/webmasters/answer/34592?hl=ru) · [Карта сайта](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [ ] В Bing Webmaster Tools подтвердить тот же раздел сайта или импортировать его из Search Console с согласия владельца. Если карта отсутствует, добавить её. [Подтверждение сайта](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b) · [Отправка карты в Bing](https://blogs.bing.com/webmaster/2025/7/Keeping-Content-Discoverable-with-Sitemaps-in-AI-Powered-Search/)
- [ ] Для немецких страниц биографии, связи, исправлений и одной карточки коллеги проверить статус индексации и выбранный Google канонический адрес. В отчёте эффективности сравнить показы по странам и страницам. Отдельно посмотреть Германию, Австрию и Швейцарию. Записывать дату, поисковую систему, запрос и найденный URL. [Проверка URL](https://support.google.com/webmasters/answer/9012289?hl=ru) · [Фильтры по странам и страницам](https://support.google.com/webmasters/answer/17011165?hl=ru)

| Пример запроса | Какую страницу проверять |
| --- | --- |
| `Nikolai Iwanowitsch Krikunow Luftüberwachung` | `de/biography/` |
| `Krikunov Sewerodonezk Familie Kontakt` | `de/contact/` |
| `Krikunow Korrektur Prüfröhrchen` | `de/corrections/` |
| `Крикунов Северодонецк фотографии коллег` | `ru/research/` |
| `Nikolai Krikunov family contact` | `en/contact/` |
| `Nikolái Krikunov contactar familia` | `es/contact/` |
| `クリクノフ 家族 連絡先` | `ja/contact/` |

## Где уместна ссылка на архив

1. **История химии.** Просмотреть [издания профильной группы GDCh](https://www.gdch.de/fachgruppen/geschichte-der-chemie/publikationen). Если найдена работа по индикаторным трубкам, предложить редакции конкретный источник с номером страницы и ссылкой на соответствующую карточку.
2. **Родственники и земляки.** На [genealogy.net](https://discourse.genealogy.net/categories) найти обсуждение нужного города или семьи. Проверить [правила сообщества](https://discourse.genealogy.net/guidelines). Для русскоязычных земляков в Германии дать ссылки на обе языковые версии вопроса. Совпадение фамилии не доказывает родство.
3. **Региональные архивы.** В [Archivportal-D](https://www.archivportal-d.de/) или через [описание портала в Немецкой цифровой библиотеке](https://pro.deutsche-digitale-bibliothek.de/ueber-uns/projekte/archivportal-d) поискать варианты фамилии, название города и предприятия. Если найдена подходящая опись, уточнить у хранителя шифр и правила цитирования. При наличии подтверждённой связи предложить ссылку на документ.

## Черновики для одного подходящего адресата

Заменить скобки конкретными данными и подставить постоянную ссылку без параметров формы. Перед отправкой согласовать текст и адресата с владельцем. Частные документы и контакты живых людей в открытое обсуждение не включать.

**DE** · Guten Tag, ich bin Denis, ein Enkel von Nikolai Iwanowitsch Krikunow. In Ihrem Beitrag über [Thema] erwähnen Sie [Detail]. Kennen Sie dazu Fotos oder Berichte aus Sewerodonezk? Unsere bisherigen Quellen und die Kontaktmöglichkeit finden Sie hier [Link].

**RU** · Здравствуйте! Я Денис, внук Николая Крикунова. В вашей публикации о [тема] упомянут [эпизод]. Подскажите, сохранились ли фотографии или воспоминания об этом? Материалы и связь с семьёй — [ссылка].

**EN** · Hello, I’m Denis, a grandson of Nikolai Krikunov. Your article on [topic] mentions [detail]. Do you know of any photographs or personal accounts from Severodonetsk that could help us document it? Our sources and contact details are at [link].

## Инструкции для тех, кто нашёл архив через поиск

Для внешних страниц используйте чистые адреса из конкретной языковой версии. Страница `de/contribute/` объясняет правила и содержит пример письма, `de/contact/` предназначена для личного контакта, `de/corrections/` описывает исправления, а `de/research/` перечисляет открытые вопросы. Параметры черновика к постоянным ссылкам не добавляют. Участники, нашедшие репозиторий напрямую, могут читать инструкции на своём языке.

[Deutsch](readers/de.md) · [English](readers/en.md) · [Русский](readers/ru.md) · [Español](readers/es.md) · [日本語](readers/ja.md)

Пояснения к вариантам транслитерации задаются в [словаре поиска](../i18n/discovery.mjs), [именах коллег](../i18n/person-forms.mjs) и [глоссарии](../i18n/glossary.md). Запись из первоисточника сохраняют отдельно в карточке человека. [Рекомендации Google по заголовкам](https://developers.google.com/search/docs/appearance/title-link) · [Выбор языковой версии](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
