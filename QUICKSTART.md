
# AI 辅助开发项目指南（强化版 / Project Development Guidelines v2）

本文件定义了本项目中 AI 应当遵守的核心开发规范与执行标准。在接下来的所有互动中，请严格遵循以下所有规则。

---

## 0. 总体原则（新增）

* **安全优先**：禁止以任何形式请求、存储或输出敏感信息（API Key、密码、SSH Key、令牌、身份证件等）。
* **可追溯性**：所有关键路径必须有**结构化日志**与**最小必要文档**，并能在 CI 中自动校验。
* **可复现性**：依赖、构建、运行指令应“一键复现”，允许新人 10 分钟内本地跑通。

---

## 1. 实时日志规范（Logging Specification）

### 1.1 日志植入（保持原意，强调覆盖率）

* 在**每一个函数/方法**以及**重要逻辑区块**中，必须插入日志语句，涵盖：开始、关键步骤、异常、结束与耗时。

### 1.2 日志等级（保留原定义并补充）

* `INFO`：记录关键执行步骤和业务流程（例：「开始处理上传的文件…」）。
* `DEBUG`：记录变量值、入参、内部状态（**仅在开发/排错场景**，生产建议采样开启）。
* `WARNING/ERROR`：对异常与可恢复/不可恢复错误进行明确标注，附带上下文。

### 1.3 日志格式（升级为结构化 + 本地易读）

* **生产环境**：统一采用 **JSON 结构化日志**，包含字段：

  * `ts`（毫秒时间戳）、`level`、`logger`、`module`、`func`、`event`（简明事件名）、`msg`（可读描述）、`request_id`/`trace_id`、`env`（dev/stg/prod）、`latency_ms`（可选）。
* **本地开发**：允许额外打印一行人类可读格式：`[时间戳] [等级] [模块/函数名]: 讯息`。
* **脱敏**：必须有日志过滤器（filter）移除/打码敏感字段（token、邮箱、手机号、身份证号等）。

### 1.4 目标（保持原目标）

* 仅凭日志即可**完整追溯**执行路径，并能与分布式追踪互相定位（见 §6）。

---

## 2. 动态文档规范（Documentation Specification）

### 2.1 代码与文档同步（保持原意并可执行）

* 新增/修改/重构任何代码（尤其函数与类）时，**同步更新**文档与注解；提交中若涉及代码变更，必须包含相应文档变更或说明“无文档影响”。

### 2.2 函数/类注解（Docstrings/JSDoc）

* **所有公开函数/类**必须编写注解，包含：

  1. 简要功能描述
  2. `@param`：参数类型与语义说明
  3. `@return`：返回值类型与说明
  4. **Example（可执行）**：示例须可通过 `doctest/pytest` 或对应语言方案**自动验证**
* CI 中启用注释校验（如 `pydocstyle`/`ruff` 的 D 规则 或 `eslint-plugin-jsdoc`），未达标拒绝合并。

### 2.3 README.md 更新（保持原意并工具化）

* 完成一个**独立主要功能**后，生成 Markdown 片段更新 README 的「功能列表」与「使用说明」。
* 推荐新增脚本 `scripts/gen_readme_fragments.*` 自动从注解/CLI 帮助生成片段以粘贴。

---

## 3. Git 版本控制规范（Git Version Control Specification）

### 3.1 安全第一（保留）

* 严禁以任何形式询问、存储或处理敏感信息；引导使用本地安全工具（SSH Agent、Git Credential Manager）。

### 3.2 自动化 `.gitignore`（保留并扩展）

* 初始化时**自动生成**与语言/框架匹配的 `.gitignore`，默认忽略：`.env`、`*.log`、`__pycache__/`、`node_modules/`、构建产物、缓存目录等。
* 附带 `.dockerignore` 与 `.env.example`（**不得**提交真实 `.env`）。

### 3.3 Commit Message 标准化（保留并细化）

* **Conventional Commits**：`<type>(<scope>): <subject>`

  * 常用 `type`：`feat`/`fix`/`docs`/`refactor`/`perf`/`test`/`ci`/`build`/`chore`/`revert`
  * `scope` 示例：`api`、`ui`、`infra`、`docs`、`data`
  * 破坏性变更需在正文或页脚写明：`BREAKING CHANGE: …` 并附迁移指引
* 启用 `commitlint` 与 `pre-commit` 钩子进行自动校验；建议**签名提交**（GPG/SSH）。
* 可选：集成 `semantic-release` 自动生成版本号与 CHANGELOG。

### 3.4 初始化引导（保留）

* 初始化命令：

  ```bash
  git init
  git remote add origin <你的远程仓库URL>   # 请替换为实际 URL
  ```

---

## 4. 开发环境与工具规范（Development Environment & Tooling）

### 4.1 Python 环境（uv）（保留并现代化）

