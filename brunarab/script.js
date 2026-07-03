/* ============================================================
   BRUNA · script.js
   Mockup estético. La lógica de negocio (pagos, envío de
   formularios, reservas) queda en handlers VACÍOS comentados.
   Lo que sí funciona acá es la interacción visual: nav, carrito,
   render del catálogo, filtros y animaciones.
   ============================================================ */

/* ---------- Datos del catálogo (placeholder) ---------- */
const PRODUCTS = [
  {
    id: 'croissant',
    name: 'Croissant de manteca',
    cat: 'pasteleria',
    catLabel: 'Pastelería',
    price: 2200,
    desc: 'Hojaldre dorado, crocante por fuera y aireado por dentro.',
    img: 'img/449d77e3-c6ef-4282-b48e-b7e16afe4e27.png'
  },
  {
    id: 'cheesecake',
    name: 'Cheesecake de frutos rojos',
    cat: 'pasteleria',
    catLabel: 'Pastelería',
    price: 4800,
    desc: 'Cremoso, con coulis y frutos rojos frescos por encima.',
    img: 'img/ef958977-d00d-454e-9f6a-35d94118338c.png'
  },
  {
    id: 'cafe-bruna',
    name: 'Café BRUNA para llevar',
    cat: 'cafe',
    catLabel: 'Café',
    price: 2600,
    desc: 'Nuestro blend de la casa, en vaso para el camino.',
    img: 'img/c812f41b-fcd2-4dd3-8152-70e9f5be4f54.png'
  },
  {
    id: 'budin',
    name: 'Budín & cookie',
    cat: 'pasteleria',
    catLabel: 'Pastelería',
    price: 2900,
    desc: 'Budín casero del día + cookie con chips de chocolate.',
    img: 'img/e6e2920b-2662-4947-bb59-2625fe7fa2fd.png'
  },
  {
    id: 'tostada',
    name: 'Tostada de palta',
    cat: 'cocina',
    catLabel: 'Cocina',
    price: 5400,
    desc: 'Pan de masa madre, palta, huevo y semillas.',
    img: 'img/56e41c03-024c-4e67-82a0-25d419149958.png'
  },
  {
    id: 'combo',
    name: 'Combo BRUNA',
    cat: 'cafe',
    catLabel: 'Café',
    price: 4200,
    desc: 'Café de especialidad + croissant. El clásico de la mañana.',
    img: 'img/1d2e7905-1fe9-4178-a76a-4735ba59248f.png'
  }
];

/* ---------- Estado del carrito (solo memoria de la UI) ---------- */
let cart = []; // [{ id, qty }]

const money = (n) => '$' + n.toLocaleString('es-AR');

/* ============================================================
   NAVBAR: scroll, menú mobile, smooth scroll
   ============================================================ */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 40);
});

const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => navLinks.classList.toggle('is-open'));
navLinks.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => navLinks.classList.remove('is-open'))
);

// Botones con data-scroll -> scroll suave a la sección
document.querySelectorAll('[data-scroll]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.querySelector(btn.dataset.scroll);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

/* ============================================================
   CATÁLOGO: render + filtros
   ============================================================ */
const grid = document.getElementById('catalogGrid');

function renderCatalog(filter = 'all') {
  const list = filter === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === filter);
  grid.innerHTML = list.map(p => `
    <article class="card" style="animation-delay:${list.indexOf(p) * 60}ms">
      <div class="card__media">
        <span class="card__cat">${p.catLabel}</span>
        <img src="${p.img}" alt="${p.name}" />
      </div>
      <div class="card__body">
        <h3 class="card__title">${p.name}</h3>
        <p class="card__desc">${p.desc}</p>
        <div class="card__foot">
          <span class="card__price">${money(p.price)}</span>
          <button class="card__add" data-add="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Sumar
          </button>
        </div>
      </div>
    </article>
  `).join('');

  // re-enlazar botones "Sumar"
  grid.querySelectorAll('[data-add]').forEach(btn =>
    btn.addEventListener('click', () => addToCart(btn.dataset.add))
  );
}

const filters = document.getElementById('catalogFilters');
filters.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    filters.querySelector('.is-active')?.classList.remove('is-active');
    chip.classList.add('is-active');
    renderCatalog(chip.dataset.filter);
  });
});

/* ============================================================
   CARRITO (interacción visual)
   ============================================================ */
const cartBtn      = document.getElementById('cartBtn');
const cartDrawer   = document.getElementById('cartDrawer');
const drawerClose  = document.getElementById('drawerClose');
const drawerBack   = document.getElementById('drawerBackdrop');
const cartItemsEl  = document.getElementById('cartItems');
const cartEmptyEl  = document.getElementById('cartEmpty');
const cartCountEl  = document.getElementById('cartCount');
const cartTotalEl  = document.getElementById('cartTotal');

function openDrawer()  { cartDrawer.classList.add('is-open'); cartDrawer.setAttribute('aria-hidden', 'false'); }
function closeDrawer() { cartDrawer.classList.remove('is-open'); cartDrawer.setAttribute('aria-hidden', 'true'); }

cartBtn.addEventListener('click', openDrawer);
drawerClose.addEventListener('click', closeDrawer);
drawerBack.addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });

function addToCart(id) {
  const line = cart.find(l => l.id === id);
  if (line) line.qty++;
  else cart.push({ id, qty: 1 });
  renderCart();
  const p = PRODUCTS.find(p => p.id === id);
  showToast(`${p.name} agregado 🛒`);
}

