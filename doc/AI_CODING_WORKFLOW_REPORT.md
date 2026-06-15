# AI Coding 全栈项目 AI Coding 工作流设计

## 1. 说明

这次工作流建设的核心，不是再写一份更长的 Prompt，而是把团队经验、项目约束和交付检查沉淀到仓库中，让 AI Coding 从“个人临时对话能力”升级为“团队可复用的工程流程”。

> **Spec 是事实来源，Skill 是任务路由层，脚本是机械检查闭环。**

这套设计的目标是让 AI Agent 像一个遵守团队规范的协作者一样工作：开发前读规则，开发中按项目结构变更，跨层影响要跟进，交付前运行检查，并诚实说明验证结果。

---

## 2. 背景：为什么要做仓库级 AI Coding 工作流

当前项目基于 AI Coding 全栈模板，面向前端、后端、测试、产品以及 AI Coding Agent 共同使用。项目本身已经包含较完整的工程体系：

- **后端**：FastAPI、SQLModel / SQLAlchemy、PostgreSQL、Alembic、Pydantic Settings、JWT、Pytest、Ruff、Mypy。
- **前端**：React、Vite、TypeScript、React Router、SWR、Ant Design、Playwright。
- **工程化**：Docker Compose、Traefik、Mailcatcher、Adminer、Bun workspace、uv workspace、OpenAPI 自动生成前端 client。
- **AI Coding 资产**：`.trellis/spec`、`.cursor/skills`、`.cursor/rules`、`doc/AI_CODING.md`、规范化检查脚本、pre-commit、GitLab CI。

传统 AI Coding 的问题是：很多关键知识仍然停留在个人经验和临时 Prompt 里。例如：

- 资深同学知道哪些文件不能改，新人或 AI 不一定知道。
- 后端改了 API，前端 client 是否需要重新生成，容易遗漏。
- 数据库模型变更是否需要 Alembic migration，经常靠人工提醒。
- 前端应该使用 SWR、Ant Design、集中路由，但 AI 可能默认引入另一套技术栈。
- 每个人给 AI 的提示词不同，输出质量和风格波动明显。

这些问题本质上不是“模型不够聪明”，而是团队知识还没有变成可执行、可维护、可验证的项目资产。

所以这次工作流建设的重点是：

1. 把团队规则放进仓库，而不是放在个人脑子或聊天记录里。
2. 把规则拆成事实来源、任务路由和检查闭环，降低重复和漂移。
3. 让 AI 在开发前先建立项目上下文，而不是直接猜。
4. 对关键规则做机械校验，不能只依赖 Prompt。
5. 保持 Skill 轻量，只沉淀项目特有规则，不堆通用建议。

---

## 3. 总体架构：三层闭环

当前方案可以概括为三层：

```text
.trellis/spec        -> 事实来源层
.cursor/skills       -> Agent 任务路由层
scripts + CI         -> 机械检查闭环
```

### 3.1 `.trellis/spec`：唯一事实来源

`.trellis/spec` 是当前项目规则的 single source of truth，包括：

- `.trellis/spec/index.md`
- `.trellis/spec/backend.md`
- `.trellis/spec/frontend.md`
- `.trellis/spec/fullstack.md`

其中 `index.md` 明确规定：`.cursor/rules`、`.cursor/skills`、`doc/AI_CODING.md` 都只是派生摘要或路由层；当规则不一致时，以 `.trellis/spec` 为准。

当前不可协商规则包括：

- 不手改 `frontend/src/client`。
- 数据库 schema 变化必须有 Alembic migration。
- 后端 API 变化被前端消费时，必须运行 `bash scripts/generate-client.sh`。
- 前端数据请求使用 SWR 和 generated client services。
- 前端 UI 使用 Ant Design。
- 路由集中维护在 `frontend/src/app/App.tsx`。
- 不提交 secrets 或环境相关敏感值。
- 不把无关 dirty files 混入任务变更。

这些不是泛化的软件工程建议，而是当前项目里人和 AI 都必须遵守的具体约束。

### 3.2 `.cursor/skills`：面向 Agent 的任务路由层

当前 `.cursor/skills` 下包含：

