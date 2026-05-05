// Seeded value noise keeps every view of a planet consistent.
let seed = 47;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const table = Float32Array.from({ length: 65536 }, random);
function noise(x, y = 0) {
  const a = Math.floor(x),
    b = Math.floor(y),
    i = a + b * 271;
  let u = x - a,
    v = y - b;
  u *= u * (3 - 2 * u);
  v *= v * (3 - 2 * v);
  return (
    (1 - v) * ((1 - u) * table[i & 65535] + u * table[(i + 1) & 65535]) +
    v * ((1 - u) * table[(i + 271) & 65535] + u * table[(i + 272) & 65535])
  );
}
function cloud(x, y = 0) {
  let f = 0;
  for (let k = 1; k <= 64; k *= 2) f += (noise(x * k, y * k) - 0.5) / k ** 0.78;
  return f;
}
const cache = new Map();
export function render(planet, size = 960) {
  const { id, color } = planet,
    key = id + "-" + size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (cache.has(key)) {
    ctx.drawImage(cache.get(key), 0, 0);
    return canvas;
  }
  const image = ctx.createImageData(size, size),
    data = image.data;
  const rgb = color
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16));
  const sat = id === 5,
    ring = sat || id === 6,
    tilt = sat ? 0.31 : 0.21;
  const radius = size / (sat ? 4.75 : id === 6 ? 3.8 : 2.06);
  for (let j = 0, p = 0; j < size; j++)
    for (let i = 0; i < size; i++, p += 4) {
      const x = (i - size / 2) / radius,
        y = (j - size / 2) / radius;
      const d = x * x + y * y,
        r = Math.sqrt(x * x + (y * y) / (tilt * tilt));
      let light = 1,
        alpha = 1,
        [red, green, blue] = rgb;
      if (
        ring &&
        (d > 1 || y > 0) &&
        r > (sat ? 1.19 : 1.55) &&
        r < (sat ? 2.29 : 1.8)
      ) {
        // Multiple translucent ring bands, with a gap between A and B.
        const grain = noise(r * 420) * 0.28 + noise(r * 102) * 0.16;
        alpha = sat
          ? r < 1.53
            ? 0.05 + grain * 0.65
            : r < 1.96
              ? 0.63 + grain
              : r < 2.025
                ? 0.04 + grain * 0.18
                : r < 2.26
                  ? 0.42 + grain
                  : 0.06
          : grain * 0.65;
        if (r > 2.19 && r < 2.206) alpha *= 0.2;
        light = 0.71 + grain * 0.95 + 0.08 * Math.sin(40 * r);
        red = 242;
        green = 222;
        blue = 194;
        if (y < 0 && x > 0)
          light *= Math.min(1, 0.08 + Math.max(0, -y - 0.19) * 10);
      } else if (d <= 1) {
        const z = Math.sqrt(1 - d);
        const lat = y * Math.sqrt(1 - tilt * tilt) + z * tilt,
          lon = Math.atan2(x, z);
        const f = cloud(lon * 4, lat * 5);
        const grit = noise(x * 420, y * 420) - 0.5;
        if (id >= 4 || id === 1) {
          const band = lat + f * (sat ? 0.009 : id === 4 ? 0.09 : 0.18);
          const stripes =
            cloud(band * 10) +
            0.17 * cloud(band * 77) +
            0.06 * noise(band * 400);
          light =
            1 + stripes * (sat ? 0.24 : id === 6 ? 0.06 : 0.38) + grit * 0.04;
          if (sat) {
            const t = Math.abs(lat);
            red = 246;
            green = 207 + stripes * 19;
            blue = 158 + stripes * 36;
            if (t > 0.55) {
              red -= 32;
              green -= 12;
              blue += 4;
            }
            if (t > 0.77) {
              red -= 28;
              green -= 17;
            }
            if (t < 0.18) blue += 20;
            if (lat < -0.36 && lat > -0.4) light *= 0.81;
          }
          if (
            id === 4 &&
            ((x - 0.32) / 0.21) ** 2 + ((lat - 0.39) / 0.092) ** 2 < 1 + f
          ) {
            green *= 0.57;
            blue *= 0.51;
          }
        } else {
          light = 0.93 + f * 0.53 + grit * 0.23;
          if (id === 2) {
            if (f > 0.06) {
              red = 109;
              green = 148;
              blue = 93;
            }
            if (
              cloud(lon * 9, lat * 14 + f * 2) > 0.24 ||
              Math.abs(lat) > 0.9
            ) {
              red = green = blue = 242;
            }
          }
        }
        // Directional illumination plus a thin atmospheric rim.
        const sun = -0.73 * x - 0.47 * y + 0.43 * z;
        light *=
          0.045 +
          1.12 * Math.pow(Math.max(0, sun + 0.08), 0.61) +
          0.21 * Math.exp(-z * 14);
        if (sat && lat > 0 && lat < 0.115 && x < 0.34) light *= 0.5 + lat * 3;
      } else continue;
      data[p] = red * light;
      data[p + 1] = green * light;
      data[p + 2] = blue * light;
      data[p + 3] = 255 * alpha;
    }
  ctx.putImageData(image, 0, 0);
  cache.set(key, canvas);
  return render(planet, size);
}
export function stars(canvas) {
  const ctx = canvas.getContext("2d");
  canvas.width = 2000;
  canvas.height = 1200;
  nebula(ctx);
  for (let i = 0; i < 4700; i++) {
    const x = random() * 2000,
      y = random() * 1200,
      r = random() ** 6 * 1.35 + 0.32;
    ctx.fillStyle = "rgba(215,228,255," + (0.1 + random() * 0.68) + ")";
    ctx.shadowBlur = r > 1.45 ? 7 : 0;
    ctx.shadowColor = "#add5ff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }
}

// Generate a low resolution dust field once, then composite it with the sharp stars.
function nebula(ctx) {
  const dust = document.createElement("canvas");
  const w = (dust.width = 640),
    h = (dust.height = 360);
  const layer = dust.getContext("2d");
  const image = layer.createImageData(w, h);
  for (let y = 0, k = 0; y < h; y++)
    for (let x = 0; x < w; x++, k += 4) {
      const u = x / w,
        v = y / h;
      const turbulence = cloud(5 * u, 4 * v);
      const filament = cloud(11 * u + turbulence, 8 * v + turbulence);
      const d = v + 0.72 * u - 0.97 + 0.32 * turbulence + 0.06 * filament;
      const intensity = Math.exp(-9 * Math.abs(d)) * (0.6 + filament) ** 2;
      const strength = Math.min(1, intensity) * Math.min(1, u * 2);
      image.data[k] = strength * (40 + 70 * u);
      image.data[k + 1] = strength * 78;
      image.data[k + 2] = strength * 155;
      image.data[k + 3] = 255;
    }
  layer.putImageData(image, 0, 0);
  ctx.drawImage(dust, 0, 0, ctx.canvas.width, ctx.canvas.height);
}

// Project a second, nearer layer of stars, stretching trails as the camera accelerates.
export function fly(canvas) {
  const context = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const stars = Array.from({ length: 560 }, () => ({
    x: random() - 0.5,
    y: random() - 0.5,
    z: random(),
    phase: random() * 6.28,
  }));
  let last = 0,
    start = -Infinity,
    frame,
    enabled = !reduced.matches;
  let targetX = 0,
    targetY = 0,
    x = 0,
    y = 0;
  function resize() {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", (event) => {
    targetX = event.clientX / innerWidth - 0.5;
    targetY = event.clientY / innerHeight - 0.5;
  });
  function paint(now) {
    frame = requestAnimationFrame(paint);
    if (now - last < 30) return;
    const dt = Math.min(50, now - last);
    last = now;
    const impulse =
      Math.sin(Math.PI * Math.min(1, Math.max(0, (now - start) / 820))) ** 3;
    const { width: w, height: h } = canvas;
    context.clearRect(0, 0, w, h);
    x += (targetX - x) * 0.065;
    y += (targetY - y) * 0.065;
    context.lineCap = "round";
    for (const star of stars) {
      star.z -= dt * (0.000021 + impulse * 0.0016);
      if (star.z < 0.035) star.z += 1;
      const depth = 1 / star.z;
      const dx = (star.x * w - x * 13) * depth,
        dy = (star.y * h - y * 13) * depth;
      const px = w * 0.61 + dx,
        py = h * 0.47 + dy;
      if (px < 0 || py < 0 || px > w || py > h) continue;
      const length = impulse * 0.13;
      context.strokeStyle = star.phase > 4 ? "#ffcd98" : "#b6dfff";
      context.globalAlpha =
        Math.max(0, 1 - star.z) *
        (0.68 + 0.28 * Math.sin(now * 0.0018 + star.phase));
      context.lineWidth = Math.min(2.6, 0.72 * depth);
      context.beginPath();
      context.moveTo(px, py);
      context.lineTo(px - dx * length + 0.15, py - dy * length);
      context.stroke();
    }
  }
  function resume() {
    cancelAnimationFrame(frame);
    if (enabled && !document.hidden) frame = requestAnimationFrame(paint);
    else context.clearRect(0, 0, canvas.width, canvas.height);
  }
  document.addEventListener("visibilitychange", resume);
  resume();
  return {
    jump() {
      if (enabled) start = performance.now();
    },
    motion(value) {
      enabled = value;
      start = -Infinity;
      resume();
    },
  };
}
