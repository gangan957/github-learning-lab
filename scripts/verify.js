"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const requiredFiles = [
  "index.html",
  "styles.css",
  "task-core.js",
  "app.js",
  "README.md",
  "LEARNING_NOTES.md",
  "PROJECT_EVALUATION.md",
  "ENVIRONMENT_REPORT.md",
  "open-source-review/SECURITY_REVIEW.md",
  "open-source-review/RUN_REPORT.md",
  ".gitignore",
  "LICENSE",
  "tests/core.test.js",
  "tests/browser-tests.html",
  "tests/browser-tests.js",
  "scripts/serve.js",
];

const failures = [];
const passes = [];

function pass(message) {
  passes.push(message);
  console.log(`PASS  ${message}`);
}

function fail(message) {
  failures.push(message);
  console.error(`FAIL  ${message}`);
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

for (const relativePath of requiredFiles) {
  if (fs.existsSync(path.join(root, relativePath))) {
    pass(`存在 ${relativePath}`);
  } else {
    fail(`缺少 ${relativePath}`);
  }
}

const syntaxFiles = [
  "task-core.js",
  "app.js",
  "tests/browser-tests.js",
  "scripts/serve.js",
  "scripts/verify.js",
];
for (const relativePath of syntaxFiles) {
  if (!fs.existsSync(path.join(root, relativePath))) continue;
  const result = spawnSync(
    process.execPath,
    ["--check", path.join(root, relativePath)],
    { cwd: root, encoding: "utf8", stdio: "pipe" },
  );
  if (result.status === 0) {
    pass(`${relativePath} 通过 JavaScript 语法检查`);
  } else {
    fail(`${relativePath} 未通过 JavaScript 语法检查`);
    if (result.stderr.trim()) console.error(result.stderr.trim());
  }
}

if (
  fs.existsSync(path.join(root, "task-core.js")) &&
  fs.existsSync(path.join(root, "app.js"))
) {
  let editApiIsExported = false;
  try {
    const core = require(path.join(root, "task-core.js"));
    editApiIsExported = typeof core.updateTaskText === "function";
  } catch (error) {
    fail(`无法载入 task-core.js 检查编辑 API：${error.message}`);
  }

  const appUsesEditApi = /\bcore\.updateTaskText\s*\(/.test(read("app.js"));
  if (editApiIsExported && appUsesEditApi) {
    pass("编辑核心 API 已导出且 app.js 已接线（静态检查，非 DOM 端到端测试）");
  } else {
    if (!editApiIsExported) fail("task-core.js 未导出 updateTaskText");
    if (!appUsesEditApi) fail("app.js 未调用 core.updateTaskText");
  }
}

const appFiles = ["index.html", "styles.css", "task-core.js", "app.js"];
for (const relativePath of appFiles) {
  if (!fs.existsSync(path.join(root, relativePath))) continue;
  const content = read(relativePath);
  if (/https?:\/\//i.test(content)) {
    fail(`${relativePath} 含远程 URL`);
  }
  if (/\beval\s*\(|\bnew\s+Function\b/i.test(content)) {
    fail(`${relativePath} 含动态代码执行`);
  }
}
if (!failures.some((message) => /远程 URL|动态代码执行/.test(message))) {
  pass("应用源码无远程资源和动态代码执行");
}

if (fs.existsSync(path.join(root, "app.js"))) {
  const app = read("app.js");
  if (/\.innerHTML\s*=|insertAdjacentHTML\s*\(/.test(app)) {
    fail("app.js 使用不必要的 HTML 字符串注入");
  } else if (/\.textContent\s*=/.test(app)) {
    pass("用户可见文本使用 textContent 渲染");
  } else {
    fail("未确认 app.js 的安全文本渲染方式");
  }
}

if (fs.existsSync(path.join(root, "index.html"))) {
  const html = read("index.html");
  const references = Array.from(html.matchAll(/(?:src|href)=["']([^"']+)["']/gi), (match) => match[1]);
  const localReferences = references.filter(
    (reference) => !reference.startsWith("#") && !/^(?:https?:|data:|mailto:|javascript:)/i.test(reference),
  );
  for (const reference of localReferences) {
    const cleanReference = reference.split(/[?#]/, 1)[0];
    const target = path.resolve(root, cleanReference);
    const staysInsideRoot = target === root || target.startsWith(`${root}${path.sep}`);
    if (!staysInsideRoot || !fs.existsSync(target)) {
      fail(`index.html 的本地引用无效：${reference}`);
    }
  }
  if (!failures.some((message) => message.includes("本地引用无效"))) {
    pass("index.html 的本地 CSS/JS 引用均存在");
  }
}

const forbiddenNames = [
  /^\.env(?:\.|$)/i,
  /^(?:id_rsa|id_ed25519)$/i,
  /\.(?:pem|key|pfx|log)$/i,
];
const forbiddenDirectories = new Set(["node_modules", "coverage", "dist", "build", ".cache"]);

function scanDirectory(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const fullPath = path.join(directory, entry.name);
    const relativePath = path.relative(root, fullPath).replaceAll(path.sep, "/");
    if (entry.isDirectory()) {
      if (forbiddenDirectories.has(entry.name)) {
        fail(`发现不应提交的生成/依赖目录：${relativePath}`);
      }
      if (relativePath === "open-source-review/upstream") continue;
      scanDirectory(fullPath);
    } else if (forbiddenNames.some((pattern) => pattern.test(entry.name))) {
      fail(`发现潜在敏感或垃圾文件：${relativePath}`);
    }
  }
}

scanDirectory(root);
if (!failures.some((message) => /生成\/依赖目录|敏感或垃圾文件/.test(message))) {
  pass("未发现常见密钥、环境文件、日志、依赖或构建垃圾");
}

const testResult = spawnSync(process.execPath, [path.join(root, "tests", "core.test.js")], {
  cwd: root,
  encoding: "utf8",
  stdio: "pipe",
});
if (testResult.status === 0) {
  pass("Node 核心行为测试通过");
  if (testResult.stdout.trim()) console.log(testResult.stdout.trim());
} else {
  fail("Node 核心行为测试失败");
  if (testResult.stdout.trim()) console.error(testResult.stdout.trim());
  if (testResult.stderr.trim()) console.error(testResult.stderr.trim());
}

console.log(`\n验证汇总：${passes.length} 项通过，${failures.length} 项失败。`);
if (failures.length > 0) process.exitCode = 1;