- `project-before-dev`
- `project-backend`
- `project-frontend`
- `project-database`
- `project-openapi`
- `project-check`
- `project-commit`
- `create-ai-coding-full-stack-project`

这些 Skill 的职责不是教模型怎么写代码，而是回答四个问题：

1. **什么时候使用这个 Skill？**
2. **开发前应该读哪些项目文件？**
3. **这个任务可能联动哪些其他 Skill？**
4. **改完应该运行哪些检查命令？**

例如 `project-backend` 不泛泛讲后端开发，而是明确：

- 涉及 `backend/app/`**、`backend/tests/**` 或后端 API 行为时使用。
- 先读 `.trellis/spec/index.md`、`.trellis/spec/backend.md`、`doc/PROJECT_ARCHITECTURE.md`。
- 数据库表变化联动 `project-database`。
- API contract 变化联动 `project-openapi`。
- 检查入口是 `bash scripts/check-backend.sh` 或 `bash scripts/check-backend.sh --lint-only`。

这就是 Skill 的正确职责：把 AI 带进项目的工程边界，而不是复制一大段通用开发原则。

### 3.3 `scripts + pre-commit + GitLab CI`：机械检查闭环

Prompt 只能提醒模型，不能保证模型每次都遵守规则。因此，当前方案把最关键的规则接入脚本、pre-commit 和 CI。

核心脚本包括：

- `scripts/check-backend.sh`
- `scripts/check-frontend.sh`
- `scripts/generate-client.sh`
- `scripts/check-generated-sync.sh`

其中 `check-generated-sync.sh` 是关键防线：

1. 如果 diff 触碰了 `frontend/src/client`，但没有触碰 `frontend/openapi.json`，就报错，防止手改 generated client。
2. 如果 diff 触碰了 `backend/app/models.py`，但没有新增 Alembic migration，就报错，防止数据库模型变更遗漏 migration。

这体现了一个重要原则：

> 能机械检查的关键规则，不要只写在 Prompt 里。

---

## 4. 日常工作流

`.trellis/workflow.md` 定义了一个简洁的日常流程：

1. 非平凡改动前，使用 `project-before-dev`。
2. 开发时按任务类型使用对应 Skill：
  - 后端：`project-backend`
  - 前端：`project-frontend`
  - 数据库：`project-database`
  - OpenAPI：`project-openapi`
3. 交付前使用 `project-check`。
4. 用户明确要求提交时，才使用 `project-commit`。

同时也明确了可以跳过 Skill 的场景：

- 简单问答。
- 很小且没有项目特定影响的明显改动。
- 纯解释任务。

这个设计很重要。Skill 不是为了让所有任务都变复杂，而是在涉及项目约束时，让 AI 进入正确流程。

---

## 5. 各类 Skill 的职责拆解

### 5.1 开发前上下文 Skill：`project-before-dev`

用于非平凡代码修改前，要求 Agent：

- 读取 `.trellis/spec/index.md`。
- 根据任务读取 backend、frontend、fullstack 等相关 spec。
- 阅读 `README.md` 和 `doc/PROJECT_ARCHITECTURE.md`。
- 检查 `git status --short`。
- 识别无关 dirty files，避免误改或误提交。
- 判断是否涉及 migration、OpenAPI client generation、Playwright 或视觉检查。

它的价值是把 AI Coding 的第一步从“直接动手”改成“先建立项目上下文”。

### 5.2 领域开发 Skill：backend / frontend / database / openapi

`project-backend` 覆盖：

- FastAPI routes。
- SQLModel schemas。
- CRUD helpers。
- auth / permission checks。
- settings。
- email / token utilities。
- backend tests。
- API contract shape。

`project-frontend` 覆盖：

- React pages。
- routes。
- layouts。
- SWR feature hooks。
- Ant Design UI。
- generated API consumption。
- auth-aware navigation。
- forms、tables。
- Playwright coverage。

`project-database` 覆盖：

- SQLModel table fields。
- relationships。
- indexes。
- constraints。
- defaults。
- ownership / cascade behavior。
- data backfills。
- Alembic migrations。

`project-openapi` 覆盖：

- 后端 API 变化如何反映到前端 generated OpenAPI client。
- 前端如何消费 generated services 和 types。
- 生成命令 `bash scripts/generate-client.sh`。

