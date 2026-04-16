/* ============================================
   AADISHAKTI AGRO CHEMICAL & FERTILIZERS
   script.js - Full Website Functionality
   ============================================ */

// ─── Storage Helpers ────────────────────────
const DB = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch(e) { return null; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
  remove(k) { localStorage.removeItem(k); }
};

// ─── Default Data ────────────────────────────
function initDefaults() {
  if (!DB.get('aadi_init')) {
    DB.set('aadi_users', []);
    DB.set('aadi_orders', []);
    DB.set('aadi_gallery', []);
    DB.set('aadi_cart', {});
    DB.set('aadi_settings', {
      adminUser: 'admin',
      adminPass: 'admin123',
      upiId: 'aadishaktifertilizer@upi',
      upiScanner: '',
      contactPhone: '9561199494',
      contactEmail: 'aadishaktiagro2022@gmail.com',
      whatsapp: '919561199494'
    });
    DB.set('aadi_products', [
      { id: 'p1', name: 'PARAS N:P:K 17:44:00', npk: '17:44:00', category: 'Water Soluble', price: 340, stock: 100, description: 'Best for fruit setting and root development. Enhances phosphorus nutrition in plant growth stages.', image: '' },
      { id: 'p2', name: 'PARAS Calcium Nitrate', npk: 'N-15.5, CA-18.8', category: 'Water Soluble', price: 220, stock: 100, description: 'Strengthens cell walls, prevents tip burn and blossom end rot. Ideal for vegetables and fruits.', image: '' },
      { id: 'p3', name: 'PARAS N:P:K 00:52:34', npk: '00:52:34', category: 'Water Soluble', price: 300, stock: 100, description: 'High phosphorus and potassium formula for flowering and fruiting stage of crops.', image: '' },
      { id: 'p4', name: 'PARAS N:P:K 00:00:50', npk: '00:00:50', category: 'Water Soluble', price: 260, stock: 100, description: 'Pure potassium source for fruit ripening, quality improvement and disease resistance.', image: '' },
      { id: 'p5', name: 'PARAS N:P:K 19:19:19', npk: '19:19:19', category: 'Water Soluble', price: 270, stock: 100, description: 'Balanced NPK for all growth stages. Promotes overall plant health and vegetative growth.', image: '' },
      { id: 'p6', name: 'PARAS N:P:K 13:00:45', npk: '13:00:45', category: 'Water Soluble', price: 290, stock: 100, description: 'High potassium formula for fruit enlargement, color development and post-harvest quality.', image: '' },
      { id: 'p7', name: 'PARAS N:P:K 13:40:13', npk: '13:40:13', category: 'Water Soluble', price: 300, stock: 100, description: 'Boosts photosynthesis and root growth. Ideal during vegetative to reproductive transition.', image: '' },
      { id: 'p8', name: 'PARAS N:P:K 12:61:00', npk: '12:61:00', category: 'Water Soluble', price: 310, stock: 100, description: 'Highest phosphorus grade for root growth initiation and early flowering promotion.', image: '' }
    ]);
    DB.set('aadi_init', true);
  }
}

// ─── State ───────────────────────────────────
let currentUser = null;
let isAdmin = false;
let currentAdminSection = 'dashboard';

// ─── Init ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initDefaults();
  loadSession();
  renderNavbar();
  renderProducts();
  renderGallery();
  initScroll();
  updateCartBadge();
  renderAdminNav();

  // Smooth scroll nav links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 70;
        const y = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: y, behavior: 'smooth' });
        document.getElementById('navLinks')?.classList.remove('open');
      }
    });
  });

  // Active nav on scroll
  window.addEventListener('scroll', () => {
    const sections = ['home','about','products','nutrients','gallery','vision','team','contact'];
    let current = '';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    document.querySelectorAll('#navLinks a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#'+current);
    });
  });

  // Hamburger
  document.getElementById('hamburger')?.addEventListener('click', () => {
    document.getElementById('navLinks')?.classList.toggle('open');
  });
});

// ─── Session ─────────────────────────────────
function loadSession() {
  const sess = DB.get('aadi_session');
  if (sess) {
    if (sess.type === 'admin') {
      isAdmin = true;
      currentUser = null;
    } else {
      const users = DB.get('aadi_users') || [];
      currentUser = users.find(u => u.mobile === sess.mobile) || null;
    }
  }
}
function saveSession(type, mobile) {
  DB.set('aadi_session', { type, mobile });
}
function clearSession() {
  DB.remove('aadi_session');
  currentUser = null;
  isAdmin = false;
}

// ─── Navbar Render ────────────────────────────
function renderNavbar() {
  const actionsEl = document.getElementById('navActions');
  if (!actionsEl) return;
  if (isAdmin) {
    actionsEl.innerHTML = `
      <span class="user-label"><i class="fas fa-shield-alt"></i> Admin</span>
      <button class="btn-login-nav" onclick="openAdmin()"><i class="fas fa-tachometer-alt"></i> Dashboard</button>
      <button class="btn-logout-nav" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</button>`;
  } else if (currentUser) {
    actionsEl.innerHTML = `
      <button class="btn-cart" onclick="openCart()">
        <i class="fas fa-shopping-cart"></i> Cart
        <span class="cart-badge" id="cartBadge">0</span>
      </button>
      <span class="user-label"><i class="fas fa-user-circle"></i> ${currentUser.fullName.split(' ')[0]}</span>
      <button class="btn-logout-nav" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Logout</button>`;
    updateCartBadge();
  } else {
    actionsEl.innerHTML = `
      <button class="btn-cart" onclick="requireLogin()">
        <i class="fas fa-shopping-cart"></i> Cart
        <span class="cart-badge" id="cartBadge">0</span>
      </button>
      <button class="btn-login-nav" onclick="openAuth()"><i class="fas fa-user"></i> Login / Register</button>`;
  }
}

