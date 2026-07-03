const PRODUCTS = [
    { id: "watch",   tag: "Novo Lançamento", name: "Apple Watch Series 10", price: 4299,
      desc: "Monitoramento completo de saúde, GPS integrado e tela AMOLED.",
      icon: `<circle cx="12" cy="12" r="7"/><path d="M12 9v3l2 2"/><path d="M9 3h6M9 21h6"/>` },
    { id: "airpods", tag: "Som Premium", name: "AirPods", price: 1899,
      desc: "Cancelamento de ruído adaptativo e áudio espacial imersivo.",
      icon: `<path d="M8 4c-2 0-3 2-3 4v6c0 2 1 3 2 3s2-1 2-2V8"/><path d="M16 4c2 0 3 2 3 4v6c0 2-1 3-2 3s-2-1-2-2V8"/>` },
    { id: "vision", tag: "Alta Performance", name: "Vision Pro", price: 18999,
      desc: "Realidade aumentada imersiva ao alcance dos olhos.",
      icon: `<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="8" cy="12" r="1.6"/><circle cx="16" cy="12" r="1.6"/>` },
    { id: "iphone", tag: "Mais Vendido", name: "iPhone 16 Pro", price: 8999,
      desc: "Chip A18 Pro, câmera de 48MP e tela Super Retina XDR.",
      icon: `<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 19h2"/>` },
    { id: "macbook", tag: "Alta Produtividade", name: "MacBook Pro", price: 15999,
      desc: "Chip M4, até 22h de bateria e tela Liquid Retina XDR.",
      icon: `<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M2 19h20"/>` },
    { id: "ipad", tag: "Portátil", name: "iPad Pro", price: 9499,
      desc: "Tela Ultra Retina XDR e desempenho de próxima geração.",
      icon: `<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>` },
  ];
  
  /* ==========================================================
     RENDERIZA CATÁLOGO
     ========================================================== */
  const grid = document.getElementById('catalogGrid');
  const currency = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  
  PRODUCTS.forEach((p, i) => {
    const card = document.createElement('div');
    card.className = 'product-card reveal';
    card.style.transitionDelay = (i % 3) * 0.08 + 's';
    card.innerHTML = `
      <div class="card-icon"><svg viewBox="0 0 24 24">${p.icon}</svg></div>
      <p class="card-tag">${p.tag}</p>
      <p class="card-name">${p.name}</p>
      <p class="card-desc">${p.desc}</p>
      <p class="card-price">${currency(p.price)}</p>
      <button class="add-cart-btn" data-id="${p.id}">Adicionar ao Carrinho</button>
    `;
    grid.appendChild(card);
  });
  
  /* ==========================================================
     CARROSSEL (hero) — corrigido e mantido
     ========================================================== */
  const prevButton = document.getElementById('prev');
  const nextButton = document.getElementById('next');
  const items = document.querySelectorAll('.item');
  const dots = document.querySelectorAll('.dot');
  const numberIndicator = document.querySelector('.numbers');
  
  let active = 0;
  const total = items.length;
  let timer;
  
  function goTo(index) {
    document.querySelector('.item.active').classList.remove('active');
    document.querySelector('.dot.active').classList.remove('active');
    active = (index + total) % total;
    items[active].classList.add('active');
    dots[active].classList.add('active');
    numberIndicator.textContent = String(active + 1).padStart(2, '0');
  }
  
  function update(direction) { goTo(active + direction); }
  
  function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => update(1), 5000);
  }
  
  prevButton.addEventListener('click', () => { update(-1); startTimer(); });
  nextButton.addEventListener('click', () => { update(1); startTimer(); });
  dots.forEach(dot => dot.addEventListener('click', () => { goTo(+dot.dataset.index); startTimer(); }));
  
  startTimer();
  
  /* ==========================================================
     CARRINHO — estado em memória (sem localStorage)
     ========================================================== */
  let cart = [];
  
  const cartBtn = document.getElementById('cartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const overlay = document.getElementById('overlay');
  const closeCart = document.getElementById('closeCart');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCountEl = document.getElementById('cartCount');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  
  function openCart() { cartDrawer.classList.add('open'); overlay.classList.add('show'); }
  function closeCartDrawer() { cartDrawer.classList.remove('open'); overlay.classList.remove('show'); }
  
  cartBtn.addEventListener('click', openCart);
  closeCart.addEventListener('click', closeCartDrawer);
  overlay.addEventListener('click', closeCartDrawer);
  
  function addToCart(id) {
    const product = PRODUCTS.find(p => p.id === id);
    if (!product) return;
    const existing = cart.find(c => c.id === id);
    if (existing) existing.qty += 1;
    else cart.push({ ...product, qty: 1 });
    renderCart();
    showToast(`${product.name} adicionado ao carrinho`);
  }
  
  function changeQty(id, delta) {
    const item = cart.find(c => c.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(c => c.id !== id);
    renderCart();
  }
  
  function removeItem(id) {
    cart = cart.filter(c => c.id !== id);
    renderCart();
  }
  
  function renderCart() {
    const totalItems = cart.reduce((s, c) => s + c.qty, 0);
    cartCountEl.textContent = totalItems;
    cartCountEl.classList.toggle('show', totalItems > 0);
  
    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Seu carrinho está vazio.</p>';
      checkoutBtn.disabled = true;
    } else {
      cartItemsEl.innerHTML = cart.map(c => `
        <div class="cart-item">
          <div class="ci-icon"><svg viewBox="0 0 24 24">${c.icon}</svg></div>
          <div class="ci-info">
            <p class="ci-name">${c.name}</p>
            <p class="ci-price">${currency(c.price)}</p>
            <div class="ci-qty">
              <button onclick="changeQty('${c.id}', -1)">−</button>
              <span>${c.qty}</span>
              <button onclick="changeQty('${c.id}', 1)">+</button>
            </div>
            <button class="ci-remove" onclick="removeItem('${c.id}')">remover</button>
          </div>
        </div>
      `).join('');
      checkoutBtn.disabled = false;
    }
  
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    cartTotalEl.textContent = currency(total);
  }
  
  let toastTimer;
  function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }
  
  document.addEventListener('click', e => {
    const btn = e.target.closest('.add-cart-btn, .hero-add');
    if (!btn) return;
    const id = btn.dataset.id;
    addToCart(id);
    if (btn.classList.contains('add-cart-btn')) {
      btn.classList.add('added');
      const original = btn.textContent;
      btn.textContent = 'Adicionado ✓';
      setTimeout(() => { btn.classList.remove('added'); btn.textContent = original; }, 1400);
    }
  });
  
  checkoutBtn.addEventListener('click', () => {
    showToast('Compra simulada com sucesso! (demonstração front-end)');
    cart = [];
    renderCart();
    setTimeout(closeCartDrawer, 900);
  });
  
  /* ==========================================================
     FORMULÁRIO DE CONTATO (front-end apenas)
     ========================================================== */
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    showToast('Mensagem enviada! Em breve retornaremos o contato.');
    e.target.reset();
  });
  
  /* ==========================================================
     REVEAL ON SCROLL
     ========================================================== */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
  
  renderCart();