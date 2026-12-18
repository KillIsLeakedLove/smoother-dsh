<p align="center">
  <img src="docs/assets/hero.png" width="100%" alt="Smoother DSH：把 DeepSeek Harness 的输入框调成顺手的样子">
</p>

<p align="center">
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-1.8.0-4D6BFE" alt="版本 1.8.0"></a>
  <a href="#兼容性"><img src="https://img.shields.io/badge/DSH-0.2.2--rc.5%20~%200.2.3%20%2F%200.3.0--alpha.1-6366F1" alt="DSH 兼容范围"></a>
  <a href="NOTICE"><img src="https://img.shields.io/badge/third--party-NOTICE-64748B" alt="第三方声明"></a>
</p>

# Smoother DSH

**Smoother DSH** 是一个 DeepSeek Harness 插件包：让模型菜单、图片标注和输入框高度都留在离手指最近的地方。装好即用，没有额外依赖；设置都留在这台机器上。

## 目录

- [上下文快捷调整](#上下文快捷调整)
- [输入框图片编辑](#输入框图片编辑)
- [输入框高度](#输入框高度)
- [安装](#安装)
- [兼容性](#兼容性)
- [回退与旧包](#回退与旧包)
- [开发](#开发)

## 上下文快捷调整

点击输入框里的模型名称，菜单就在原位置展开。输入框底部，模型名称左侧是供应商徽标。

<p align="center">
  <img src="docs/assets/composer.png" width="780" alt="输入框底部：供应商徽标、模型名称和工具栏">
</p>

<p align="center">
  <img src="docs/assets/model-menu.png" width="420" alt="模型菜单：总上下文窗口、最大输出 token、压缩比例、推理等级、智能体团队协作">
</p>

- **总上下文窗口 / 最大输出 token** — 以 1,000 token 为步长连续调整。滑轨是带背景的圆角长条，两端的 − / + 按钮属于滑轨的一部分；停止调整半秒后保存，缓冲期间可以连续微调。保存时对应设置项会变灰，并在标题旁显示“保存中”和加载指示。保存会使用本次最新调整，并基于当时读取到的配置重新检查范围和预算。设置会写入 DSH 自带的模型配置；不安全或不支持的设置只读。
- **压缩比例** — 以 1% 为步长调整，同样在停止调整半秒后保存，并显示预计触发点。保存状态显示在该设置项的标题旁。新会话使用新值；已有会话保留它绑定的预设版本。
- **推理等级** — 模型支持的思考强度以居中的分段按钮组显示；选中靠后的等级时，按钮组会自动横向滚动到当前选项。默认选项显示为「默认」，选择会按提供商和模型记住。
- **智能体团队协作** — 仍然是模型菜单里原来那个开关。改动立即作用于当前会话，并记住选择：同一 DSH 配置内，新开的普通会话（跨工作区、重启后）会继承它；已有会话、历史分叉和子代理不会。

### 模型列表与收藏

从菜单顶部点「模型」进入模型列表：

<p align="center">
  <img src="docs/assets/model-list.png" width="400" alt="模型列表：顶部收藏分组、供应商徽标与星标">
</p>

- **收藏** — 点亮模型行右侧的星标，模型就会出现在列表顶部「收藏」分组中，按名称排列。跨供应商的同名模型会在收藏分组里标出供应商。收藏保存在本机，重启和升级后保留。
- **供应商徽标** — 输入框中的模型名称左侧会显示当前模型的供应商名称；模型不在可用列表时不显示。
- **搜索** — 模型多于 4 个时，列表顶部会出现搜索框，按名称筛选。

## 输入框图片编辑

给输入框添加静态 PNG、JPEG 或 WebP 后，点击待发送的缩略图即可进入编辑器。

<p align="center">
  <img src="docs/assets/image-editor.png" width="840" alt="图片编辑器：工具栏、画布、编号点位与箭头标注">
</p>

- **画笔与形状** — 矩形、椭圆、箭头、直线、画笔；线宽范围为 0.25×–3×，滑块两侧的 − / + 每次点击调整 0.25×；六种颜色收在一个当前颜色选择器里，鼠标悬浮时展开菜单供选择；支持撤销、缩放和拖动。
- **复制到剪贴板** — 工具栏的复制按钮会把当前裁剪范围和已画标注以 PNG 复制到剪贴板，不保存草稿也不关闭编辑器；成功或失败都会弹出短暂的气泡提示。
- **点位备注** — 点一下画布放一个编号点位；拖动可移动，点击展开或收起备注框。完成后，批注会以 `[image-attachment: "图片名"]` 块写入聊天草稿，坐标与备注使用 `(x%, y%): "文字"` 格式；再次编辑同一图片会更新原块，删除全部点位备注后会移除整块内容。批注**不会画进图片**。
- **裁剪** — 把图片裁到需要的区域。
- **安全替换** — 编辑版确认可用后才替换原草稿附件，并排到最后。达到 DSH 的图片数量或字节限制时，原图保持不变。
- 动图不会进入编辑器，点击仍按大图预览。

## 输入框高度

- 拖动输入框顶边中央的手柄往上拉、往下收；手柄两侧的 **−**、**+** 每次微调 32px。
- 手动高度最多约占聊天区域可用高度的 60%。窗口较矮时，会为附件、工具栏和聊天记录留出空间；长内容仍可在框内滚动。
- 手动高度在当前客户端跨会话共用，刷新后保留。
- 轻点手柄、双击手柄，或聚焦手柄后按 `Home`，恢复自动高度。

## 安装

本插件发布在 npm 公共仓库：[@ddraveller/smoother-dsh](https://www.npmjs.com/package/@ddraveller/smoother-dsh)。

1. 打开 DSH 的「设置 → 插件」，选择添加插件。
2. 输入包名 `@ddraveller/smoother-dsh`，确认安装。
3. 确认插件列表中出现 **Smoother DSH**。

也可以在添加插件时选择克隆下来的本仓库目录：

   ```bash
   git clone https://github.com/KillIsLeakedLove/smoother-dsh.git
   ```

安装后无需再运行任何构建或安装依赖——DSH 直接读取 `dist/` 里的产物。

## 兼容性

支持范围写在 `package.json` 的 `engines.dsh` 中：

| DSH 版本 | 状态 |
| --- | --- |
| 0.2.2-rc.5 至 0.2.3 系列 | 支持 |
| 0.3.0-alpha.1 起的 0.3.0 系列 | 支持 |

完整范围：`>=0.2.2-rc.5 <0.2.4-0 || >=0.3.0-alpha.1 <0.3.1-0`。其他版本未声明支持。

> 文中截图基于 DSH 0.2.3-alpha.4 的深色主题，界面里的模型与数值均为示例。

## 回退与旧包

Smoother DSH 合并了早期的 `@local/dsh-composer-sliders`（模型菜单）与 `@local/dsh-chat-image-editor`（图片编辑）——不要同时启用旧包和新包，它们会占用同一个菜单或附件栏。

- 新包沿用旧滑块的模型配置、恢复原值记录、推理档位和团队默认设置，无需复制数据。
- 需要回退时，先在「设置 → 插件」停用 Smoother DSH，再启用两个旧包；不用卸载，也不用重置设置。

## 开发

- `modules/composer-sliders/` — 模型菜单、Host 持久化和会话默认值。
- `modules/chat-image-editor/` — 附件栏、画布编辑和安全替换。
- `modules/composer-resize/` — 输入框高度和本机记忆。

```bash
npm ci --ignore-scripts
npm run build
npm test
```

DSH 读取 `dist/` 下的构建产物。改动功能后，请按 [AGENTS.md](AGENTS.md) 更新版本号和 [CHANGELOG.md](CHANGELOG.md)。

发布新版本时，更新版本号和 [CHANGELOG.md](CHANGELOG.md) 并提交后，推送匹配的 `v*` 标签（例如 `git tag v1.7.5 && git push origin v1.7.5`）。GitHub Actions 会自动运行构建和测试，并通过 npm Trusted Publishing（OIDC）发布，无需本机 npm 登录或一次性验证码；也可以在 GitHub Actions 页面手动触发 `Publish Package`。

第三方组件及其许可声明见 [NOTICE](NOTICE)。
