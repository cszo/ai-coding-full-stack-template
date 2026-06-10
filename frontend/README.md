# Frontend

前端是 React + TypeScript + Vite + React Router + SWR + Ant Design。

## 关键目录

```text
frontend/src/
├── app/                 # Provider、路由、认证、OpenAPI 配置
├── api/                 # API 错误处理
├── client/              # OpenAPI 自动生成代码，不手改
├── features/            # 按业务域封装 SWR hooks
├── layouts/             # 登录布局、后台布局
├── pages/               # 页面组件
├── main.tsx
└── index.css
```

## 本地开发

```bash
npx --yes bun@1.3.12 install
npx --yes bun@1.3.12 run dev
```

或从仓库根目录：

```bash
npx --yes bun@1.3.12 run --filter frontend dev
```

访问：

```text
http://localhost:5173
```

## 常用命令

从仓库根目录运行统一检查脚本：

```bash
bash scripts/check-frontend.sh        # lint + build
bash scripts/check-frontend.sh --e2e  # lint + build + Playwright
```

## API Client

`src/client` 由后端 OpenAPI 自动生成，不要手动编辑。

后端接口变化后，在仓库根目录运行：

```bash
bash scripts/generate-client.sh
```

## 开发约定

详细约定见：

```text
frontend/FRONTEND_CONVENTIONS.md
```

核心规则：

- 页面放 `src/pages`。
- 请求读取封装到 `src/features/<domain>/hooks.ts`。
- 路由集中在 `src/app/App.tsx`。
- UI 使用 Ant Design。
- 数据请求使用 SWR。
- API 调用只使用 `src/client` 生成的 service。