function logout() {
  clearSession();
  if (isAdmin) closeAdmin();
  isAdmin = false;
  renderNavbar();
  showNotif('Logged out successfully', 'info');
}

// ─── Notifications ────────────────────────────
function showNotif(msg, type = 'success') {
  const n = document.createElement('div');
  n.className = `notif ${type}`;
  n.innerHTML = `<i class="fas fa-${type==='success'?'check-circle':type==='error'?'times-circle':'info-circle'}"></i> ${msg}`;
  document.body.appendChild(n);
  setTimeout(() => n.remove(), 3500);
}

// ─── Auth Modal ───────────────────────────────
function openAuth(tab = 'login') {
  const modal = document.getElementById('authModal');
  modal.classList.add('active');
  switchAuthTab(tab);
}
function closeAuth() {
  document.getElementById('authModal').classList.remove('active');
}
function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.querySelectorAll('.auth-form').forEach(f => f.classList.toggle('active', f.id === `form-${tab}`));
}
function requireLogin() {
  showNotif('Please login to access cart & orders', 'info');
  openAuth('login');
}

// ─── Register ─────────────────────────────────
function doRegister(e) {
  e.preventDefault();
  const f = e.target;
  const fullName = f.regName.value.trim();
  const mobile = f.regMobile.value.trim();
  const dob = f.regDob.value;
  const address = f.regAddress.value.trim();
  const district = f.regDistrict.value.trim();
  const taluka = f.regTaluka.value.trim();
  const village = f.regVillage.value.trim();
  const pincode = f.regPincode.value.trim();
  const password = f.regPassword.value;
  const confirm = f.regConfirm.value;

  if (!fullName || !mobile || !password) return showNotif('Please fill required fields', 'error');
  if (password !== confirm) return showNotif('Passwords do not match', 'error');
  if (mobile.length < 10) return showNotif('Invalid mobile number', 'error');

  const users = DB.get('aadi_users') || [];
  if (users.find(u => u.mobile === mobile)) return showNotif('Mobile already registered', 'error');

  const user = { id: 'u' + Date.now(), fullName, mobile, dob, address, district, taluka, village, pincode, password, joinDate: new Date().toISOString() };
  users.push(user);
  DB.set('aadi_users', users);

  currentUser = user;
  saveSession('user', mobile);
  closeAuth();
  renderNavbar();
  showNotif(`Welcome, ${fullName}! Registration successful`, 'success');
  f.reset();
}

// ─── Login ─────────────────────────────────────
function doLogin(e) {
  e.preventDefault();
  const mobile = e.target.loginMobile.value.trim();
  const password = e.target.loginPassword.value;
  const settings = DB.get('aadi_settings');

  // Admin check
  if (mobile === settings.adminUser && password === settings.adminPass) {
    isAdmin = true; currentUser = null;
    saveSession('admin', mobile);
    closeAuth();
    renderNavbar();
    openAdmin();
    showNotif('Welcome, Admin!', 'success');
    return;
  }

  const users = DB.get('aadi_users') || [];
  const user = users.find(u => u.mobile === mobile && u.password === password);
  if (!user) return showNotif('Invalid credentials', 'error');

  currentUser = user;
  saveSession('user', mobile);
  closeAuth();
  renderNavbar();
  showNotif(`Welcome back, ${user.fullName.split(' ')[0]}!`, 'success');
  e.target.reset();
}

// ─── Products ─────────────────────────────────
function renderProducts(filter = '') {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  const products = DB.get('aadi_products') || [];
  const filtered = filter ? products.filter(p =>
    p.name.toLowerCase().includes(filter.toLowerCase()) ||
    p.category.toLowerCase().includes(filter.toLowerCase()) ||
    p.npk.toLowerCase().includes(filter.toLowerCase())
  ) : products;

  if (!filtered.length) {
    grid.innerHTML = `<div class="no-products"><i class="fas fa-box-open"></i><p>No products found</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <div class="product-card reveal">
      <div class="product-img-wrap">
        ${p.image
          ? `<img src="${p.image}" alt="${p.name}">`
          : `<div class="product-placeholder"><i class="fas fa-leaf"></i><span>${p.npk}</span></div>`}
        <span class="product-badge">${p.category}</span>
      </div>
      <div class="product-body">
        <h3>${p.name}</h3>
        <span class="product-npk">NPK: ${p.npk}</span>
        <p class="product-desc">${p.description}</p>
        <div class="product-footer">
          <div class="product-price">₹${p.price} <span class="unit">/kg</span></div>
          <button class="btn-add-cart" onclick="addToCart('${p.id}')">
            <i class="fas fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>
  `).join('');
  initReveal();
}

