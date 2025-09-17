// ========== ДАННЫЕ ==========
const products = [
  {
    id: 1,
    name: "Куртка демисезонная оверсайз",
    price: 2822,
    image: "1.webp",
    category: "dresses",
    gender: "women",
    tags: ["весна", "новинка"],
    

  },
  {
    id: 2,
    name: "Джинсы Slim Fit",
    price: 2890,
    image: "https://via.placeholder.com/300x400?text=Джинсы+Мужские",
    category: "pants",
    gender: "men",
    tags: ["джинсы", "базовый", "хит"]
  },
  {
    id: 3,
    name: "Куртка утепленная",
    price: 5990,
    image: "https://via.placeholder.com/300x400?text=Куртка+Зима",
    category: "tops",
    gender: "all",
    tags: ["зима", "куртка", "тепло"]
  },
  {
    id: 4,
    name: "Футболка с принтом",
    price: 990,
    image: "https://via.placeholder.com/300x400?text=Футболка+Принт",
    category: "tops",
    gender: "kids",
    tags: ["дети", "лето", "принт"]
  },
  {
    id: 5,
    name: "Сапоги кожаные",
    price: 4500,
    image: "https://via.placeholder.com/300x400?text=Сапоги+Кожа",
    category: "shoes",
    gender: "women",
    tags: ["осень", "кожа", "стильно"]
  },
  {
    id: 6,
    name: "Шапка вязаная",
    price: 890,
    image: "https://via.placeholder.com/300x400?text=Шапка+Зима",
    category: "accessories",
    gender: "all",
    tags: ["зима", "шапка", "уют"]
  }
];
// ========= ПОЛЬЗОВАТЕЛЬ И ТЕМА =========
let user = JSON.parse(localStorage.getItem('user')) || {
  loggedIn: false,
  name: '',
  phone: '',
  email: '',
  orders: []
};

let isDarkTheme = localStorage.getItem('darkTheme') === 'true';
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let currentGenderFilter = 'all';
let currentCategoryFilter = 'all';
let currentPage = 'home';

const appRoot = document.getElementById('app-root');
const productsContainer = document.createElement('div');
productsContainer.id = 'products-container';

// ========== НАВИГАЦИЯ ==========
function navigateTo(page) {
  currentPage = page;
  renderPage();
}

function renderPage() {
  switch (currentPage) {
    case 'home':
      renderHomePage();
      break;
    case 'cart':
      renderCartPage();
      break;
    case 'wishlist':
      renderWishlistPage();
      break;
    case 'checkout':
      renderCheckoutPage();
      break;
    case 'profile': // 👈 ДОБАВЛЕНО
      renderProfilePage();
      break;
    default:
      renderHomePage();
  }
}
// ========== ГЛАВНАЯ СТРАНИЦА ==========
function renderHomePage() {
  appRoot.innerHTML = '';
  appRoot.appendChild(createSidebar());

  const content = document.createElement('div');
  content.className = 'products-grid';
  content.id = 'products-container';
  appRoot.appendChild(content);

  renderProducts();
}

function createSidebar() {
  const sidebar = document.createElement('div');
  sidebar.className = 'sidebar';
  sidebar.innerHTML = `
    <h3>Каталог</h3>
    <ul>
      <li><a href="#" onclick="filterByCategory('new')">Новинки</a></li>
      <li><a href="#" onclick="filterByCategory('sale')">Распродажа</a></li>
      <li><a href="#" onclick="filterByCategory('tops')">Верхняя одежда</a></li>
      <li><a href="#" onclick="filterByCategory('pants')">Брюки и джинсы</a></li>
      <li><a href="#" onclick="filterByCategory('dresses')">Платья</a></li>
      <li><a href="#" onclick="filterByCategory('shoes')">Обувь</a></li>
      <li><a href="#" onclick="filterByCategory('accessories')">Аксессуары</a></li>
    </ul>
  `;
  return sidebar;
}

function renderProducts(filteredProducts = products) {
  const container = document.getElementById('products-container');
  if (!container) return;

  container.innerHTML = filteredProducts.map(product => `
    <div class="product-card" data-gender="${product.gender}" data-category="${product.category}" data-tags="${product.tags.join(' ')}">
      <img src="${product.image}" alt="${product.name}" class="product-img">
      <div class="product-info">
        <div class="product-title">${product.name}</div>
        <div class="product-price">${product.price} ₽</div>
        <button class="btn-add" onclick="addToCart(${product.id})">В корзину</button>
        <button class="btn-secondary" onclick="toggleWishlist(${product.id})">
          ${wishlist.some(w => w.id === product.id) ? '💖 В избранном' : '🤍 В избранное'}
        </button>
      </div>
    </div>
  `).join('');
}

