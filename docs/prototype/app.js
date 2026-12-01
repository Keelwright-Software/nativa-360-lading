/*
  Prototipo de la landing de Nativa 360.
  Simula las respuestas de la API (GET /negocio, /productos/destacados,
  /promociones, /eventos y /visitas-doctor) con datos de ejemplo.

  Estados de demostración (agregar a la dirección):
    ?demo=error  → la API no responde (escenarios de error de HU-01, HU-16, HU-20 y HU-21)
    ?demo=vacio  → no hay destacados, novedades ni visitas
*/

// Enlace al prototipo de la tienda, dentro del mismo repo central.
const STORE_URL = "../../../e-com/docs/prototype/index.html";

// Las fotos se comparten con la tienda para no duplicar archivos.
const photoUrl = (name) => `../../../e-com/docs/prototype/img/${name}.webp`;

/** Fecha de ejemplo relativa a hoy, para que el prototipo nunca se vea vencido. */
function inDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

// Datos de respaldo: se usan si la API no responde (HU-01 y HU-17).
const FALLBACK_BUSINESS = {
  telefono: "2771-0000",
  whatsapp: "8888-7777",
  direccion: "50 m este de la Municipalidad de Pérez Zeledón",
};

const MOCK_API = {
  negocio: {
    descripcion:
      "Vitaminas, suplementos, tés y cuidado personal en San Isidro. Pedí en línea y retirá en la tienda sin costo.",
    direccion: "50 m este de la Municipalidad de Pérez Zeledón",
    telefono: "2771-1234",
    whatsapp: "8888-7777",
    horario: [
      { dias: "Lunes a viernes", numeros: [1, 2, 3, 4, 5], abre: 8, cierra: 18 },
      { dias: "Sábado", numeros: [6], abre: 8, cierra: 16 },
      { dias: "Domingo", numeros: [0], abre: null, cierra: null },
    ],
    instagramUrl: "https://www.instagram.com/",
    facebookUrl: "https://www.facebook.com/",
  },
  destacados: [
    {
      id: 1,
      nombre: "Omega 3",
      categoria: "Vitaminas",
      descripcion: "Aceite de pescado de alta pureza, 60 cápsulas blandas.",
      precio: 8000,
      foto: "omega",
    },
    {
      id: 2,
      nombre: "Vitamina C 1000 mg",
      categoria: "Vitaminas",
      descripcion: "Frasco de 100 tabletas de liberación prolongada.",
      precio: 6500,
      foto: "vitamina-c",
    },
    {
      id: 3,
      nombre: "Spirulina en polvo",
      categoria: "Superalimentos",
      descripcion: "Polvo puro para batidos y jugos, 250 g.",
      precio: 9500,
      foto: "espirulina",
    },
    {
      id: 4,
      nombre: "Té de manzanilla",
      categoria: "Tés e infusiones",
      descripcion: "Caja de 25 bolsitas de flor de manzanilla.",
      precio: 2500,
      foto: "manzanilla",
    },
  ],
  promociones: [
    {
      titulo: "Vitamina C 1000 mg",
      descuento: 10,
      precio: 6500,
      descripcion: "Frasco de 100 tabletas, en la tienda y en línea.",
      hasta: inDays(20),
      foto: "vitamina-c",
    },
  ],
  eventos: [
    {
      titulo: "Charla de alimentación consciente",
      fecha: inDays(6),
      horario: "5:00 p. m. a 6:30 p. m.",
      ubicacion: "Local de Nativa 360",
    },
    {
      titulo: "Feria de productos orgánicos",
      fecha: inDays(15),
      horario: "9:00 a. m. a 2:00 p. m.",
      ubicacion: "Frente a la tienda",
    },
  ],
  visitas: [
    {
      doctor: "Dr. Luis Vargas",
      especialidad: "Medicina natural",
      fecha: inDays(11),
      horario: "9:00 a. m. a 12:00 p. m.",
    },
    {
      doctor: "Dra. Carolina Mora",
      especialidad: "Nutrición",
      fecha: inDays(18),
      horario: "1:00 p. m. a 4:00 p. m.",
    },
  ],
};

