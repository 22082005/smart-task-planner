<!--
Guidance for AI coding assistants working on the Smart_task repository.
Focus: be immediately productive — understand architecture, runtime, and how frontend and backend connect.
-->

# Smart Task — Copilot Instructions (concise)

Purpose: Give an AI coding agent the minimal, actionable knowledge needed to modify, extend, and debug this repo.

- Big picture
  - Backend: Flask app created by `app.factory.create_app()` and started by `run.py`. Blueprints live under `app/routes/` (primary: `planner_bp` in `app/routes/planner.py`). Services (AI and 3rd-party lookups) are under `app/services/` (notably `gemini_f.py` and `resources.py`). Models live under `app/models/` (SQLAlchemy ORM: `Plan`, `Task`). Database helper is `app/utils/databases.py`.
  - Frontend: static single-page UI in `frontend/index.html` (and `frontend/script.js`) that POSTs to the backend endpoint at `/generate_plan`. The frontend expects JSON tasks with keys like `title`, `description`, `deadline`, and optionally `resource`.

- Key files to open first
  - `run.py` — app entrypoint used for local runs.
  - `app/factory.py` — app creation, CORS, DB init and blueprint registration.
  - `app/routes/planner.py` — primary API route: POST `/generate_plan` (see API contract below).
  - `app/services/gemini_f.py` — calls Google GenAI (Gemini) to create task JSON (uses `Conf.GEMINI_API_KEY`).
  - `app/services/resources.py` — finds web links (Gemini + DuckDuckGo).
  - `app/models/plan.py` — SQLAlchemy models for `Plan` and `Task`.
  - `app/configure/config.py` — environment loading and SQLALCHEMY config (watch for hardcoded URI / dotenv path).
  - `frontend/index.html` / `frontend/script.js` — UI and the fetch() call to backend.

- API contract (exact)
  - Endpoint: POST http://127.0.0.1:5000/generate_plan
  - Request JSON body (Content-Type: application/json):
    {
      "goal": "string (user goal)",
      "start_date": "YYYY-MM-DD",
      "horizon_days": 14
    }
  - Success response (JSON):
    {
      "goal": "...",
      "tasks": [ { "title": "..", "description": "..", "estimate_days": 3, "deadline": "YYYY-MM-DD", "resource": "https://..." }, ... ],
      "resources": ["https://...", ...],
      "message": "Plan saved successfully."
    }
  - Error: JSON with `error` string and HTTP status != 200.

- Frontend integration notes
  - The frontend hardcodes BACKEND_URL = `http://127.0.0.1:5000/generate_plan` inside `index.html`/`script.js`. When changing backend host/port, update this constant or proxy during dev.
  - CORS is enabled in `app/factory.py`, so the SPA can call the Flask server directly.

- Running locally (Windows PowerShell)
  - Create a Python venv, install deps, then run:
    ```powershell
    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    pip install flask_sqlalchemy mysql-connector-python   # additional required packages
    ```
  - Start backend (development):
    ```powershell
    python run.py
    ```
  - Open `frontend/index.html` in the browser (file://) or serve it from a tiny static server. The frontend will call the running Flask server.

- Environment & config pitfalls (explicit)
  - `app/configure/config.py` uses dotenv: `load_dotenv(dotenv_path="smart_task/app/gemini.env")`. The repo root contains `gemini.env` — this path is likely incorrect. Workflows:
    - Preferred: set environment variables directly (GEMINI_API_KEY, DB_USER, DB_PASSWORD, DB_HOST, DB_NAME) in your shell to avoid relying on that path.
    - Or fix the path in `config.py` to load `./gemini.env` or `./app/gemini.env` depending on your workspace.
  - SQLALCHEMY URI is currently hardcoded in `Conf.SQLALCHEMY_DATABASE_URI` (includes a password). Avoid committing secrets — if you change it, prefer building the URI from env vars.

- DB setup & quick dev commands
  - There are no migrations present. To create tables quickly (dev only):
    ```powershell
    python - << 'PY'
from app.factory import create_app
from app.utils.databases import db
app = create_app()
with app.app_context():
    db.create_all()
    print('DB tables created')
PY
    ```
  - If using MySQL, ensure `mysql-connector-python` is installed and your DB server is running and reachable.

- Dependencies
  - `requirements.txt` includes: flask, flask-cors, python-dotenv, google-genai. Add at least `flask_sqlalchemy` and a MySQL driver (`mysql-connector-python` or `mysqlclient`) for DB usage.

- Debugging tips & logs
  - Backend prints to stdout in `app/factory.py` and service modules. Inspect the terminal running `python run.py` for exceptions.
  - `planner_bp` wraps work in try/except and will rollback DB on error and return the exception string in JSON — useful for quick debugging but not safe for production.
  - If frontend receives non-200, check the backend logs and confirm the incoming JSON (frontend console logs the fetch response and `API Response`).

- Local dev when Gemini isn't available
  - Gemini calls happen in `app/services/gemini_f.py`. For offline dev, either:
    - Export a stub function locally (monkeypatch) that returns a small static task list, or
    - Temporarily set GEMINI_API_KEY to a dummy value and modify `generate_tasks()` to return a sample list until real key is available.

- Conventions & structure to preserve
  - Blueprints under `app/routes/` (register new endpoints there).
  - Business logic goes into `app/services/` (AI calls, 3rd-party lookups); `routes` should orchestrate services and perform DB persistence.
  - Models are SQLAlchemy ORM classes in `app/models/`.

- Notable TODOs / safety notes
  - Secrets in `Conf.SQLALCHEMY_DATABASE_URI` must be removed from source control.
  - Fix dotenv path in `app/configure/config.py` to reliably load `gemini.env` or rely on env vars.
  - Consider adding migrations (Alembic/Flask-Migrate) for schema evolution.

If anything above is unclear or you want a different level of detail (examples for tests, a mock server, or a sample patch to fix the dotenv path), tell me which part to expand and I will update this file.