function searchProducts() {
  const q = document.getElementById('productSearch')?.value || '';
  renderProducts(q);
}

// ─── Cart ──────────────────────────────────────
function addToCart(productId) {
  if (!currentUser) { requireLogin(); return; }
  const cart = DB.get('aadi_cart') || {};
  if (!cart[currentUser.id]) cart[currentUser.id] = {};
  cart[currentUser.id][productId] = (cart[currentUser.id][productId] || 0) + 1;
  DB.set('aadi_cart', cart);
  updateCartBadge();
  showNotif('Added to cart!', 'success');
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge || !currentUser) return;
  const cart = DB.get('aadi_cart') || {};
  const userCart = cart[currentUser.id] || {};
  const count = Object.values(userCart).reduce((a, b) => a + b, 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

function openCart() {
  if (!currentUser) { requireLogin(); return; }
  renderCart();
  document.getElementById('cartModal').classList.add('active');
}
function closeCart() {
  document.getElementById('cartModal').classList.remove('active');
}

function renderCart() {
  const body = document.getElementById('cartBody');
  const products = DB.get('aadi_products') || [];
  const cart = DB.get('aadi_cart') || {};
  const userCart = cart[currentUser?.id] || {};
  const items = Object.entries(userCart).filter(([,q]) => q > 0);

  if (!items.length) {
    body.innerHTML = `<div class="cart-empty"><i class="fas fa-shopping-cart"></i><p>Your cart is empty</p><button class="btn-primary" onclick="closeCart()" style="margin-top:1rem">Browse Products</button></div>`;
    document.getElementById('cartFooter').innerHTML = '';
    return;
  }

  let total = 0;
  const itemsHtml = items.map(([pid, qty]) => {
    const p = products.find(x => x.id === pid);
    if (!p) return '';
    const subtotal = p.price * qty;
    total += subtotal;
    return `
      <div class="cart-item">
        <div class="cart-item-img">
          ${p.image ? `<img src="${p.image}" alt="${p.name}">` : `<i class="fas fa-leaf"></i>`}
        </div>
        <div class="cart-item-info">
          <h4>${p.name}</h4>
          <div class="price">₹${p.price}/kg × ${qty} = ₹${subtotal}</div>
          <div class="cart-qty">
            <button class="qty-btn" onclick="changeQty('${pid}',-1)">−</button>
            <span class="qty-num">${qty}</span>
            <button class="qty-btn" onclick="changeQty('${pid}',1)">+</button>
          </div>
        </div>
        <button class="btn-remove-cart" onclick="removeFromCart('${pid}')" title="Remove"><i class="fas fa-trash"></i></button>
      </div>`;
  }).join('');

  body.innerHTML = `
    <div class="cart-items">${itemsHtml}</div>
    <div class="cart-total"><span>Total Amount</span><span class="amount">₹${total}</span></div>`;

  document.getElementById('cartFooter').innerHTML = `
    <button class="btn-secondary" onclick="closeCart()">Continue Shopping</button>
    <button class="btn-primary" onclick="openCheckout()"><i class="fas fa-credit-card"></i> Checkout</button>`;
}

function changeQty(pid, delta) {
  const cart = DB.get('aadi_cart') || {};
  if (!cart[currentUser.id]) return;
  const cur = (cart[currentUser.id][pid] || 0) + delta;
  if (cur <= 0) { delete cart[currentUser.id][pid]; }
  else { cart[currentUser.id][pid] = cur; }
  DB.set('aadi_cart', cart);
  updateCartBadge();
  renderCart();
}
function removeFromCart(pid) {
  const cart = DB.get('aadi_cart') || {};
  if (cart[currentUser.id]) delete cart[currentUser.id][pid];
  DB.set('aadi_cart', cart);
  updateCartBadge();
  renderCart();
}

// ─── Checkout ──────────────────────────────────
function openCheckout() {
  closeCart();
  renderCheckout();
  document.getElementById('checkoutModal').classList.add('active');
}
function closeCheckout() {
  document.getElementById('checkoutModal').classList.remove('active');
}

function renderCheckout() {
  const products = DB.get('aadi_products') || [];
  const cart = DB.get('aadi_cart') || {};
  const userCart = cart[currentUser?.id] || {};
  const items = Object.entries(userCart).filter(([,q]) => q > 0);
  const settings = DB.get('aadi_settings');

  let total = 0;
  const rows = items.map(([pid, qty]) => {
    const p = products.find(x => x.id === pid);
    if (!p) return '';
    const sub = p.price * qty;
    total += sub;
    return `<div class="order-item-row"><span>${p.name} × ${qty}</span><span>₹${sub}</span></div>`;
  }).join('');

  document.getElementById('checkoutSummary').innerHTML = `
    <div class="order-summary">
      <h4><i class="fas fa-receipt"></i> Order Summary</h4>
      ${rows}
      <div class="order-grand-total"><span>Total</span><span class="amount">₹${total}</span></div>
    </div>
    <div class="delivery-details">
      <div class="form-group">
        <label>Delivery Address</label>
        <textarea id="deliveryAddress" rows="2" placeholder="Enter delivery address">${currentUser?.address || ''}, ${currentUser?.village || ''}, ${currentUser?.district || ''} - ${currentUser?.pincode || ''}</textarea>
      </div>
    </div>
    <div class="payment-options">
      <h4 style="margin-bottom:0.5rem;color:var(--primary-dark);font-weight:700">Payment Method</h4>
      <div class="payment-option selected" onclick="selectPayment('upi',this)">
        <input type="radio" name="payment" id="payUpi" checked>
        <label for="payUpi"><i class="fas fa-mobile-alt" style="color:var(--primary)"></i> UPI Payment</label>
      </div>
      <div id="upiDetail" class="payment-detail show">
        <p style="font-size:0.85rem;color:var(--text-light);margin-bottom:8px">Send payment to:</p>
        <span class="upi-id">${settings.upiId}</span>
        ${settings.upiScanner ? `<div class="upi-qr"><img src="${settings.upiScanner}" alt="UPI QR"></div>` : ''}
        <p style="font-size:0.8rem;color:var(--text-light);margin-top:8px">After payment, your order will be confirmed.</p>
      </div>
      <div class="payment-option" onclick="selectPayment('scanner',this)">
        <input type="radio" name="payment" id="payScan">
        <label for="payScan"><i class="fas fa-qrcode" style="color:var(--secondary)"></i> Scan QR Code</label>
      </div>
      <div id="scanDetail" class="payment-detail">
        ${settings.upiScanner ? `<img src="${settings.upiScanner}" style="width:150px;border-radius:8px">` : '<p style="font-size:0.85rem;color:var(--text-light)">QR code not configured. Contact admin.</p>'}
      </div>
      <div class="payment-option" onclick="selectPayment('cod',this)">
        <input type="radio" name="payment" id="payCod">
        <label for="payCod"><i class="fas fa-money-bill-wave" style="color:var(--accent)"></i> Cash on Delivery</label>
      </div>
      <div id="codDetail" class="payment-detail">
        <p style="font-size:0.85rem;color:var(--text-light)">Pay in cash when your order is delivered.</p>
      </div>
    </div>`;

  document.getElementById('checkoutTotal').textContent = `₹${total}`;
}

function selectPayment(method, el) {
  document.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
  el.classList.add('selected');
  el.querySelector('input[type=radio]').checked = true;
  ['upiDetail','scanDetail','codDetail'].forEach(id => document.getElementById(id)?.classList.remove('show'));
  const map = { upi:'upiDetail', scanner:'scanDetail', cod:'codDetail' };
  document.getElementById(map[method])?.classList.add('show');
}

function placeOrder() {
  if (!currentUser) return;
  const products = DB.get('aadi_products') || [];
  const cart = DB.get('aadi_cart') || {};
  const userCart = cart[currentUser.id] || {};
  const items = Object.entries(userCart).filter(([,q]) => q > 0);
  if (!items.length) return showNotif('Cart is empty', 'error');

  const address = document.getElementById('deliveryAddress')?.value.trim();
  if (!address) return showNotif('Please enter delivery address', 'error');

  const payMethod = document.querySelector('input[name="payment"]:checked')?.id || 'payUpi';
  const payLabel = { payUpi: 'UPI', payScan: 'QR Scan', payCod: 'Cash on Delivery' };

  let total = 0;
  const orderItems = items.map(([pid, qty]) => {
    const p = products.find(x => x.id === pid);
    total += p.price * qty;
    return { productId: pid, productName: p.name, qty, price: p.price };
  });

  const order = {
    id: 'ORD' + Date.now(),
    userId: currentUser.id,
    userName: currentUser.fullName,
    userMobile: currentUser.mobile,
    items: orderItems, total, address,
    payment: payLabel[payMethod],
    status: 'pending',
    date: new Date().toISOString()
  };

  const orders = DB.get('aadi_orders') || [];
  orders.push(order);
  DB.set('aadi_orders', orders);

  // Clear cart
  cart[currentUser.id] = {};
  DB.set('aadi_cart', cart);
  updateCartBadge();
  closeCheckout();
  showNotif(`Order placed! ID: ${order.id}`, 'success');
  renderNavbar();
}

// ─── Gallery ───────────────────────────────────
function renderGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  const gallery = DB.get('aadi_gallery') || [];

  if (!gallery.length) {
    grid.innerHTML = `<div class="gallery-empty"><i class="fas fa-images"></i><p>Gallery coming soon</p></div>`;
    return;
  }

  grid.innerHTML = gallery.map(item => `
    <div class="gallery-item reveal" onclick="openLightbox('${item.id}')">
      <div class="gallery-img-wrap">
        <img src="${item.image}" alt="${item.caption}">
      </div>
      <div class="gallery-caption">${item.caption}</div>
    </div>
  `).join('');
  initReveal();
}

