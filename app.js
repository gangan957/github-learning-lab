(function startTaskBoard() {
  "use strict";

  const core = globalThis.TaskCore;
  const STORAGE_KEY = "github-learning-lab:study-task-board:v1";

  const elements = {
    form: document.querySelector("#task-form"),
    addHeading: document.querySelector("#add-heading"),
    inputLabel: document.querySelector("#task-input-label"),
    input: document.querySelector("#task-input"),
    addButton: document.querySelector("#add-button"),
    cancelEdit: document.querySelector("#cancel-edit"),
    inputError: document.querySelector("#input-error"),
    charCount: document.querySelector("#char-count"),
    taskCount: document.querySelector("#task-count"),
    taskList: document.querySelector("#task-list"),
    emptyState: document.querySelector("#empty-state"),
    emptyDescription: document.querySelector("#empty-description"),
    clearCompleted: document.querySelector("#clear-completed"),
    storageNotice: document.querySelector("#storage-notice"),
    appStatus: document.querySelector("#app-status"),
    filterButtons: Array.from(document.querySelectorAll("[data-filter]")),
  };

  let tasks = [];
  let activeFilter = "all";
  let storageAvailable = true;
  let fallbackIdCounter = 0;
  let clearConfirmationPending = false;
  let clearConfirmationTimer = null;
  let editingTaskId = null;
  let addDraft = "";

  function showFatalError() {
    elements.input.disabled = true;
    elements.addButton.disabled = true;
    elements.inputError.textContent =
      "项目文件未能完整加载。请确认 task-core.js 与 index.html 位于同一目录。";
  }

  if (!core) {
    showFatalError();
    return;
  }

  function announce(message) {
    elements.appStatus.textContent = "";
    window.setTimeout(function updateStatus() {
      elements.appStatus.textContent = message;
    }, 0);
  }

  function showStorageFallback(message) {
    storageAvailable = false;
    elements.storageNotice.hidden = false;
    elements.storageNotice.textContent = message;
  }

  function loadTasks() {
    try {
      const rawValue = window.localStorage.getItem(STORAGE_KEY);
      const result = core.deserializeTasks(rawValue);
      tasks = result.tasks;

      if (!result.valid) {
        elements.storageNotice.hidden = false;
        elements.storageNotice.textContent =
          "发现无法识别的旧数据，已安全忽略。新操作仍会保存在本机。";
      }
    } catch (_error) {
      tasks = [];
      showStorageFallback(
        "浏览器阻止了本地保存。本次操作仍可使用，但关闭页面后任务不会保留。",
      );
    }
  }

  function saveTasks() {
    if (!storageAvailable) {
      return false;
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, core.serializeTasks(tasks));
      return true;
    } catch (_error) {
      showStorageFallback(
        "本地保存暂时不可用。任务会保留到本次页面关闭为止。",
      );
      return false;
    }
  }

  function makeTaskId() {
    if (
      globalThis.crypto &&
      typeof globalThis.crypto.randomUUID === "function"
    ) {
      return globalThis.crypto.randomUUID();
    }

    fallbackIdCounter += 1;
    return [
      Date.now().toString(36),
      fallbackIdCounter.toString(36),
      Math.random().toString(36).slice(2, 10),
    ].join("-");
  }

  function setInputError(message) {
    elements.inputError.textContent = message;

    if (message) {
      elements.input.setAttribute("aria-invalid", "true");
    } else {
      elements.input.removeAttribute("aria-invalid");
    }
  }

  function updateCharacterCount() {
    const length = elements.input.value.length;
    elements.charCount.textContent = `${length} / ${core.MAX_TEXT_LENGTH}`;
  }

  function describeTaskCount() {
    if (tasks.length === 0) {
      return "还没有任务";
    }

    const pending = core.countPending(tasks);
    return `共 ${tasks.length} 项，待完成 ${pending} 项`;
  }

  function findTask(taskId) {
    return tasks.find(function matches(candidate) {
      return candidate.id === taskId;
    });
  }

  function updateFormMode() {
    const isEditing = editingTaskId !== null;
    elements.addHeading.textContent = isEditing
      ? "编辑学习任务"
      : "添加学习任务";
    elements.inputLabel.textContent = isEditing ? "新的任务内容" : "任务内容";
    elements.addButton.textContent = isEditing ? "保存修改" : "添加任务";
    elements.cancelEdit.hidden = !isEditing;
    elements.input.placeholder = isEditing
      ? "修改当前任务内容"
      : "例如：阅读 20 分钟 JavaScript 教程";
  }

  function finishEditing(message) {
    const restoredDraft = addDraft;
    editingTaskId = null;
    addDraft = "";
    elements.input.value = restoredDraft;
    setInputError("");
    updateFormMode();
    updateCharacterCount();
    render();
    elements.input.focus();
    announce(message);
  }

  function startEditing(task) {
    if (editingTaskId !== null) {
      const message = "请先保存或取消当前编辑，再编辑另一项任务。";
      setInputError(message);
      elements.input.focus();
      announce(message);
      return;
    }

    addDraft = elements.input.value;
    editingTaskId = task.id;
    elements.input.value = task.text;
    setInputError("");
    updateFormMode();
    updateCharacterCount();
    render();
    elements.input.focus();
    elements.input.select();
    announce(`正在编辑任务：${task.text}`);
  }

  function createTaskElement(task) {
    const item = document.createElement("li");
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    const text = document.createElement("span");
    const actions = document.createElement("div");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");

    item.className = task.completed ? "task-item is-completed" : "task-item";
    if (task.id === editingTaskId) {
      item.classList.add("is-editing");
    }

    label.className = "task-label";

    checkbox.className = "task-checkbox";
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.disabled = editingTaskId !== null;
    checkbox.addEventListener("change", function handleToggle() {
      tasks = core.toggleTask(tasks, task.id);
      saveTasks();
      render();
      announce(task.completed ? "任务已恢复为待完成。" : "任务已标记为完成。" );
    });

    text.className = "task-text";
    text.textContent = task.text;

    actions.className = "task-actions";

    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.textContent = task.id === editingTaskId ? "正在编辑" : "编辑";
    editButton.disabled = task.id === editingTaskId;
    editButton.setAttribute("aria-label", `编辑任务：${task.text}`);
    editButton.addEventListener("click", function handleEdit() {
      startEditing(task);
    });

    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "删除";
    deleteButton.disabled = editingTaskId !== null;
    deleteButton.setAttribute("aria-label", `删除任务：${task.text}`);
    deleteButton.addEventListener("click", function handleDelete() {
      if (editingTaskId !== null) {
        announce("请先保存或取消当前编辑，再删除任务。");
        elements.input.focus();
        return;
      }

      tasks = core.removeTask(tasks, task.id);
      saveTasks();
      render();
      announce("任务已删除。");
    });

    label.append(checkbox, text);
    actions.append(editButton, deleteButton);
    item.append(label, actions);
    return item;
  }

  function updateFilterButtons() {
    for (const button of elements.filterButtons) {
      const isActive = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
      button.disabled = editingTaskId !== null;
    }
  }

  function updateEmptyState(visibleTasks) {
    elements.emptyState.hidden = visibleTasks.length !== 0;

    if (tasks.length === 0) {
      elements.emptyDescription.textContent =
        "添加第一项学习任务，它会显示在这里。";
    } else if (activeFilter === "pending") {
      elements.emptyDescription.textContent = "当前没有待完成的任务。";
    } else if (activeFilter === "completed") {
      elements.emptyDescription.textContent = "当前没有已完成的任务。";
    } else {
      elements.emptyDescription.textContent = "当前筛选下没有任务。";
    }
  }

  function resetClearConfirmation() {
    clearConfirmationPending = false;
    if (clearConfirmationTimer !== null) {
      window.clearTimeout(clearConfirmationTimer);
      clearConfirmationTimer = null;
    }
    elements.clearCompleted.textContent = "清除已完成";
  }

  function render() {
    resetClearConfirmation();
    const visibleTasks = core.filterTasks(tasks, activeFilter);
    const fragment = document.createDocumentFragment();

    for (const task of visibleTasks) {
      fragment.append(createTaskElement(task));
    }

    elements.taskList.replaceChildren(fragment);
    elements.taskCount.textContent = describeTaskCount();
    const hasCompletedTask = tasks.some(function isCompleted(task) {
      return task.completed;
    });
    elements.clearCompleted.disabled =
      editingTaskId !== null || !hasCompletedTask;
    elements.addButton.disabled =
      editingTaskId === null && tasks.length >= core.MAX_TASKS;
    updateFilterButtons();
    updateEmptyState(visibleTasks);
  }

  elements.form.addEventListener("submit", function handleSubmit(event) {
    event.preventDefault();
    setInputError("");

    if (editingTaskId === null && tasks.length >= core.MAX_TASKS) {
      setInputError(`最多只能保存 ${core.MAX_TASKS} 项任务，请先删除一项。`);
      elements.input.focus();
      return;
    }

    const validation = core.validateText(elements.input.value);
    if (!validation.valid) {
      setInputError(validation.message);
      elements.input.focus();
      return;
    }

    if (editingTaskId !== null) {
      const currentTask = findTask(editingTaskId);
      if (!currentTask) {
        finishEditing("原任务已不存在，已退出编辑。未提交的新增草稿已经恢复。");
        return;
      }

      if (validation.text === currentTask.text) {
        finishEditing("任务内容没有改变。未提交的新增草稿已经恢复。");
        return;
      }

      try {
        tasks = core.updateTaskText(tasks, editingTaskId, validation.text);
        saveTasks();
        finishEditing("任务修改已保存。未提交的新增草稿已经恢复。");
      } catch (error) {
        const message =
          error instanceof TypeError
            ? error.message
            : "任务未能修改，请检查内容后重试。";
        setInputError(message);
        elements.input.focus();
      }
      return;
    }

    try {
      const task = core.createTask(
        validation.text,
        makeTaskId(),
        Date.now(),
      );
      tasks = tasks.concat(task);
      saveTasks();
      elements.input.value = "";
      updateCharacterCount();
      render();
      elements.input.focus();
      announce("任务已添加。");
    } catch (_error) {
      setInputError("任务未能添加，请检查内容后重试。");
    }
  });

  elements.form.addEventListener("keydown", function handleEditKeys(event) {
    if (event.key === "Escape" && editingTaskId !== null) {
      event.preventDefault();
      finishEditing("已取消编辑。未提交的新增草稿已经恢复。");
    }
  });

  elements.cancelEdit.addEventListener("click", function handleCancelEdit() {
    if (editingTaskId !== null) {
      finishEditing("已取消编辑。未提交的新增草稿已经恢复。");
    }
  });

  elements.input.addEventListener("input", function handleInput() {
    updateCharacterCount();
    if (elements.inputError.textContent) {
      setInputError("");
    }
  });

  for (const button of elements.filterButtons) {
    button.addEventListener("click", function handleFilter() {
      const nextFilter = button.dataset.filter;
      if (!core.FILTERS.includes(nextFilter)) {
        return;
      }

      activeFilter = nextFilter;
      render();
      announce(`已切换到“${button.textContent.trim()}”筛选。`);
    });
  }

  elements.clearCompleted.addEventListener("click", function handleClear() {
    if (editingTaskId !== null) {
      announce("请先保存或取消当前编辑，再清除任务。");
      elements.input.focus();
      return;
    }

    const completedCount = tasks.length - core.countPending(tasks);
    if (completedCount === 0) {
      return;
    }

    if (!clearConfirmationPending) {
      clearConfirmationPending = true;
      elements.clearCompleted.textContent = `再次点击确认清除（${completedCount}）`;
      announce("请再次点击清除按钮确认；五秒后会自动取消。");
      clearConfirmationTimer = window.setTimeout(function cancelClear() {
        resetClearConfirmation();
        announce("已取消清除操作。");
      }, 5000);
      return;
    }

    resetClearConfirmation();
    tasks = core.clearCompleted(tasks);
    saveTasks();
    render();
    announce(`已清除 ${completedCount} 项已完成任务。`);
  });

  loadTasks();
  updateFormMode();
  updateCharacterCount();
  render();
})();