这些 Skill 的价值在于把“任务类型”和“跨层影响”显式连接起来。例如：数据库字段变化不只是后端任务，还意味着 migration；后端响应模型变化不只是接口任务，也可能意味着前端 client 需要重新生成。

### 5.3 交付检查 Skill：`project-check`

`project-check` 是交付前的质量闸口，要求 Agent：

- 查看 `git status --short`。
- 查看 `git diff --name-only HEAD`。
- 运行 `bash scripts/check-generated-sync.sh`。
- 检查是否有无关文件混入 diff。
- 根据变更范围运行后端、前端或全栈检查。
- 修复明确失败并重跑检查。
- 如果同一失败反复出现，停止盲目修改，分析症状、根因、最小修复和预防规则。
- 交付时说明：
  - 改了什么。
  - 验证了什么。
  - 没有验证什么。
  - 剩余风险是什么。

这个 Skill 体现了 AI Coding 的一个关键原则：完成代码不是结束，完成验证和交接才是结束。

### 5.4 提交 Skill：`project-commit`

`project-commit` 只在用户明确要求 commit 时使用。它要求：

- 先检查 staged 和 unstaged diff。
- 只 stage 当前逻辑变更相关文件。
- 不包含无关 dirty files。
- 如果涉及 generated client 或 models，确认 generate-client 或 migration 已完成。
- commit message 使用清晰的英文祈使句。

这个 Skill 的意义是限制 AI 的自动化边界：AI 可以协助提交，但不应该在用户没有明确要求时擅自 commit。

### 5.5 项目初始化 Skill：`create-ai-coding-full-stack-project`

`create-ai-coding-full-stack-project` 用于从内部模板快速创建一个 Docker-ready 的 AI Coding全栈项目。

它覆盖：

- 模板仓库地址。
- 项目创建脚本。
- Docker、公司网络 / VPN 检查。
- 本地 `.env` 生成。
- 服务启动和验证。
- 各角色常用入口：
  - 前端 UI：`http://localhost:5173`
  - 后端 API：`http://localhost:8000`
  - API docs：`http://localhost:8000/docs`
  - Adminer：`http://localhost:8080`
  - Mailcatcher：`http://localhost:1080`
  - Traefik dashboard：`http://localhost:8090`

这个 Skill 让模板不仅能被开发者复制，也能被产品、测试和 AI Agent 按标准方式创建、启动和验证。

---

## 6. 全栈开发中的关键闭环

全栈项目最容易出问题的地方，是一个改动跨越多层，但只在单层完成。当前工作流重点覆盖三条链路。

### 6.1 后端 API 到前端 client 的闭环

标准流程：

1. 后端在 FastAPI route 和 schema 中定义 API contract。
2. 如果 path、method、query params、request body、response model、tags、operation name 有变化，运行：
  ```bash
   bash scripts/generate-client.sh
  ```
3. 生成 `frontend/openapi.json` 和 `frontend/src/client`。
4. 前端页面通过 feature hooks 消费 generated services。
5. `scripts/check-generated-sync.sh` 防止手改 `frontend/src/client`。

这个流程明确了 contract 来源：后端 FastAPI schema 是源头，前端 client 是生成物。

### 6.2 数据库 schema 到 Alembic migration 的闭环

标准流程：

1. 修改 `backend/app/models.py` 中的 SQLModel table model。
2. 创建 Alembic migration。
3. 检查 migration 中的 indexes、constraints、defaults、foreign keys、cascade、data backfill。
4. 新增 non-null 字段时考虑历史数据。
5. 确保 `upgrade()` 和 `downgrade()` 有意义。
6. 运行后端检查。
7. `scripts/check-generated-sync.sh` 防止 models 改了但 migration 缺失。

这个流程避免“本地能跑，但环境无法升级”的问题。

### 6.3 前端页面到用户体验状态的闭环

标准流程：

