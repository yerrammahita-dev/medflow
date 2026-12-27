// File dedicated to the skiing-style side inspector and 3D spin
function showProductInspector(id) {
  const item = MEDFLOW_PRODUCTS.find(x => x.id === id);
  if (!item) return;
  const card = document.getElementById("inspectorCard");
  document.getElementById("inspImg").src = item.img;
  document.getElementById("inspTitle").textContent = item.name;
  document.getElementById("inspPrice").textContent = `$${item.price.toFixed(2)}`;
  document.getElementById("inspDesc").textContent = item.desc;
  document.getElementById("inspCat").textContent = item.cat === "apparel" ? "APPAREL" : "EQUIPMENT & FOOTWEAR";
  card.classList.add("open");
  card.setAttribute("aria-hidden", "false");
}

function hideInspector() {
  const card = document.getElementById("inspectorCard");
  card.classList.remove("open");
  card.setAttribute("aria-hidden", "true");
}

// Drag-to-spin realistic physics logic (like skiing modal)
function initInspSpin() {
  const viewer = document.getElementById("spinViewer");
  let dragging = false, startX = 0, startY = 0, rotX = 0, rotY = 0;

  viewer.addEventListener("pointerdown", e => {
    dragging = true;
    startX = e.clientX; startY = e.clientY;
    viewer.setPointerCapture(e.pointerId);
    viewer.style.transition = "none";
  });
  viewer.addEventListener("pointermove", e => {
    if (!dragging) return;
    rotY = Math.max(-35, Math.min(35, (e.clientX - startX) * 0.3));
    rotX = Math.max(-25, Math.min(25, -(e.clientY - startY) * 0.25));
    viewer.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg)`;
  });
  viewer.addEventListener("pointerup", () => {
    dragging = false;
    viewer.style.transition = "transform 0.4s ease-out";
    viewer.style.transform = "rotateY(0deg) rotateX(0deg)";
  });
}
