# 新手开源项目候选评估

评估日期：2026-08-12  
方向假设：用户未填写兴趣方向，因此选择零基础友好的 HTML、CSS、JavaScript 与 Git 工作流项目。  
数据来源：已连接的 GitHub 工具读取仓库元数据、默认分支提交、根目录树、README、LICENSE、依赖清单、工作流、Issues、Pull Requests 和 Releases。维护判断主要依据实际提交时间，而不是 Star 数或仓库页面的 `updated_at`。

## 结论先行

最适合本次“安全检查后实际运行”的候选是 [bradtraversy/50projects50days](https://github.com/bradtraversy/50projects50days) 中的 `hoverboard` 子项目。

选择依据：它只有本地 `index.html`、`style.css`、`script.js` 三个源文件；没有包管理器依赖、安装脚本、密钥、外部 API、远程图片、远程字体或设备权限；MIT 许可证明确；可以直接在浏览器中运行。虽然整个仓库的维护活跃度和自动测试较弱，但这不会给这个小型、已逐行审查的静态示例引入供应链风险。

> 当前状态：用户授权后，已在固定提交 `c92b0bc3…` 上完成隔离下载、二次安全复核和本机浏览器运行；500 个方块及悬停/恢复行为均通过，控制台 0 个错误。详见 [`open-source-review/RUN_REPORT.md`](./open-source-review/RUN_REPORT.md)。

## 横向比较

| 候选 | 维护快照 | README / 许可证 | 安装、依赖与安全面 | Issues / PR / Releases / 测试 | 零基础适合度 | 推荐 |
| --- | --- | --- | --- | --- | --- | --- |
| [50projects50days](https://github.com/bradtraversy/50projects50days) | 未归档；默认分支最近提交 2025-02-26 | README 有 51 个项目及在线演示索引，但缺少本地启动和测试说明；MIT | 仓库约 482 KB；根目录无依赖清单、安装脚本、容器或 CI；各静态示例可单独阅读。不同子项目风险不同，`hoverboard` 已核实无联网代码 | Issues 功能关闭；39 个开放 PR；无 Release/Tag；无自动测试 | 很高：三件套结构直观，立刻看到效果 | ★★★★★，本次首选 `hoverboard` |
| [frontend-mini-challenges](https://github.com/sadanandpai/frontend-mini-challenges) | 未归档；最近提交 2026-05-21 | README 有本地 npm、Docker、贡献和许可证说明；MIT | 约 48 MiB；Nx monorepo，根目录约 776 KB lockfile，树中有 12 个 `package.json`；需要 Node `^22.17.0`、`npm install` 与多端口服务，也提供 Docker。安装会联网并执行第三方包生命周期脚本；`.env` 文件仅含路径和 localhost 端口，未见密钥 | 0 个开放 Issue、2 个开放 PR、171 个已关闭 Issue；无 Release/Tag；有 GitHub Actions、Vitest/Playwright 测试 | 内容很好，但第一次运行的依赖和概念过多 | ★★★☆☆，适合第二阶段 |
| [microsoft/Web-Dev-For-Beginners](https://github.com/microsoft/Web-Dev-For-Beginners) | 未归档；仓库 `pushed_at` 为 2026-08-05，默认分支 API 可见的最近提交为 2026-04-24 | README 很完整：24 课、12 周、环境设置、课程路线、帮助；另有 SECURITY/SUPPORT/CONTRIBUTING；MIT | GitHub API 报告仓库约 2.1 GiB；大量图片、翻译和多个子项目。既有纯静态课程，也有 Node、Next、浏览器扩展、API 与 AI/云服务内容；根目录还含旧版 `docsify-to-pdf 0.0.5`。应逐课审查，不能整体盲目安装 | 39 个开放 Issue、37 个开放 PR、377 个已关闭 Issue；无 Release/Tag；有链接检查和维护工作流，课程有测验，但树扫描未见常规自动代码测试 | 教学质量高，但体量与路线对“第一次安全运行”偏重 | ★★★★☆，适合系统学习而非首个样例 |
| [mdn/dom-examples](https://github.com/mdn/dom-examples) | 未归档；最近提交 2026-07-15 | README 有浏览器兼容原则、示例目录和大量在线演示；本地启动/测试说明较少；CC0-1.0 | 约 137 MiB；根目录无包清单、安装脚本、环境文件或容器。多数是静态示例，但仓库覆盖摄像头、麦克风、通知、联系人、文件系统、支付、WebSocket 等 Web API；必须逐个子目录审查并谨慎授予浏览器权限 | 9 个开放 Issue、7 个开放 PR、75 个已关闭 Issue；无 Release/Tag；仅见合并冲突检查工作流，无通用自动测试 | 资料权威，但内容跨度大，容易误开高权限示例 | ★★★★☆，选普通 DOM 示例时很好 |
| [firstcontributions/first-contributions](https://github.com/firstcontributions/first-contributions) | 未归档；最近提交 2026-08-12 | README 对 Fork → Clone → Branch → Commit → Push → PR 的教学非常完整且有多语言资料；MIT | 约 45.6 MiB；根目录无依赖清单或安装脚本。代码执行风险低，但核心练习不是运行应用，而是修改贡献者名单并执行外部 GitHub 操作 | 18 个开放 Issue、152 个开放 PR、1481 个已关闭 Issue；无 Release/Tag；有远程自动合并工作流，无本地测试 | 学 Git/GitHub 流程极佳，但不能满足本阶段“运行一个应用”的核心证据 | ★★★★☆，获授权后的下一练习 |

## 逐项说明

### 1. bradtraversy/50projects50days

- **用途和人群**：51 个短小的前端互动效果，适合已开始认识 HTML/CSS/JavaScript 的新手观察 DOM、事件和样式变化。
- **维护情况**：项目未归档；最近三次默认分支提交分别在 2025-02-26、2025-02-18、2025-01-29。维护频率不高，属于相对稳定的课程示例库。
- **README**：项目索引和在线 Demo 很齐全，但没有逐项目解释本地启动、预期结果、测试或排错。
- **许可证**：MIT。可以使用、修改和分发，但复制“软件或其重要部分”时须保留版权和许可声明；软件按原样提供、无担保。
- **运行难度**：选定的 `hoverboard` 不需要安装，直接打开 `index.html` 即可；若希望避免 `file://` 差异，也可用本地静态服务器。
- **依赖和安全**：根目录树无 `package.json`、lockfile、安装脚本、容器或环境变量文件。`hoverboard` 只做 DOM 元素创建、鼠标事件监听和内联样式更新，无 `eval`、网络请求、存储、Cookie、密钥、权限请求或外部资源。
- **生态情况**：Issues 被关闭，存在较多待处理 PR；没有 Release、Tag、CI 或测试。学习者需自行做行为验证。
- **判断**：对本次目标而言，低供应链风险和极小运行面比维护频率更重要，因此仍为首选。

### 2. sadanandpai/frontend-mini-challenges

- **用途和人群**：面向学习与面试的 CSS、JavaScript、React、Vue、Angular 等前端挑战合集。
- **维护情况**：2026-05-21 仍有构建和功能提交，较活跃。
- **README**：本地流程清楚：clone、`npm install`、`npm run dev`、访问 localhost:6010；也写了 Docker 路径和贡献指南。
- **许可证**：MIT，复用时保留许可证和版权声明。
- **运行难度**：需要匹配 Node 版本，并同时理解 Nx/Vite/多个框架和端口；Docker 路径同样会下载镜像和依赖。
- **依赖和安全**：依赖面明显大于静态示例。根脚本含 Husky `prepare` 生命周期；安装第三方包前应审计 lockfile，并取得网络授权。`copy-to-docs` 有仓库内删除/复制命令，但不会在普通启动时自动执行。
- **生态情况**：有贡献文档、CI、单元测试和端到端测试，工程化完整；没有正式 Release。
- **判断**：高质量但超出第一次实践的最小复杂度。

### 3. microsoft/Web-Dev-For-Beginners

- **用途和人群**：完整的 Web 开发课程，含 HTML/CSS/JavaScript、浏览器扩展、游戏、银行应用和后续 AI 内容。
- **维护情况**：2026 年仍有仓库活动，组织维护和社区规模较强。
- **README**：五个候选中最完整之一，说明学习路径、环境、Codespaces、本地使用、帮助渠道和许可证。
- **许可证**：MIT。
- **运行难度与安全**：部分早期课可直接看静态文件，但整个仓库极大，多个独立 package 清单的风险不能用根目录一次审查代替。后续内容可能涉及网络、扩展权限、后端、AI 或云服务，应按具体课程另做检查。
- **生态情况**：Issues、PR、讨论、Wiki、安全与支持文档齐全；课程测验丰富；没有 GitHub Release。
- **判断**：适合长期课程，不适合作为第一次下载并快速证明运行成功的最小项目。

### 4. mdn/dom-examples

- **用途和人群**：配合 MDN DOM 与 Web API 文档的官方示例集合，适合查阅具体浏览器能力。
- **维护情况**：2026-07-15 有新增 Prompt API 示例，活跃。
- **README**：示例目录与对应文档/在线演示覆盖广，且强调浏览器兼容；对整库本地运行流程说明不多。
- **许可证**：CC0-1.0，作者尽可能放弃版权及相关权利，允许广泛复用；仍无担保，并应核对示例所引用的第三方素材是否有独立条款。
- **运行难度与安全**：根目录没有安装面，但不同示例权限差异极大。不能因为“纯前端”就默认安全，尤其不要随意允许联系人、摄像头、麦克风、通知、文件系统、支付或屏幕捕获权限。
- **生态情况**：Issues 和 PR 有持续处理；无 Release/Tag；无通用自动测试。
- **判断**：适合在掌握逐目录审查之后使用。

### 5. firstcontributions/first-contributions

- **用途和人群**：专为第一次开源贡献设计，重点训练 Git 与 GitHub 协作流程。
- **维护情况**：2026-08-12 当天仍持续合并新贡献者提交，活跃度非常高。
- **README**：用图文逐步解释 Fork、Clone、Branch、Commit、Push 和 Pull Request，并提供多语言版本与额外练习。
- **许可证**：MIT。
- **运行难度与安全**：无需依赖或本地应用；真正完成练习会创建 Fork、Push 和 PR，属于明确需要用户授权的外部操作。
- **生态情况**：Issue/PR 数量很大且有自动合并工作流；没有本地测试和 Release。
- **判断**：很适合作为发布自己项目之后的下一次练习，但不是本阶段要运行的开源应用。

## 实际采用的运行方案

1. 目标固定为 `bradtraversy/50projects50days` 的已审查提交 `c92b0bc3a87fc95d44b89552b7b6a2eeb36ca481`。
2. 得到网络授权后，使用浅层稀疏 clone 下载到被主项目忽略的 `open-source-review/upstream/`，并再次核对提交和三个 Git blob。
3. 没有运行安装命令；通过只监听 `127.0.0.1` 且禁止脚本外连的本机静态服务器打开页面。
4. 实测生成 500 个方块，鼠标移入随机变色并出现光晕，移出 2.2 秒后恢复深色；浏览器控制台 0 个错误。
5. 测试后关闭页面和服务器；保留上游 MIT LICENSE，不把示例代码复制进自己的项目。

## 许可证速记（结合本次候选）

- **MIT / BSD**：宽松许可证，通常允许商业使用、修改与再分发，核心义务是保留版权和许可声明；MIT 候选属于这一类。
- **Apache-2.0**：同样宽松，另外有明确专利授权、NOTICE 与变更说明要求。
- **GPL**：分发基于 GPL 的衍生作品时，通常需要以 GPL 提供相应源代码。
- **LGPL**：主要针对库；允许更宽松地被其他程序链接，但修改 LGPL 库本身并分发时仍有开放义务。
- **AGPL**：在 GPL 基础上覆盖网络服务使用，修改后通过网络向用户提供功能通常也要提供对应源代码。
- **MPL-2.0**：文件级弱 Copyleft；修改 MPL 文件并分发时公开这些文件，通常不要求整个项目都采用 MPL。
- **CC0-1.0**：本次 MDN 候选采用的公共领域奉献工具，复用限制极少，但仍无担保。
- **没有许可证**：公开可见不等于允许复制、修改或再分发；默认版权仍由作者保留。本项目不会把无许可证仓库的代码复制进自己的项目。
