# GLOSSARY

本仓库的领域词汇。架构术语（module、interface、depth、seam、adapter、leverage、locality）沿用 codebase-design skill 的定义。

## compaction threshold

原生压缩开始工作的输入 token 数：`floor(min(window × ratio, window − output − headroom))`。只有存留下来的 token 数低于它时才可达（retention 规则）。`compaction-threshold.js` 是它唯一的计算者。

## budget fit

一组 (window, output, compaction policy) 是否仍给输入留下可用预算：`window > output`，且自动压缩开启时存在可达的 compaction threshold。

## replacement transaction

把编辑后的图片替换进草稿、并移除原图的受控过程：接纳 → 等上传 → 插入备注 → 移除原图，失败则回滚。由 `replacement-transaction.js` 的纯状态机拥有。