1. 页面放在 `frontend/src/pages`。
2. 路由集中注册在 `frontend/src/app/App.tsx`。
3. 业务请求和 mutation 放在 `frontend/src/features/<domain>/hooks.ts`。
4. API 错误通过 `frontend/src/api/errors.ts` 中的 `getApiErrorMessage` 处理。
5. UI 使用 Ant Design，不引入新的 UI library。
6. 数据请求使用 SWR，不引入新的 query cache。
7. 管理台页面保持安静、紧凑、可扫描。
8. 操作要有 loading、empty、success、error、permission 状态。
9. 删除等危险操作使用 `Popconfirm`。
10. 用户可见关键流程必要时补 Playwright 或视觉检查。

这能帮助 AI 生成更贴近团队风格的前端代码，而不是按模型默认偏好重新设计。

---

## 7. 标准任务示例

假设需求是：为某个资源增加一个“状态”字段，并在前端列表展示。

标准 AI Coding 流程如下：

1. 使用 `project-before-dev`
  - 读取 `.trellis/spec/index.md`。
  - 读取 backend、frontend、fullstack spec。
  - 检查 `git status --short`。
2. 使用 `project-database`
  - 修改 `backend/app/models.py`。
  - 创建 Alembic migration。
  - 检查非空字段、默认值、历史数据。
3. 使用 `project-backend`
  - 更新 schema / route / CRUD。
  - 补充后端测试。
  - 确认权限和响应结构。
4. 使用 `project-openapi`
  - 运行 `bash scripts/generate-client.sh`。
  - 更新 `frontend/openapi.json` 和 `frontend/src/client`。
5. 使用 `project-frontend`
  - 在 feature hooks 中消费 generated client。
  - 页面展示状态字段。
  - 处理 loading、empty、error。
6. 使用 `project-check`
  - 检查 diff。
  - 运行 `bash scripts/check-generated-sync.sh`。
  - 运行后端和前端检查。
  - 汇报验证结果和剩余风险。

这个例子说明：AI Coding 的重点不是让 AI 一口气写完所有代码，而是让 AI 沿着团队认可的工程路径完成变更。

---

## 8. 对团队的实际价值

### 8.1 降低上下文损耗

AI 每次进入项目时，不再靠猜测建立上下文，而是通过 `.trellis/spec/index.md` 和 Skill 快速理解项目结构、约束和检查方式。

### 8.2 降低跨层遗漏

全栈项目最容易遗漏 migration、generated client、权限、测试、路由注册。当前 Skill 把这些联动显式化，脚本又对关键项做机械检查。

### 8.3 降低团队协作成本

规则写进仓库后，新人、跨栈同学、测试、产品、AI Agent 都可以读取同一份项目知识，减少口口相传和重复解释。

### 8.4 提高 AI 输出一致性

AI 的输出不再完全依赖模型默认习惯，而是被项目结构约束。例如前端默认会走 React Router、SWR、Ant Design，而不是临时引入另一套方案。

### 8.5 让规范可以持续演进

当团队发现新的稳定规则，可以先更新 `.trellis/spec`，再同步 Skill、`doc/AI_CODING.md` 和相关文档。这样 AI Coding 工作流不是一次性 Prompt，而是可维护的工程资产。

---

## 9. 使用建议

### 9.1 对开发同学

建议把这套流程当作标准开发入口：

1. 开始任务前，让 AI 读取 `.trellis/spec/index.md` 和相关 spec。
2. 明确任务属于 backend、frontend、database、openapi 还是 cross-stack。
3. 让 AI 使用对应 Skill 实现。
4. 交付前使用 `project-check`。
5. 检查 AI 的交付说明是否包含：
  - 改了什么。
  - 跑了什么检查。
  - 没跑什么检查，为什么。
  - 是否涉及 migration 或 generated client。
  - 是否有剩余风险。

### 9.2 对前端同学

重点关注：

- 不要手改 `frontend/src/client`。
- 后端 API 变化后，使用 generated client。
- 页面放在 `frontend/src/pages`。
- 业务 hooks 放在 `frontend/src/features/<domain>/hooks.ts`。
- routes 在 `frontend/src/app/App.tsx` 集中维护。
- UI 使用 Ant Design。
- 数据请求使用 SWR。
- 用户可见流程要覆盖 loading、empty、error、permission 状态。

### 9.3 对后端同学

重点关注：