// ========== СТРАНИЦА КОРЗИНЫ ==========
function renderCartPage() {
  appRoot.innerHTML = '<h2 style="margin: 30px 0 20px; color: #333; padding-left: 270px;">🛒 Ваша корзина</h2>';

  if (cart.length === 0) {
    appRoot.innerHTML += `
      <div style="text-align: center; padding: 60px 20px; color: #666; font-size: 18px;">
        Корзина пуста 😢<br><br>
        <button onclick="navigateTo('home')" style="background: #d4af37; color: white; padding: 12px 30px; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
          Вернуться к покупкам
        </button>
      </div>
    `;
    updateCartCount();
    return;
  }

  let total = 0;
  let cartHtml = '';

  cart.forEach(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;

    cartHtml += `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <div class="product-price">${item.price} ₽</div>
          <div class="quantity-controls">
            <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">−</button>
            <span>${item.quantity}</span>
            <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
          </div>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${item.id})">Удалить</button>
      </div>
    `;
  });

  appRoot.innerHTML += `
    <div style="padding-left: 270px; max-width: 1200px;">
      ${cartHtml}
      <div class="total-section">Итого: ${total} ₽</div>
      <button class="checkout-btn" onclick="navigateTo('checkout')">Оформить заказ</button>
    </div>
  `;

  updateCartCount();
}

// ========== СТРАНИЦА ИЗБРАННОГО ==========
function renderWishlistPage() {
  appRoot.innerHTML = '<h2 style="margin: 30px 0 20px; color: #333; padding-left: 270px;">💖 Избранное</h2>';

  if (wishlist.length === 0) {
    appRoot.innerHTML += `
      <div style="text-align: center; padding: 60px 20px; color: #666; font-size: 18px;">
        Нет товаров в избранном 😢<br><br>
        <button onclick="navigateTo('home')" style="background: #d4af37; color: white; padding: 12px 30px; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
          Вернуться к покупкам
        </button>
      </div>
    `;
    return;
  }

  let wishlistHtml = wishlist.map(item => `
    <div class="wishlist-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="wishlist-item-info">
        <h3>${item.name}</h3>
        <div class="product-price">${item.price} ₽</div>
        <button class="btn-add" onclick="addToCart(${item.id})">В корзину</button>
      </div>
      <button class="remove-btn" onclick="removeFromWishlist(${item.id})">Удалить</button>
    </div>
  `).join('');

  appRoot.innerHTML += `<div style="padding-left: 270px; max-width: 1200px;">${wishlistHtml}</div>`;
}

// ========== СТРАНИЦА ОФОРМЛЕНИЯ ЗАКАЗА ==========
function renderCheckoutPage() {
  appRoot.innerHTML = `
    <div class="checkout-form">
      <h2>Оформление заказа</h2>
      <form id="order-form">
        <div class="form-group">
          <label>Имя</label>
          <input type="text" required placeholder="Введите ваше имя">
        </div>
        <div class="form-group">
          <label>Телефон</label>
          <input type="tel" required placeholder="+7 (___) ___-__-__">
        </div>
        <div class="form-group">
          <label>Адрес доставки</label>
          <input type="text" required placeholder="Город, улица, дом, квартира">
        </div>
        <div class="form-group">
          <label>Способ оплаты</label>
          <select required>
            <option value="">Выберите способ оплаты</option>
            <option value="card">Банковской картой онлайн</option>
            <option value="cash">Наличными при получении</option>
          </select>
        </div>
        <button type="submit" class="submit-order-btn">Подтвердить заказ</button>
      </form>
    </div>
  `;

  document.getElementById('order-form').addEventListener('submit', function(e) {
    e.preventDefault();
    // Генерируем заказ
const newOrder = {
  date: new Date().toLocaleDateString('ru-RU'),
  total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
  status: 'В обработке',
  items: [...cart]
};

// Сохраняем в профиле пользователя
user.orders = user.orders || [];
user.orders.push(newOrder);
localStorage.setItem('user', JSON.stringify(user));

// Очищаем корзину
cart = [];
localStorage.setItem('cart', JSON.stringify(cart));

alert('🎉 Заказ успешно оформлен! В ближайшее время с вами свяжется менеджер.');
navigateTo('profile'); // Перенаправляем в ЛК
  });
}

