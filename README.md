# GitHub Learning Lab：离线学习任务板

这是一个为 GitHub 零基础练习准备的小型项目。页面可以添加、完成、筛选和删除学习任务，并把数据保存在当前浏览器中。

项目只使用 HTML、CSS、JavaScript 和 Node.js 内置功能：不需要 `npm install`，不使用 CDN、远程字体、分析服务、账号、令牌或外部 API。

## 功能

- 添加学习任务，并拒绝空白或过长内容
- 标记完成或恢复为待完成
- 按全部、待完成、已完成筛选
- 删除单项或在确认后清除已完成项
- 显示剩余任务数
- 使用 `localStorage` 保存；不可用时安全降级为当前页面会话
- 支持键盘操作、状态提示和窄屏布局

## 目录结构

```text
github-learning-lab/
├── index.html                    # 页面结构
├── styles.css                   # 页面样式
├── task-core.js                 # 可独立测试的任务逻辑
├── app.js                       # 页面交互和本地存储
├── tests/
│   ├── core.test.js             # Node.js 自动测试
│   └── browser-tests.html       # 可在浏览器打开的离线测试
├── scripts/
│   ├── serve.js                 # 仅监听本机的静态服务器
│   └── verify.js                # 完整性、安全和测试检查
├── PROJECT_EVALUATION.md        # 5 个开源候选项目评估
├── ENVIRONMENT_REPORT.md        # 本机环境检查结果
├── open-source-review/
│   ├── SECURITY_REVIEW.md       # 推荐开源项目的安全审查
│   └── RUN_REPORT.md            # 固定提交的本地运行证据
├── LEARNING_NOTES.md            # Git/GitHub 实战笔记
├── .gitignore
└── LICENSE
```

## 启动方法

推荐在此目录打开 PowerShell，然后运行：

```powershell
node .\scripts\serve.js
```

看到本机地址后，在浏览器访问：

```text
http://127.0.0.1:4173/
```

服务器只监听本机回环地址，不会把页面暴露给局域网或互联网。完成后在 PowerShell 中按 `Ctrl+C` 停止。

也可以直接双击 `index.html`，但不同浏览器对 `file://` 页面的本地存储策略可能不同；因此完整验证优先使用上面的本机服务器。

## 验证方法

运行一条总检查：

```powershell
node .\scripts\verify.js
```

它会检查必需文件、本地资源引用、可疑动态执行、远程资源、常见密钥或生成垃圾，并执行核心行为测试。也可单独运行：

```powershell
node .\tests\core.test.js
```

浏览器手动验收路径：

1. 添加“阅读 README”和“完成第一次提交”。
2. 把第一项标记为完成，确认剩余数量变为 1。
3. 切换“已完成”和“待完成”筛选，确认内容正确。
4. 刷新页面，确认任务仍然存在。
5. 删除一项，再清除已完成项。

若没有 Node.js，也可以直接打开 `tests/browser-tests.html` 查看离线测试结果。

## 数据与隐私

任务数据只保存在浏览器的 `localStorage` 中，不会发送网络请求。清空浏览器中此站点的数据即可删除任务。不要把密码、令牌或隐私内容当作学习任务输入。

## 许可证

本项目原创代码建议采用 [MIT License](./LICENSE)：条款短，允许学习、修改和再分发，但必须保留版权与许可证声明，且软件不提供担保。

候选开源项目只在隔离目录中审查和运行，其代码不会混入本项目。没有许可证的仓库通常不代表“随便使用”，而是默认没有获得复制、修改或再发布代码的许可。

## 后续改进方向

- 编辑已有任务
- 添加截止日期和排序
- 导入、导出本地 JSON 数据
- 深色/浅色主题切换
- 建立功能分支并通过 Pull Request 合并