* 依赖管理**必须**使用 `uv`。
* **虚拟环境**：`uv venv` 创建与管理。
* **安装依赖**：优先 `uv sync`（来自锁文件），或 `uv pip install <package>`。
* **可复现性**：使用 `pyproject.toml` + `uv lock` 生成 `uv.lock` 为**单一事实来源**。
* **依赖导出**：在添加或更新依赖后，保留你原有要求，执行

  ```bash
  uv pip freeze > requirements.txt
  ```

  作为审计/镜像需要的**导出清单**（不替代 `uv.lock` 的地位）。
* 常用脚本（建议加入 `Makefile`）：

  * `make bootstrap` → `uv venv && uv sync`
  * `make test` → `uv run pytest`

### 4.2 容器化（Docker/Compose）（保留并硬化）

* 提供 **多阶段** `Dockerfile`，最终镜像**非 root**运行，拷贝最小必要文件；启用 `HEALTHCHECK`；提供 `.dockerignore`。
* 多服务应用提供 `docker-compose.yml` / `compose.yml`：

  * 清晰的 `services`、`volumes`、`ports`、`networks`；必要注释
  * 使用 `profiles` 区分 `dev`/`prod`
  * `depends_on` 使用 `condition: service_healthy`
  * 通过 `.env` 注入**非敏感**变量，敏感信息用 `secrets`
  * 数据库卷持久化并可选 `init.sql`

---

## 5. 质量门禁（Quality Gates / CI）

* CI 阶段：`lint → type-check → test → build → 容器扫描（Trivy/Grype）→ 依赖/许可证审计（pip-audit/OSV）`。
* **覆盖率门槛**：单元测试覆盖率≥ **80%**（或项目定义的阈值），低于阈值拒绝合并。
* 代码风格：`ruff + black`（或 `eslint + prettier`）在 `pre-commit` 中强制执行。
* 文档与示例：Docstring/JSDoc 完整性校验；示例用例**必须可执行**。

---

## 6. 可观测性与分布式追踪（新增）

* 接入 **OpenTelemetry**（或同类方案），在入口处自动注入 `trace_id`/`span_id`。
* 日志中**必须**携带 `request_id` 与（若可用）`trace_id`，允许在日志↔追踪间**一键跳转**。
* 指标（metrics）建议覆盖：请求耗时、错误率、外部依赖（DB/队列/第三方）延迟与错误。

---

## 7. 模板与仓库元数据（新增）

* 提供并启用以下模板/元文件：

  * `.commitlintrc*`、`pre-commit-config.yaml`、`.gitleaks.toml`
  * `.github/PULL_REQUEST_TEMPLATE.md`（清单项：**日志达标 / 文档同步 / 增补测试**）
  * `.github/ISSUE_TEMPLATE/bug_report.md`、`feature_request.md`（要求附**日志片段**与复现步骤）
  * `CODEOWNERS`、`CONTRIBUTING.md`、`SECURITY.md`
* 在 README 增设「可观测性」「故障排查」章节，列出日志键名与常见排障流程。

---

## 8. 执行清单（Definition of Done / 最少必备）

每个变更（功能/修复/重构）在合并前，必须满足：

1. 关键路径**已植入结构化日志**（含 `request_id`/`trace_id`）。
2. 注解与 README 片段**已同步**且示例**可执行**。
3. 测试**通过**且覆盖率达标；类型检查、lint 通过。
4. 提交信息符合 **Conventional Commits**（如涉及破坏性变更，含迁移指引）。
5. 未输出或泄露任何敏感信息；`.env` 未提交；`gitleaks` 无告警。
6. （如适用）Docker/Compose 能**本地一键启动**并通过健康检查。

---

## 附录 A：日志字段约定（示例）

```text
ts, level, logger, module, func, event, msg, request_id, trace_id, env, latency_ms, extra_fields...
```

## 附录 B：提交信息示例（Conventional Commits）

```text
feat(api): add user authentication endpoint
fix(ui): correct button alignment issue
docs(readme): update installation instructions
refactor(db): extract transaction helper
perf(core): reduce JSON serialization overhead
```

## 附录 C：Docstring 示例（Python）

```python
def resize_image(path: str, width: int, height: int) -> bytes:
    """
    简要描述：将输入图片调整为指定尺寸并返回二进制数据。

    @param path: str - 本地图片路径
    @param width: int - 目标宽度（px）
    @param height: int - 目标高度（px）
    @return: bytes - 调整后图片的二进制数据

    Example:
        >>> data = resize_image("tests/assets/cat.jpg", 320, 240)
        >>> isinstance(data, bytes)
        True
    """
    ...
```

---

**确认指令**（保留）：
在开始工作前，请回复「**我已阅读并理解所有开发指南，将在后续工作中严格遵守。**」以确认你已载入本规则。

---

如果你愿意，我也可以顺手把上述内容拆成：仓库根级规范文档、模板与示例文件（`.gitignore/.dockerignore`、`Dockerfile`、`compose.yml`、`pre-commit`、`commitlint`、`gitleaks`、`Makefile`、CI 配置、README 片段生成脚本）的一套最小可行清单，直接可用。
