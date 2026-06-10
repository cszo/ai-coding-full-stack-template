---
name: create-ai-coding-full-stack-project
description: Quickly create a Docker-ready AI Coding full-stack project from this open-source FastAPI + React template. Use when frontend engineers, backend engineers, product managers, QA/test engineers, or AI coding agents in Cursor or Codex need to initialize, scaffold, clone, bootstrap, or start a full-stack project from https://github.com/cszo/ai-coding-full-stack-template.git for immediate local development, product validation, API exploration, testing, or iterative feature work.
---

# Create AI Coding Full Stack Project

## Purpose

Use this skill to initialize a standard Project AI Coding full-stack project that can run locally with Docker Compose. The generated project includes FastAPI, PostgreSQL, React, Vite, Ant Design, SWR, React Router, Adminer, Mailcatcher, Traefik, OpenAPI client generation, tests, and development conventions.

Default template repository:

```text
https://github.com/cszo/ai-coding-full-stack-template.git
```

This skill is designed for both Cursor and Codex installation. Keep instructions portable: do not rely on an absolute local skill path.

## Best Path

Prefer the bundled script when creating a project from scratch:

```bash
bash scripts/create_project.sh <project-name> [target-parent-dir]
```

Run the command from this skill directory. If the agent cannot determine the skill directory, locate the installed `create-ai-coding-full-stack-project` folder first, then run the script inside it.

Examples:

```bash
bash scripts/create_project.sh crm-demo ~/work
bash scripts/create_project.sh pricing-admin .
bash scripts/create_project.sh qa-sandbox /tmp
```

The script clones the template, removes template Git history, writes local `.env` defaults, builds Docker images, starts services, and prints the local URLs.

## Workflow

1. Gather minimal inputs.
   - Required: project name.
   - Optional: target parent directory.
   - Optional: whether to start Docker immediately. Default to yes.
   - Optional: whether to initialize a fresh Git repository. Default to no unless the user asks.

2. Check prerequisites.
   - Require network access to `github.com`.
   - Require `git`.
   - Require Docker Desktop or Docker Engine with the Compose plugin.
   - Verify Docker is running with `docker info`.

3. Create the project.
   - Clone the template repository.
   - Stop if the target directory already exists.
   - Remove inherited template `.git` metadata unless the user explicitly wants to keep it.
   - Initialize a fresh repository only when requested.

4. Configure local `.env`.
   - Use a slug derived from the project directory for `STACK_NAME`.
   - Use a readable title derived from the project name for `PROJECT_NAME`.
   - Generate a strong random `SECRET_KEY`.
   - Keep default local account values unless the user gives replacements:
     - `FIRST_SUPERUSER=admin@example.com`
     - `FIRST_SUPERUSER_PASSWORD=changethis`

5. Start and verify.
   - Start with:

```bash
docker compose up -d --build
```

   - Inspect services:

```bash
docker compose ps
```

   - Check the API:

```bash
curl -fsS http://localhost:8000/api/v1/utils/health-check/
```

6. Report the result with role-friendly URLs.
   - Frontend product/admin UI: `http://localhost:5173`
   - Backend API: `http://localhost:8000`
   - API docs for backend/frontend/test collaboration: `http://localhost:8000/docs`
   - Database admin: `http://localhost:8080`
   - Local email inbox: `http://localhost:1080`
   - Traefik dashboard: `http://localhost:8090`

## Role Notes

- Frontend developers should use the running backend and generated OpenAPI client. Do not hand-edit `frontend/src/client`.
- Backend developers should add API routes under `backend/app/api/routes`, update models in `backend/app/models.py`, and create Alembic migrations for database changes.
- Product managers can use the frontend, API docs, Adminer, and Mailcatcher to validate flows and acceptance criteria locally.
- QA/test engineers can use API docs, Mailcatcher, Adminer, and Playwright service conventions to build repeatable verification.

## Common Commands

Run from the generated project root:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f backend
docker compose down
docker compose down -v
```

Regenerate the frontend API client after backend API changes:

```bash
bash scripts/generate-client.sh
```

Run full-stack tests:

```bash
bash scripts/test.sh
```

Create and apply a backend migration:

```bash
docker compose exec backend alembic revision --autogenerate -m "Add feature"
docker compose exec backend alembic upgrade head
```

## Troubleshooting

- If cloning fails, check network access and Git credentials for `github.com`.
- If Docker commands fail, make sure Docker Desktop or Docker Engine is running.
- If ports are occupied, identify the process or choose a different project environment before starting services.
- If the frontend looks stale, rebuild it:

```bash
docker compose build --no-cache frontend
docker compose up -d frontend
```

- If the database must be reset during early iteration, run:

```bash
docker compose down -v
docker compose up -d --build
```
