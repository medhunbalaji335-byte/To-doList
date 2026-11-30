
const STORAGE_KEY = "beginner_todo_tasks";


const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const emptyMessage = document.getElementById("empty-message");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearCompletedBtn = document.getElementById("clear-completed-btn");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not load tasks from localStorage:", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function addTask(text) {
  const cleanText = text.trim();
  if (!cleanText) return; // Ignore blank input

  const newTask = {
    id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`, 
    text: cleanText,
    completed: false,
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function updateTaskText(id, newText) {
  const cleanText = newText.trim();
  if (!cleanText) return;

  tasks = tasks.map((task) =>
    task.id === id ? { ...task, text: cleanText } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

function getFilteredTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }
  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }
  return tasks;
}

function startEditingTask(listItem, task) {
  const textSpan = listItem.querySelector(".task-text");
  const editInput = document.createElement("input");
  editInput.type = "text";
  editInput.className = "edit-input";
  editInput.value = task.text;
  editInput.maxLength = 120;

  textSpan.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  let saved = false;
  function finishEdit() {
    if (saved) return;
    saved = true;
    const updated = editInput.value.trim();
    if (updated) {
      updateTaskText(task.id, updated);
    } else {
      renderTasks(); 
    }
  }

  editInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      finishEdit();
    } else if (event.key === "Escape") {
      saved = true;
      renderTasks();
    }
  });

  editInput.addEventListener("blur", finishEdit);
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = task.completed ? "task-item completed" : "task-item";

  // Left side: checkbox + task text
  const leftGroup = document.createElement("div");
  leftGroup.className = "task-left";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed;
  checkbox.setAttribute("aria-label", `Mark "${task.text}" as completed`);
  checkbox.addEventListener("change", () => toggleTask(task.id));

  const span = document.createElement("span");
  span.className = "task-text";
  span.textContent = task.text; // textContent safely prevents HTML injection
  span.title = "Double-click to edit";
  span.addEventListener("dblclick", () => startEditingTask(li, task));

  leftGroup.append(checkbox, span);

  // Right side: Edit + Delete buttons
  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "edit-btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => startEditingTask(li, task));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => deleteTask(task.id));

  actions.append(editBtn, deleteBtn);
  li.append(leftGroup, actions);

  return li;
}

function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = getFilteredTasks();
  visibleTasks.forEach((task) => {
    taskList.appendChild(createTaskElement(task));
  });


  const activeCount = tasks.filter((task) => !task.completed).length;
  taskCount.textContent =
    activeCount === 1 ? "1 task left" : `${activeCount} tasks left`;

  if (visibleTasks.length === 0) {
    emptyMessage.classList.remove("hidden");
    emptyMessage.textContent =
      tasks.length === 0
        ? "No tasks yet. Type one above to get started!"
        : `No ${currentFilter} tasks found.`;
  } else {
    emptyMessage.classList.add("hidden");
  }

  const hasCompleted = tasks.some((task) => task.completed);
  clearCompletedBtn.disabled = !hasCompleted;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault(); 
  addTask(taskInput.value);
  taskInput.value = "";
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", clearCompletedTasks);


renderTasks();
