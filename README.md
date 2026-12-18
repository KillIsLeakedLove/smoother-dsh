<p align="center"><img src="docs/assets/hero.png" width="100%" alt="Smoother DSH：把输入框，调成顺手的样子"></p>

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-1.9.0-4D6BFE" alt="版本 1.9.0"></a>
  <a href="#兼容性"><img src="https://img.shields.io/badge/DSH-%3E%3D0.3.0%20%3C0.4.0-6366F1" alt="DSH 兼容范围"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-GPL--3.0-4D6BFE" alt="GPL-3.0 许可证"></a>
  <a href="NOTICE"><img src="https://img.shields.io/badge/third--party-NOTICE-64748B" alt="第三方声明"></a>
</p>

# Smoother DSH

让 DeepSeek Harness 的输入框更顺手：在输入框里调整模型与上下文、标注和裁剪待发送图片、拖动输入框高度。安装即用，无需额外配置。

## 功能

**模型与上下文** — 点输入框里的模型名，即可调整总上下文窗口、最大输出、压缩比例、推理等级和加速档位；支持收藏模型和搜索。供应商徽标显示在模型名左侧。

<p align="center">
  <img src="docs/assets/composer.png" width="780" alt="输入框：供应商徽标、模型名称和工具栏">
  <br>
  <img src="docs/assets/model-menu.png" width="420" alt="模型菜单：上下文窗口、最大输出、压缩比例、推理等级与智能体团队协作">
  <img src="docs/assets/model-list.png" width="400" alt="模型列表：收藏分组、供应商徽标与星标">
</p>

- **上下文与输出**：每次调整 1,000 token，停止操作后半秒自动保存。
- **压缩比例**：每次调整 1%，只影响新会话；菜单会显示预计触发点。
- **推理等级**：按模型记住选择；当前模型不支持时会显示「不支持」。
- **加速档位**：在推理等级下方选择「默认 / fast / ultrafast」，为 OpenAI 兼容的模型请求体注入 `service_tier`；按模型记住，对当前会话和新会话生效，不改动已有会话。该参数需要上游服务商支持才能生效。
- **收藏与搜索**：点亮星标即可置顶到「收藏」，模型超过 4 个时可搜索。
- **智能体团队协作**：在菜单里一键开关，新开的普通会话会沿用该选择。

**图片编辑** — 点击待发送图片的缩略图，即可画矩形、椭圆、箭头、直线、画笔，添加编号备注或裁剪。点「复制」会把当前画面生成 PNG 复制到剪贴板；点「完成」前不会替换草稿图片，也不会自动发送。

<p align="center"><img src="docs/assets/image-editor.png" width="840" alt="图片编辑器：工具栏、线宽调节、颜色选择器与画布标注"></p>

- 线宽 0.25×–3×，可用滑块或两侧 − / + 调整；六种颜色收在悬浮展开的颜色菜单里。
- 编号备注不会画进图片；再次编辑同一张图可更新原备注。
- 支持静态 PNG、JPEG、WebP；动图不会进入编辑器。

**输入框高度** — 拖动输入框顶边中央的手柄上下调整，两侧 − / + 每次微调 32px；轻点、双击手柄或按 Home 恢复自动高度。

## 安装

在 DSH 的「设置 → 插件」中添加插件，输入 `@ddraveller/smoother-dsh` 并确认安装，看到 **Smoother DSH** 即完成。

## 兼容性

支持 DSH **0.3.x**（`>=0.3.0`、`<0.4.0`，包含 0.3 的预发布版）。截图展示当前版本界面，模型名称与数值仅作示意。

## 许可

[GPL-3.0-only](LICENSE)：可自由使用、修改和分发；分发本项目或衍生作品时，须同样以 GPL-3.0 开源。第三方组件声明见 [NOTICE](NOTICE)。
