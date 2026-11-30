
const API_URL = "https://8lqb50hpoa.execute-api.ap-south-1.amazonaws.com/lambdadeploy/tasks";

const taskForm = document.getElementById("taskForm");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const statusInput = document.getElementById("status");
const taskIdInput = document.getElementById("taskId");
const tasksContainer = document.getElementById("tasksContainer");
const message = document.getElementById("message");
const submitBtn = document.getElementById("submitBtn");
const cancelEdit = document.getElementById("cancelEdit");
const formHeading = document.getElementById("formHeading");
const emptyState = document.getElementById("emptyState");

let tasks = [];
let currentFilter = "all";

// Display messages
function showMessage(text, type = "") {
    message.textContent = text;
    message.className = `message ${type}`;
}

// Normalize status values
function normalizeStatus(status = "pending") {
    const value = status.toLowerCase();

    if (value === "completed") return "completed";
    if (value === "in progress" || value === "in-progress") return "in progress";

    return "pending";
}

// Load all tasks
async function loadTasks() {
    tasksContainer.innerHTML = "<p>Loading tasks...</p>";
    emptyState.classList.add("hidden");

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();
        tasks = Array.isArray(data) ? data : [];

        renderTasks();
    } catch (error) {
        tasksContainer.innerHTML = "";
        emptyState.classList.remove("hidden");

        emptyState.querySelector("h3").textContent = "Unable to load tasks";
        emptyState.querySelector("p").textContent =
            "Check your API connection and try again.";

        console.error("Load tasks error:", error);
    }
}

// Render task cards
function renderTasks() {
    tasksContainer.innerHTML = "";

    const filteredTasks = tasks.filter(task => {
        const taskStatus = normalizeStatus(task.status);

        return currentFilter === "all" || taskStatus === currentFilter;
    });

    if (filteredTasks.length === 0) {
        emptyState.classList.remove("hidden");
        emptyState.querySelector("h3").textContent = "No tasks found";
        emptyState.querySelector("p").textContent =
            "Create your first task to get started.";
        return;
    }

    emptyState.classList.add("hidden");

    filteredTasks.forEach(task => {
        const card = document.createElement("article");
        card.className = "task-card";

        const taskTitle = task.title || task.task || "Untitled Task";
        const taskDescription = task.description || "No description provided.";
        const taskStatus = normalizeStatus(task.status);

        let statusClass = "status-pending";
        if (taskStatus === "completed") statusClass = "status-completed";
        if (taskStatus === "in progress") statusClass = "status-progress";

        const formattedStatus =
            taskStatus.charAt(0).toUpperCase() + taskStatus.slice(1);

        const date = task.createdAt
            ? new Date(task.createdAt).toLocaleString()
            : "Date unavailable";

        // Create card content safely
        const top = document.createElement("div");
        top.className = "task-top";

        const heading = document.createElement("h4");
        heading.textContent = taskTitle;

        const badge = document.createElement("span");
        badge.className = `task-status ${statusClass}`;
        badge.textContent = formattedStatus;

        top.append(heading, badge);

        const desc = document.createElement("p");
        desc.textContent = taskDescription;

        const dateElement = document.createElement("div");
        dateElement.className = "task-date";
        dateElement.textContent = `Created: ${date}`;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.addEventListener("click", () => deleteTask(task.ItemID));

        actions.append(editBtn, deleteBtn);

        card.append(top, desc, dateElement, actions);
        tasksContainer.appendChild(card);
    });
}

// Create or update task
taskForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const status = statusInput.value;
    const taskId = taskIdInput.value;

    if (!title) {
        showMessage("Task title is required.", "error");
        return;
    }

    const payload = { title, description, status };

    const isEditing = Boolean(taskId);

    const url = isEditing
        ? `${API_URL}/${encodeURIComponent(taskId)}`
        : API_URL;

    const method = isEditing ? "PUT" : "POST";

    submitBtn.disabled = true;
    submitBtn.textContent = isEditing ? "Updating..." : "Creating...";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || `HTTP error: ${response.status}`);
        }

        showMessage(
            isEditing ? "Task updated successfully!" : "Task created successfully!",
            "success"
        );

        resetForm();
        await loadTasks();

    } catch (error) {
        console.error("Save task error:", error);
        showMessage(error.message || "Failed to save task.", "error");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = taskIdInput.value ? "Update Task" : "Create Task";
    }
});

// Edit task
function editTask(task) {
    taskIdInput.value = task.ItemID;
    titleInput.value = task.title || task.task || "";
    descriptionInput.value = task.description || "";
    statusInput.value = normalizeStatus(task.status);

    formHeading.textContent = "Update Task";
    submitBtn.textContent = "Update Task";
    cancelEdit.classList.remove("hidden");

    taskForm.scrollIntoView({ behavior: "smooth" });
}

// Cancel editing
cancelEdit.addEventListener("click", resetForm);

function resetForm() {
    taskForm.reset();
    taskIdInput.value = "";

    formHeading.textContent = "Create a New Task";
    submitBtn.textContent = "Create Task";
    cancelEdit.classList.add("hidden");
}

// Delete task
async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || `HTTP error: ${response.status}`);
        }

        showMessage("Task deleted successfully!", "success");
        await loadTasks();

    } catch (error) {
        console.error("Delete task error:", error);
        showMessage(error.message || "Failed to delete task.", "error");
    }
}

// Filter tasks
document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

// Refresh tasks
document.getElementById("refreshBtn").addEventListener("click", loadTasks);

// Initial load
loadTasks();