function openLightbox(id) {
  const gallery = DB.get('aadi_gallery') || [];
  const item = gallery.find(g => g.id === id);
  if (!item) return;
  const el = document.createElement('div');
  el.className = 'modal-overlay active';
  el.style.zIndex = '5000';
  el.innerHTML = `
    <div style="position:relative;max-width:90vw;max-height:90vh">
      <img src="${item.image}" style="max-width:100%;max-height:85vh;border-radius:12px;display:block">
      <p style="color:white;text-align:center;margin-top:10px;font-size:0.95rem">${item.caption}</p>
      <button onclick="this.closest('.modal-overlay').remove()" style="position:absolute;top:-15px;right:-15px;background:#e53935;color:white;border:none;width:34px;height:34px;border-radius:50%;font-size:1.1rem;cursor:pointer">✕</button>
    </div>`;
  el.addEventListener('click', e => { if (e.target === el) el.remove(); });
  document.body.appendChild(el);
}

// ─── Scroll Reveal ─────────────────────────────
function initReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}
function initScroll() { initReveal(); }

// ─── Admin ─────────────────────────────────────
function openAdmin() {
  document.getElementById('adminPanel').classList.add('active');
  document.body.style.overflow = 'hidden';
  switchAdminSection('dashboard');
  refreshAdminData();
}
function closeAdmin() {
  document.getElementById('adminPanel').classList.remove('active');
  document.body.style.overflow = '';
}

