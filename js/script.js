// Simple Todo app with localStorage support
const form = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const dateInput = document.getElementById('date-input');
const todoBody = document.getElementById('todo-body');
const filterSelect = document.getElementById('filter-select');
const deleteAllBtn = document.getElementById('delete-all');

const STORAGE_KEY = 'todo_app_v1';

let todos = loadTodos();

// init
renderTodos();
form.addEventListener('submit', onAdd);
filterSelect.addEventListener('change', renderTodos);
deleteAllBtn.addEventListener('click', onDeleteAll);

function onAdd(e) {
  e.preventDefault();
  const text = todoInput.value.trim();
  const due = dateInput.value;

  if (!text) {
    alert('Please enter a task.');
    return;
  }
  if (!due) {
    alert('Please choose a due date.');
    return;
  }

  const item = {
    id: Date.now().toString(),
    text,
    due,
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.unshift(item);
  saveTodos();
  renderTodos();
  form.reset();
  todoInput.focus();
}

function onDeleteAll() {
  if (todos.length === 0) return;
  if (!confirm('Delete all tasks? This action cannot be undone.')) return;
  todos = [];
  saveTodos();
  renderTodos();
}

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load todos', e);
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function renderTodos() {
  const filter = filterSelect.value || 'all';
  const list = todos.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'completed') return t.completed === true;
    if (filter === 'pending') return t.completed === false;
    return true;
  });

  todoBody.innerHTML = '';
  if (list.length === 0) {
    const tr = document.createElement('tr');
    tr.className = 'empty-row';
    tr.innerHTML = '<td colspan="4">No task found</td>';
    todoBody.appendChild(tr);
    return;
  }

  list.forEach(todo => {
    const tr = document.createElement('tr');
    tr.dataset.id = todo.id;

    const tdTask = document.createElement('td');
    tdTask.innerHTML = `<div style="max-width:360px">${escapeHtml(todo.text)}</div>`;

    const tdDue = document.createElement('td');
    tdDue.textContent = formatDate(todo.due);

    const tdStatus = document.createElement('td');
    tdStatus.innerHTML = todo.completed ? '<span class="status-completed">Completed</span>' : '<span class="status-pending">Pending</span>';

    const tdActions = document.createElement('td');
    const completeBtn = document.createElement('button');
    completeBtn.className = 'action-btn complete';
    completeBtn.title = 'Toggle completed';
    completeBtn.textContent = todo.completed ? 'Undo' : 'Complete';
    completeBtn.addEventListener('click', () => toggleComplete(todo.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete';
    deleteBtn.title = 'Delete';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => removeTodo(todo.id));

    tdActions.appendChild(completeBtn);
    tdActions.appendChild(deleteBtn);

    tr.appendChild(tdTask);
    tr.appendChild(tdDue);
    tr.appendChild(tdStatus);
    tr.appendChild(tdActions);

    todoBody.appendChild(tr);
  });
}

function toggleComplete(id) {
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return;
  todos[idx].completed = !todos[idx].completed;
  saveTodos();
  renderTodos();
}

function removeTodo(id) {
  if (!confirm('Delete this task?')) return;
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  renderTodos();
}

function formatDate(dateStr) {
  try {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch (e) {
    return dateStr;
  }
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}