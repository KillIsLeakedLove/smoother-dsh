# Smoother DSH 项目级 Agent 规则

本目录是 DSH（DeepSeek Harness）插件 `@local/smoother-dsh` 的源码，不是 DSH 主程序源码。以用户需求为准修改插件功能，遵循现有结构，只做与需求直接相关的改动，保留用户和其他会话的未提交修改。

## 功能改动后的交付流程

每次完成功能改动后，按以下顺序执行，无需另行确认：

1. **构建并测试。** 在项目根目录运行 `npm run build` 和 `npm test`；缺少依赖时先运行 `npm ci --ignore-scripts`。构建或测试未通过时，不更新插件。
2. **更新版本号。** 修改插件后必须提升 `package.json` 的 `version`（修复和小改动用 patch 位，新增功能用 minor 位），不要复用已发布的版本号。
3. **静默提交 Git。** 检查变更，仅将本次任务的改动纳入本地提交，使用简洁的提交说明。不自动推送远端，不夹带已有改动，不擅自初始化仓库或改写历史。
4. **更新当前 DSH profile 的插件。** 使用 `plugin_manager` 的 `install_bundle` 操作，以当前项目根目录的绝对路径为 `target`，安装或更新 `@local/smoother-dsh`。检查返回的 `application` 和 `warnings`，确认更新是否生效；不手改 DSH 安装文件或 profile 配置。

提交和更新是功能改动的默认收尾步骤，不单独询问用户，也不为例行状态打断会话。遇到权限限制、缺少 Git 仓库、验证失败或插件未能生效时，在最终回复中说明实际完成情况，不绕过限制，也不把未执行的步骤说成已完成。
