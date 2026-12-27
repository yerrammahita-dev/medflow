const CYCLE_SECONDS = 20;

let colorIdx = 0;
let remainingSec = CYCLE_SECONDS;
let shiftPaused = false;
let filterCat = "all";
let inspectedItem = null;
let chosenSize = "M";
let bag = [];

boot();

function boot() {
  renderSwatches();
  renderUniformList();
  renderCatalog();
  renderOverheadRail();
  selectPalette(0);
  wireEvents();
  runShiftClock();
}

function selectPalette(index) {
  colorIdx = (index + SCRUB_PALETTES.length) % SCRUB_PALETTES.length;
  const pal = SCRUB_PALETTES[colorIdx];
  remainingSec = CYCLE_SECONDS;

  document.documentElement.style.setProperty("--scrub", pal.hex);
  document.documentElement.style.setProperty("--scrub-soft", pal.soft);
  document.documentElement.style.setProperty("--tint", pal.tint);
  document.documentElement.style.setProperty("--ink", pal.lightInk ? "#ffffff" : "#0f172a");

  document.getElementById("activeColorLabel").textContent = pal.name;
  updateCountdownUI();

  document.querySelectorAll("[data-pidx]").forEach(el => {
    el.classList.toggle("active", Number(el.dataset.pidx) === colorIdx);
  });
}

function updateCountdownUI() {
  document.getElementById("countdownText").textContent = `${remainingSec}s`;
  const pct = Math.max(0, (remainingSec / CYCLE_SECONDS) * 100);
  document.getElementById("timerFill").style.width = `${pct}%`;
}

function runShiftClock() {
  setInterval(() => {
    if (shiftPaused) return;
    remainingSec -= 1;
    if (remainingSec <= 0) {
      selectPalette(colorIdx + 1);
    } else {
      updateCountdownUI();
    }
  }, 1000);
}

function renderSwatches() {
  document.getElementById("topSwatches").innerHTML = SCRUB_PALETTES.map((p, i) =>
    `<button type="button" class="swatch-dot" data-pidx="${i}" style="background:${p.hex}" title="${p.name}" onclick="selectPalette(${i})"></button>`
  ).join("");

  document.getElementById("paletteGrid").innerHTML = SCRUB_PALETTES.map((p, i) =>
    `<button type="button" class="palette-btn" data-pidx="${i}" onclick="selectPalette(${i})"><i style="background:${p.hex}"></i>${p.name}</button>`
  ).join("");
}

function renderUniformList() {
  document.getElementById("uniformList").innerHTML = CATALOG.map((item, idx) => `
    <li onclick="inspectProduct('${item.id}')">
      <span><strong>${idx + 1}.</strong> ${item.name} — $${item.price.toFixed(2)}</span>
      <a href="#scrubs-shop" onclick="event.stopPropagation()" style="font-size:12px;font-weight:700;">Shop scrub →</a>
    </li>
  `).join("");
}