function renderAdminNav() {
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      switchAdminSection(item.dataset.section);
    });
  });
}

function switchAdminSection(section) {
  currentAdminSection = section;
  document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.toggle('active', i.dataset.section === section));
  document.querySelectorAll('.admin-section').forEach(s => s.classList.toggle('active', s.id === 'admin-' + section));
  document.getElementById('adminTitle').textContent = {
    dashboard: 'Dashboard',
    products: 'Products Management',
    orders: 'Orders Management',
    users: 'Users',
    gallery: 'Gallery Management',
    settings: 'Settings'
  }[section] || section;
  refreshAdminData();
}

function refreshAdminData() {
  if (currentAdminSection === 'dashboard') renderDashboard();
  else if (currentAdminSection === 'products') renderAdminProducts();
  else if (currentAdminSection === 'orders') renderAdminOrders();
  else if (currentAdminSection === 'users') renderAdminUsers();
  else if (currentAdminSection === 'gallery') renderAdminGallery();
  else if (currentAdminSection === 'settings') renderAdminSettings();
}

// Dashboard
function renderDashboard() {
  const products = DB.get('aadi_products') || [];
  const orders = DB.get('aadi_orders') || [];
  const users = DB.get('aadi_users') || [];
  const gallery = DB.get('aadi_gallery') || [];

  const revenue = orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const pending = orders.filter(o => o.status === 'pending').length;

  const el = document.getElementById('admin-dashboard');
  el.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon green"><i class="fas fa-box"></i></div><div class="stat-info"><div class="num">${products.length}</div><div class="lbl">Total Products</div></div></div>
      <div class="stat-card"><div class="stat-icon orange"><i class="fas fa-shopping-bag"></i></div><div class="stat-info"><div class="num">${orders.length}</div><div class="lbl">Total Orders</div></div></div>
      <div class="stat-card"><div class="stat-icon blue"><i class="fas fa-users"></i></div><div class="stat-info"><div class="num">${users.length}</div><div class="lbl">Registered Users</div></div></div>
      <div class="stat-card"><div class="stat-icon red"><i class="fas fa-clock"></i></div><div class="stat-info"><div class="num">${pending}</div><div class="lbl">Pending Orders</div></div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem">
      <div class="admin-table-wrap">
        <div class="table-header"><h3><i class="fas fa-shopping-bag"></i> Recent Orders</h3></div>
        <table class="admin-table">
          <thead><tr><th>Order ID</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>${orders.slice(-5).reverse().map(o => `
            <tr>
              <td style="font-weight:600">${o.id}</td>
              <td>${o.userName}</td>
              <td style="font-weight:700;color:var(--secondary)">₹${o.total}</td>
              <td><span class="status-badge status-${o.status}">${o.status.toUpperCase()}</span></td>
            </tr>`).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--text-light);padding:1.5rem">No orders yet</td></tr>'}
          </tbody>
        </table>
      </div>
      <div class="admin-table-wrap">
        <div class="table-header"><h3><i class="fas fa-users"></i> Recent Users</h3></div>
        <table class="admin-table">
          <thead><tr><th>Name</th><th>Mobile</th><th>Village</th></tr></thead>
          <tbody>${users.slice(-5).reverse().map(u => `
            <tr>
              <td style="font-weight:600">${u.fullName}</td>
              <td>${u.mobile}</td>
              <td>${u.village || '-'}</td>
            </tr>`).join('') || '<tr><td colspan="3" style="text-align:center;color:var(--text-light);padding:1.5rem">No users yet</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>`;
}

// Admin Products
function renderAdminProducts() {
  const products = DB.get('aadi_products') || [];
  const el = document.getElementById('admin-products');
  el.innerHTML = `
    <div class="admin-table-wrap">
      <div class="table-header">
        <h3><i class="fas fa-box"></i> Products (${products.length})</h3>
        <button class="btn-add" onclick="openProductModal()"><i class="fas fa-plus"></i> Add Product</button>
      </div>
      <table class="admin-table">
        <thead><tr><th>Image</th><th>Name</th><th>NPK</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
        <tbody>${products.map(p => `
          <tr>
            <td>${p.image ? `<img class="tbl-img" src="${p.image}" alt="${p.name}">` : `<div class="tbl-img-placeholder"><i class="fas fa-leaf"></i></div>`}</td>
            <td style="font-weight:600">${p.name}</td>
            <td><span style="font-family:monospace;font-size:0.85rem">${p.npk}</span></td>
            <td>${p.category}</td>
            <td style="font-weight:700;color:var(--secondary)">₹${p.price}</td>
            <td>${p.stock}</td>
            <td>
              <div class="action-btns">
                <button class="btn-edit" onclick="openProductModal('${p.id}')"><i class="fas fa-edit"></i></button>
                <button class="btn-del" onclick="deleteProduct('${p.id}')"><i class="fas fa-trash"></i></button>
              </div>
            </td>
          </tr>`).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text-light);padding:1.5rem">No products added yet</td></tr>'}
        </tbody>
      </table>
    </div>`;
}

function openProductModal(id = null) {
  const products = DB.get('aadi_products') || [];
  const p = id ? products.find(x => x.id === id) : null;
  const modal = document.getElementById('productModal');
  document.getElementById('productModalTitle').textContent = p ? 'Edit Product' : 'Add Product';
  document.getElementById('productId').value = p?.id || '';
  document.getElementById('pName').value = p?.name || '';
  document.getElementById('pNpk').value = p?.npk || '';
  document.getElementById('pCategory').value = p?.category || 'Water Soluble';
  document.getElementById('pPrice').value = p?.price || '';
  document.getElementById('pStock').value = p?.stock || '';
  document.getElementById('pDesc').value = p?.description || '';
  const prev = document.getElementById('pImgPreview');
  prev.src = p?.image || '';
  prev.classList.toggle('show', !!p?.image);
  modal.classList.add('active');
}
function closeProductModal() {
  document.getElementById('productModal').classList.remove('active');
}

function saveProduct(e) {
  e.preventDefault();
  const id = document.getElementById('productId').value;
  const products = DB.get('aadi_products') || [];
  const imgFile = document.getElementById('pImgFile').files[0];

  const saveData = (imgData) => {
    const data = {
      id: id || 'p' + Date.now(),
      name: document.getElementById('pName').value.trim(),
      npk: document.getElementById('pNpk').value.trim(),
      category: document.getElementById('pCategory').value,
      price: parseFloat(document.getElementById('pPrice').value),
      stock: parseInt(document.getElementById('pStock').value),
      description: document.getElementById('pDesc').value.trim(),
      image: imgData
    };
    if (!data.name || !data.price) return showNotif('Please fill required fields', 'error');

    if (id) {
      const idx = products.findIndex(x => x.id === id);
      if (!imgData && products[idx].image) data.image = products[idx].image;
      if (idx > -1) products[idx] = data;
    } else {
      products.push(data);
    }
    DB.set('aadi_products', products);
    closeProductModal();
    renderAdminProducts();
    renderProducts();
    showNotif('Product saved!', 'success');
  };

  if (imgFile) {
    const reader = new FileReader();
    reader.onload = (ev) => saveData(ev.target.result);
    reader.readAsDataURL(imgFile);
  } else {
    saveData('');
  }
}

function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;
  const products = DB.get('aadi_products') || [];
  DB.set('aadi_products', products.filter(p => p.id !== id));
  renderAdminProducts();
  renderProducts();
  showNotif('Product deleted', 'info');
}

