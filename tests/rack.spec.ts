import { expect, test, type Page } from "@playwright/test";

const unit = (page: Page, id: string) => page.locator(`[data-unit="${id}"]`);
const jack = (page: Page, id: string) => page.locator(`[data-jack="${id}"]`);
const cable = (page: Page, from: string, to: string) =>
  page.locator(`[data-cable="${from}>${to}"]`);
const level = async (page: Page) =>
  Number(await page.getByRole("meter", { name: "Output level" }).getAttribute("aria-valuenow"));

async function open(page: Page, patch = "Night shift") {
  await page.goto("/");
  if (patch !== "Night shift") await page.getByRole("button", { name: patch }).click();
  await ready(page);
}
async function ready(page: Page) {
  // Panels appear once rack.json is read. Until then there is nothing to wait for.
  await expect(unit(page, "out")).toHaveAttribute("data-status", "ready");
  await expect(page.locator('.unit:not([data-status="ready"])')).toHaveCount(0, { timeout: 20_000 });
}
async function drag(page: Page, from: string, to: { x: number; y: number }) {
  const start = (await jack(page, from).locator("i").boundingBox())!;
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}
async function middle(page: Page, id: string) {
  const box = (await jack(page, id).locator("i").boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Headless browsers without a sound device keep every AudioContext suspended. */
async function needsAudio(page: Page) {
  const running = await page.evaluate(async () => {
    const ctx = new AudioContext();
    await Promise.race([ctx.resume(), new Promise((done) => setTimeout(done, 1500))]);
    const { state } = ctx;
    void ctx.close();
    return state === "running";
  });
  test.skip(!running, "This browser cannot start audio here");
}
async function play(page: Page) {
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
  await needsAudio(page);
}

let problems: string[];
test.beforeEach(({ page }) => {
  problems = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("console", (message) => message.type() === "error" && problems.push(message.text()));
});

test("loads six remotes from their own origins", async ({ page }) => {
  const origins = new Set<string>();
  page.on("request", (request) => origins.add(new URL(request.url()).port));
  await open(page);

  await expect(page.locator(".unit")).toHaveCount(7);
  for (const port of [5201, 5202, 5203, 5204, 5205, 5206]) expect(origins).toContain(String(port));
  await expect(unit(page, "steps").getByRole("group", { name: "Note pattern" })).toBeVisible();
  await expect(unit(page, "voice").getByRole("radio", { name: "sawtooth" })).toBeChecked();
  await expect(unit(page, "drums").getByRole("button", { name: "kick step 1", exact: true })).toBeVisible();
  await expect(unit(page, "echo").getByRole("radio", { name: "3/16" })).toBeChecked();
  await expect(unit(page, "chaos").getByRole("img", { name: "Lorenz attractor" })).toBeVisible();
  const scope = unit(page, "voltage_scope");
  await expect(
    scope.getByRole("img", { name: "Sound visualizer" }).or(scope.getByText("needs WebGL 2")),
  ).toBeVisible();
  await expect(page.locator("[data-cable]")).toHaveCount(8);
  expect(problems).toEqual([]);
});

test("requests a remote only when its unit is added", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Empty rack" }).click();
  // The hash now describes an empty rack, so a reload starts without remotes.
  await expect.poll(() => page.evaluate(() => atob(location.hash.slice(1)))).toContain('"units":[]');
  const ports: string[] = [];
  page.on("request", (request) => ports.push(new URL(request.url()).port));
  await page.reload();
  await ready(page);
  expect(ports.filter((port) => port !== "5200")).toEqual([]);

  await page.locator("#catalog").getByRole("button", { name: /^Voice/ }).click();
  await expect(unit(page, "voice")).toHaveAttribute("data-status", "ready");
  expect(new Set(ports.filter((port) => port !== "5200"))).toEqual(new Set(["5202"]));
});

test("shares one clock between React and Svelte", async ({ page }) => {
  await open(page);
  await play(page);
  await expect(page.locator('[data-unit="steps"] [data-active]')).toHaveCount(1);
  await expect(page.locator('[data-unit="drums"] [aria-label="kick"] .now')).toHaveCount(1);
  const samples = await page.evaluate(async () => {
    const seen: [number, number][] = [];
    while (seen.length < 40) {
      await new Promise((done) => setTimeout(done, 40));
      const columns = [...document.querySelectorAll('[data-unit="steps"] [role="group"] > div')];
      const pads = [...document.querySelectorAll('[data-unit="drums"] [aria-label="kick"] button')];
      seen.push([
        columns.findIndex((column) => column.hasAttribute("data-active")),
        pads.findIndex((pad) => pad.classList.contains("now")),
      ]);
    }
    return seen;
  });
  expect(new Set(samples.map(([steps]) => steps)).size).toBeGreaterThan(6);
  // The frameworks render in separate tasks, so a sample can land between them.
  // Anything beyond one step apart would mean two clocks.
  const gaps = samples.map(([steps, drums]) => (drums - steps + 16) % 16);
  expect(gaps.every((gap) => [0, 1, 15].includes(gap))).toBe(true);
  expect(gaps.filter((gap) => gap === 0).length).toBeGreaterThan(samples.length * 0.7);

  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.locator('[data-unit="steps"] [data-active]')).toHaveCount(0);
});