function renderCatalog() {
  const list = filterCat === "all" ? CATALOG : CATALOG.filter(i => i.cat === filterCat);
  document.getElementById("productGrid").innerHTML = list.map(item => `
    <article class="p-card">
      <div class="p-photo" onclick="inspectProduct('${item.id}')">
        <img src="${item.img}" alt="${item.name}" />
        <div class="color-wash"></div>
      </div>
      <div class="p-body">
        <strong>${item.name}</strong>
        <span class="p-sub">${item.fit}</span>
        <strong>$${item.price.toFixed(2)}</strong>
        <div class="p-foot">
          <select id="sz-${item.id}">
            <option>XS</option><option>S</option><option selected>M</option><option>L</option><option>XL</option>
          </select>
          <button type="button" class="btn-solid" onclick="quickAdd('${item.id}')">Add</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderOverheadRail() {
  document.getElementById("railTrack").innerHTML = [...CATALOG, ...CATALOG].map(item => `
    <div class="rail-hanger">
      <div class="hanger-pin"></div>
      <div class="hanger-card" onclick="inspectProduct('${item.id}')">
        <div class="p-photo"><img src="${item.img}" alt="${item.name}" draggable="false" /><div class="color-wash"></div></div>
        <p>${item.name}</p>
      </div>
    </div>
  `).join("");
}

function inspectProduct(id) {
  const item = CATALOG.find(x => x.id === id);
  if (!item) return;
  inspectedItem = item;
  document.getElementById("inspCat").textContent = item.cat === "apparel" ? "APPAREL" : "EQUIPMENT & FOOTWEAR";
  document.getElementById("inspImg").src = item.img;
  document.getElementById("inspTitle").textContent = item.name;
  document.getElementById("inspPrice").textContent = `$${item.price.toFixed(2)}`;
  document.getElementById("inspDesc").textContent = item.desc;
  document.getElementById("inspFit").textContent = item.fit;
  document.getElementById("inspectorCard").classList.add("open");
}

function quickAdd(id) {
  const item = CATALOG.find(x => x.id === id);
  const sz = document.getElementById(`sz-${id}`).value;
  addToBag(item, sz);
}

function addToBag(item, size) {
  const colorName = SCRUB_PALETTES[colorIdx].name;
  const existing = bag.find(b => b.id === item.id && b.size === size && b.color === colorName);
  if (existing) {
    existing.qty += 1;
  } else {
    bag.push({ id: item.id, title: item.name, price: item.price, size, color: colorName, qty: 1 });
  }
  renderBag();
  openBag();
}

function changeQty(index, delta) {
  bag[index].qty += delta;
  if (bag[index].qty <= 0) bag.splice(index, 1);
  renderBag();
}

function renderBag() {
  const count = bag.reduce((sum, x) => sum + x.qty, 0);
  const total = bag.reduce((sum, x) => sum + x.price * x.qty, 0);
  document.getElementById("bagCount").textContent = count;
  document.getElementById("bagTotal").textContent = `$${total.toFixed(2)}`;

  document.getElementById("bagItems").innerHTML = bag.length
    ? bag.map((x, i) => `
      <div class="bag-row">
        <div>
          <strong>${x.title}</strong><br>
          <small>${x.color} · Size ${x.size} · $${x.price.toFixed(2)}</small>
        </div>
        <div class="qty-controls">
          <button type="button" onclick="changeQty(${i}, -1)">-</button>
          <span>${x.qty}</span>
          <button type="button" onclick="changeQty(${i}, 1)">+</button>
        </div>
      </div>
    `).join("")
    : "<p>Your shift bag is empty.</p>";
}

function openBag() {
  document.getElementById("bagPanel").classList.add("open");
  document.getElementById("bagBackdrop").classList.add("open");
}

function closeBag() {
  document.getElementById("bagPanel").classList.remove("open");
  document.getElementById("bagBackdrop").classList.remove("open");
}

function wireEvents() {
  window.addEventListener("scroll", () => {
    const drop = Math.min(window.scrollY * 0.45, 95);
    document.querySelectorAll(".iv-pole").forEach(el => el.style.setProperty("--drop", `${drop}px`));
  });

  const shiftBtn = document.getElementById("toggleShiftBtn");
  const docRig = document.getElementById("doctorRig");
  const corridor = document.getElementById("corridorBg");

  shiftBtn.addEventListener("click", () => {
    shiftPaused = !shiftPaused;
    docRig.classList.toggle("walking", !shiftPaused);
    corridor.classList.toggle("moving", !shiftPaused);
    shiftBtn.textContent = shiftPaused ? "▶ Resume Shift" : "⏸ Pause Shift";
  });

  document.querySelectorAll(".hotspot").forEach(spot => {
    spot.addEventListener("click", () => inspectProduct(spot.dataset.item));
  });

  document.getElementById("closeInspector").addEventListener("click", () => {
    document.getElementById("inspectorCard").classList.remove("open");
  });

  document.getElementById("inspShopLink").addEventListener("click", () => {
    document.getElementById("inspectorCard").classList.remove("open");
  });

  document.querySelectorAll("#inspSizes button").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#inspSizes button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      chosenSize = btn.dataset.sz;
    });
  });

  document.getElementById("inspAddBtn").addEventListener("click", () => {
    if (inspectedItem) addToBag(inspectedItem, chosenSize);
  });

  // 3D drag-to-spin in inspector card
  const stage = document.getElementById("spinStage");
  let dragging = false, sx = 0, sy = 0;
  stage.addEventListener("pointerdown", e => {
    dragging = true; sx = e.clientX; sy = e.clientY;
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", e => {
    if (!dragging) return;
    stage.style.transform = `rotateY(${(e.clientX - sx) * 0.35}deg) rotateX(${-(e.clientY - sy) * 0.3}deg)`;
  });
  stage.addEventListener("pointerup", () => {
    dragging = false;
    stage.style.transform = "rotateY(0deg) rotateX(0deg)";
  });

  document.querySelectorAll(".filter-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      filterCat = pill.dataset.filter;
      renderCatalog();
    });
  });

  document.getElementById("addFullUniformBtn").addEventListener("click", () => {
    CATALOG.forEach(item => addToBag(item, "M"));
  });

  // Draggable overhead scrub track
  const vp = document.getElementById("railViewport");
  const track = document.getElementById("railTrack");
  let pulling = false, startX = 0, posX = 0;

  vp.addEventListener("pointerdown", e => {
    pulling = true;
    startX = e.clientX - posX;
  });

  window.addEventListener("pointermove", e => {
    if (!pulling) return;
    const prevX = posX;
    posX = Math.max(-1050, Math.min(80, e.clientX - startX));
    track.style.transform = `translateX(${posX}px)`;
    const swing = Math.max(-12, Math.min(12, (posX - prevX) * 0.65));
    document.querySelectorAll(".rail-hanger").forEach(h => {
      h.style.transform = `rotate(${swing}deg)`;
    });
  });

  window.addEventListener("pointerup", () => {
    pulling = false;
    document.querySelectorAll(".rail-hanger").forEach(h => {
      h.style.transform = "rotate(0deg)";
    });
  });

  document.getElementById("openBagBtn").addEventListener("click", openBag);
  document.getElementById("closeBagBtn").addEventListener("click", closeBag);
  document.getElementById("bagBackdrop").addEventListener("click", closeBag);
  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (!bag.length) return;
    alert("Demo shift order placed!");
    bag = [];
    renderBag();
    closeBag();
  });
}
