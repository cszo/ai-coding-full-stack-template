#!/usr/bin/env bash
set -euo pipefail

TEMPLATE_REPO_DEFAULT="https://github.com/cszo/ai-coding-full-stack-template.git"

TEMPLATE_REPO="$TEMPLATE_REPO_DEFAULT"
START_DOCKER="yes"
KEEP_TEMPLATE_GIT="no"
INIT_GIT="no"

usage() {
  cat >&2 <<'USAGE'
Usage:
  create_project.sh [options] <project-name> [target-parent-dir]

Options:
  --repo <url>       Override the template repository URL.
  --no-start         Create and configure the project without starting Docker.
  --keep-git         Keep the template repository .git directory.
  --init-git         Remove template history and initialize a fresh git repository.
  -h, --help         Show this help.

Examples:
  bash scripts/create_project.sh crm-demo ~/work
  bash scripts/create_project.sh pricing-admin .
  bash scripts/create_project.sh --no-start qa-sandbox /tmp
USAGE
}

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    printf 'Missing required command: %s\n' "$1" >&2
    exit 1
  fi
}

slugify() {
  printf '%s' "$1" \
    | tr '[:upper:]' '[:lower:]' \
    | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//; s/-+/-/g'
}

titleize() {
  printf '%s' "$1" \
    | sed -E 's/[-_]+/ /g; s/ +/ /g; s/^ //; s/ $//' \
    | awk '{
      for (i = 1; i <= NF; i++) {
        $i = toupper(substr($i, 1, 1)) substr($i, 2)
      }
      print
    }'
}

random_secret() {
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex 32
  elif command -v uuidgen >/dev/null 2>&1; then
    uuidgen | tr '[:upper:]' '[:lower:]' | tr -d '-'
  elif command -v sha256sum >/dev/null 2>&1; then
    date '+%s%N' | sha256sum | awk '{print $1}'
  elif command -v shasum >/dev/null 2>&1; then
    date '+%s' | shasum -a 256 | awk '{print $1}'
  else
    date '+%s'
  fi
}

set_env_value() {
  local file="$1"
  local key="$2"
  local value="$3"
  local escaped
  escaped=$(printf '%s' "$value" | sed -e 's/[\/&]/\\&/g')

  if grep -qE "^${key}=" "$file"; then
    sed -i.bak -E "s/^${key}=.*/${key}=${escaped}/" "$file"
  else
    printf '%s=%s\n' "$key" "$value" >> "$file"
  fi
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --repo)
      if [ "$#" -lt 2 ]; then
        printf 'Missing value for --repo\n' >&2
        exit 1
      fi
      TEMPLATE_REPO="$2"
      shift 2
      ;;
    --no-start)
      START_DOCKER="no"
      shift
      ;;
    --keep-git)
      KEEP_TEMPLATE_GIT="yes"
      shift
      ;;
    --init-git)
      INIT_GIT="yes"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    --)
      shift
      break
      ;;
    -*)
      printf 'Unknown option: %s\n' "$1" >&2
      usage
      exit 1
      ;;
    *)
      break
      ;;
  esac
done

if [ "$#" -lt 1 ] || [ "$#" -gt 2 ]; then
  usage
  exit 1
fi

PROJECT_NAME_INPUT="$1"
TARGET_PARENT="${2:-$PWD}"
PROJECT_SLUG="$(slugify "$PROJECT_NAME_INPUT")"

if [ -z "$PROJECT_SLUG" ]; then
  printf 'Project name must contain at least one letter or number.\n' >&2
  exit 1
fi

require_cmd git

if [ "$START_DOCKER" = "yes" ]; then
  require_cmd docker
  if ! docker compose version >/dev/null 2>&1; then
    printf 'Docker Compose plugin is required. Install/start Docker Desktop and try again.\n' >&2
    exit 1
  fi
  if ! docker info >/dev/null 2>&1; then
    printf 'Docker is installed but not running. Start Docker Desktop or Docker Engine and try again.\n' >&2
    exit 1
  fi