test("sound follows the cables", async ({ page }) => {
  await open(page);
  expect(await level(page)).toBe(0);
  await play(page);
  await expect.poll(() => level(page)).toBeGreaterThan(30);

  await jack(page, "out.in").focus();
  await page.keyboard.press("Delete");
  await expect(cable(page, "voltage_scope.thru", "out.in")).toHaveCount(0);
  await expect.poll(() => level(page)).toBe(0);

  await drag(page, "drums.mix", await middle(page, "out.in"));
  await expect(cable(page, "drums.mix", "out.in")).toHaveCount(1);
  await expect.poll(() => level(page)).toBeGreaterThan(30);
});

test("moves a cable by pulling its plug", async ({ page }) => {
  await open(page);
  await drag(page, "voltage_scope.flash", await middle(page, "echo.time"));
  await expect(cable(page, "drums.kick", "voltage_scope.flash")).toHaveCount(0);
  await expect(cable(page, "drums.kick", "echo.time")).toHaveCount(1);

  const heading = (await unit(page, "drums").getByRole("heading").boundingBox())!;
  await drag(page, "echo.time", heading);
  await expect(cable(page, "drums.kick", "echo.time")).toHaveCount(0);
});

test("patches with the keyboard", async ({ page }) => {
  await open(page);
  await jack(page, "chaos.y").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('[data-cable="loose"]')).toHaveCount(1);
  await jack(page, "echo.time").focus();
  await page.keyboard.press("Enter");
  await expect(cable(page, "chaos.y", "echo.time")).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveText("Connected Chaos y to Echo time");

  await jack(page, "chaos.z").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.locator('[data-cable="loose"]')).toHaveCount(0);
});

test("refuses to join two outputs", async ({ page }) => {
  await open(page);
  await drag(page, "steps.pitch", await middle(page, "voice.out"));
  await expect(page.getByRole("status")).toHaveText("A cable runs from an output to an input.");
  await expect(page.locator("[data-cable]")).toHaveCount(8);
});

test("runs the worklet served by the Chaos remote", async ({ page }) => {
  await open(page, "Empty rack");
  await page.locator("#catalog").getByRole("button", { name: /^Chaos/ }).click();
  await expect(unit(page, "chaos")).toHaveAttribute("data-status", "ready");
  // Top speed pushes the attractor into the audible range.
  await unit(page, "chaos").getByRole("slider", { name: "Speed" }).focus();
  await page.keyboard.press("End");
  await drag(page, "chaos.x", await middle(page, "out.in"));
  await play(page);
  await expect.poll(() => level(page)).toBeGreaterThan(20);
});

