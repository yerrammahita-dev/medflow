// Main application logic
let currentCIdx = 0;
let activeTab = "all";
let shiftBag = [];

startMedflow();

function startMedflow() {
  renderSwatchesNav();
  renderLookList();
  renderCardGrid();
  renderRailTrack();
  renderDetailedNurseFigure(); // Dynamically build realistic nurse
  applyScrubPalette(0);
  wireAppEvents();
  initInspSpin(); // Call spin init from inspector.js
  initDetailedHospital(); // Call hospital film init from hospital.js
}

function applyScrubPalette(index) {
  currentCIdx = (index + SCRUB_PALETTES.length) % SCRUB_PALETTES.length;
  const pal = SCRUB_PALETTES[currentCIdx];
  document.documentElement.style.setProperty("--color", pal.hex);
  document.documentElement.style.setProperty("--soft", pal.soft);
  document.documentElement.style.setProperty("--tint", pal.tint);
  document.documentElement.style.setProperty("--text-on-color", pal.lightInk ? "#ffffff" : "#0f172a");
  document.querySelectorAll("[data-pidx]").forEach(el => el.classList.toggle("active", Number(el.dataset.pidx) === currentCIdx));
}

// Build the realistic walking nurse container & hotspots (Skiing style)
function renderDetailedNurseFigure() {
  const container = document.getElementById("nurseRigLayer");
  const rig = document.createElement("div");
  rig.id = "doctorFigureRig";
  rig.className = "rig-box walking";

  // Realistic Walking Nurse Placeholder (Replace URL with real assets)
  const photo = document.createElement("img");
  photo.src = "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=85";
  photo.alt = "Highly realistic detailed walking nurse figure";
  photo.className = "nurse-photo";
  rig.appendChild(photo);

  // Hotspots Right On Character (Skiing style)
  CATALOG.forEach((item, idx) => {
    const btn = document.createElement("button");
    btn.className = "spot";
    // Example spot coordinates — tweak these to match your real nurse photo!
    if (item.id === "vneck-top") { btn.style.top="45%"; btn.style.left="50%"; }
    if (item.id === "jogger-pants") { btn.style.top="65%"; btn.style.left="45%"; }
    if (item.id === "lab-coat") { btn.style.top="55%"; btn.style.left="35%"; }
    if (item.id === "stethoscope") { btn.style.top="35%"; btn.style.left="55%"; }
    if (item.id === "clogs") { btn.style.top="85%"; btn.style.left="53%"; }
    btn.textContent = idx + 1;
    btn.title = item.name;
    btn.onclick = () => showProductInspector(item.id); // Call show from inspector.js
    rig.appendChild(btn);
  });

  container.appendChild(rig);
}

function renderSwatchesNav() {
  const row = document.getElementById("navSwatches");
  const grid = document.getElementById("paletteGrid");
  row.innerHTML = grid.innerHTML = "";
  SCRUB_PALETTES.forEach((pal, i) => {
    row.innerHTML += `<button type="button" class="dot" data-pidx="${i}" style="background:${pal.hex}" title="${pal.name}" onclick="applyScrubPalette(${i})"></button>`;
    grid.innerHTML += `<button type="button" class="chip" data-pidx="${i}" onclick="applyScrubPalette(${i})"><i style="background:${pal.hex}"></i>${pal.name}</button>`;
  });
}

function renderLookList() {
  document.getElementById("wholeList").innerHTML = MEDFLOW_PRODUCTS.map((item, i) =>
    `<li onclick="showProductInspector('${item.id}')"><strong>${i + 1}.</strong> ${item.name} — $${item.price.toFixed(2)}</li>`
  ).join("");
}

function renderCardGrid() {
  const list = activeTab === "all" ? MEDFLOW_PRODUCTS : MEDFLOW_PRODUCTS.filter(i => i.cat === activeTab);
  document.getElementById("cardsGrid").innerHTML = list.map(item => `
    <article class="card">
      <div class="photo-tint-wrap" onclick="showProductInspector('${item.id}')"><img src="${item.img}" alt="${item.name}" /><div class="tint-layer"></div></div>
      <div class="p-body">
        <strong>${item.name}</strong>
        <div class="card-price-line">
          <span class="p-price">$${item.price.toFixed(2)}</span>
          <button class="add-btn" onclick="quickBagAdd('${item.id}')">Add</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderRailTrack() {
  document.getElementById("cableTrack").innerHTML = [...MEDFLOW_PRODUCTS, ...MEDFLOW_PRODUCTS].map(item => `
    <div class="rail-hanger">
      <div class="hook"></div>
      <div class="hanger-card" onclick="showProductInspector('${item.id}')">
        <div class="photo-tint-wrap"><img src="${item.img}" alt="${item.name}" draggable="false" /><div class="tint-layer"></div></div>
        <p>${item.name}</p>
      </div>
    </div>
  `).join("");
}

function quickBagAdd(id) {
  const item = MEDFLOW_PRODUCTS.find(x => x.id === id);
  addToBag(item, "M");
}

function addToBag(item, size) {
  shiftBag.push({ ...item, size, color: SCRUB_PALETTES[currentCIdx].name });
  updateBagUI();
}

function updateBagUI() {
  document.getElementById("bagCount").textContent = shiftBag.length;
  document.getElementById("bagTotal").textContent = `$${shiftBag.reduce((s, x) => s + x.price, 0).toFixed(2)}`;
  document.getElementById("bagItems").innerHTML = shiftBag.length
    ? shiftBag.map(item => `<div class="bag-row"><div><strong>${item.name}</strong><br><small>${item.color} · Size ${item.size}</small></div><div>$${item.price.toFixed(2)}</div></div>`).join("")
    : "<p>Shift bag is empty.</p>";
  document.getElementById("bagDrawer").classList.add("open");
}

function wireAppEvents() {
  document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
    t.classList.add("active");
    activeTab = t.dataset.cat;
    renderCardGrid();
  }));
  document.getElementById("closeInspector").onclick = hideInspector; // Use function from inspector.js
  document.getElementById("closeBag").onclick = () => document.getElementById("bagDrawer").classList.remove("open");
  document.getElementById("openBagBtn").onclick = () => document.getElementById("bagDrawer").classList.add("open");

  // Draggable Overhead Track
  const vp = document.getElementById("cableViewport");
  const track = document.getElementById("cableTrack");
  let pulling = false, startX = 0, currentX = 0;
  vp.addEventListener("pointerdown", e => { pulling = true; startX = e.clientX - currentX; });
  window.addEventListener("pointermove", e => {
    if (!pulling) return;
    const prevX = currentX;
    currentX = Math.max(-1100, Math.min(80, e.clientX - startX));
    track.style.transform = `translateX(${currentX}px)`;
    const swing = Math.max(-10, Math.min(10, (currentX - prevX) * 0.7));
    document.querySelectorAll(".rail-hanger").forEach(h => h.style.transform = `rotate(${swing}deg)`);
  });
  window.addEventListener("pointerup", () => {
    pulling = false;
    document.querySelectorAll(".rail-hanger").forEach(h => h.style.transform = "rotate(0deg)");
  });
}
