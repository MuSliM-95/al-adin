## 1. Подготовка
- [x] 1.1 Прочитать документацию Expo SDK 58 (`https://docs.expo.dev/versions/v58.0.0/`) по переменным `EXPO_PUBLIC_*` и Unit Testing with Jest (`jest-expo`).
- [x] 1.2 Установить dev-зависимости `jest-expo`, `jest` и `@types/jest` через `npx expo install ... -- --save-dev`. Добавить в `package.json` скрипт `"test": "jest"` и `"jest": { "preset": "jest-expo" }`.

## 2. Палитры и общие компоненты
- [x] 2.1 Перенести локальные `COLORS` из `IslamScreen.tsx`, `IhsanScreen.tsx` и `IslamIntroScreen.tsx` в `src/shared/styles/style.ts` как именованные палитры с теми же hex-значениями. Перевести эти экраны на импорт из `@/shared/styles/style`.
- [x] 2.2 В `src/shared/hooks/image-hook.tsx` типизировать `imagePath` как `ImageSourcePropType`.
- [x] 2.3 Создать `src/shared/components/ComingSoonToast.tsx`: провайдер с плашкой внизу экрана, которая скрывается сама примерно через 2 секунды, и хук `useComingSoon()`. Подключить провайдер в `src/app/_layout.tsx` вокруг `Stack`.

## 3. Локализация
- [x] 3.1 Создать `src/shared/i18n/locales/ru.ts` со всеми текстами интерфейса Home, «Что такое ислам?», Иман, основы Имана, Ислам и Ихсан, включая «Раздел скоро появится», «Такой основы нет» и сообщения о загрузке и ошибке. Тип `Messages` выводится из `ru`.
- [x] 3.2 Создать `src/shared/i18n/index.ts`: `Locale`, `SUPPORTED_LOCALES = ['ru']`, `DEFAULT_LOCALE = 'ru'`, `t(key, params?)` с подстановкой `{name}` и запасным значением из `ru`, хук `useT()` и текущий язык `getLocale()`.
- [x] 3.3 Заменить строковые литералы интерфейса в экранах из группы 6 на `t(...)`. Текст на экране не должен измениться.

## 4. Клиент контента
- [x] 4.1 Создать `src/shared/api/types.ts` с типами `Section` (id, parentId, order, title, subtitle, description, icon, status), `Article` (id, sectionId, title, body: string[], videoIds), `Video`, `Question`, `Faq`, `ContentStatus`.
- [x] 4.2 Создать `src/shared/api/client.ts` с интерфейсом `ContentApi`: `getSections(parentId?)`, `getSection(id)`, `getArticle(id)`, `getVideos(sectionId)`, `getFaq()`, `submitQuestion(input)`. Каждый метод принимает `lang`.
- [x] 4.3 Создать `src/shared/api/http.ts`: реализация на `fetch` по путям `/sections`, `/sections/:id`, `/articles/:id`, `/videos?section=`, `/faq`, `POST /questions` с параметром `lang`. При ответе не 2xx и при сетевой ошибке выбрасывается `ApiError`.
- [x] 4.4 Создать `src/shared/api/mock/ru.ts` и `mock/index.ts`. Перенести в них разделы `iman`, `islam`, `ihsan` и их дочерние пункты, описания экранов, тексты шести основ из `pillarContent.ts` и текущую ссылку видео. Тексты переносятся дословно, порядок основ: judgment — 5, qadr — 6. Статусы: основы Имана `published`; столпы Ислама, темы Ихсана, Тасаввуф и видео-уроки `in_development`. `submitQuestion` в заглушке только возвращает принятый вопрос.
- [x] 4.5 Создать `src/shared/api/index.ts`: функция `getContentApi()` возвращает HTTP-клиент, если задан `process.env.EXPO_PUBLIC_API_URL`, иначе заглушку. Создать `src/shared/api/useContent.ts`: хук `{ data, loading, error, reload }`, который не обновляет состояние после размонтирования.

## 5. Иман
- [x] 5.1 `ImanScreen.tsx`: удалить локальный `IMAN_PILLARS` и строить список из `getSections('iman')`. Переход делать типизированным `router.push({ pathname: '/iman/[id]', params: { id } })`.
- [x] 5.2 `src/app/iman/[id].tsx` и `ImanPillarPage.tsx`: брать основу, соседние основы, абзацы и видео из `ContentApi`. Пока данные грузятся, показывать индикатор. При ошибке показывать сообщение. Для неизвестного `id` сохранить экран «Такой основы нет».
- [x] 5.3 Кнопка «Видео-уроки» на `ImanScreen` показывает тост «Раздел скоро появится» вместо `router.push('/iman/videos')`.
- [x] 5.4 Удалить `src/features/iman/data/pillars.ts` и `pillarContent.ts`, когда на них не останется ссылок.

## 6. Ислам, Ихсан, Главная, «Что такое ислам?»
- [x] 6.1 `IslamScreen.tsx`: брать пять столпов из `getSections('islam')`. Тап по столпу со статусом `in_development` показывает тост и не вызывает `router.push`.
- [x] 6.2 `IhsanScreen.tsx`: брать четыре темы из `getSections('ihsan')`. У Тасаввуфа убрать затенение, `disabled` и подпись «В разработке». Тап по любой теме со статусом `in_development` и по кнопке «Видео-уроки» показывает тост.
- [x] 6.3 `HomeMain.tsx` и `IslamIntroScreen.tsx`: тексты брать из i18n и разделов, переходы сделать типизированными без `as any`. На главной оставить ровно три плитки.

## 7. Тесты и проверка
- [x] 7.1 `src/shared/i18n/__tests__/i18n.test.ts`: `t()` возвращает русскую строку, подставляет параметры и при отсутствии ключа в другом языке берёт значение из `ru`.
- [x] 7.2 `src/shared/api/__tests__/http.test.ts` (с подменой `global.fetch`): правильные URL и `lang`, разбор JSON, `ApiError` при 500 и при сетевой ошибке.
- [x] 7.3 `src/shared/api/__tests__/mock.test.ts`: у Имана 6 основ в порядке 1–6 с id `allah, angels, books, messengers, judgment, qadr`, у каждой есть непустая статья. У Ислама 5 столпов, у Ихсана 4 темы, Тасаввуф имеет статус `in_development`. `getContentApi()` без `EXPO_PUBLIC_API_URL` возвращает заглушку.
- [x] 7.4 `src/features/iman/__tests__/youtube.test.ts`: `getYouTubeId` для youtube.com/watch, youtu.be, embed и shorts возвращает id, для чужого домена возвращает `null`.
- [x] 7.5 Запустить `npm test`, `npx tsc --noEmit` и `npx expo lint`. Все должны пройти.
- [ ] 7.6 Открыть приложение в web (`npx expo start --web`) и сверить экраны Home, «Что такое ислам?», Иман, все 6 основ, Ислам и Ихсан с видом до изменения. Убедиться, что тапы по разделам в разработке показывают тост.
