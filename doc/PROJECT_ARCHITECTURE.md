# 项目架构说明

本文档基于当前仓库代码整理，说明该全栈 FastAPI 模板的技术栈、目录职责、运行拓扑、后端架构、前端架构、数据流、测试与部署方式，便于二次开发和团队交接。

## 1. 项目定位

本项目是一个开箱即用的全栈 Web 应用模板，默认包含：

- 后端 API：FastAPI + SQLModel + PostgreSQL。
- 前端管理台：React + TypeScript + Vite + React Router + SWR。
- UI：Ant Design。
- 鉴权：JWT Bearer Token + 密码哈希。
- 数据库迁移：Alembic。
- 本地和生产编排：Docker Compose + Traefik。
- 邮件能力：SMTP 配置，开发环境用 Mailcatcher 捕获邮件。
- 测试：后端 Pytest，前端 Playwright E2E。
- API 客户端生成：后端 OpenAPI -> `@hey-api/openapi-ts` -> 前端 `src/client`。

模板当前内置的核心业务域是用户管理和 Item 示例资源，适合作为后台管理系统、SaaS 控制台、内部工具或业务 API 的起点。

## 2. 总体架构

```mermaid
flowchart LR
  Browser["Browser / User"] --> Frontend["Frontend: React SPA served by Nginx"]
  Frontend -->|HTTP JSON / JWT Bearer| Backend["Backend: FastAPI"]
  Backend -->|SQLModel / psycopg| Postgres["PostgreSQL"]
  Backend -->|SMTP| Mail["SMTP / Mailcatcher in local"]
  Admin["Adminer"] --> Postgres
  Traefik["Traefik reverse proxy"] --> Frontend
  Traefik --> Backend
  Traefik --> Admin
```

核心请求路径：

1. 浏览器访问前端单页应用。
2. 用户登录后，前端将后端返回的 `access_token` 存入 `localStorage`。
3. 前端生成客户端在请求 API 时读取 token，并通过 Bearer Token 调用后端。
4. 后端在依赖注入层解析 JWT，加载当前用户，执行权限判断。
5. 后端通过 SQLModel Session 访问 PostgreSQL。

## 3. 顶层目录

```text
.
├── backend/                 # FastAPI 后端应用、迁移、后端测试
├── frontend/                # React 前端应用、生成的 API client、E2E 测试
├── scripts/                 # 根级脚本，如全栈测试、生成 OpenAPI client
├── compose.yml              # 基础 Docker Compose，偏生产配置
├── compose.override.yml     # 本地开发覆盖配置
├── compose.traefik.yml      # Traefik 公共代理相关配置
├── pyproject.toml           # 工作区级 Python 配置
├── uv.lock                  # Python 依赖锁文件
├── package.json             # 根级 Bun workspace 脚本
├── bun.lock                 # 前端依赖锁文件
├── doc/                     # 架构说明、AI Coding 工作流等文档
└── README.md                # 模板总览
```

## 4. 运行拓扑与服务

### 4.1 Docker Compose 服务

基础服务定义在 `compose.yml`：

- `db`：PostgreSQL 18，使用 `app-db-data` volume 持久化。
- `adminer`：数据库 Web 管理工具。
- `prestart`：一次性初始化任务，等待数据库可用、执行迁移和初始化数据。
- `backend`：FastAPI API 服务。
- `frontend`：构建后的 React 静态站点，由 Nginx 提供服务。
- `traefik-public`：Traefik 使用的外部网络，生产场景中作为反向代理入口。

本地开发覆盖在 `compose.override.yml`：

- 增加 `proxy`：本地 Traefik，暴露 `80` 和 Dashboard `8090`。
- `backend` 暴露 `8000`，用 `fastapi run --reload app/main.py` 热重载。
- `frontend` 暴露 `5173`，容器内仍由 Nginx 提供静态文件。
- `mailcatcher` 暴露 `1080` Web UI 和 `1025` SMTP。
- `playwright`：用于容器化运行前端 E2E 测试。
- `db` 暴露 `5432`，`adminer` 暴露 `8080`。