test("keeps independent copies of one unit", async ({ page }) => {
  await open(page);
  await page.locator("#catalog").getByRole("button", { name: /^Voice/ }).click();
  const second = unit(page, "voice2");
  await expect(second.getByRole("heading")).toHaveText("Voice 2");
  await second.getByRole("radio", { name: "square" }).click();
  await expect(second.getByRole("radio", { name: "square" })).toBeChecked();
  await expect(unit(page, "voice").getByRole("radio", { name: "sawtooth" })).toBeChecked();

  await page.getByRole("button", { name: "Remove Voice", exact: true }).click();
  await expect(unit(page, "voice")).toHaveCount(0);
  await expect(page.locator("[data-cable]")).toHaveCount(4);
  await expect(second.getByRole("radio", { name: "square" })).toBeChecked();
});

test("restores knobs, notes and cables from the link", async ({ page, context }) => {
  await open(page);
  const cutoff = unit(page, "voice").getByRole("slider", { name: "Cutoff" });
  await expect(cutoff).toHaveAttribute("aria-valuenow", "520");
  await cutoff.focus();
  await page.keyboard.press("End");
  const note = unit(page, "steps").getByRole("button", { name: "Step 2, note 8" });
  await note.click();
  await unit(page, "drums").getByRole("button", { name: "clap step 1", exact: true }).click();
  await unit(page, "echo").getByRole("radio", { name: "1/4" }).click();
  await jack(page, "voice.cutoff").focus();
  await page.keyboard.press("Delete");
  await page.waitForTimeout(600);

  const copy = await context.newPage();
  await copy.goto(page.url());
  await ready(copy);
  await expect(unit(copy, "voice").getByRole("slider", { name: "Cutoff" })).toHaveAttribute("aria-valuenow", "9000");
  await expect(unit(copy, "steps").getByRole("button", { name: "Step 2, note 8" })).toHaveAttribute("aria-pressed", "true");
  await expect(unit(copy, "drums").getByRole("button", { name: "clap step 1", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(unit(copy, "echo").getByRole("radio", { name: "1/4" })).toBeChecked();
  await expect(copy.locator("[data-cable]")).toHaveCount(7);
});

test("ignores links that are not patches", async ({ page }) => {
  const hostile = btoa(
    JSON.stringify({
      bpm: "fast",
      units: [
        { id: "x", type: "https://example.com/remoteEntry.js" },
        { id: 'a"]', type: "voice" },
        { id: "ok", type: "voice", state: { wave: "<b>", cutoff: "loud" } },
      ],
      cables: [{ from: "x.out", to: "out.in" }, null],
    }),
  );
  await page.goto(`/#${hostile}`);
  await ready(page);
  await expect(page.locator(".unit")).toHaveCount(2);
  await expect(unit(page, "ok").getByRole("radio", { name: "sawtooth" })).toBeChecked();

  await page.goto("/#nonsense");
  await page.reload();
  await expect(page.locator(".unit")).toHaveCount(7);
});

for (const { id, port, cables } of [
  { id: "steps", port: 5201, cables: 6 },
  { id: "echo", port: 5204, cables: 6 },
  { id: "voltage_scope", port: 5206, cables: 4 },
]) {
  test(`keeps playing without ${id} and recovers`, async ({ page }) => {
    const pattern = `http://localhost:${port}/**`;
    await page.route(pattern, (route) => route.abort());
    await page.goto("/");
    await expect(unit(page, id)).toHaveAttribute("data-status", "failed", { timeout: 20_000 });
    await expect(page.locator('.unit[data-status="ready"]')).toHaveCount(6);
    await expect(page.locator("[data-cable]")).toHaveCount(cables);

    // A retry during the outage must not break the next one.
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
    await page.unroute(pattern);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(unit(page, id)).toHaveAttribute("data-status", "ready");
    await expect(page.locator("[data-cable]")).toHaveCount(8);

    await play(page);
    await expect.poll(() => level(page)).toBeGreaterThan(30);
  });
}

test("draws the sound in the Rspack remote", async ({ page }) => {
  await open(page);
  const canvas = unit(page, "voltage_scope").locator("canvas");
  test.skip(!(await canvas.count()), "This browser has no WebGL 2 here");
  const silent = await canvas.screenshot();
  await play(page);
  await page.waitForTimeout(1500);
  const loud = await canvas.screenshot();
  // PNG size is a fair stand-in for detail: a dark ring compresses to little.
  expect(loud.length).toBeGreaterThan(silent.length * 1.3);
});

test("fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