// Franjas de categorías: el nombre es el filtro que entiende la tienda.
const CATEGORIES = [
  { nombre: "Vitaminas", foto: "capsulas" },
  { nombre: "Superalimentos", foto: "chia" },
  { nombre: "Tés e infusiones", foto: "jengibre" },
  { nombre: "Cuidado personal", foto: "calendula" },
  { nombre: "Deportistas", foto: "proteina" },
];

// Gajos de la rueda, en el orden de img/rueda.webp (sentido de las agujas del reloj).
const WHEEL = [
  { id: 10, nombre: "Cúrcuma con pimienta", precio: 6900 },
  { id: 3, nombre: "Spirulina en polvo", precio: 9500 },
  { id: 11, nombre: "Crema de caléndula", precio: 4500 },
  { id: 13, nombre: "Chía orgánica", precio: 3900 },
  { id: 1, nombre: "Omega 3", precio: 8000 },
  { id: 7, nombre: "Té verde orgánico", precio: 3200 },
  { id: 14, nombre: "Té de jengibre y limón", precio: 2900 },
  { id: 4, nombre: "Té de manzanilla", precio: 2500 },
  { id: 12, nombre: "Extracto de propóleo", precio: 5200 },
  { id: 2, nombre: "Vitamina C 1000 mg", precio: 6500 },
];

/* ---------- Utilidades ---------- */

const demo = new URLSearchParams(window.location.search).get("demo");

/** Simula una llamada a la API con un pequeño retraso. */
function fetchMock(key) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (demo === "error") {
        reject(new Error("La API no responde"));
        return;
      }
      const data = MOCK_API[key];
      resolve(demo === "vacio" && Array.isArray(data) ? [] : data);
    }, 500);
  });
}

const formatPrice = (amount) => `₡${amount.toLocaleString("en-US").replaceAll(",", " ")}`;

const toDate = (iso) => new Date(`${iso}T12:00:00`);

const formatLongDate = (iso) =>
  toDate(iso).toLocaleDateString("es-CR", { day: "numeric", month: "long" });

const formatHour = (hour) => {
  const suffix = hour < 12 ? "a. m." : "p. m.";
  const value = hour % 12 === 0 ? 12 : hour % 12;
  return `${value}:00 ${suffix}`;
};