常用本地地址：

- 前端：`http://localhost:5173`
- 后端 API：`http://localhost:8000`
- API 文档：`http://localhost:8000/docs`
- Adminer：`http://localhost:8080`
- Mailcatcher：`http://localhost:1080`
- Traefik Dashboard：`http://localhost:8090`

### 4.2 容器构建

后端 `backend/Dockerfile`：

- 基础镜像：`python:3.10`。
- 使用 `uv` 安装依赖。
- 工作目录：`/app/backend/`。
- 默认命令：`fastapi run --workers 4 app/main.py`。

前端 `frontend/Dockerfile`：

- 构建阶段：`oven/bun:1`，执行 `bun install` 和 `bun run build`。
- 运行阶段：`nginx:1`，复制 `dist/` 到 Nginx 静态目录。
- `VITE_API_URL` 在构建期注入。

## 5. 后端架构

### 5.1 后端目录

```text
backend/
├── app/
│   ├── main.py              # FastAPI 应用入口
│   ├── api/
│   │   ├── main.py          # API router 汇总
│   │   ├── deps.py          # 数据库、认证、权限依赖
│   │   └── routes/          # 具体路由模块
│   ├── core/
│   │   ├── config.py        # Pydantic Settings 配置
│   │   ├── db.py            # SQLModel engine 与初始化
│   │   └── security.py      # JWT 与密码哈希
│   ├── models.py            # SQLModel 数据库模型和 API schema
│   ├── crud.py              # 数据访问与业务持久化函数
│   ├── utils.py             # 邮件、token、模板渲染等工具
│   ├── backend_pre_start.py # 等待数据库可用
│   ├── initial_data.py      # 初始化超级用户
│   ├── alembic/             # 数据库迁移脚本
│   └── email-templates/     # 邮件模板源码和构建产物
├── tests/                   # Pytest 测试
├── scripts/                 # 后端脚本
├── pyproject.toml           # 后端依赖和 lint/type/test 配置
├── alembic.ini              # Alembic 配置
└── Dockerfile
```

### 5.2 应用入口

`backend/app/main.py` 负责：

- 创建 `FastAPI` 实例。
- 设置 OpenAPI 地址为 `/api/v1/openapi.json`。
- 使用自定义 operation id 生成规则，便于前端 client 生成稳定方法名。
- 非本地环境且配置了 `SENTRY_DSN` 时初始化 Sentry。
- 根据配置添加 CORS middleware。
- 将 `api_router` 挂载到 `/api/v1`。

### 5.3 配置系统

配置集中在 `backend/app/core/config.py`，使用 `pydantic-settings` 从根目录 `.env` 读取。

关键配置类别：

- 项目和环境：`PROJECT_NAME`、`ENVIRONMENT`、`DOMAIN`、`STACK_NAME`。
- 安全：`SECRET_KEY`、`ACCESS_TOKEN_EXPIRE_MINUTES`。
- 首个管理员：`FIRST_SUPERUSER`、`FIRST_SUPERUSER_PASSWORD`。
- 数据库：`POSTGRES_SERVER`、`POSTGRES_PORT`、`POSTGRES_DB`、`POSTGRES_USER`、`POSTGRES_PASSWORD`。
- CORS 和前端地址：`FRONTEND_HOST`、`BACKEND_CORS_ORIGINS`。
- 邮件：`SMTP_HOST`、`SMTP_PORT`、`SMTP_TLS`、`SMTP_SSL`、`SMTP_USER`、`SMTP_PASSWORD`、`EMAILS_FROM_EMAIL`。
- 监控：`SENTRY_DSN`。
- 镜像：`DOCKER_IMAGE_BACKEND`、`DOCKER_IMAGE_FRONTEND`。

配置类会阻止生产或预发环境继续使用 `changethis` 这类默认密钥。本地环境只发出 warning。

### 5.4 数据模型

数据模型和 API schema 均定义在 `backend/app/models.py`。