function previewImage(inputId, previewId) {
  const file = document.getElementById(inputId)?.files[0];
  const prev = document.getElementById(previewId);
  if (!file || !prev) return;
  const reader = new FileReader();
  reader.onload = (e) => { prev.src = e.target.result; prev.classList.add('show'); };
  reader.readAsDataURL(file);
}

// Admin Orders
function renderAdminOrders() {
  const orders = DB.get('aadi_orders') || [];
  const el = document.getElementById('admin-orders');
  el.innerHTML = `
    <div class="admin-table-wrap">
      <div class="table-header"><h3><i class="fas fa-shopping-bag"></i> All Orders (${orders.length})</h3></div>
      <div style="overflow-x:auto">
      <table class="admin-table">
        <thead><tr><th>Order ID</th><th>Customer</th><th>Mobile</th><th>Items</th><th>Total</th><th>Payment</th><th>Date</th><th>Status</th></tr></thead>
        <tbody>${orders.slice().reverse().map(o => `
          <tr>
            <td style="font-weight:700;font-size:0.82rem">${o.id}</td>
            <td style="font-weight:600">${o.userName}</td>
            <td>${o.userMobile}</td>
            <td style="font-size:0.82rem">${o.items.map(i=>`${i.productName}×${i.qty}`).join('<br>')}</td>
            <td style="font-weight:700;color:var(--secondary)">₹${o.total}</td>
            <td style="font-size:0.82rem">${o.payment}</td>
            <td style="font-size:0.8rem">${new Date(o.date).toLocaleDateString('en-IN')}</td>
            <td>
              <select class="select-status" onchange="updateOrderStatus('${o.id}',this.value)">
                <option value="pending" ${o.status==='pending'?'selected':''}>Pending</option>
                <option value="accepted" ${o.status==='accepted'?'selected':''}>Accepted</option>
                <option value="delivered" ${o.status==='delivered'?'selected':''}>Delivered</option>
                <option value="cancelled" ${o.status==='cancelled'?'selected':''}>Cancelled</option>
              </select>
            </td>
          </tr>`).join('') || '<tr><td colspan="8" style="text-align:center;color:var(--text-light);padding:2rem">No orders yet</td></tr>'}
        </tbody>
      </table>
      </div>
    </div>`;
}

