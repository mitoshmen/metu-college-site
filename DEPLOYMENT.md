# Публикация проекта

GitHub: `mitoshmen/metu-college-site`.
Netlify: `metu-college-site`, команда `mitoshmen`.
Проект Netlify: `78934265-6f2f-4189-832d-3d80b1f5bebd`.
Панель проекта: https://app.netlify.com/projects/metu-college-site

Конфигурация: `netlify.toml`. Build: `npm run build`, publish: `public`, functions: `netlify/functions`.
В production необходимы `GEMINI_API_KEY` и `GEMINI_MODEL` в окружении Functions. Секреты не хранятся в репозитории. После изменения переменных нужна повторная публикация.

Для подключения автоматических публикаций выберите этот GitHub-репозиторий и ветку `main` в Netlify Continuous deployment. Публикация считается успешной после статуса deploy `ready` и проверки `/api/gemini`.
