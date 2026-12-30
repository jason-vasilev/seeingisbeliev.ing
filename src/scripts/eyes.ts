// Why: the eyes are the identity of the site, and they must watch the visitor.
// One listener serves every pair of eyes on the page. Each eye turns toward
// the pointer on its own, so the pair converges on what is close.

const REST_DISTANCE = 1.5; // In eye widths: the pupil reaches its rim here.

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const eyes = [...document.querySelectorAll<SVGGElement>("[data-eye]")];

let pointerX = 0;
let pointerY = 0;
let frame = 0;

function look() {
  frame = 0;
  for (const eye of eyes) {
    const box = eye.getBoundingClientRect();
    if (box.width === 0) continue;
    const dx = pointerX - (box.left + box.width / 2);
    const dy = pointerY - (box.top + box.height / 2);
    const distance = Math.hypot(dx, dy);
    // Far pointers move the pupil to the rim; near ones only part of the way.
    const reach = Math.min(1, distance / (box.width * REST_DISTANCE));
    const scale = distance === 0 ? 0 : reach / distance;
    eye.style.setProperty("--look-x", (dx * scale).toFixed(3));
    eye.style.setProperty("--look-y", (dy * scale).toFixed(3));
  }
}

function onPointer(event: PointerEvent) {
  pointerX = event.clientX;
  pointerY = event.clientY;
  // CSS stops the idle animation once the eyes have something to follow.
  document.documentElement.dataset.eyes = "tracking";
  frame ||= requestAnimationFrame(look);
}

function start() {
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("pointerdown", onPointer, { passive: true });
}

function stop() {
  window.removeEventListener("pointermove", onPointer);
  window.removeEventListener("pointerdown", onPointer);
  delete document.documentElement.dataset.eyes;
  for (const eye of eyes) {
    eye.style.removeProperty("--look-x");
    eye.style.removeProperty("--look-y");
  }
}

if (eyes.length > 0) {
  if (!reducedMotion.matches) start();
  reducedMotion.addEventListener("change", () => (reducedMotion.matches ? stop() : start()));
}