function updateOrderStatus(id, status) {
  const orders = DB.get('aadi_orders') || [];
  const o = orders.find(x => x.id === id);
  if (o) o.status = status;
  DB.set('aadi_orders', orders);
  showNotif(`Order ${id} → ${status}`, 'success');
}

// Admin Users
function renderAdminUsers() {
  const users = DB.get('aadi_users') || [];
  const el = document.getElementById('admin-users');
  el.innerHTML = `
    <div class="admin-table-wrap">
      <div class="table-header"><h3><i class="fas fa-users"></i> Registered Users (${users.length})</h3></div>
      <div style="overflow-x:auto">
      <table class="admin-table">
        <thead><tr><th>Name</th><th>Mobile</th><th>DOB</th><th>Address</th><th>District</th><th>Taluka</th><th>Village</th><th>PIN</th><th>Actions</th></tr></thead>
        <tbody>${users.map(u => `
          <tr>
            <td style="font-weight:600">${u.fullName}</td>
            <td>${u.mobile}</td>
            <td>${u.dob || '-'}</td>
            <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis">${u.address || '-'}</td>
            <td>${u.district || '-'}</td>
            <td>${u.taluka || '-'}</td>
            <td>${u.village || '-'}</td>
            <td>${u.pincode || '-'}</td>
            <td><button class="btn-del" onclick="deleteUser('${u.id}')"><i class="fas fa-trash"></i></button></td>
          </tr>`).join('') || '<tr><td colspan="9" style="text-align:center;color:var(--text-light);padding:2rem">No users registered yet</td></tr>'}
        </tbody>
      </table>
      </div>
    </div>`;
}
function deleteUser(id) {
  if (!confirm('Delete this user?')) return;
  const users = DB.get('aadi_users') || [];
  DB.set('aadi_users', users.filter(u => u.id !== id));
  renderAdminUsers();
  showNotif('User deleted', 'info');
}

