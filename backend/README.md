# Backend

后端是 FastAPI + SQLModel + PostgreSQL。

## 关键目录

```text
backend/app/
├── main.py              # FastAPI 应用入口
├── api/                 # 路由和依赖
├── core/                # 配置、数据库、安全
├── alembic/             # 数据库迁移
├── models.py            # SQLModel 模型和 API schema
├── crud.py              # 当前模板的数据访问函数
├── utils.py             # 邮件、token 等工具
└── email-templates/     # 邮件模板
```

## 本地开发

```bash
cd backend
uv sync
uv run fastapi dev app/main.py
```

更推荐使用根目录 Docker Compose 启动完整依赖：

```bash
docker compose up -d db mailcatcher adminer backend
```

## 常用命令

统一检查脚本（仓库根目录）：

```bash
bash scripts/check-backend.sh  # ruff + mypy + pytest
```

其他工具：

```bash
uv run ruff format app tests
uv run ty check app
```

## 数据库迁移

进入容器：

```bash
docker compose exec backend bash
```

生成迁移：

```bash
alembic revision --autogenerate -m "Add xxx"
```

执行迁移：

```bash
alembic upgrade head
```

## 开发约定

- API 路由放 `app/api/routes/`。
- 认证和数据库 session 依赖放 `app/api/deps.py`。
- 配置统一从 `app/core/config.py` 读取。
- 数据库结构变化必须补 Alembic migration。
- 修改接口后运行根目录 `bash scripts/generate-client.sh` 更新前端 client。