当前数据库表：

- `User`
  - `id`：UUID 主键。
  - `email`：唯一索引。
  - `hashed_password`：密码哈希。
  - `is_active`：是否启用。
  - `is_superuser`：是否超级管理员。
  - `full_name`：姓名。
  - `created_at`：UTC 创建时间。
  - `items`：与 `Item` 的一对多关系，级联删除。

- `Item`
  - `id`：UUID 主键。
  - `title`：标题。
  - `description`：描述。
  - `created_at`：UTC 创建时间。
  - `owner_id`：所属用户，外键到 `User.id`，级联删除。

主要 API schema：

- 用户输入：`UserCreate`、`UserRegister`、`UserUpdate`、`UserUpdateMe`、`UpdatePassword`。
- 用户输出：`UserPublic`、`UsersPublic`。
- Item 输入：`ItemCreate`、`ItemUpdate`。
- Item 输出：`ItemPublic`、`ItemsPublic`。
- 鉴权与通用响应：`Token`、`TokenPayload`、`Message`、`NewPassword`。

### 5.5 数据访问层

`backend/app/crud.py` 是轻量数据访问层，当前提供：

- `create_user`
- `update_user`
- `get_user_by_email`
- `authenticate`
- `create_item`

密码哈希逻辑封装在 `core/security.py`，`authenticate` 中包含一个 dummy hash 校验，用于降低用户不存在时的时间差异攻击风险。

### 5.6 认证与权限

认证相关文件：

- `backend/app/core/security.py`
  - JWT 算法：`HS256`。
  - 密码哈希：`pwdlib`，支持 Argon2 和 Bcrypt。
  - 创建 access token。
  - 校验密码并在需要时更新 hash。

- `backend/app/api/deps.py`
  - `OAuth2PasswordBearer` 读取 Bearer Token。
  - `get_db` 提供 SQLModel `Session`。
  - `get_current_user` 解码 JWT，加载用户，校验用户是否存在和启用。
  - `get_current_active_superuser` 校验超级管理员权限。

权限模型：

- 普通登录用户可以访问自己的资料和自己的 Item。
- 超级管理员可以管理所有用户，并可读取全部 Item。
- 非超级管理员访问他人资源会返回权限错误。

### 5.7 API 路由

API 统一挂载在 `/api/v1`。

路由模块：

- `login.py`
  - `POST /login/access-token`：登录并返回 JWT。
  - `POST /login/test-token`：验证当前 token。
  - `POST /password-recovery/{email}`：发送重置密码邮件。
  - `POST /reset-password/`：通过重置 token 设置新密码。
  - `POST /password-recovery-html-content/{email}`：生成重置邮件 HTML 预览。

- `users.py`
  - `GET /users/`：管理员分页读取用户。
  - `POST /users/`：管理员创建用户。
  - `PATCH /users/me`：当前用户更新自己的资料。
  - `PATCH /users/me/password`：当前用户修改密码。
  - `GET /users/me`：当前用户资料。
  - `DELETE /users/me`：当前用户删除自己的账号。
  - `POST /users/signup`：公开注册。
  - `GET /users/{user_id}`：读取指定用户。
  - `PATCH /users/{user_id}`：管理员更新指定用户。
  - `DELETE /users/{user_id}`：管理员删除指定用户。

- `items.py`
  - `GET /items/`：分页读取 Item，管理员读取全部，普通用户读取自己的。
  - `GET /items/{id}`：读取单个 Item。
  - `POST /items/`：创建 Item。
  - `PUT /items/{id}`：更新 Item。
  - `DELETE /items/{id}`：删除 Item。

- `utils.py`
  - `POST /utils/test-email/`：发送测试邮件。
  - `GET /utils/health-check/`：健康检查。

- `private.py`
  - 仅 `ENVIRONMENT=local` 时挂载。
  - 用于测试场景创建用户。

### 5.8 数据库迁移与初始化

迁移目录：`backend/app/alembic/versions/`。

