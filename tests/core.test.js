"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const core = require("../task-core.js");

function sampleTasks() {
  return [
    core.createTask("阅读 README", "task-1", 1000),
    core.createTask("完成第一次提交", "task-2", 2000),
  ];
}

test("拒绝空白任务", function () {
  const result = core.validateText("   \n\t");
  assert.equal(result.valid, false);
  assert.throws(
    function createBlankTask() {
      core.createTask("  ", "blank", 1000);
    },
    TypeError,
  );
});

test("裁剪首尾空格并默认设为未完成", function () {
  const task = core.createTask("  学习 JavaScript  ", "task-1", 1000);
  assert.deepEqual(task, {
    id: "task-1",
    text: "学习 JavaScript",
    completed: false,
    createdAt: 1000,
  });
});

test("拒绝超长内容和无效任务元数据", function () {
  assert.equal(core.validateText("a".repeat(core.MAX_TEXT_LENGTH + 1)).valid, false);
  assert.throws(function invalidId() {
    core.createTask("有效内容", "", 1000);
  }, TypeError);
  assert.throws(function invalidDate() {
    core.createTask("有效内容", "task-1", Number.NaN);
  }, TypeError);
});

test("切换完成状态且不修改原数组", function () {
  const original = sampleTasks();
  const changed = core.toggleTask(original, "task-1");
  assert.equal(original[0].completed, false);
  assert.equal(changed[0].completed, true);
  assert.equal(changed[1].completed, false);
});

test("编辑文本会裁剪空格并保留状态和元数据", function () {
  const original = core.toggleTask(sampleTasks(), "task-1");
  const changed = core.updateTaskText(
    original,
    "task-1",
    "  阅读新版 README  ",
  );

  assert.notStrictEqual(changed, original);
  assert.equal(original[0].text, "阅读 README");
  assert.deepEqual(changed[0], {
    id: "task-1",
    text: "阅读新版 README",
    completed: true,
    createdAt: 1000,
  });
  assert.deepEqual(changed[1], original[1]);
});

test("编辑拒绝空白和超长文本且不修改原任务", function () {
  const original = sampleTasks();

  assert.throws(function rejectBlankEdit() {
    core.updateTaskText(original, "task-1", "   \n\t");
  }, TypeError);
  assert.throws(function rejectLongEdit() {
    core.updateTaskText(
      original,
      "task-1",
      "a".repeat(core.MAX_TEXT_LENGTH + 1),
    );
  }, TypeError);
  assert.equal(original[0].text, "阅读 README");
});

test("编辑未知任务编号时安全保持内容不变", function () {
  const original = sampleTasks();
  const changed = core.updateTaskText(original, "missing-task", "不会被写入");

  assert.notStrictEqual(changed, original);
  assert.deepEqual(changed, original);
});

test("筛选、计数、删除和清除已完成任务", function () {
  const changed = core.toggleTask(sampleTasks(), "task-1");
  assert.equal(core.filterTasks(changed, "completed").length, 1);
  assert.equal(core.filterTasks(changed, "pending").length, 1);
  assert.equal(core.filterTasks(changed, "all").length, 2);
  assert.equal(core.countPending(changed), 1);
  assert.deepEqual(core.removeTask(changed, "task-2").map((task) => task.id), ["task-1"]);
  assert.deepEqual(core.clearCompleted(changed).map((task) => task.id), ["task-2"]);
});

test("序列化后可以完整恢复", function () {
  const completed = core.toggleTask(sampleTasks(), "task-2");
  const tasks = core.updateTaskText(
    completed,
    "task-2",
    "  完成首个 Git 提交  ",
  );
  const result = core.deserializeTasks(core.serializeTasks(tasks));
  assert.equal(result.valid, true);
  assert.deepEqual(result.tasks, tasks);
  assert.equal(result.tasks[1].text, "完成首个 Git 提交");
  assert.equal(result.tasks[1].completed, true);
});

test("损坏或结构异常的存储会安全回退", function () {
  assert.deepEqual(core.deserializeTasks("not-json"), { tasks: [], valid: false });
  assert.deepEqual(core.deserializeTasks('{"version":99,"tasks":[]}'), {
    tasks: [],
    valid: false,
  });

  const partiallyInvalid = JSON.stringify({
    version: core.STORAGE_VERSION,
    tasks: [
      { id: "safe", text: "保留我", completed: false, createdAt: 1 },
      { id: "unsafe", text: "", completed: false, createdAt: 2 },
    ],
  });
  const result = core.deserializeTasks(partiallyInvalid);
  assert.equal(result.valid, false);
  assert.deepEqual(result.tasks.map((task) => task.id), ["safe"]);
});

test("限制任务总数并去除重复编号", function () {
  const candidates = [];
  for (let index = 0; index < core.MAX_TASKS + 5; index += 1) {
    candidates.push({
      id: `task-${index}`,
      text: `任务 ${index}`,
      completed: false,
      createdAt: index,
    });
  }
  candidates.unshift({
    id: "task-0",
    text: "重复编号",
    completed: true,
    createdAt: 999,
  });

  const tasks = core.sanitizeTasks(candidates);
  assert.equal(tasks.length, core.MAX_TASKS);
  assert.equal(new Set(tasks.map((task) => task.id)).size, core.MAX_TASKS);
});
