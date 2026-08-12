(function exposeTaskCore(root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  if (root) {
    root.TaskCore = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function createTaskCore() {
  "use strict";

  const MAX_TEXT_LENGTH = 120;
  const MAX_TASKS = 100;
  const STORAGE_VERSION = 1;
  const FILTERS = Object.freeze(["all", "pending", "completed"]);

  function normalizeText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function validateText(value) {
    const text = normalizeText(value);

    if (text.length === 0) {
      return { valid: false, text, message: "请输入任务内容。" };
    }

    if (text.length > MAX_TEXT_LENGTH) {
      return {
        valid: false,
        text,
        message: `任务不能超过 ${MAX_TEXT_LENGTH} 个字符。`,
      };
    }

    return { valid: true, text, message: "" };
  }

  function createTask(value, id, createdAt) {
    const validation = validateText(value);

    if (!validation.valid) {
      throw new TypeError(validation.message);
    }

    if (typeof id !== "string" || id.length === 0 || id.length > 100) {
      throw new TypeError("任务编号无效。");
    }

    if (!Number.isFinite(createdAt) || createdAt < 0) {
      throw new TypeError("创建时间无效。");
    }

    return {
      id,
      text: validation.text,
      completed: false,
      createdAt,
    };
  }

  function sanitizeTask(candidate) {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      return null;
    }

    const validation = validateText(candidate.text);
    const idIsValid =
      typeof candidate.id === "string" &&
      candidate.id.length > 0 &&
      candidate.id.length <= 100;
    const dateIsValid =
      Number.isFinite(candidate.createdAt) && candidate.createdAt >= 0;

    if (!validation.valid || !idIsValid || !dateIsValid) {
      return null;
    }

    return {
      id: candidate.id,
      text: validation.text,
      completed: candidate.completed === true,
      createdAt: candidate.createdAt,
    };
  }

  function sanitizeTasks(candidates) {
    if (!Array.isArray(candidates)) {
      return [];
    }

    const safeTasks = [];
    const seenIds = new Set();

    for (const candidate of candidates) {
      if (safeTasks.length >= MAX_TASKS) {
        break;
      }

      const task = sanitizeTask(candidate);
      if (task && !seenIds.has(task.id)) {
        safeTasks.push(task);
        seenIds.add(task.id);
      }
    }

    return safeTasks;
  }

  function serializeTasks(tasks) {
    return JSON.stringify({
      version: STORAGE_VERSION,
      tasks: sanitizeTasks(tasks),
    });
  }

  function deserializeTasks(rawValue) {
    if (rawValue === null || rawValue === "") {
      return { tasks: [], valid: true };
    }

    if (typeof rawValue !== "string") {
      return { tasks: [], valid: false };
    }

    try {
      const parsed = JSON.parse(rawValue);
      const hasExpectedShape =
        parsed &&
        typeof parsed === "object" &&
        !Array.isArray(parsed) &&
        parsed.version === STORAGE_VERSION &&
        Array.isArray(parsed.tasks);

      if (!hasExpectedShape) {
        return { tasks: [], valid: false };
      }

      const tasks = sanitizeTasks(parsed.tasks);
      return {
        tasks,
        valid: tasks.length === parsed.tasks.length,
      };
    } catch (_error) {
      return { tasks: [], valid: false };
    }
  }

  function toggleTask(tasks, taskId) {
    return sanitizeTasks(tasks).map(function toggle(candidate) {
      if (candidate.id !== taskId) {
        return candidate;
      }

      return {
        id: candidate.id,
        text: candidate.text,
        completed: !candidate.completed,
        createdAt: candidate.createdAt,
      };
    });
  }

  function updateTaskText(tasks, taskId, value) {
    const validation = validateText(value);

    if (!validation.valid) {
      throw new TypeError(validation.message);
    }

    return sanitizeTasks(tasks).map(function update(candidate) {
      if (candidate.id !== taskId) {
        return candidate;
      }

      return {
        id: candidate.id,
        text: validation.text,
        completed: candidate.completed,
        createdAt: candidate.createdAt,
      };
    });
  }

  function removeTask(tasks, taskId) {
    return sanitizeTasks(tasks).filter(function keep(candidate) {
      return candidate.id !== taskId;
    });
  }

  function clearCompleted(tasks) {
    return sanitizeTasks(tasks).filter(function keep(candidate) {
      return !candidate.completed;
    });
  }

  function filterTasks(tasks, filter) {
    const safeTasks = sanitizeTasks(tasks);

    if (filter === "pending") {
      return safeTasks.filter(function pending(candidate) {
        return !candidate.completed;
      });
    }

    if (filter === "completed") {
      return safeTasks.filter(function completed(candidate) {
        return candidate.completed;
      });
    }

    return safeTasks;
  }

  function countPending(tasks) {
    return sanitizeTasks(tasks).reduce(function count(total, candidate) {
      return total + (candidate.completed ? 0 : 1);
    }, 0);
  }

  return Object.freeze({
    MAX_TEXT_LENGTH,
    MAX_TASKS,
    STORAGE_VERSION,
    FILTERS,
    normalizeText,
    validateText,
    createTask,
    sanitizeTasks,
    serializeTasks,
    deserializeTasks,
    toggleTask,
    updateTaskText,
    removeTask,
    clearCompleted,
    filterTasks,
    countPending,
  });
});