启动流程：

1. `prestart` 容器执行 `backend/scripts/prestart.sh`。
2. `backend_pre_start.py` 使用 tenacity 轮询数据库。
3. Alembic 执行迁移。
4. `initial_data.py` 创建首个超级管理员。
5. `backend` 服务等待 `prestart` 成功后启动。

这种设计让数据库结构和初始化账号在服务启动前完成，避免 API 在缺少表或管理员的状态下对外提供服务。

## 6. 前端架构

### 6.1 前端目录

```text
frontend/
├── src/
│   ├── main.tsx             # React 挂载入口
│   ├── app/                 # React Router、Provider、认证 token、OpenAPI 配置
│   ├── api/                 # API 错误处理与请求辅助
│   ├── features/            # 按业务域组织 SWR hooks
│   ├── layouts/             # 登录布局、后台布局
│   ├── pages/               # React Router 页面组件
│   ├── client/              # OpenAPI 自动生成的 API client
│   ├── styles/              # 样式常量或局部样式
│   ├── utils.ts             # 错误处理等工具
│   └── index.css            # AntD reset 和全局样式
├── tests/                   # Playwright E2E 测试
├── public/                  # 静态资源
├── package.json             # 前端依赖和脚本
├── vite.config.ts           # Vite 配置
├── openapi-ts.config.ts     # API client 生成配置
├── playwright.config.ts     # E2E 测试配置
├── biome.json               # 格式化和 lint 配置
├── nginx.conf               # SPA fallback 配置
└── Dockerfile
```

### 6.2 前端入口

`frontend/src/main.tsx` 负责：

- 挂载 React 应用。
- 引入 AntD reset 和全局 CSS。
- 渲染 `src/app/App.tsx`。

`frontend/src/app/App.tsx` 负责：

- 配置 OpenAPI client。
- 挂载 AntD `ConfigProvider` 和 `App`。
- 挂载 SWR 全局配置。
- 定义 React Router 路由。
- 区分公开路由和受保护路由。

### 6.3 路由结构

路由基于 React Router，集中定义在 `frontend/src/app/App.tsx`。

公开路由：

- `/login`：登录。
- `/signup`：注册。
- `/recover-password`：找回密码。
- `/reset-password`：重置密码。

受保护布局：

- `<ProtectedRoute />`：登录态校验。
- `<AppLayout />`：后台主布局和侧边栏。
- `/`：Dashboard 首页。
- `/items`：Item 管理。
- `/settings`：用户设置。
- `/admin`：管理员用户管理，额外要求当前用户为超级管理员。

未知路径由 `NotFoundPage` 处理。

### 6.4 状态与数据请求

数据请求层由三部分组成：

- `src/client/`：OpenAPI 自动生成的 service、schema 和 request 基础设施。
- `swr`：缓存、加载状态、错误状态和重新验证。
- `src/features/*/hooks.ts`：按业务域封装 SWR key 和 service 调用。

认证相关核心行为：

- `app/auth.ts` 统一管理 `access_token`。
- `app/configureApiClient.ts` 将 token 注入 OpenAPI client。
- `ProtectedRoute` 通过 `useCurrentUser` 校验登录态。
- `401/403` 会清除 token 并跳转登录页。

### 6.5 组件组织

主要页面和模块目录：

- `pages/`：Login、Signup、Dashboard、Items、Admin、Settings、NotFound 等页面。
- `layouts/`：AuthLayout、AppLayout。
- `features/auth/`：当前用户读取。
- `features/items/`：Item 列表读取。
- `features/users/`：用户列表读取。
- `api/`：统一 API 错误消息解析。

整体风格是 Ant Design 管理后台结构：侧边栏导航、顶部栏、内容区、Card、Table、Form、Modal 和 Popconfirm。

### 6.6 API Client 生成

生成流程在 `scripts/generate-client.sh`：

1. 进入 `backend`。
2. 使用 Python 导入 `app.main`，导出 FastAPI OpenAPI JSON。
3. 将 `openapi.json` 移动到 `frontend/`。
4. 运行 `bun run --filter frontend generate-client`。
5. 运行前端 lint。

