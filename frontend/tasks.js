let tasks = [];
let nextTaskId = 1;
let draggedTaskId = null;

function loadTasksFromStorage() {
  const saved = localStorage.getItem('motoTasks');
  if (saved) {
    tasks = JSON.parse(saved);
    if (tasks.length > 0) {
      nextTaskId = Math.max(...tasks.map(t => t.id)) + 1;
    }
  } else {
    tasks = [
      { id: nextTaskId++, title: 'Закупить запчасти для Yamaha R1', description: 'Тормозные колодки, масло, фильтры', deadline: '2026-05-20', status: 'todo' },
      { id: nextTaskId++, title: 'Подготовить мотоцикл к тест-драйву', description: 'Помыть, проверить давление в шинах', deadline: '2026-05-15', status: 'inprogress' },
      { id: nextTaskId++, title: 'Согласовать рекламную кампанию', description: 'Баннеры для соцсетей', deadline: '2026-05-18', status: 'review' },
      { id: nextTaskId++, title: 'Оформить заказ клиента #1234', description: 'Kawasaki Ninja H2', deadline: '2026-05-10', status: 'done' }
    ];
  }
}

function saveTasksToStorage() {
  localStorage.setItem('motoTasks', JSON.stringify(tasks));
}

function showNotification(message, type = 'success') {
  const area = document.getElementById('notificationArea');
  if (!area) return;
  const notif = document.createElement('div');
  notif.className = `notification ${type}`;
  notif.textContent = message;
  area.appendChild(notif);
  setTimeout(() => notif.remove(), 3000);
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

function getStatusName(status) {
  const names = {
    todo: 'Нужно сделать',
    inprogress: 'В работе',
    review: 'На проверке',
    done: 'Готово'
  };
  return names[status] || status;
}

function renderTasks() {
  const filterStatus = document.getElementById('filterStatus')?.value || 'all';
  const filterSearch = document.getElementById('filterSearch')?.value?.toLowerCase() || '';

  let filteredTasks = tasks;
  if (filterStatus !== 'all') {
    filteredTasks = filteredTasks.filter(t => t.status === filterStatus);
  }
  if (filterSearch) {
    filteredTasks = filteredTasks.filter(t => t.title.toLowerCase().includes(filterSearch));
  }

  const columns = ['todo', 'inprogress', 'review', 'done'];
  columns.forEach(status => {
    const container = document.getElementById(`${status}-list`);
    if (!container) return;
    const statusTasks = filteredTasks.filter(t => t.status === status);
    const statusCount = tasks.filter(t => t.status === status).length;
    const countSpan = document.getElementById(`count-${status}`);
    if (countSpan) countSpan.textContent = statusCount;

    container.innerHTML = '';
    statusTasks.forEach(task => {
      const card = document.createElement('div');
      card.className = 'task-card';
      card.setAttribute('data-id', task.id);
      card.setAttribute('draggable', 'true');
      card.innerHTML = `
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
        ${task.deadline ? `<div class="task-deadline">${escapeHtml(task.deadline)}</div>` : ''}
        <div class="task-actions">
          <button class="edit-btn" data-id="${task.id}">✏️ Редакт.</button>
          <button class="delete-btn" data-id="${task.id}">🗑 Удалить</button>
        </div>
      `;
      card.addEventListener('dragstart', handleDragStart);
      card.addEventListener('dragend', handleDragEnd);
      container.appendChild(card);
    });
  });

  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.getAttribute('data-id'));
      editTask(id);
    });
  });

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = parseInt(btn.getAttribute('data-id'));
      deleteTask(id);
    });
  });
}

function handleDragStart(e) {
  const card = e.target.closest('.task-card');
  if (!card) return;
  draggedTaskId = parseInt(card.getAttribute('data-id'));
  card.classList.add('dragging');
  e.dataTransfer.setData('text/plain', draggedTaskId);
  e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
  const card = e.target.closest('.task-card');
  if (card) card.classList.remove('dragging');
  draggedTaskId = null;
  document.querySelectorAll('.column').forEach(col => {
    col.classList.remove('drag-over');
  });
}

function setupDragAndDrop() {
  const columns = document.querySelectorAll('.column');
  columns.forEach(column => {
    column.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    });

    column.addEventListener('dragenter', (e) => {
      e.preventDefault();
      column.classList.add('drag-over');
    });

    column.addEventListener('dragleave', (e) => {
      column.classList.remove('drag-over');
    });

    column.addEventListener('drop', (e) => {
      e.preventDefault();
      column.classList.remove('drag-over');
      const newStatus = column.getAttribute('data-status');
      if (draggedTaskId !== null) {
        const task = tasks.find(t => t.id === draggedTaskId);
        if (task && task.status !== newStatus) {
          task.status = newStatus;
          saveTasksToStorage();
          renderTasks();
          showNotification(`Задача "${task.title}" перемещена в ${getStatusName(newStatus)}`);
        }
      }
      draggedTaskId = null;
    });
  });
}

function addTask(event) {
  event.preventDefault();
  const title = document.getElementById('taskTitle')?.value.trim();
  if (!title) {
    showNotification('Введите название задачи', 'error');
    return;
  }
  const description = document.getElementById('taskDesc')?.value.trim() || '';
  const deadline = document.getElementById('taskDeadline')?.value || '';
  const status = document.getElementById('taskStatus')?.value || 'todo';

  const newTask = {
    id: nextTaskId++,
    title: title,
    description: description,
    deadline: deadline,
    status: status
  };
  tasks.push(newTask);
  saveTasksToStorage();
  renderTasks();
  document.getElementById('taskForm')?.reset();
  showNotification(`Задача "${title}" добавлена`);
}

function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const newTitle = prompt('Новое название:', task.title);
  if (newTitle !== null && newTitle.trim()) {
    task.title = newTitle.trim();
  }
  const newDesc = prompt('Новое описание:', task.description);
  if (newDesc !== null) {
    task.description = newDesc.trim();
  }
  const newDeadline = prompt('Новый дедлайн (ГГГГ-ММ-ДД):', task.deadline);
  if (newDeadline !== null) {
    task.deadline = newDeadline;
  }
  saveTasksToStorage();
  renderTasks();
  showNotification(`Задача "${task.title}" обновлена`);
}

function deleteTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  if (confirm(`Удалить задачу "${task.title}"?`)) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasksToStorage();
    renderTasks();
    showNotification(`Задача "${task.title}" удалена`);
  }
}

function setupFilters() {
  const filterStatus = document.getElementById('filterStatus');
  const filterSearch = document.getElementById('filterSearch');
  const clearBtn = document.getElementById('clearFiltersBtn');
  
  if (filterStatus) filterStatus.addEventListener('change', () => renderTasks());
  if (filterSearch) filterSearch.addEventListener('input', () => renderTasks());
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (filterStatus) filterStatus.value = 'all';
      if (filterSearch) filterSearch.value = '';
      renderTasks();
      showNotification('Фильтры сброшены');
    });
  }
}

function initTaskBoard() {
  if (!document.querySelector('.board')) return;
  loadTasksFromStorage();
  renderTasks();
  setupDragAndDrop();
  setupFilters();
  const form = document.getElementById('taskForm');
  if (form) form.addEventListener('submit', addTask);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTaskBoard);
} else {
  initTaskBoard();
}