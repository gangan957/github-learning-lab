# Hoverboard 本地运行报告

运行日期：2026-08-12  
上游仓库：[bradtraversy/50projects50days](https://github.com/bradtraversy/50projects50days)  
目标子项目：`hoverboard/`  
固定提交：`c92b0bc3a87fc95d44b89552b7b6a2eeb36ca481`

## 结果

**运行成功。** 页面正确生成 500 个方块；鼠标移入会随机变色并出现光晕，移出约 2 秒后恢复深色。浏览器控制台没有错误。

## 下载与隔离

- 使用 HTTPS、浅层和稀疏 clone，只检出根部说明/许可证及 `hoverboard`。
- 上游副本位于 `open-source-review/upstream/50projects50days/`，整个 `upstream/` 已被主项目 `.gitignore` 排除。
- 主项目没有增加 remote，也没有上传任何内容。
- 没有运行 `npm install`、包管理器、容器、安装脚本或上游命令。

## 运行前复核

| 检查 | 证据 |
| --- | --- |
| 提交一致 | 本地 HEAD 与远程 `master` 都是 `c92b0bc3a87fc95d44b89552b7b6a2eeb36ca481`。 |
| 上游工作区 | `git status` 干净。 |
| 文件范围 | `hoverboard` 只有 `index.html`、`style.css`、`script.js` 三个普通文件。 |
| Git blob 一致 | `efe9a9e…`、`1283d2e…`、`d888c8b…`，与固定提交中的远程对象完全一致。 |
| 依赖和脚本 | 没有 package/lock/requirements、容器文件、环境文件、安装脚本或可执行文件。 |
| 权限与数据 | 没有密钥、Cookie、存储、文件访问、上传或浏览器权限请求。 |
| 网络与动态执行 | 没有远程 URL、`fetch`、XHR、WebSocket、`eval`、`Function` 或动态导入。 |
| 许可证 | 根目录为 MIT License；若复制或再分发，需要保留版权和许可证声明。 |

下载文件的 SHA-256：

```text
index.html  DA9359856AEA875AB33301C711B00A9E9ADC0DA577419BC3C19144DAF94CB95E
style.css   2D9B3BD94EC5D31ED73B9F715843BB66030F7E24BE27B604AFBCABF21AD61265
script.js   70C6881E5059343A83A208E4B22FFE0713F0A646E2B911BE27E4C208C6E216D3
```

## 实际运行方式

- 使用项目已有的 Node.js 静态服务器，仅监听 `127.0.0.1:4174`。
- HTTP 响应为 `200`，页面标题为 `Hoverboard`。
- 响应头使用限制性 CSP，其中 `connect-src 'none'`，页面脚本不能发起外部连接。
- 测试结束后已关闭浏览器页面并停止服务器；端口再次访问失败，证明服务已停止。

## 行为证据

| 验证项 | 实际结果 |
| --- | --- |
| 页面元素数 | `.square` 数量为 `500`。 |
| 初始状态 | 首个方块背景为 `rgb(29, 29, 29)`，黑色 2px 阴影。 |
| 鼠标移入 | 实测一次变为 `rgb(46, 204, 113)`，并出现同色 2px/10px 光晕。随机颜色可能在五种预设颜色中变化。 |
| 鼠标移出 | 等待 2.2 秒后恢复 `rgb(29, 29, 29)` 和黑色 2px 阴影。 |
| 控制台 | 错误数量 `0`。 |
| 外部联网迹象 | 源码无联网路径；严格 CSP 下运行且没有 CSP/控制台错误。 |

## 结论与边界

本次证据证明固定提交中的 `hoverboard` 可以在当前 Windows 环境安全、离线地完成预期交互。结论只适用于上述提交和文件哈希；上游更新后应重新审查。README 内嵌许可文字与根 `LICENSE` 的版权年份/主体略有不同，因此若以后复制或发布该代码，保守做法是保留根 `LICENSE` 原文及相关归属。

