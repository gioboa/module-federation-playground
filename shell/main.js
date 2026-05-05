import { createMotion } from "./motion.js";
import { createLab } from "./lab.js";
import "@fontsource-variable/inter";
import "@fontsource/space-mono/400.css";
import "./style.css";
import {
  createIcons,
  Orbit,
  Rocket,
  Radio,
  Columns2,
  Info,
  Maximize,
  Plus,
  Minus,
  Scan,
  Mouse,
  ChevronLeft,
  ChevronRight,
  X,
  Diameter,
  Sun,
  Weight,
} from "lucide";
const icons = () =>
  createIcons({
    icons: {
      Orbit,
      Rocket,
      Radio,
      Columns2,
      Info,
      Maximize,
      Plus,
      Minus,
      Scan,
      Mouse,
      ChevronLeft,
      ChevronRight,
      X,
      Diameter,
      Sun,
      Weight,
    },
  });
const $ = (q) => document.querySelector(q);
icons();
$("#info").onclick = () => $("dialog").showModal();
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
Promise.all([import("renderer/api"), import("atlas/api")])
  .then(([engine, { planets }]) => start(engine, planets))
  .catch((error) => {
    console.error(error);
    $("article").textContent =
      "Unable to load planets. Check both remotes and reload.";
  });
function start({ stars, render, fly }, planets) {
  stars($("#stars"));
  const sky = fly($("#dust"));
  const ambient = createMotion();
  const motion = $("#motion");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  function setMotion(value) {
    motion.checked = value;
    document.body.classList.toggle("still", !value);
    sky.motion(value);
    ambient.enable(value);
  }
  setMotion(!preference.matches);
  motion.onchange = () => setMotion(motion.checked);
  preference.onchange = () => setMotion(!preference.matches);
  const lab = createLab($("#launch"));
  let view = "explore",
    generation = 0;
  const receiver = $("#receiver");
  async function listen(planet, session) {
    receiver.textContent = "Connecting…";
    try {
      const { receive } = await import("./radio.js");
      if (generation !== session) return;
      const source = await receive();
      if (generation !== session) return;
      const clock = document.createElement("orbit-clock");
      Object.assign(clock, {
        planet: planet.name,
        distance: planet.distance,
        backup: source === "relay",
      });
      const image = render(planet, 384);
      image.style.width =
        (planet.id === 5 ? 180 : planet.id === 6 ? 145 : 90) + "%";
      clock.append(image);
      receiver.replaceChildren(clock);
    } catch (error) {
      if (generation !== session) return;
      console.error(error);
      receiver.textContent = "Both links unavailable. Reload to reconnect.";
    }
  }
  let index = 5,
    other = 2,
    zoom,
    angle,
    drag;
  const scene = $("#scene"),
    dock = $("#dock");
  const metrics = [
    ["diameter", "Diameter", "km"],
    ["sun", "Distance from Sun", "M km"],
    ["weight", "Gravity", "m/s²"],
  ];
  const values = (p) =>
    [p.diameter, p.distance, p.gravity].map((n) => n.toLocaleString("en-US"));
  for (const p of planets) {
    const btn = document.createElement("button");
    btn.append(render(p, 128), p.name);
    btn.onclick = () => select(p.id);
    dock.append(btn);
  }
  const tour = $("#tour");
  let timer;
  function stopTour() {
    clearInterval(timer);
    timer = null;
    tour.ariaPressed = "false";
    tour.textContent = "Start tour";
  }
  tour.onclick = () => {
    if (timer) return stopTour();
    tour.ariaPressed = "true";
    tour.textContent = "Stop tour";
    timer = setInterval(() => select(index + 1, true), 6000);
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopTour();
  });
  $("#info").addEventListener("click", stopTour);
  function select(i, automatic = false) {
    if (timer && !automatic) stopTour();
    if (generation && view === "explore" && i !== index) sky.jump();
    index = (i + 8) % 8;
    if (index === other) other = index === 2 ? 5 : 2;
    const p = planets[index];
    document.body.style.setProperty("--planet", p.color);
    generation++;
    for (const button of document.querySelectorAll("nav button")) {
      document.body.classList.toggle(button.id, view === button.id);
      button.ariaPressed = String(view === button.id);
    }
    Array.from(dock.children).forEach(
      (btn, i) => (btn.ariaPressed = String(i === index)),
    );
    dock.children[index].scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
    receiver.replaceChildren();
    scene.replaceChildren();
    queueMicrotask(ambient.enter);
    if (view === "lab") {
      lab.show(p);
      return;
    }
    lab.close();
    if (view === "signal") {
      listen(p, generation);
      return;
    }
    scene.classList.toggle("saturn", index === 5);
    if (view === "compare") {
      const q = planets[other];
      for (const body of [p, q]) {
        const box = document.createElement("div");
        const image = render(body);
        const factor = body.id === 5 ? 4.75 : body.id === 6 ? 3.8 : 2.06;
        image.style.width =
          (((85 * body.diameter) / Math.max(p.diameter, q.diameter)) * factor) /
            4.75 +
          "%";
        image.style.transform = "rotate(-18deg)";
        box.innerHTML =
          '<select aria-label="' +
          (body === p ? "First" : "Second") +
          ' planet">' +
          planets
            .map(
              (a) =>
                "<option " +
                (a === body ? "selected " : "") +
                (a === p || a === q ? "disabled" : "") +
                ' value="' +
                a.id +
                '">' +
                a.name +
                "</option>",
            )
            .join("") +
          "</select>";
        box.firstChild.onchange = (e) => {
          if (body === p) select(+e.target.value);
          else {
            other = +e.target.value;
            select(index);
          }
        };
        box.prepend(image);
        scene.append(box);
      }
      $("article").innerHTML = metrics
        .map(
          ([, label, unit], i) =>
            `<div>${values(p)[i]} ${unit}<span>${label}</span>${values(q)[i]} ${unit}</div>`,
        )
        .join("");
      return;
    }
    scene.append(render(p));
    reset();
    $("article").innerHTML =
      `<label>0${index + 1} <em></em> ${p.type}</label><h1>${p.name}</h1><p>${p.description}</p><dl>${metrics.map(([icon, title, unit], i) => `<div><dt><i data-lucide="${icon}"></i>${title}</dt><dd>${values(p)[i]} <span>${unit}</span></dd></div>`).join("")}</dl>`;
    icons();
  }
  function update() {
    scene.firstChild.style.transform = `rotate(${angle}deg) scale(${zoom})`;
    $("#plus").disabled = zoom >= 2;
    $("#minus").disabled = zoom <= 0.5;
  }
  function reset() {
    angle = index === 6 ? -74 : -20;
    zoom = 1;
    update();
  }
  function scale(step) {
    if (timer) stopTour();
    zoom = Math.min(2, Math.max(0.5, Math.round((zoom + step) * 10) / 10));
    update();
  }
  scene.onwheel = (e) => {
    if (view === "explore") scale(e.deltaY > 0 ? -0.1 : 0.1);
  };
  scene.onpointerdown = (e) => {
    if (view === "explore") {
      if (timer) stopTour();
      drag = e.clientX;
      scene.setPointerCapture(e.pointerId);
    }
  };
  scene.onpointermove = (e) => {
    if (view === "explore" && drag != null) {
      angle += (e.clientX - drag) * 0.4;
      drag = e.clientX;
      update();
    }
  };
  scene.onlostpointercapture = () => (drag = null);
  $("#plus").onclick = () => scale(0.2);
  $("#minus").onclick = () => scale(-0.2);
  $("#reset").onclick = reset;
  $("#next").onclick = () => select(index + 1);
  $("#prev").onclick = () => select(index - 1);
  for (const button of document.querySelectorAll("nav button")) {
    button.onclick = () => {
      if (view === button.id) return;
      view = button.id;
      select(index);
    };
  }
  document.onkeydown = (e) => {
    if ($("dialog").open || e.composedPath()[0].matches("input,select")) return;
    if (e.key === "ArrowRight") select(index + 1);
    if (e.key === "ArrowLeft") select(index - 1);
  };
  select(index);
}
