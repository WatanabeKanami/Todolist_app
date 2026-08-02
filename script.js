const STORAGE_KEY = "todolist-app-items";
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");

const initialTasks = [
  { id: crypto.randomUUID(), text: "レポートを書く", completed: false },
  { id: crypto.randomUUID(), text: "買い物に行く", completed: true },
  { id: crypto.randomUUID(), text: "筋トレをする", completed: false }
];

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
      return initialTasks;
    }

    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : initialTasks;
  } catch (error) {
    console.warn("保存データの読み込みに失敗しました。", error);
    return initialTasks;
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderTasks() {
  if (tasks.length === 0) {
    todoList.innerHTML = '<li class="empty-state">タスクがありません</li>';
    return;
  }

  todoList.innerHTML = tasks
    .map(
      (task) => `
        <li class="todo-item ${task.completed ? "is-complete" : ""}">
          <label class="todo-label">
            <input class="todo-checkbox" type="checkbox" data-id="${task.id}" ${task.completed ? "checked" : ""} />
            <span class="todo-text">${escapeHtml(task.text)}</span>
          </label>
          <button class="delete-btn" type="button" data-action="delete" data-id="${task.id}">削除</button>
        </li>
      `
    )
    .join("");
}

function addTask(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    text: trimmed,
    completed: false
  });

  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task));
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(todoInput.value);
  todoInput.value = "";
  todoInput.focus();
});

todoList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) {
    return;
  }

  if (target.dataset.action === "delete") {
    deleteTask(target.dataset.id);
  }
});

todoList.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || target.type !== "checkbox") {
    return;
  }

  toggleTask(target.dataset.id);
});

renderTasks();
