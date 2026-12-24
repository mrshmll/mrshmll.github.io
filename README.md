# mrshmll.

Персональная доска на React, Three.js, Lenis и Motion. Нужны Node.js 24+ и браузер с WebGL 2.

```sh
npm ci
npm run dev
```

## Как обновить доску

Открой `src/data/boardData.ts`. Порядок записей задаёт расположение слева направо. Новую запись можно добавить первой, число рядов и маршрут камеры пересчитываются автоматически.

В `thoughts` добавь короткую заметку (лучше до 70 символов). Сейчас там новые черновики для редактирования.

```ts
{ date: "24.12.26", tag: "linux", text: "Сохранить конфиг перед обновлением." },
```

В `projects` добавь карточку со статусом `SHIPPING`, `WIP` или `LAB`:

```ts
{ name: "tokenizer.", status: "SHIPPING", stack: "Markdown",
  text: "Правила для работы с контекстом.", url: "https://github.com/mrshmll/tokenizer" },
```

Если убрать `url`, открывается Telegram с вопросом о проекте. Ссылки на столе и в HUD берутся из `contacts`. Файл `public/avatarka.png` используется и для полароида, и для favicon.

## Проверка

```sh
npx tsc --noEmit
npm run build
npm run preview -- --host 127.0.0.1 --port 4188
```

В другом терминале: `npx playwright install chromium --only-shell`, затем `node check.mjs`. Скриншоты сохраняются в `test-results/`.

## GitHub Pages

В репозитории `mrshmll/mrshmll.github.io` выбери **Settings → Pages → Source → GitHub Actions**. Помести содержимое проекта в корень ветки `main`, включая `.github/workflows/pages.yml` и `package-lock.json`. После push workflow соберёт и опубликует только `dist/`. Адрес: https://mrshmll.github.io/.