// ========== ФУНКЦИИ КОРЗИНЫ И ИЗБРАННОГО ==========
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();

  if (currentPage !== 'cart') {
    alert(`✅ ${product.name} добавлен в корзину!`);
  } else {
    renderCartPage();
  }
}

function toggleWishlist(productId) {
  const product = products.find(p => p.id === productId);
  const index = wishlist.findIndex(item => item.id === productId);

  if (index > -1) {
    wishlist.splice(index, 1);
  } else {
    wishlist.push(product);
  }

  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  updateWishlistCount();

  if (currentPage === 'wishlist') {
    renderWishlistPage();
  } else if (currentPage === 'home') {
    renderProducts();
  }
}

function updateQuantity(productId, delta) {
  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCartPage();
  }
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  localStorage.setItem('cart', JSON.stringify(cart));
  renderCartPage();
}

function removeFromWishlist(productId) {
  wishlist = wishlist.filter(item => item.id !== productId);
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  renderWishlistPage();
}

function updateCartCount() {
  document.getElementById('cart-count').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function updateWishlistCount() {
  document.getElementById('wishlist-count').textContent = wishlist.length;
}

// ========== ФИЛЬТРЫ ==========
function filterByGender(gender) {
  currentGenderFilter = gender;
  updateActiveButtons('.gender-btn', gender);
  applyFilters();
}

function filterByCategory(category) {
  currentCategoryFilter = category;
  if (currentPage === 'home') applyFilters();
}

function filterProducts() {
  if (currentPage === 'home') applyFilters();
}

function applyFilters() {
  const searchQuery = document.getElementById('search-input')?.value.toLowerCase() || '';
  let filtered = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery) ||
                          product.tags.some(tag => tag.includes(searchQuery));
    const matchesGender = currentGenderFilter === 'all' || product.gender === currentGenderFilter || product.gender === 'all';
    const matchesCategory = currentCategoryFilter === 'all' || product.category === currentCategoryFilter;

    return matchesSearch && matchesGender && matchesCategory;
  });
  function renderProducts(filteredProducts = products) {
  const container = document.getElementById('products-container');
  if (!container) return;

  container.innerHTML = filteredProducts.map(product => {
    // Генерируем селектор размеров, если они есть
    let sizesHtml = '';
    if (product.sizes && product.sizes.length > 0) {
      sizesHtml = `
        <div class="product-sizes">
          <label>Размер: </label>
          <select class="size-select" id="size-${product.id}" required>
            <option value="">Выберите размер</option>
            ${product.sizes.map(size => `<option value="${size}">${size}</option>`).join('')}
          </select>
        </div>
      `;
    }

    return `
      <div class="product-card" data-gender="${product.gender}" data-category="${product.category}" data-tags="${product.tags.join(' ')}">
        <img src="${product.image}" alt="${product.name}" class="product-img">
        <div class="product-info">
          <div class="product-title">${product.name}</div>
          <div class="product-price">${product.price} ₽</div>
          ${sizesHtml}
          <button class="btn-add" onclick="addToCart(${product.id})">В корзину</button>
          <button class="btn-secondary" onclick="toggleWishlist(${product.id})">
            ${wishlist.some(w => w.id === product.id) ? '💖 В избранном' : '🤍 В избранное'}
          </button>
        </div>
      </div>
    `;
  }).join('');
}
}

function updateActiveButtons(selector, value) {
  document.querySelectorAll(selector).forEach(btn => btn.classList.remove('active'));
  const targetBtn = [...document.querySelectorAll(selector)].find(btn => btn.getAttribute('onclick')?.includes(value));
  if (targetBtn) targetBtn.classList.add('active');
}

// ========== ИНИЦИАЛИЗАЦИЯ ==========
renderPage();
updateCartCount();
updateWishlistCount();
// ========== ТЁМНАЯ ТЕМА ==========
function toggleTheme() {
  isDarkTheme = !isDarkTheme;
  localStorage.setItem('darkTheme', isDarkTheme);
  document.body.classList.toggle('dark-theme', isDarkTheme);
  document.getElementById('theme-toggle').textContent = isDarkTheme ? '☀️' : '🌙';
}

// Применить тему при загрузке
if (isDarkTheme) {
  document.body.classList.add('dark-theme');
  document.getElementById('theme-toggle')?.setAttribute('textContent', '☀️');
}

