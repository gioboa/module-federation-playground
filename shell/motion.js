// One clock for the overlays. No animation objects outlive a detached view.
export function createMotion() {
  const ticks = document.querySelector(".ticks");
  const satellite = document.querySelector(".satellite");
  const scene = document.querySelector("#scene");
  const dust = document.querySelector("#dust");
  let frame,
    last = 0,
    entered = 0,
    enabled = false;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  let panels = [];
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    targetX = (0.5 - event.clientX / innerWidth) * 24;
    targetY = (0.5 - event.clientY / innerHeight) * 24;
  });
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (now - last < 30) return;
    last = now;
    x += (targetX - x) * 0.12;
    y += (targetY - y) * 0.12;
    const drift = Math.sin(now / 12000);
    dust.style.transform =
      "translate(" + (x + drift * 20) + "px," + (y + drift * 15) + "px)";
    dust.style.opacity = 0.68 + 0.24 * drift;
    const t = Math.max(0, Math.min(1, (now - entered) / 770));
    const ease = 1 - (1 - t) ** 4;
    if (document.body.classList.contains("explore")) {
      ticks.style.transform = "rotate(" + now * 0.0029 + "deg)";
      satellite.style.transform = "rotate(" + now * 0.0124 + "deg)";
      scene.style.transform =
        "translateY(" +
        Math.sin(now / 1600) * 6 +
        "px) scale(" +
        (0.68 + 0.32 * ease) +
        ")";
      scene.style.opacity = ease;
    }
    for (const node of panels) {
      node.style.opacity = ease;
      node.style.translate = "0 " + 15 * (1 - ease) + "px";
    }
    if (t === 1) panels = [];
  }
  function reset() {
    cancelAnimationFrame(frame);
    for (const node of [ticks, satellite, scene, dust, ...panels]) {
      node.style.transform = "";
      node.style.opacity = "";
      node.style.translate = "";
    }
    panels = [];
  }
  function play() {
    reset();
    if (enabled && !document.hidden) frame = requestAnimationFrame(draw);
  }
  document.addEventListener("visibilitychange", play);
  return {
    enable(value) {
      enabled = value;
      play();
    },
    enter() {
      scene.style.transform = "";
      scene.style.opacity = "";
      if (!enabled) return;
      entered = performance.now();
      panels = Array.from(
        document.querySelectorAll(".explore article>*,.compare #scene>div"),
      );
    },
  };
}
