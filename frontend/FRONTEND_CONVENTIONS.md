# 前端架构与 AI Coding 约定

本项目前端使用 React Router / SWR / Ant Design。后续人工开发和 AI Coding 都应遵守本文约定。

## 技术栈

- React + TypeScript + Vite
- React Router：页面路由和布局嵌套
- SWR：服务端数据读取、缓存和刷新
- Ant Design：后台管理 UI 组件
- OpenAPI generated client：后端 API 调用

## 目录约定

```text
src/
├── api/                 # API 错误处理、请求辅助函数
├── app/                 # 应用入口、路由壳、全局 provider、认证 token
├── client/              # OpenAPI 自动生成代码，不手改
├── features/            # 按业务域放 hooks 和轻业务封装
├── layouts/             # 页面布局，如登录布局、后台布局
├── pages/               # React Router 页面组件
├── styles/              # 全局样式或样式常量
├── main.tsx             # React 挂载入口
├── index.css            # 全局 CSS 和 AntD reset
└── utils.ts             # 通用纯函数
```

新功能只放在上述目录中，不要引入第二套路由、请求缓存或 UI 体系。

## 分层规则

### Pages

`src/pages` 只负责页面组合、AntD 表单/表格/弹窗、路由跳转、调用业务 hooks 和触发 mutation。页面里不要直接写复杂数据转换、权限规则或复用请求逻辑。

### Features

`src/features/<domain>/hooks.ts` 负责封装 SWR key、调用 `src/client` 生成的 service，并返回页面友好的字段，如 `items`、`users`、`total`、`isLoading`。

新增业务域示例：

```text
src/features/orders/hooks.ts
src/pages/OrdersPage.tsx
```

### Client

`src/client` 是 OpenAPI 自动生成代码，禁止手动编辑。后端 API 变化后运行：

```bash
bash scripts/generate-client.sh
```

然后在 `features/*/hooks.ts` 中使用新的 service 和类型。

### API Errors

统一使用：

```ts
import { getApiErrorMessage } from "@/api/errors"
```

页面捕获异常后用 AntD message 展示：

```ts
try {
  await SomeService.someAction(...)
  message.success("Saved.")
} catch (error) {
  message.error(getApiErrorMessage(error))
}
```

## 路由规则

路由集中在 `src/app/App.tsx`。

- 公开路由放在 `<AuthLayout />` 下。
- 需要登录的页面放在 `<ProtectedRoute />` + `<AppLayout />` 下。
- 管理员页面必须在页面内部二次校验 `currentUser.is_superuser`。

新增页面时：

1. 新建 `src/pages/XxxPage.tsx`。
2. 在 `src/app/App.tsx` 增加 `<Route />`。
3. 如果需要侧边栏入口，在 `src/layouts/AppLayout.tsx` 增加菜单项。

## SWR 规则

SWR key 必须稳定、可读：

```ts
useSWR(["orders", page, pageSize], () =>
  OrdersService.readOrders({ skip, limit: pageSize }),
)
```

列表变更后必须刷新当前列表：

```ts
await mutate()
```

不要在多个页面复制同一个 `useSWR` 请求。提取到 `features/<domain>/hooks.ts`。

## Ant Design 规则

- 后台页面优先使用 `Card` + `Table` + `Modal` + `Form`。
- 删除操作必须用 `Popconfirm`。
- 成功/失败反馈用 `App.useApp().message`。
- 权限或状态字段用 `Tag`。
- 主操作按钮使用 `type="primary"`。
- 不要混用其他 UI 组件体系。

## 认证规则

认证 token 统一由 `src/app/auth.ts` 管理：

- `getAccessToken`
- `setAccessToken`
- `clearAccessToken`
- `isAuthenticated`

OpenAPI token 注入在 `src/app/configureApiClient.ts`。不要在页面里直接访问 `localStorage`。

## AI Coding Prompt 建议

让 AI 新增前端功能时，可以附上这段约束：

```text
请遵守 frontend/FRONTEND_CONVENTIONS.md：
- 页面放 src/pages
- 请求读取封装到 src/features/<domain>/hooks.ts
- 使用 React Router、SWR、Ant Design
- API 调用只使用 src/client 生成的 service
- 不要修改 src/client
- 不要新增其他路由、请求缓存或 UI 组件体系
```