前端生成配置在 `frontend/openapi-ts.config.ts`：

- 输入：`./openapi.json`。
- 输出：`./src/client`。
- 使用 `legacy/axios`。
- service 类名规则：`{{name}}Service`。
- 生成 JSON schema。

如果后端 API 路由、请求体或响应模型有变化，应重新生成前端 client。

## 7. 数据流示例

### 7.1 登录

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant B as Backend
  participant D as PostgreSQL

  U->>F: Submit email/password
  F->>B: POST /api/v1/login/access-token
  B->>D: Find user by email
  B->>B: Verify password hash
  B-->>F: access_token
  F->>F: Save token to localStorage
  F-->>U: Redirect to dashboard
```

### 7.2 访问受保护 API

```mermaid
sequenceDiagram
  participant F as Frontend
  participant B as Backend
  participant D as PostgreSQL

  F->>B: GET /api/v1/users/me with Bearer token
  B->>B: Decode JWT
  B->>D: Load User by token sub
  B->>B: Check active user
  B-->>F: UserPublic
```

### 7.3 Item 权限

- 普通用户查询 `/items/` 时，只返回 `owner_id = current_user.id` 的数据。
- 超级管理员查询 `/items/` 时，返回全部 Item。
- 读取、更新、删除单个 Item 时，如果当前用户不是超级管理员且不是 owner，会返回权限错误。

## 8. 测试体系

### 8.1 后端测试

目录：`backend/tests/`

覆盖范围：

- API 路由：`tests/api/routes/`
- CRUD：`tests/crud/`
- 脚本：`tests/scripts/`
- 测试工具：`tests/utils/`
- 共享 fixture：`tests/conftest.py`

后端工具链：

- Pytest
- Coverage
- mypy strict
- ty
- ruff

常用脚本：

- `backend/scripts/test.sh`
- `backend/scripts/tests-start.sh`
- `backend/scripts/lint.sh`
- `backend/scripts/format.sh`

### 8.2 前端测试

目录：`frontend/tests/`

覆盖范围：

- `smoke.spec.ts`：最小冒烟测试，覆盖公开认证页渲染和受保护路由跳转。

旧模板中绑定旧 UI 的 E2E 用例已经移除。后续新增业务页面时，应基于当前 React Router + Ant Design UI 重新补充用例。

前端工具链：

- Playwright
- Biome
- TypeScript

### 8.3 全栈测试

根脚本 `scripts/test.sh` 会：

1. `docker compose build`
2. 清理旧容器和 volume
3. 启动完整服务
4. 在 backend 容器中运行后端测试
5. 清理容器和 volume

原上游 GitHub Actions 配置已移除。公司内部 GitLab CI/CD 可按 README 中的命令接入：

- 前端：`bun run --filter frontend lint`、`bun run --filter frontend build`。
- 后端：`uv run ruff check`、`uv run mypy`、`uv run pytest`。
- 全栈：`docker compose build`、`docker compose up -d --wait backend frontend adminer`。

## 9. 部署架构

生产部署基于 `compose.yml`：

- Traefik 通过 Docker labels 发现服务。
- 前端域名默认形态：`dashboard.${DOMAIN}`。
- 后端域名默认形态：`api.${DOMAIN}`。
- Adminer 域名默认形态：`adminer.${DOMAIN}`。
- Traefik HTTPS 证书解析器为 `le`。
- 后端和前端镜像名由 `DOCKER_IMAGE_BACKEND`、`DOCKER_IMAGE_FRONTEND` 和 `TAG` 控制。

部署前必须替换或通过 secrets 注入：

- `SECRET_KEY`
- `FIRST_SUPERUSER_PASSWORD`
- `POSTGRES_PASSWORD`

建议生产环境关闭或限制 Adminer 暴露，至少增加访问控制。

## 10. 内部模板使用方式

当前仓库作为公司内部全栈项目模板维护，推荐直接从内部 Git 仓库创建新项目，或复制本仓库后修改项目名、环境变量和业务模块。

新项目至少需要调整：

- `.env` 中的项目名、域名、数据库密码和密钥。
- `package.json` 中的项目名。
- 前端布局中的产品名称。
- 首个管理员账号和密码。

## 11. 扩展开发建议

### 11.1 新增后端业务资源

推荐步骤：

1. 在 `backend/app/models.py` 增加数据库模型和 API schema。
2. 新建或扩展 `backend/app/crud.py` 中的数据访问函数。
3. 在 `backend/app/api/routes/` 新增路由模块。
4. 在 `backend/app/api/main.py` include 新 router。
5. 创建 Alembic migration。
6. 增加 `backend/tests/` 测试。
7. 运行 `scripts/generate-client.sh` 更新前端 client。
8. 在前端新增 React Router route、页面和 SWR hook。

### 11.2 新增前端页面

推荐步骤：

1. 在 `frontend/src/pages/` 下新增页面组件。
2. 如果页面读取后端数据，在 `frontend/src/features/<domain>/hooks.ts` 封装 SWR hook。
3. 在 `frontend/src/app/App.tsx` 增加 React Router 路由。
4. 如果需要侧边栏入口，在 `frontend/src/layouts/AppLayout.tsx` 增加菜单项。
5. 使用 `src/client` 中生成的 service 调用 API，不手写请求地址。
6. 使用 Ant Design 组件实现表单、表格、弹窗和反馈。
7. 如有用户关键流程，补充 Playwright 测试。

### 11.3 权限扩展

当前权限模型只有普通用户和超级管理员。若需要更细粒度权限，建议：

- 增加角色或权限表。
- 在 `api/deps.py` 中增加权限依赖函数。
- 路由层通过 `Depends(...)` 显式声明权限。
- 前端根据当前用户权限控制导航和操作入口。
- 后端始终作为最终权限裁决点，前端只做体验优化。

### 11.4 多环境配置

当前环境枚举为：

- `local`
- `staging`
- `production`

建议不同环境使用不同 `.env` 或 CI secrets，并确保：

- 生产环境不用默认密钥。
- `BACKEND_CORS_ORIGINS` 精确限制来源。
- `FRONTEND_HOST` 与实际前端域名一致。
- `SENTRY_DSN` 只在需要的环境启用。
- SMTP 使用真实服务时保护账号和密码。

## 12. 关键约定

- API 前缀统一为 `/api/v1`。
- 数据库主键默认使用 UUID。
- 时间字段使用 UTC。
- 用户和 Item 之间是一对多关系，删除用户会级联删除其 Item。
- 前端 token 存储在 `localStorage`。
- 前端 API client 不手写，来源是后端 OpenAPI。
- 前端新增功能应遵守 `frontend/FRONTEND_CONVENTIONS.md`。
- 本地开发默认使用 Mailcatcher，不直接发送真实邮件。
- 数据库结构应通过 Alembic migration 管理。
- 后端测试覆盖率在 CI 中要求不低于 90%。

## 13. 架构优点与注意点

优点：

- 前后端边界清晰，API 契约由 OpenAPI 驱动。
- Docker Compose 覆盖本地、测试和部署路径，环境一致性较好。
- 认证、配置、数据库会话和权限都集中封装，扩展成本低。
- 前端路由、请求、UI 组件分层清楚，适合管理台继续扩展。
- 模板包含 CI、测试、部署、邮件、本地代理等工程化能力。

注意点：

- `localStorage` 存 token 实现简单，但对 XSS 更敏感，业务安全要求高时可评估 httpOnly cookie 方案。
- Adminer 在生产环境暴露需要严格访问控制。
- 当前业务权限粒度较粗，复杂系统需要角色或权限模型。
- `private.py` 只应在本地环境挂载，避免测试辅助接口进入生产。
- 修改 API 后需要重新生成前端 client，否则前后端类型和调用可能不一致。
