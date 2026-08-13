"use strict";

const cases = [
  ["空白任务被拒绝", () => TaskCore.validateText("   ").valid === false],
  ["文本会裁剪空格", () => TaskCore.createTask("  学习  ", "1", 1).text === "学习"],
  ["新任务默认未完成", () => TaskCore.createTask("学习", "1", 1).completed === false],
  ["完成状态可以切换", () => TaskCore.toggleTask([TaskCore.createTask("学习", "1", 1)], "1")[0].completed],
  ["编辑会裁剪文本并保留完成状态", () => {
    const completed = TaskCore.toggleTask(
      [TaskCore.createTask("学习", "1", 1)],
      "1",
    );
    const edited = TaskCore.updateTaskText(completed, "1", "  复习 Git  ");
    return edited[0].text === "复习 Git" && edited[0].completed === true;
  }],
  ["空白编辑被拒绝", () => {
    try {
      TaskCore.updateTaskText(
        [TaskCore.createTask("学习", "1", 1)],
        "1",
        "   ",
      );
      return false;
    } catch (error) {
      return error instanceof TypeError;
    }
  }],
  ["损坏数据安全回退", () => TaskCore.deserializeTasks("bad-json").tasks.length === 0],
];

let passed = 0;
const results = document.querySelector("#results");

for (const [name, check] of cases) {
  const item = document.createElement("li");
  let ok = false;

  try {
    ok = check() === true;
  } catch (_error) {
    ok = false;
  }

  item.className = ok ? "pass" : "fail";
  item.textContent = `${ok ? "通过" : "失败"}：${name}`;
  results.append(item);
  if (ok) passed += 1;
}

const summary = document.querySelector("#summary");
summary.className = passed === cases.length ? "pass" : "fail";
summary.textContent = `结果：${passed} / ${cases.length} 项通过。`;
