const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const count = document.getElementById("count");
const clearButton = document.getElementById("clear-completed");

let tasks = loadTasks();

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("tasks")) || [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks:", error);
  }
}

// Save the array, then rebuild the list from it
function update() {
  saveTasks();
  renderTasks();
}

function renderTasks() {
  list.innerHTML = "";

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.classList.toggle("completed", task.completed);

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      update();
    });

    const text = document.createElement("span");
    text.textContent = task.text; // textContent keeps typed HTML harmless

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      update();
    });

    label.append(checkbox, text);
    li.append(label, deleteButton);
    list.append(li);
  });

  const left = tasks.filter((t) => !t.completed).length;
  count.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
  clearButton.disabled = left === tasks.length;
}

form.addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  const text = input.value.trim();
  if (!text) return;

  tasks.push({ id: Date.now(), text, completed: false });
  input.value = "";
  update();
});

clearButton.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.completed);
  update();
});

renderTasks();
