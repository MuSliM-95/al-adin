# content-api Specification

## Purpose
TBD - created by archiving change mne-ne-ponravilos-plan-smotri-to-f5a2. Update Purpose after archive.

## Requirements

### Requirement: Клиент REST API по контракту ТЗ
Приложение SHALL получать контент через интерфейс `ContentApi` из `src/shared/api` с сущностями `sections`, `articles`, `videos`, `questions` и `faq` (ТЗ 6.2). У раздела есть статус `draft`, `published` или `in_development`. HTTP-реализация MUST обращаться к `EXPO_PUBLIC_API_URL`, передавать параметр `lang` и при ответе не 2xx или при сетевой ошибке выбрасывать `ApiError`.

#### Scenario: Запрос дочерних разделов
- **WHEN** задан `EXPO_PUBLIC_API_URL=https://api.example` и вызывается `getSections('iman', 'ru')`
- **THEN** выполняется GET-запрос на `https://api.example/sections` с параметрами `parent=iman` и `lang=ru`, и возвращается массив разделов

#### Scenario: Ошибка сервера
- **WHEN** сервер отвечает статусом 500
- **THEN** метод клиента выбрасывает `ApiError`, а экран показывает сообщение об ошибке без падения приложения

### Requirement: Заглушка вместо сервера
Если `EXPO_PUBLIC_API_URL` не задан, `getContentApi()` SHALL возвращать заглушку, которая не делает сетевых запросов. Заглушка MUST содержать те же данные, что сейчас показывают экраны: тексты, порядок, описания и ссылку на видео.

#### Scenario: Работа без сервера
- **WHEN** `EXPO_PUBLIC_API_URL` не задан и пользователь открывает Иман
- **THEN** список шести основ берётся из заглушки, и `fetch` не вызывается

#### Scenario: Данные основ Имана
- **WHEN** у заглушки запрашиваются дочерние разделы `iman`
- **THEN** возвращаются 6 разделов с id `allah`, `angels`, `books`, `messengers`, `judgment`, `qadr` в порядке 1–6, и для каждого есть статья с текущими абзацами
