let currentPalette = PALETTES[0];
let currentFilter = "all";
let bag = [];
let activeProduct = null;

renderSwatches();
renderGrid();
renderRail();
bindEvents();

function setPalette(id) {
  const found = PALETTES.find(p => p.id === id);
  if (!found) return;
  currentPalette = found;
  document.documentElement.style.setProperty("--accent", found.hex);
  document.documentElement.style.setProperty("--tint", found.tint);
  document.getElementById("paletteLabel").textContent = found.name;
  document.querySelectorAll("[data-pal]").forEach(el => {
    el.classList.toggle("active", el.dataset.pal === id);
  });
}

function renderSwatches() {
  document.getElementById("navSwatches").innerHTML = PALETTES.map(p =>
    `<button class="dot ${p.id === currentPalette.id ? "active" : ""}" data-pal="${p.id}" style="background:${p.hex}" title="${p.name}" onclick="setPalette('${p.id}')"></button>`
  ).join("");

  document.getElementById("paletteList").innerHTML = PALETTES.map(p =>
    `<button class="chip ${p.id === currentPalette.id ? "active" : ""}" data-pal="${p.id}" onclick="setPalette('${p.id}')"><i style="background:${p.hex}"></i>${p.name}</button>`
  ).join("");
}

function renderGrid() {
  const items = currentFilter === "all" ? PRODUCTS : PRODUCTS.filter(p => p.category === currentFilter);
  document.getElementById("productGrid").innerHTML = items.map(p => `
    <div class="card">
      <div class="img-box" onclick="openModal('${p.id}')">
        <img src="${p.img}" alt="${p.title}" />
        <div class="tint"></div>
      </div>
      <div class="card-body">
        <strong>${p.title}</strong>
        <span>$${p.price.toFixed(2)}</span>
        <div class="nav-swatches">
          ${PALETTES.map(c => `<button class="dot" data-pal="${c.id}" style="background:${c.hex}" onclick="setPalette('${c.id}')"></button>`).join("")}
        </div>
        <div class="card-actions">
          <select id="sz-${p.id}"><option>XS</option><option>S</option><option selected>M</option><option>L</option><option>XL</option></select>
          <button class="add-btn" onclick="quickAdd('${p.id}')">Quick Add</button>
        </div>
      </div>
    </div>
  `).join("");
}

function renderRail() {
  document.getElementById("railTrack").innerHTML = [...PRODUCTS, ...PRODUCTS].map(p => `
    <div class="hanger">
      <div class="hook"></div>
      <div class="hanger-card" onclick="openModal('${p.id}')">
        <div class="img-box"><img src="${p.img}" alt="${p.title}" draggable="false" /><div class="tint"></div></div>
        <p>${p.title}</p>
      </div>
    </div>
  `).join("");
}

function openModal(id) {
  activeProduct = PRODUCTS.find(p => p.id === id);
  if (!activeProduct) return;
  document.getElementById("modalImg").src = activeProduct.img;
  document.getElementById("modalTitle").textContent = activeProduct.title;
  document.getElementById("modalPrice").textContent = `$${activeProduct.price.toFixed(2)}`;
  document.getElementById("modalDesc").textContent = activeProduct.desc;
  document.getElementById("modal").classList.add("open");
}

function quickAdd(id) {
  const p = PRODUCTS.find(x => x.id === id);
  const size = document.getElementById(`sz-${id}`).value;
  addItem(p, size);
}

function addItem(p, size) {
  bag.push({ title: p.title, price: p.price, color: currentPalette.name, size });
  updateBag();
  document.getElementById("bag").classList.add("open");
}

function updateBag() {
  document.getElementById("bagCount").textContent = bag.length;
  const total = bag.reduce((sum, item) => sum + item.price, 0);
  document.getElementById("bagTotal").textContent = `$${total.toFixed(2)}`;
  document.getElementById("bagBody").innerHTML = bag.length
    ? bag.map((item, i) => `<div class="bag-row"><div><strong>${item.title}</strong><br><small>${item.color} · ${item.size}</small></div><div>$${item.price.toFixed(2)} <button onclick="removeItem(${i})">×</button></div></div>`).join("")
    : "<p>Your bag is empty.</p>";
}

function removeItem(i) {
  bag.splice(i, 1);
  updateBag();
}

function bindEvents() {
  window.addEventListener("scroll", () => {
    const drop = Math.min(window.scrollY * 0.4, 90);
    document.querySelectorAll(".iv-pole").forEach(el => el.style.setProperty("--drop", `${drop}px`));
  });

  const heroImg = document.getElementById("heroImg");
  const motionBtn = document.getElementById("motionBtn");
  motionBtn.addEventListener("click", () => {
    const moving = heroImg.classList.toggle("moving");
    motionBtn.textContent = moving ? "Pause Shift Motion" : "Resume Shift Motion";
  });

  document.querySelectorAll(".hotspot").forEach(h => h.addEventListener("click", () => openModal(h.dataset.id)));
  document.querySelectorAll(".filter-btn").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    currentFilter = b.dataset.filter;
    renderGrid();
  }));

  document.getElementById("closeModal").addEventListener("click", () => document.getElementById("modal").classList.remove("open"));
  document.getElementById("modalAdd").addEventListener("click", () => {
    if (activeProduct) addItem(activeProduct, document.getElementById("modalSize").value);
    document.getElementById("modal").classList.remove("open");
  });

  const spinCard = document.getElementById("spinCard");
  let dragging = false, sx = 0, sy = 0;
  spinCard.addEventListener("pointerdown", e => { dragging = true; sx = e.clientX; sy = e.clientY; spinCard.setPointerCapture(e.pointerId); });
  spinCard.addEventListener("pointermove", e => {
    if (!dragging) return;
    spinCard.style.transform = `rotateY(${(e.clientX - sx) * 0.3}deg) rotateX(${-(e.clientY - sy) * 0.25}deg)`;
  });
  spinCard.addEventListener("pointerup", () => { dragging = false; spinCard.style.transform = "rotateY(0deg) rotateX(0deg)"; });

  const vp = document.getElementById("railViewport");
  const track = document.getElementById("railTrack");
  let rDown = false, start = 0, x = 0;
  vp.addEventListener("pointerdown", e => { rDown = true; start = e.clientX - x; });
  window.addEventListener("pointermove", e => {
    if (!rDown) return;
    const prev = x;
    x = Math.max(-1100, Math.min(80, e.clientX - start));
    track.style.transform = `translateX(${x}px)`;
    const swing = Math.max(-10, Math.min(10, (x - prev) * 0.6));
    document.querySelectorAll(".hanger").forEach(h => h.style.transform = `rotate(${swing}deg)`);
  });
  window.addEventListener("pointerup", () => {
    rDown = false;
    document.querySelectorAll(".hanger").forEach(h => h.style.transform = "rotate(0deg)");
  });

  document.getElementById("openBagBtn").addEventListener("click", () => document.getElementById("bag").classList.add("open"));
  document.getElementById("closeBag").addEventListener("click", () => document.getElementById("bag").classList.remove("open"));
  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (!bag.length) return;
    alert("Order confirmed (demo)!");
    bag = [];
    updateBag();
    document.getElementById("bag").classList.remove("open");
  });
}