function changeQty(id, delta) {
  const line = cart.find(l => l.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart = cart.filter(l => l.id !== id);
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(l => l.id !== id);
  renderCart();
}

function renderCart() {
  const count = cart.reduce((s, l) => s + l.qty, 0);
  cartCountEl.textContent = count;
  cartCountEl.classList.toggle('is-visible', count > 0);

  if (cart.length === 0) {
    cartEmptyEl.style.display = 'block';
    cartItemsEl.querySelectorAll('.cart-line').forEach(el => el.remove());
    cartTotalEl.textContent = '$0';
    return;
  }
  cartEmptyEl.style.display = 'none';

  const total = cart.reduce((s, l) => {
    const p = PRODUCTS.find(p => p.id === l.id);
    return s + p.price * l.qty;
  }, 0);
  cartTotalEl.textContent = money(total);

  cartItemsEl.querySelectorAll('.cart-line').forEach(el => el.remove());
  cart.forEach(l => {
    const p = PRODUCTS.find(p => p.id === l.id);
    const node = document.createElement('div');
    node.className = 'cart-line';
    node.innerHTML = `
      <div class="cart-line__img"><img src="${p.img}" alt="${p.name}" /></div>
      <div class="cart-line__info">
        <div class="cart-line__name">${p.name}</div>
        <div class="cart-line__price">${money(p.price)}</div>
        <div class="cart-line__qty">
          <button data-dec="${p.id}" aria-label="Restar">−</button>
          <span>${l.qty}</span>
          <button data-inc="${p.id}" aria-label="Sumar">+</button>
        </div>
      </div>
      <button class="cart-line__remove" data-rm="${p.id}">Quitar</button>
    `;
    cartItemsEl.appendChild(node);
  });

  cartItemsEl.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.inc, 1)));
  cartItemsEl.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => changeQty(b.dataset.dec, -1)));
  cartItemsEl.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => removeFromCart(b.dataset.rm)));
}

/* ============================================================
   CARRUSEL / GALERÍA (flechas circulares estilo Monte)
   ============================================================ */
const carTrack = document.getElementById('carTrack');
if (carTrack) {
  const prevBtn = document.querySelector('[data-prev]');
  const nextBtn = document.querySelector('[data-next]');
  let idx = 0;

  const slideStep = () => {
    const first = carTrack.children[0];
    if (!first) return 0;
    const gap = parseFloat(getComputedStyle(carTrack).gap) || 0;
    return first.getBoundingClientRect().width + gap;
  };
  const maxIdx = () => {
    const viewport = carTrack.parentElement.getBoundingClientRect().width;
    const total = carTrack.scrollWidth;
    const step = slideStep() || 1;
    return Math.max(0, Math.ceil((total - viewport) / step));
  };
  const update = () => {
    idx = Math.max(0, Math.min(idx, maxIdx()));
    carTrack.style.transform = `translateX(${-idx * slideStep()}px)`;
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= maxIdx();
  };

  prevBtn?.addEventListener('click', () => { idx--; update(); });
  nextBtn?.addEventListener('click', () => { idx++; update(); });
  window.addEventListener('resize', update);
  update();
}

/* ============================================================
   TOAST
   ============================================================ */
let toastTimer;
const toastEl = document.getElementById('toast');
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2400);
}

/* ============================================================
   REVEAL ON SCROLL
   ============================================================ */
const revealTargets = document.querySelectorAll(
  '.section-title, .eyebrow, .feature, .essence__text, .essence__imgs, .menu__media, .menu__list, .card, .footer__hours, .footer__form, .event__content'
);
revealTargets.forEach(el => el.classList.add('reveal'));
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
}, { threshold: 0.12 });
revealTargets.forEach(el => io.observe(el));

/* ============================================================
   HANDLERS DE LÓGICA (VACÍOS - completar con backend/servicios)
   ============================================================ */

// Finalizar pedido / checkout del carrito.
// TODO: validar carrito, crear orden, integrar pasarela de pago
//       (Mercado Pago / Stripe), y vaciar el carrito al confirmar.
document.getElementById('checkoutBtn').addEventListener('click', () => {
  // handleCheckout(cart)  ->  enviar `cart` al backend y redirigir al pago
});

// Envío del formulario de contacto / reservas.
// TODO: validar campos, enviar a un endpoint o servicio de email
//       (EmailJS / API propia) y mostrar confirmación al usuario.
document.getElementById('contactForm').addEventListener('submit', (e) => {
  e.preventDefault();
  // handleContactSubmit(new FormData(e.target))  ->  POST a /api/contacto
});

// Botón "Seguinos en Instagram" (sección "Noches BRUNA").
// BRUNA es take away: no hay reservas. Este botón lleva al Instagram.
// TODO: reemplazar por la URL real del Instagram de BRUNA.
document.getElementById('reserveBtn').addEventListener('click', () => {
  // window.open('https://instagram.com/...', '_blank')
});

// Links de redes sociales del footer.
// TODO: reemplazar el href="#" por las URLs reales de cada red.
document.querySelectorAll('[data-social]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    // handleSocialClick(link.dataset.social)  ->  navegar a la red correspondiente
  });
});

/* ---------- Init ---------- */
renderCatalog();
renderCart();
