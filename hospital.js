// File dedicated to the moving detailed hospital environment
function initDetailedHospital() {
  const heroPhoto = document.getElementById("heroPhoto");
  // If video is present, handle autoplay/pause on scroll
  // const heroVideo = document.getElementById("heroVideo");

  // Dropping IV Poles on scroll (Skiing effect)
  window.addEventListener("scroll", () => {
    const drop = Math.min(window.scrollY * 0.45, 90);
    document.querySelectorAll(".iv-drop").forEach(el => {
      el.style.setProperty("--drop", `${drop}px`);
    });
  }, { passive: true });

  // Pause/Resume detailed motion button
  const toggleBtn = document.getElementById("toggleMotionBtn");
  const rigBox = document.getElementById("doctorFigureRig"); // Created dynamically by main script
  const stageBg = document.getElementById("stageMedia");

  toggleBtn.addEventListener("click", () => {
    const moving = stageBg.classList.toggle("moving");
    rigBox.classList.toggle("walking", moving);
    toggleBtn.textContent = moving ? "⏸ Pause shift film" : "▶ Resume detailed motion";
  });
}