// ========== ЛИЧНЫЙ КАБИНЕТ ==========
function renderProfilePage() {
  if (!user.loggedIn) {
    // Показать форму входа/регистрации
    appRoot.innerHTML = `
      <div class="profile-section">
        <h2>🔐 Войти или зарегистрироваться</h2>
        <form id="auth-form" style="max-width: 500px; margin: 0 auto;">
          <div class="profile-item">
            <label>Ваше имя</label>
            <input type="text" id="user-name" required placeholder="Иван Иванов">
          </div>
          <div class="profile-item">
            <label>Телефон</label>
            <input type="tel" id="user-phone" required placeholder="+7 (___) ___-__-__">
          </div>
          <div class="profile-item">
            <label>Email (необязательно)</label>
            <input type="email" id="user-email" placeholder="example@mail.ru">
          </div>
          <button type="submit" class="btn-add" style="width: 100%; margin-top: 20px;">Войти</button>
        </form>
      </div>
    `;

    document.getElementById('auth-form').addEventListener('submit', function(e) {
      e.preventDefault();
      user = {
        loggedIn: true,
        name: document.getElementById('user-name').value,
        phone: document.getElementById('user-phone').value,
        email: document.getElementById('user-email').value || '',
        orders: user.orders || []
      };
      localStorage.setItem('user', JSON.stringify(user));
      renderProfilePage();
    });

    return;
  }

  // Показать профиль
  appRoot.innerHTML = `
    <div class="profile-section">
      <h2>👤 Личный кабинет</h2>

      <div class="profile-grid">
        <div>
          <div class="profile-item">
            <label>Имя</label>
            <span>${user.name}</span>
          </div>
          <div class="profile-item">
            <label>Телефон</label>
            <span>${user.phone}</span>
          </div>
          ${user.email ? `
          <div class="profile-item">
            <label>Email</label>
            <span>${user.email}</span>
          </div>` : ''}
        </div>

        <div>
          <button class="btn-outline" onclick="editProfile()">✏️ Редактировать профиль</button>
        </div>
      </div>

      <div class="orders-list">
        <h3>📦 Мои заказы (${user.orders.length})</h3>
        ${user.orders.length === 0 ? `
          <p>У вас пока нет заказов.</p>
        ` : user.orders.map((order, index) => `
          <div class="order-card">
            <div class="order-info">
              <p><strong>Заказ #${index + 1}</strong></p>
              <p>Дата: ${order.date}</p>
              <p>Сумма: ${order.total} ₽</p>
              <p>Статус: ${order.status}</p>
            </div>
            <div>
              <button class="btn-outline" onclick="viewOrderDetails(${index})">Детали</button>
            </div>
          </div>
        `).join('')}
      </div>

      <button class="logout-btn" onclick="logout()">🚪 Выйти</button>
    </div>
  `;
}

function editProfile() {
  appRoot.innerHTML = `
    <div class="profile-section">
      <h2>✏️ Редактировать профиль</h2>
      <form id="edit-form" style="max-width: 500px; margin: 0 auto;">
        <div class="profile-item">
          <label>Имя</label>
          <input type="text" id="edit-name" value="${user.name}" required>
        </div>
        <div class="profile-item">
          <label>Телефон</label>
          <input type="tel" id="edit-phone" value="${user.phone}" required>
        </div>
        <div class="profile-item">
          <label>Email</label>
          <input type="email" id="edit-email" value="${user.email || ''}">
        </div>
        <button type="submit" class="btn-add" style="width: 100%; margin-top: 20px;">Сохранить</button>
        <button type="button" class="btn-secondary" style="width: 100%; margin-top: 10px;" onclick="navigateTo('profile')">Отмена</button>
      </form>
    </div>
  `;

  document.getElementById('edit-form').addEventListener('submit', function(e) {
    e.preventDefault();
    user.name = document.getElementById('edit-name').value;
    user.phone = document.getElementById('edit-phone').value;
    user.email = document.getElementById('edit-email').value;
    localStorage.setItem('user', JSON.stringify(user));
    renderProfilePage();
  });
}

function logout() {
  user = { loggedIn: false, name: '', phone: '', email: '', orders: [] };
  localStorage.setItem('user', JSON.stringify(user));
  renderProfilePage();
}

function viewOrderDetails(index) {
  const order = user.orders[index];
  alert(`Детали заказа #${index + 1}:\n\nДата: ${order.date}\nСумма: ${order.total} ₽\nСтатус: ${order.status}\nТоваров: ${order.items.length}`);
}