// Admin Gallery
function renderAdminGallery() {
  const gallery = DB.get('aadi_gallery') || [];
  const el = document.getElementById('admin-gallery');
  el.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem">
      <div class="admin-table-wrap">
        <div class="table-header"><h3><i class="fas fa-images"></i> Add Image</h3></div>
        <div style="padding:1.5rem">
          <div class="form-group">
            <label>Image (with white background)</label>
            <div class="img-upload-area" onclick="document.getElementById('galleryImgFile').click()">
              <i class="fas fa-cloud-upload-alt"></i>
              <span>Click to upload image</span>
              <input type="file" id="galleryImgFile" accept="image/*" onchange="previewImage('galleryImgFile','galleryImgPrev')">
            </div>
            <img id="galleryImgPrev" class="img-preview" src="">
          </div>
          <div class="form-group" style="margin-top:1rem">
            <label>Caption / Description</label>
            <input type="text" id="galleryCaption" placeholder="Enter image caption">
          </div>
          <button class="btn-add" style="margin-top:1rem;width:100%" onclick="addGalleryImage()"><i class="fas fa-plus"></i> Add to Gallery</button>
        </div>
      </div>
      <div class="admin-table-wrap">
        <div class="table-header"><h3><i class="fas fa-th"></i> Gallery (${gallery.length})</h3></div>
        <div style="padding:1rem;display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;max-height:400px;overflow-y:auto">
          ${gallery.map(g => `
            <div style="position:relative;border-radius:8px;overflow:hidden;border:1px solid var(--border)">
              <img src="${g.image}" style="width:100%;height:100px;object-fit:cover">
              <div style="padding:4px 8px;font-size:0.78rem;color:var(--text-light)">${g.caption}</div>
              <button onclick="deleteGalleryItem('${g.id}')" style="position:absolute;top:4px;right:4px;background:#e53935;color:white;border:none;width:22px;height:22px;border-radius:50%;font-size:0.7rem;cursor:pointer">✕</button>
            </div>`).join('') || '<p style="color:var(--text-light);font-size:0.88rem;padding:1rem;grid-column:1/-1">No images yet</p>'}
        </div>
      </div>
    </div>`;
}

function addGalleryImage() {
  const file = document.getElementById('galleryImgFile')?.files[0];
  const caption = document.getElementById('galleryCaption')?.value.trim() || 'Gallery Image';
  if (!file) return showNotif('Please select an image', 'error');
  const reader = new FileReader();
  reader.onload = (e) => {
    const gallery = DB.get('aadi_gallery') || [];
    gallery.push({ id: 'g' + Date.now(), image: e.target.result, caption, date: new Date().toISOString() });
    DB.set('aadi_gallery', gallery);
    renderAdminGallery();
    renderGallery();
    showNotif('Image added to gallery!', 'success');
  };
  reader.readAsDataURL(file);
}
function deleteGalleryItem(id) {
  if (!confirm('Remove this image?')) return;
  const gallery = DB.get('aadi_gallery') || [];
  DB.set('aadi_gallery', gallery.filter(g => g.id !== id));
  renderAdminGallery();
  renderGallery();
  showNotif('Image removed', 'info');
}

// Admin Settings
function renderAdminSettings() {
  const s = DB.get('aadi_settings');
  const el = document.getElementById('admin-settings');
  el.innerHTML = `
    <div class="settings-grid">
      <div class="settings-card">
        <h3><i class="fas fa-user-shield"></i> Admin Credentials</h3>
        <div class="settings-form">
          <div class="form-group"><label>Admin Username</label><input type="text" id="setAdminUser" value="${s.adminUser}"></div>
          <div class="form-group"><label>New Password</label><input type="password" id="setAdminPass" placeholder="Enter new password"></div>
          <div class="form-group"><label>Confirm Password</label><input type="password" id="setAdminPassC" placeholder="Confirm password"></div>
          <button class="btn-success" onclick="saveAdminCreds()"><i class="fas fa-save"></i> Save Credentials</button>
        </div>
      </div>
      <div class="settings-card">
        <h3><i class="fas fa-mobile-alt"></i> UPI Payment Settings</h3>
        <div class="settings-form">
          <div class="form-group"><label>UPI ID</label><input type="text" id="setUpiId" value="${s.upiId}" placeholder="yourname@upi"></div>
          <div class="form-group">
            <label>QR Code Scanner Image</label>
            <div class="img-upload-area" onclick="document.getElementById('qrFile').click()">
              <i class="fas fa-qrcode"></i><span>Upload QR Code</span>
              <input type="file" id="qrFile" accept="image/*" onchange="previewQr()">
            </div>
            ${s.upiScanner ? `<img src="${s.upiScanner}" class="qr-preview show" id="qrPreview">` : `<img id="qrPreview" class="qr-preview">`}
          </div>
          <button class="btn-success" onclick="savePaymentSettings()"><i class="fas fa-save"></i> Save Payment</button>
        </div>
      </div>
      <div class="settings-card">
        <h3><i class="fas fa-phone-alt"></i> Contact Information</h3>
        <div class="settings-form">
          <div class="form-group"><label>Phone Number</label><input type="text" id="setPhone" value="${s.contactPhone}"></div>
          <div class="form-group"><label>Email Address</label><input type="text" id="setEmail" value="${s.contactEmail}"></div>
          <div class="form-group"><label>WhatsApp Number (with country code)</label><input type="text" id="setWhatsapp" value="${s.whatsapp}" placeholder="91XXXXXXXXXX"></div>
          <button class="btn-success" onclick="saveContactSettings()"><i class="fas fa-save"></i> Save Contact</button>
        </div>
      </div>
    </div>`;
}

function saveAdminCreds() {
  const user = document.getElementById('setAdminUser')?.value.trim();
  const pass = document.getElementById('setAdminPass')?.value;
  const passC = document.getElementById('setAdminPassC')?.value;
  if (!user) return showNotif('Username required', 'error');
  if (pass && pass !== passC) return showNotif('Passwords do not match', 'error');
  const s = DB.get('aadi_settings');
  s.adminUser = user;
  if (pass) s.adminPass = pass;
  DB.set('aadi_settings', s);
  showNotif('Admin credentials updated!', 'success');
}
function savePaymentSettings() {
  const upiId = document.getElementById('setUpiId')?.value.trim();
  const qrFile = document.getElementById('qrFile')?.files[0];
  const s = DB.get('aadi_settings');
  s.upiId = upiId;
  const save = () => { DB.set('aadi_settings', s); showNotif('Payment settings saved!', 'success'); };
  if (qrFile) {
    const reader = new FileReader();
    reader.onload = (e) => { s.upiScanner = e.target.result; save(); };
    reader.readAsDataURL(qrFile);
  } else { save(); }
}
function previewQr() {
  const file = document.getElementById('qrFile')?.files[0];
  const prev = document.getElementById('qrPreview');
  if (!file || !prev) return;
  const reader = new FileReader();
  reader.onload = (e) => { prev.src = e.target.result; prev.classList.add('show'); };
  reader.readAsDataURL(file);
}
function saveContactSettings() {
  const s = DB.get('aadi_settings');
  s.contactPhone = document.getElementById('setPhone')?.value.trim();
  s.contactEmail = document.getElementById('setEmail')?.value.trim();
  s.whatsapp = document.getElementById('setWhatsapp')?.value.trim();
  DB.set('aadi_settings', s);
  showNotif('Contact info updated!', 'success');
}

// ─── Feedback ──────────────────────────────────
function sendWhatsApp() {
  const name = document.getElementById('fbName')?.value.trim() || 'Customer';
  const msg = document.getElementById('fbMsg')?.value.trim() || '';
  const s = DB.get('aadi_settings');
  const text = encodeURIComponent(`Hello Aadishakti Agro,\nName: ${name}\n${msg}`);
  window.open(`https://wa.me/${s.whatsapp}?text=${text}`, '_blank');
}
function sendEmail() {
  const name = document.getElementById('fbName')?.value.trim() || '';
  const msg = document.getElementById('fbMsg')?.value.trim() || '';
  const s = DB.get('aadi_settings');
  const subject = encodeURIComponent('Enquiry from ' + name);
  const body = encodeURIComponent(msg);
  window.open(`mailto:${s.contactEmail}?subject=${subject}&body=${body}`, '_blank');
}