/** HU-17: convierte "8888-7777" en el enlace https://wa.me/50688887777 */
function toWhatsAppUrl(number) {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 8 ? `506${digits}` : digits}`;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Foto con respaldo: si no carga, queda el nombre de la tienda (ui-spec). */
function photo(name, alt = "") {
  const frame = el("span", "photo");
  const image = el("img");
  image.src = photoUrl(name);
  image.alt = alt;
  image.loading = "lazy";
  image.addEventListener("error", () =>
    frame.replaceChildren(el("span", "photo__none", "Nativa 360")),
  );
  frame.append(image);
  return frame;
}

function hideSection(name) {
  document.querySelector(`[data-section="${name}"]`).hidden = true;
  document.querySelectorAll(`[data-section-link="${name}"]`).forEach((link) => {
    link.hidden = true;
  });
}

function showSkeletons(container, count, modifier = "") {
  container.replaceChildren(
    ...Array.from({ length: count }, () => el("div", `skeleton ${modifier}`.trim())),
  );
}

/* ---------- HU-01, HU-17 y HU-18: negocio, WhatsApp y redes ---------- */

function renderHours(schedule) {
  const box = document.querySelector("[data-hours]");
  if (!schedule?.length) {
    box.hidden = true; // HU-01 negativo: sin horario no se muestra la tarjeta vacía.
    return;
  }
  const now = new Date();
  const today = schedule.find((row) => row.numeros.includes(now.getDay()));
  const hour = now.getHours();
  const open = today?.abre != null && hour >= today.abre && hour < today.cierra;

  const status = document.querySelector("[data-open-status]");
  status.textContent = open ? `Abierto · cierra ${formatHour(today.cierra)}` : "Cerrado ahora";
  status.className = `status ${open ? "status--open" : "status--closed"}`;

  document.querySelector("[data-hours-list]").replaceChildren(
    ...schedule.map((row) => {
      const item = el("div", row === today ? "hours__today" : "");
      const hours =
        row.abre == null ? "Cerrado" : `${formatHour(row.abre)} – ${formatHour(row.cierra)}`;
      item.append(el("dt", "", row.dias), el("dd", "", hours));
      return item;
    }),
  );
  box.hidden = false;
}

function renderSocial(business) {
  // HU-18: solo se muestran las redes que tienen enlace configurado.
  const networks = [
    { name: "Instagram", url: business.instagramUrl },
    { name: "Facebook", url: business.facebookUrl },
  ].filter((network) => network.url);

  document.querySelectorAll("[data-social]").forEach((list) => {
    list.replaceChildren(
      ...networks.map((network) => {
        const link = el("a", "", network.name);
        link.href = network.url;
        link.target = "_blank";
        link.rel = "noopener";
        link.setAttribute("aria-label", `${network.name} de Nativa 360 (abre en otra pestaña)`);
        const item = el("li");
        item.append(link);
        return item;
      }),
    );
    list.closest("[data-social-block]").hidden = networks.length === 0;
  });
}

function renderBusiness(business) {
  document.querySelectorAll("[data-business]").forEach((node) => {
    const value = business[node.dataset.business];
    node.textContent = value ?? "";
    node.hidden = !value;
  });

  document.querySelectorAll("[data-phone-link]").forEach((link) => {
    link.textContent = business.telefono;
    link.href = `tel:+506${business.telefono.replace(/\D/g, "")}`;
  });

  document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
    link.href = toWhatsAppUrl(business.whatsapp);
  });

  renderHours(business.horario);
  renderSocial(business);
}

/* ---------- HU-16: productos destacados ---------- */

function renderFeatured(products) {
  if (products.length === 0) {
    hideSection("destacados");
    return;
  }
  document.querySelector("[data-featured]").replaceChildren(
    ...products.map((product) => {
      const card = el("a", "product");
      card.href = `${STORE_URL}#/productos/${product.id}`;
      card.append(
        photo(product.foto, product.nombre),
        el("h3", "", product.nombre),
        el("p", "", product.descripcion),
        el("p", "product__price", formatPrice(product.precio)),
      );
      return card;
    }),
  );
}

/* ---------- HU-21: promociones y eventos vigentes ---------- */

function promoCard(promo) {
  const card = el("a", "promo");
  card.href = `${STORE_URL}#/productos/2`;
  const price = Math.round(promo.precio * (1 - promo.descuento / 100));
  const text = el("div", "promo__text");
  text.append(
    el("h2", "", `${promo.titulo} con ${promo.descuento} % de descuento`),
    el("p", "promo__price", formatPrice(price)),
    el("p", "", `Antes ${formatPrice(promo.precio)}. Hasta el ${formatLongDate(promo.hasta)}.`),
  );
  card.append(text);
  return card;
}

/** Fila de agenda con el día en grande: sirve para eventos y visitas. */
function agendaRow(iso, title, details) {
  const item = el("li");
  const [day, ...rest] = formatLongDate(iso).split(" ");
  const date = el("time");
  date.dateTime = iso;
  date.append(el("b", "", day), document.createTextNode(rest.join(" ")));
  const text = el("div");
  text.append(el("h3", "", title), ...details.map((line) => el("p", "", line)));
  item.append(date, text);
  return item;
}

function renderNews(promotions, events) {
  if (promotions.length === 0 && events.length === 0) {
    hideSection("novedades");
    return;
  }
  document.querySelector("[data-promo]").replaceChildren(...promotions.slice(0, 1).map(promoCard));
  document
    .querySelector("[data-events-list]")
    .replaceChildren(
      ...events.map((event) =>
        agendaRow(event.fecha, event.titulo, [event.horario, event.ubicacion]),
      ),
    );
  document.querySelector("[data-events]").hidden = events.length === 0;
}

/* ---------- HU-20: próximas visitas del doctor ---------- */

function renderVisits(visits) {
  if (visits.length === 0) {
    hideSection("visitas");
    return;
  }
  document
    .querySelector("[data-visits]")
    .replaceChildren(
      ...visits.map((visit) =>
        agendaRow(visit.fecha, visit.doctor, [visit.especialidad, visit.horario]),
      ),
    );
}

/* ---------- Categorías ---------- */