fi

mkdir -p "$TARGET_PARENT"
TARGET_DIR="${TARGET_PARENT%/}/$PROJECT_SLUG"

if [ -e "$TARGET_DIR" ]; then
  printf 'Target already exists: %s\n' "$TARGET_DIR" >&2
  exit 1
fi

printf 'Cloning template into %s\n' "$TARGET_DIR"
git clone "$TEMPLATE_REPO" "$TARGET_DIR"

if [ "$KEEP_TEMPLATE_GIT" = "no" ]; then
  rm -rf "$TARGET_DIR/.git"
fi

if [ "$INIT_GIT" = "yes" ]; then
  (
    cd "$TARGET_DIR"
    git init
  )
fi

ENV_FILE="$TARGET_DIR/.env"
if [ ! -f "$ENV_FILE" ]; then
  touch "$ENV_FILE"
fi

set_env_value "$ENV_FILE" "DOMAIN" "localhost"
set_env_value "$ENV_FILE" "FRONTEND_HOST" "http://localhost:5173"
set_env_value "$ENV_FILE" "ENVIRONMENT" "local"
set_env_value "$ENV_FILE" "PROJECT_NAME" "\"$(titleize "$PROJECT_SLUG")\""
set_env_value "$ENV_FILE" "STACK_NAME" "$PROJECT_SLUG"
set_env_value "$ENV_FILE" "BACKEND_CORS_ORIGINS" "\"http://localhost,http://localhost:5173,https://localhost,https://localhost:5173,http://localhost.tiangolo.com\""
set_env_value "$ENV_FILE" "SECRET_KEY" "$(random_secret)"
set_env_value "$ENV_FILE" "FIRST_SUPERUSER" "admin@example.com"
set_env_value "$ENV_FILE" "FIRST_SUPERUSER_PASSWORD" "changethis"
set_env_value "$ENV_FILE" "SMTP_HOST" ""
set_env_value "$ENV_FILE" "SMTP_USER" ""
set_env_value "$ENV_FILE" "SMTP_PASSWORD" ""
set_env_value "$ENV_FILE" "EMAILS_FROM_EMAIL" "info@example.com"
set_env_value "$ENV_FILE" "SMTP_TLS" "True"
set_env_value "$ENV_FILE" "SMTP_SSL" "False"
set_env_value "$ENV_FILE" "SMTP_PORT" "587"
set_env_value "$ENV_FILE" "POSTGRES_SERVER" "localhost"
set_env_value "$ENV_FILE" "POSTGRES_PORT" "5432"
set_env_value "$ENV_FILE" "POSTGRES_DB" "app"
set_env_value "$ENV_FILE" "POSTGRES_USER" "postgres"
set_env_value "$ENV_FILE" "POSTGRES_PASSWORD" "changethis"
set_env_value "$ENV_FILE" "SENTRY_DSN" ""
set_env_value "$ENV_FILE" "DOCKER_IMAGE_BACKEND" "backend"
set_env_value "$ENV_FILE" "DOCKER_IMAGE_FRONTEND" "frontend"

rm -f "$ENV_FILE.bak"

if [ "$START_DOCKER" = "yes" ]; then
  printf 'Starting Docker services...\n'
  (
    cd "$TARGET_DIR"
    docker compose up -d --build
    docker compose ps
  )
else
  printf 'Project created without starting Docker. Run this when ready:\n'
  printf '  cd %s && docker compose up -d --build\n' "$TARGET_DIR"
fi

printf '\nProject is ready at: %s\n' "$TARGET_DIR"
printf 'Frontend:          http://localhost:5173\n'
printf 'Backend API:       http://localhost:8000\n'
printf 'API docs:          http://localhost:8000/docs\n'
printf 'Adminer:           http://localhost:8080\n'
printf 'Mailcatcher:       http://localhost:1080\n'
printf 'Traefik dashboard: http://localhost:8090\n'
printf '\nDefault admin: admin@example.com / changethis\n'
