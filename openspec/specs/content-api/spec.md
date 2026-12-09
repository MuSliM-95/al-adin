# content-api Specification

## Purpose
TBD - created by archiving change mne-ne-ponravilos-plan-smotri-to-f5a2. Update Purpose after archive.

## Requirements

### Requirement: Клиент REST API по контракту ТЗ
Приложение SHALL получать контент через интерфейс `ContentApi` из `src/shared/api` с сущностями `sections`, `articles`, `videos`, `questions` и `faq` (ТЗ 6.2). У раздела есть статус `draft`, `published` или `in_development`. HTTP-реализация MUST обращаться к `EXPO_PUBLIC_API_URL`, передавать параметр `lang` и при ответе не 2xx или при сетевой ошибке выбрасывать `ApiError`. Дополнительно приложение SHALL получать категории главного экрана через `GET /categories` без параметра `lang`; ответ MUST приводиться к плиткам разделов по полю `name`, а при пустом ответе, ошибке или неизвестных именах MUST использоваться данные заглушки.

#### Scenario: Запрос дочерних разделов
- **WHEN** задан `EXPO_PUBLIC_API_URL=https://api.example` и вызывается `getSections('iman', 'ru')`
- **THEN** выполняется GET-запрос на `https://api.example/sections` с параметрами `parent=iman` и `lang=ru`, и возвращается массив разделов

#### Scenario: Запрос категорий главного экрана
- **WHEN** задан `EXPO_PUBLIC_API_URL=https://api.example` и главный экран загружает категории
- **THEN** выполняется GET-запрос на `https://api.example/categories`, и возвращаются категории с полями `name`, `title`, `subtitle`, `position`

#### Scenario: Категории не заполнены
- **WHEN** `GET /categories` возвращает пустой массив или ошибку
- **THEN** главный экран показывает три плитки из заглушки и не остаётся пустым

#### Scenario: Ошибка сервера
- **WHEN** сервер отвечает статусом 500
- **THEN** метод клиента выбрасывает `ApiError`, а экран показывает сообщение об ошибке без падения приложения

### Requirement: Заглушка вместо сервера
Если `EXPO_PUBLIC_API_URL` не задан, `getContentApi()` SHALL возвращать заглушку, которая не делает сетевых запросов. Заглушка MUST содержать те же данные, что сейчас показывают экраны: тексты, порядок, описания и ссылку на видео. Категории главного экрана и данные панели администратора MUST браться из этой же заглушки, когда сервер не подключён.

#### Scenario: Работа без сервера
- **WHEN** `EXPO_PUBLIC_API_URL` не задан и пользователь открывает Иман
- **THEN** список шести основ берётся из заглушки, и `fetch` не вызывается

#### Scenario: Данные основ Имана
- **WHEN** у заглушки запрашиваются дочерние разделы `iman`
- **THEN** возвращаются 6 разделов с id `allah`, `angels`, `books`, `messengers`, `judgment`, `qadr` в порядке 1–6, и для каждого есть статья с текущими абзацами