function renderCategories() {
  document.querySelector("[data-categories]").replaceChildren(
    ...CATEGORIES.map((category) => {
      const link = el("a", "strip");
      link.href = `${STORE_URL}#/?categoria=${encodeURIComponent(category.nombre)}`;
      link.append(el("span", "strip__name", category.nombre), photo(category.foto));
      return link;
    }),
  );
}

/* ---------- Rueda de ingredientes ---------- */

function setupWheel() {
  const wheel = document.querySelector("[data-wheel]");
  const step = 360 / WHEEL.length;
  let turn = 0; // Grados girados, sin límite para que siempre tome el camino corto.
  let grip = null;

  const paint = () => wheel.style.setProperty("--giro", `${turn}deg`);

  const settle = () => {
    const position = Math.round(turn / step);
    turn = position * step;
    const size = WHEEL.length;
    const product = WHEEL[((-position % size) + size) % size];
    document.querySelector("[data-wheel-name]").textContent = product.nombre;
    document.querySelector("[data-wheel-price]").textContent = formatPrice(product.precio);
    document.querySelector("[data-wheel-link]").href = `${STORE_URL}#/productos/${product.id}`;
    paint();
  };

  /** Ángulo del puntero respecto al centro de la rueda, en grados. */
  const angleOf = (event) => {
    const box = wheel.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    return (Math.atan2(y, x) * 180) / Math.PI;
  };

  wheel.querySelectorAll("[data-turn]").forEach((button) => {
    button.addEventListener("click", () => {
      turn -= Number(button.dataset.turn) * step;
      settle();
    });
  });

  wheel.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".wheel__hub")) return;
    grip = { last: angleOf(event), moved: 0 };
    wheel.setPointerCapture(event.pointerId);
    wheel.classList.add("wheel--held");
  });

  wheel.addEventListener("pointermove", (event) => {
    if (!grip) return;
    const angle = angleOf(event);
    const delta = ((angle - grip.last + 540) % 360) - 180;
    grip.last = angle;
    grip.moved += Math.abs(delta);
    turn += delta;
    paint();
  });

  const release = (event) => {
    if (!grip) return;
    wheel.classList.remove("wheel--held");
    // Un toque sin arrastrar trae ese gajo a la punta (izquierda o arriba).
    if (event.type === "pointerup" && grip.moved < 4) {
      const tip = getComputedStyle(wheel).getPropertyValue("--base").trim() === "0deg" ? -90 : 180;
      turn += ((tip - grip.last + 540) % 360) - 180;
    }
    grip = null;
    settle();
  };
  wheel.addEventListener("pointerup", release);
  wheel.addEventListener("pointercancel", release);

  settle();
}

function setupMenu() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.getElementById("menu");
  const setOpen = (open) => {
    nav.classList.toggle("nav--open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Cerrar" : "Menú";
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("nav--open")));
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

function init() {
  document.querySelector("[data-year]").textContent = String(new Date().getFullYear());
  document.querySelectorAll("[data-store-link]").forEach((link) => {
    link.href = STORE_URL;
  });
  document.querySelector("[data-credits-link]").href = `${STORE_URL}#/creditos`;
  document.querySelectorAll("img[data-photo]").forEach((image) => {
    image.src = photoUrl(image.dataset.photo);
  });
  renderCategories();
  setupWheel();
  setupMenu();

  showSkeletons(document.querySelector("[data-featured]"), 4);
  showSkeletons(document.querySelector("[data-promo]"), 1);
  showSkeletons(document.querySelector("[data-visits]"), 2, "skeleton--row");

  // Cada sección carga por separado: si una falla, las demás siguen.
  fetchMock("negocio")
    .then(renderBusiness)
    .catch(() => renderBusiness({ ...FALLBACK_BUSINESS }));

  fetchMock("destacados")
    .then(renderFeatured)
    .catch(() => hideSection("destacados"));

  Promise.all([fetchMock("promociones"), fetchMock("eventos")])
    .then(([promotions, events]) => renderNews(promotions, events))
    .catch(() => hideSection("novedades"));

  fetchMock("visitas")
    .then(renderVisits)
    .catch(() => hideSection("visitas"));
}

init();