- routes 放在 `backend/app/api/routes`。
- 新 route module 要注册到 `backend/app/api/main.py`。
- route handler 保持薄，权限、依赖、CRUD、响应结构清晰分层。
- public schema 不暴露 password hash、secret、internal token。
- owned resource 必须在 read、update、delete 上做 owner 或 superuser 权限校验。
- 数据表变更必须有 Alembic migration。
- API contract 变化后要重新生成前端 client。

### 9.4 对测试同学

常用入口：

- 后端测试：`bash scripts/check-backend.sh`
- 前端 lint / build：`bash scripts/check-frontend.sh`
- 前端 E2E：`bash scripts/check-frontend.sh --e2e`
- 全栈测试：`bash scripts/test.sh`
- API 文档：`http://localhost:8000/docs`
- 本地邮件：`http://localhost:1080`
- 数据库管理：`http://localhost:8080`

测试同学也可以用 Skill 约束 AI 生成测试：后端变更补 pytest，前端用户流程补 Playwright，跨层变更检查 generated client 和 migration。

### 9.5 对产品同学

这套模板也能帮助产品更快验证需求：

- 通过前端本地页面验证主流程。
- 通过 API docs 理解接口能力。
- 通过 Mailcatcher 验证邮件流程。
- 通过 Adminer 查看数据变化。
- 使用 AI 生成验收用例时，让 AI 先读取 `.trellis/spec` 和 `doc/PROJECT_ARCHITECTURE.md`，避免脱离项目实际。

---

## 10. 后续优化方向

### 10.1 增加更多低误报的机械检查

可以逐步补充：

- 检查 route 是否集中注册。
- 检查是否引入了非标准 UI library 或 query library。
- 检查敏感环境变量是否误提交。
- 检查 generated client 是否只由生成命令更新。

不是所有规则都适合自动化，但高频、明确、低误报的规则可以优先脚本化。

### 10.2 补充典型任务 examples

建议增加几类标准任务模板：

- 新增后端资源。
- 新增前端页面。
- 修改数据库模型。
- 新增后台管理表格。
- 修改 API contract。
- 增加邮件流程。

每个 example 说明涉及哪些 Skill、哪些文件、哪些检查。

### 10.3 产品化项目初始化流程

继续完善 `create-ai-coding-full-stack-project`：

- 自动检查 Docker。
- 自动处理端口冲突。
- 自动检测公司网络 / VPN。
- 自动生成 `.env`。
- 自动启动并验证核心服务。
- 输出面向不同角色的访问入口。

### 10.4 对齐 code review checklist

如果团队 code review 经常关注权限、migration、generated client、前端状态处理、测试覆盖，那么这些点也应该同步进 `project-check` 和 `.trellis/spec`，让 AI 自检和人工 review 使用同一套标准。

### 10.5 建立规则更新机制

建议团队约定：

1. 只有稳定规则进入 `.trellis/spec`。
2. spec 更新必须说明为什么这是团队规则。
3. spec 更新时同步 Skill、`doc/AI_CODING.md` 或 README。
4. 如果规则可以机械检查，优先加脚本或 CI。

---

## 11. 总结

这次 AI Coding 全栈项目 AI Coding 工作流建设，本质上是在做一件事：

> 把 AI Coding 从个人 Prompt 技巧，升级为团队工程能力。

当前方案不是依赖一段很长的提示词，而是通过仓库内的多层结构形成闭环：

- `.trellis/spec` 沉淀项目真实规则。
- `.trellis/workflow.md` 描述日常流程。
- `.cursor/skills` 把任务路由到正确上下文和命令。
- `.cursor/rules` 让 Cursor 自动识别这些 Skill。
- `doc/AI_CODING.md` 给团队成员一个简明入口。
- `scripts/*` 把关键规则变成可执行检查。
- pre-commit 和 GitLab CI 把检查接入协作流程。

这套工作流的价值不在于让 AI “更像人”，而在于让 AI 更像团队里一个遵守工程规范的协作者：开发前读规则，开发时沿着项目结构走，跨层变化做必要跟进，交付前运行检查，并诚实说明验证结果。

对团队来说，最重要的启发是：

> AI Coding 真正可规模化的方式，不是每个人写更复杂的 Prompt，而是把团队知识、项目约束和检查机制沉淀到仓库里，让人和 AI 都围绕同一套工程事实工作。
