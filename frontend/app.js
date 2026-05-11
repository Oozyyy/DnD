const API_URL = 'http://localhost:3000/api';

async function registerUser(event) {
  event.preventDefault();

  const full_name = document.getElementById('full_name').value;
  const email = document.getElementById('email').value;
  const login = document.getElementById('login').value;
  const password = document.getElementById('password').value;
  const role = document.getElementById('role').value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, email, login, password, role })
    });

    const data = await response.json();

    document.getElementById('message').textContent =
      data.message || data.error || 'Ошибка регистрации';

    if (response.ok) {
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1000);
    }
  } catch (error) {
    console.error('Ошибка подключения к серверу:', error);
    document.getElementById('message').textContent =
      'Сервер недоступен. Проверь, запущен ли backend.';
  }
}

async function loginUser(event) {
  event.preventDefault();

  const login = document.getElementById('login').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('user', JSON.stringify(data.user));

      document.getElementById('message').textContent =
        `Добро пожаловать, ${data.user.full_name} (${data.user.role})`;

      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } else {
      document.getElementById('message').textContent =
        data.message || data.error || 'Ошибка входа';
    }
  } catch (error) {
    console.error('Ошибка подключения к серверу:', error);
    document.getElementById('message').textContent =
      'Сервер недоступен. Проверь, запущен ли backend.';
  }
}

function getCurrentUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function logout() {
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

function showUserInfo() {
  const userBlock = document.getElementById('user-info');
  if (!userBlock) return;

  const user = getCurrentUser();

  if (user) {
    userBlock.innerHTML = `
      <p><strong>Пользователь:</strong> ${user.full_name}</p>
      <p><strong>Роль:</strong> ${user.role}</p>
      <button onclick="logout()">Выйти</button>
    `;
  } else {
    userBlock.innerHTML = `
      <p>Вы не вошли в систему</p>
      <a href="login.html" style="color: #fb923c;">Войти</a>
    `;
  }
}

async function loadProducts() {
  const container = document.getElementById('products-list');
  if (!container) return;

  try {
    const response = await fetch(`${API_URL}/products`);
    const result = await response.json();

    container.innerHTML = '';

    if (result.products && result.products.length > 0) {
      result.products.forEach((product) => {
        container.innerHTML += `
          <div class="db-card">
            <h3>${product.title}</h3>
            <p><strong>Описание:</strong> ${product.description || 'Нет описания'}</p>
            <p><strong>Цена:</strong> ${Number(product.price).toLocaleString('ru-RU')} ₽</p>
            <p><strong>Добавил:</strong> ${product.added_by || 'Не указан'}</p>
          </div>
        `;
      });
    } else {
      container.innerHTML = '<p>Мотоциклов пока нет.</p>';
    }
  } catch (error) {
    console.error('Ошибка загрузки товаров:', error);
    container.innerHTML = '<p>Не удалось загрузить мотоциклы.</p>';
  }
}

async function loadOrders() {
  const container = document.getElementById('orders-list');
  if (!container) return;

  try {
    const response = await fetch(`${API_URL}/orders`);
    const result = await response.json();

    container.innerHTML = '';

    if (result.orders && result.orders.length > 0) {
      result.orders.forEach((order) => {
        const date = new Date(order.order_date).toLocaleString('ru-RU');

        container.innerHTML += `
          <div class="db-card">
            <h3>Заказ №${order.order_id}</h3>
            <p><strong>Клиент:</strong> ${order.customer_name}</p>
            <p><strong>Мотоцикл:</strong> ${order.product_title}</p>
            <p><strong>Количество:</strong> ${order.quantity}</p>
            <p><strong>Менеджер:</strong> ${order.manager_name || 'Не указан'}</p>
            <p><strong>Дата заказа:</strong> ${date}</p>
          </div>
        `;
      });
    } else {
      container.innerHTML = '<p>Заказов пока нет.</p>';
    }
  } catch (error) {
    console.error('Ошибка загрузки заказов:', error);
    container.innerHTML = '<p>Не удалось загрузить заказы.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  showUserInfo();
  loadProducts();
  loadOrders();
});