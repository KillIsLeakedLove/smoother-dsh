# Smoother DSH 项目级 Agent 规则

本目录是 DSH（DeepSeek Harness）插件 `@ddraveller/smoother-dsh` 的源码，不是 DSH 主程序源码。以用户需求为准修改插件功能，遵循现有结构，只做与需求直接相关的改动，保留用户和其他会话的未提交修改。

## npm 发布

`@ddraveller/smoother-dsh` 已改用 **npm Trusted Publishing（GitHub Actions OIDC）**。常规发版不需要本机 npm 登录、邮箱验证码或密码。

- **发布工作流**：`.github/workflows/publish.yml`。推送 `v*` 标签或手动触发 `workflow_dispatch`；Node 24；权限 `id-token: write`、`contents: read`；自动执行 `npm ci`、构建、测试和 `npm publish`。
- **npm Trusted Publisher 配置**（已生效，Status: Valid）：
  - GitHub 用户/仓库：`KillIsLeakedLove/smoother-dsh`
  - Workflow filename：`publish.yml`
  - Allowed actions：`npm publish`、`npm stage publish`
  - 如果修改仓库名或工作流文件名，要在 npm 包的 Settings → Trusted Publisher 同步更新。已创建的连接字段不可编辑，只能删除后重建；新建连接后 2 天内必须完成一次成功发布才能通过验证。
- **npm 账号**：`ddraveller` 已开启 2FA（`auth-and-writes`，使用安全密钥）。新增/修改 Trusted Publisher 或包设置时，npm 可能要求密码确认和安全密钥确认；这些只在账号或包配置变更时需要，正常发版不需要。
- **常规发版步骤**：
  1. 按「功能改动后的交付流程」构建、测试、更新版本号、CHANGELOG、README 并提交。
  2. 打与 `package.json` 版本一致的 `v*` 标签并推送（仅在用户明确要求推送时推送）：`git tag v1.7.6 && git push origin main v1.7.6`。
  3. 监控 `Publish Package` 工作流成功，例如 `gh run watch <run-id> -R KillIsLeakedLove/smoother-dsh --exit-status`，或查看 GitHub Actions 页面。
  4. npm 发布后会先进行恶意软件扫描，`npm view` 可能暂时看不到新版本；不要因此重复发布。通常几分钟后可用，再确认 `npm view @ddraveller/smoother-dsh version dist-tags`、`gitHead` 和 `dist.attestations` 的 provenance 信息。
- **不要在常规发版时于本机执行 `npm publish`**，也不要把长期 npm token 写进仓库、脚本、日志或聊天；不要再为常规发版创建或保存 bypass 2FA 的 Granular token。npm 的 bypass-2FA token 直接发布路线正被废弃（写权限 token 最长 90 天，2027 年 1 月起不能直接发布），只能作为临时兜底；临时创建时必须仅限本包、使用最短有效期，用后立即在 npm 网站撤销并清理本地临时文件。
- 只有需要账号登录、密码/2FA 确认或修改 npm 网站配置时，才使用浏览器操作工具访问 npm 官网；若需要邮箱 OTP 且用户已授权，可查看用户的网页版邮箱。
- 参考文档：https://docs.npmjs.com/trusted-publishers

## 兼容性声明

`package.json` 必须显式声明本插件支持的 DSH 版本：

- 写在 `engines.dsh`，使用语义化版本范围，例如 `">=0.2.2-rc.5 <0.2.3-0"`。不要依赖 `peerDependencies` 兜底：DSH 只在缺少 `engines.dsh` 时才检查 dsh 相关的 peer，而且 `engines.dsh` 一旦存在就单独生效，不会被 peer 范围放宽。
- 范围要覆盖插件实际支持的所有 DSH 版本，包括预发布版；`engines.dsh` 里不能用 `workspace:` 前缀。范围写错会让 DSH 把安装或启动判为不兼容并拒绝加载，而不是降级运行。
- 每次改动插件都要核对这个范围与当前目标版本是否仍然成立。运行中的 DSH 版本用 `dsh --version` 读取（安装目录在 asar 内，不要直接去读它的 `package.json`）；升级目标 DSH 版本时，同步更新 `engines.dsh` 和 `README.md` 里的适配说明。

## 功能改动后的交付流程

每次完成功能改动后，按以下顺序执行，无需另行确认：

1. **构建并测试。** 在项目根目录运行 `npm run build` 和 `npm test`；缺少依赖时先运行 `npm ci --ignore-scripts`。构建或测试未通过时，不更新插件。
2. **更新版本号和更新日志。** 修改插件后必须提升 `package.json` 的 `version`（修复和小改动用 patch 位，新增功能用 minor 位），不要复用已发布的版本号；同时在 `CHANGELOG.md` 顶部补一条同版本号的记录。没有更新日志的版本号提升视为未完成。只改文档、规则或测试、不影响插件运行行为的改动不必升版本号，也不必记更新日志。
3. **静默提交 Git。** 检查变更，仅将本次任务的改动纳入本地提交，使用简洁的提交说明。不自动推送远端，不夹带已有改动，不擅自初始化仓库或改写历史。
4. **更新当前 DSH profile 的插件。** 使用 `plugin_manager` 的 `install_bundle` 操作，以当前项目根目录的绝对路径为 `target`，安装或更新 `@ddraveller/smoother-dsh`。检查返回的 `application` 和 `warnings`，确认更新是否生效；不手改 DSH 安装文件或 profile 配置。
5. **发布到 npm（仅当用户明确要求发布时）。** 按「npm 发布」流程推送版本标签，由 GitHub Actions 的 Trusted Publishing 完成发布，并确认 Actions 运行成功及 npm 上的新版本可用；不要用本机 `npm login`/token 手工发布。

提交和更新是功能改动的默认收尾步骤，不单独询问用户，也不为例行状态打断对话。遇到权限限制、缺少 Git 仓库、验证失败或插件未能生效时，在最终回复中说明实际完成情况，不绕过限制，也不把未执行的步骤说成已完成。

## 更新日志写法

`CHANGELOG.md` 按版本倒序排列，新版本写在最上面，格式固定为：

```md
## 1.0.4 — 2026-11-28

### 新增 | 修复 | 变更

- 一句话说明用户能感知到的变化，必要时补一句原因。
```

- 只写用户能感知的改动行为，不写文件名、函数名、重构细节和内部实现。
- 同一版本里的多类改动分别放在 `### 新增`、`### 修复`、`### 变更` 小节下；没有内容的小节不保留。
- 日期用改动提交当天的本地日期（`YYYY-MM-DD`）。
