import { test, expect } from "@playwright/test";

const manifest = "http://localhost:5175/mf-manifest.json";
const entries = [5174, 5175].map(
  (port) => "http://localhost:" + port + "/remoteEntry.js",
);
test("cold start loads each remote once and navigation reuses both", async ({
  page,
}, info) => {
  const errors = [],
    responses = [],
    requests = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (["warning", "error"].includes(msg.type())) errors.push(msg.text());
  });
  page.on("requestfailed", (r) => errors.push([r.url(), r.failure()]));
  page.on("request", (r) => requests.push(r.url()));
  page.on("response", (r) => {
    responses.push({
      url: r.url(),
      status: r.status(),
      type: r.request().resourceType(),
    });
    if (!r.ok()) errors.push([r.status(), r.url()]);
  });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await page.evaluate(() => document.fonts.ready);
  const remoteRequests = () =>
    requests.filter((url) => ["5174", "5175"].includes(new URL(url).port));
  const initial = remoteRequests();
  await page.locator("#compare").click();
  await page.locator("#explore").click();
  await page.locator("#next").click();
  await expect(page.locator("h1")).toHaveText("Uranus");
  await page.waitForLoadState("networkidle");
  await info.attach("network.json", {
    body: JSON.stringify({ responses, errors }, null, 2),
    contentType: "application/json",
  });
  console.log(
    responses.length,
    "HTTP responses,",
    errors.length,
    "errors or warnings",
  );
  expect(errors).toEqual([]);
  expect(remoteRequests()).toEqual(initial);
  for (const target of [manifest, ...entries])
    expect(initial.filter((url) => url === target)).toHaveLength(1);
  for (const port of [5174, 5175]) {
    const modules = initial.filter(
      (url) =>
        new URL(url).port === String(port) &&
        /\/api(?:-[\w-]+)?\.js$/.test(new URL(url).pathname),
    );
    expect(modules).toHaveLength(1);
  }
});
test("atlas manifest resolves to the correct ESM entry and exposure", async ({
  request,
}) => {
  const response = await request.get(manifest);
  expect(response.ok()).toBeTruthy();
  const { metaData, exposes } = await response.json();
  expect(metaData.remoteEntry.type).toBe("module");
  expect(new URL(metaData.remoteEntry.name, metaData.publicPath).href).toBe(
    entries[1],
  );
  expect(exposes.map((e) => e.path)).toContain("./api");
});

test("trace host initialization aliases", async ({ page }, info) => {
  const session = await page.context().newCDPSession(page);
  const calls = [];
  session.on("Network.requestWillBeSent", ({ request, initiator }) => {
    const path = new URL(request.url).pathname;
    if (!/hostAutoInit|\/hostInit-/.test(path)) return;
    calls.push({
      path,
      from: initiator.stack?.callFrames[0]?.url || initiator.type,
    });
  });
  await session.send("Network.enable");
  const scripts = [];
  page.on("response", (response) => {
    if (/hostAutoInit|\/hostInit-/.test(new URL(response.url()).pathname))
      scripts.push(response);
  });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Saturn");
  await page.waitForLoadState("networkidle");
  const code = await Promise.all(
    scripts.map(
      async (r) => (await r.text()).split("//# sourceMappingURL=")[0],
    ),
  );
  console.log(
    "Host init",
    calls,
    "script lengths",
    code.map((s) => s.length),
  );
  await info.attach("host-init.json", {
    body: JSON.stringify(calls, null, 2),
    contentType: "application/json",
  });
  expect(new Set(code).size).toBe(1);
  if (
    (process.env.ORBIT_DEV || process.env.ORBIT_MIXED === "shell") &&
    !process.env.STRICT_INIT &&
    calls.length === 2
  ) {
    info.annotations.push({
      type: "duplicate",
      description: "Dev serves identical init code under two virtual IDs",
    });
  } else expect(calls).toHaveLength(1);
});
