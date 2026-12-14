# FastAPI + React TaskManager

Монорепозиторий приложения управления задачами, состоящий из **бэкенда на Python** и **двух клиентских интерфейсов**, работающих с общим API:
- **`frontend/`** — исходный интерфейс на **Vanilla JavaScript** (сборка через Webpack);
- **`client/`** — переписанный на **React** (Vite) клиентский интерфейс с использованием **SWR** для работы с запросами и кеширования;
- **`backend/`** — серверная часть на **Python** (FastAPI), реализующая REST API для задач.

---

## Обзор частей проекта

### 1. `backend/` — API на Python
Серверная часть, предоставляющая API для работы с задачами, которое используется обоими интерфейсами (`frontend/` и `client/`).

- `app/main.py` — точка входа приложения.
- `app/tasks/` — модуль задач:
  - `router.py`, `router_get.py`, `router_post.py`, `router_patch.py`, `router_delete.py` — маршруты для получения, создания, обновления и удаления задач;
  - `schemas.py` — схемы данных задач;
  - `mock.py` — моковые/начальные данные задач.
- `Dockerfile`, `requirements.txt`, `requirements-dev.txt` — окружение и сборка контейнера бэкенда.

### 2. `frontend/` — интерфейс на Vanilla JS
Базовый клиентский интерфейс на чистом JavaScript со своей архитектурой слоёв и сборкой через Webpack.

- `src/framework/` — базовые утилиты рендера, наблюдателей (`observable.js`), работы с API (`api-service.js`) и блокировщика интерфейса (`ui-blocker/`).
- `src/model/` — модели задач и фильтров (`tasks-model.js`, `filter-model.js`).
- `src/presenter/` — презентеры доски, задач, новой задачи и фильтров (`board-presenter.js`, `task-presenter.js`, `new-task-presenter.js`, `filter-presenter.js`).
- `src/view/` и `markup/` — представления и разметка карточек, списков, фильтров, сортировки и кнопок управления.
- `src/tasks-api-service.js` — клиент запросов к бэкенд-API.
- `Dockerfile`, `package.json`, `webpack.config.js` — сборка и запуск.

### 3. `client/` — переписанный клиент на React
Современная версия клиентского приложения, переписанная с Vanilla JS на **React** и работающая с тем же бэкендом на Python.

- `src/api/fetcher.js` и `src/api/tasks.js` — запросы к API и кеширование/ревалидация данных через **SWR** (включая пагинацию).
- `src/App.jsx` и `src/main.jsx` — корневой компонент и точка входа.
- `src/components/`:
  - `CardContainer.jsx` — загрузка задач, фильтрация (`All`, `Overdue`, `Today`, `Favorites`, `Repeating`, `Archive`), сортировка (`default`, `date_asc`, `date_desc`), подсчёт счётчиков и подгрузка задач;
  - `Card.jsx` — отображение карточки задачи (цвет, подсветка просроченных задач, дата/дедлайн, повторяемость, архив, избранное, редактирование, удаление);
  - `NewTaskCard.jsx` и `EditTaskCard.jsx` — создание и редактирование задач (настройка текста, цвета, даты/дедлайна, периодичности);
  - `Filters.jsx`, `Sorting.jsx`, `Header.jsx`, `LoadButton.jsx` — элементы управления и навигации.
- `Dockerfile`, `package.json`, `vite.config.js` — сборка и запуск.

[Подробнее можно ознакомиться тут](./fast-api-react-taskmanager/client/README.md)

---

## Запуск проекта

В корне репозитория находятся `docker-compose.yml` и `Makefile` для оркестрации и запуска сервисов через Docker.

```bash
docker compose up --build