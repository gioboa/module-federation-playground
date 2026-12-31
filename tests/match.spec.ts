import { readFile } from "node:fs/promises";
import { court, expect, line, open, pair, point, press, report, SHORT, test } from "./club.ts";

test("four players from four apps start to play", async ({ page }) => {
  await open(page);
  await expect(pair(page, 0)).toContainText("Galán");
  await expect(pair(page, 0)).toContainText("Tapia");
  await expect(pair(page, 1)).toContainText("Paquito");
  await expect(pair(page, 1)).toContainText("Lebrón");
  await expect(line(page)).toHaveAttribute("aria-valuetext", /^(Saque|Derecha|Revés|Globo|Volea) by /, { timeout: 30_000 });
});

test("a point changes the score, and can be seen again", async ({ page }) => {
  await open(page, SHORT);
  await point(page);
  await expect(page.getByText(/^Por (tres|cuatro)$/)).toBeVisible();
  await expect(pair(page, 1)).toContainText("15");
  await press(page, "Replay last point");
  await expect(page.getByRole("button", { name: "Back to live" })).toBeVisible();
  await expect(pair(page, 1)).not.toContainText("15");
  await press(page, "Back to live");
  await expect(pair(page, 1)).toContainText("15");
});

test("the line of the rally moves the match", async ({ page }) => {
  await open(page);
  await expect(line(page)).toHaveAttribute("aria-valuetext", /^(Volea|Globo|Bandeja) by/, { timeout: 40_000 });
  const box = (await line(page).boundingBox())!;
  await page.mouse.click(box.x + 40, box.y + box.height / 2);
  await expect(line(page)).toHaveAttribute("aria-valuetext", "Saque by Galán");
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  // Paused, so it stays there.
  await page.waitForTimeout(700);
  await expect(line(page)).toHaveAttribute("aria-valuetext", "Saque by Galán");
  await press(page, "Back to live");
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(line(page)).not.toHaveAttribute("aria-valuetext", "Saque by Galán");
});

test("the last point can be downloaded as a video", async ({ page }) => {
  await open(page, SHORT);
  const video = page.getByRole("button", { name: "Download a video of the last point" });
  await expect(video).toBeDisabled();
  await point(page);
  await video.click();
  await expect(page.getByRole("progressbar", { name: "Recording the video" })).toBeVisible();
  const download = await page.waitForEvent("download", { timeout: 60_000 });
  expect(download.suggestedFilename()).toMatch(/^vetro-lebron-remate-por-tres\.(mp4|webm)$/);
  await expect(video).toBeVisible();
  // The file is a real video of the size of the court, and there is a picture and a sound in it.
  const bytes = (await readFile(await download.path())).toString("base64");
  const seen = await page.evaluate(async (bytes) => {
    const blob = await (await fetch(`data:video/webm;base64,${bytes}`)).blob();
    const video = Object.assign(document.createElement("video"), { src: URL.createObjectURL(blob), muted: true });
    await video.play();
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const pen = Object.assign(document.createElement("canvas"), { width: 64, height: 36 }).getContext("2d")!;
    pen.drawImage(video, 0, 0, 64, 36);
    const sound = await new OfflineAudioContext(1, 1, 48_000).decodeAudioData(await blob.arrayBuffer());
    return {
      width: video.videoWidth, height: video.videoHeight, colours: new Set(new Uint32Array(pen.getImageData(0, 0, 64, 36).data.buffer)).size,
      seconds: sound.duration, loudest: sound.getChannelData(0).reduce((most, one) => Math.max(most, Math.abs(one)), 0),
    };
  }, bytes);
  expect(seen).toMatchObject({ width: 1440, height: 770 });
  expect(seen.colours).toBeGreaterThan(50);
  expect(seen.seconds).toBeGreaterThan(8);
  expect(seen.loudest).toBeGreaterThan(0.05);
});

test("a video can be cancelled", async ({ page }) => {
  await open(page, SHORT);
  await point(page);
  let downloads = 0;
  page.on("download", () => downloads++);
  await page.getByRole("button", { name: "Download a video of the last point" }).click();
  await page.waitForTimeout(1500);
  await press(page, "Cancel video");
  await expect(page.getByRole("button", { name: "Replay last point" })).toBeEnabled();
  await page.waitForTimeout(500);
  expect(downloads).toBe(0);
});

test("the report counts the winner and plays it again", async ({ page }) => {
  await open(page, SHORT);
  await point(page);
  await press(page, "Report");
  await expect(report(page).getByRole("row", { name: /Galán/ })).toBeVisible();
  await expect(report(page).getByRole("img", { name: /balls on the other side/ })).toBeVisible();
  await report(page).getByRole("combobox", { name: "Balls of" }).selectOption({ label: "Paquito" });
  await report(page).getByRole("button", { name: /^Watch the Remate by/ }).click();
  await expect(report(page)).toBeHidden();
  await expect(page.getByRole("button", { name: "Back to live" })).toBeVisible();
});

test("the match has an end, and another one can start", async ({ page }) => {
  await open(page, SHORT);
  // Nobody wants to wait for an hour: the shared match is played to its end at once.
  await page.evaluate(async () => {
    type Share = { loadShare(name: string): Promise<() => { tape: { advance(seconds: number): void } }> };
    const { __FEDERATION__ } = globalThis as unknown as { __FEDERATION__: { __INSTANCES__: Share[] } };
    const court = await __FEDERATION__.__INSTANCES__[0]!.loadShare("@vetro/court");
    court().tape.advance(20_000);
  });
  await expect(page.getByRole("status")).toContainText(/ and .+ win/);
  await press(page, "Play another match");
  await expect(page.getByText(/ and .+ win/)).toBeHidden();
  await expect(pair(page, 0)).toContainText("Galán");
});

test("space stops the match, and speed can be changed", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: "Pause" })).toBeVisible();
  await press(page, "0.2×");
  await expect(page.getByRole("button", { name: "0.2×" })).toHaveAttribute("aria-pressed", "true");
});

test("every camera shows another picture", async ({ page }) => {
  await open(page);
  await page.waitForTimeout(6000);
  await press(page, "Pause");
  const pictures = new Set<string>();
  for (const camera of ["Court", "Ball", "Glass", "Above"]) {
    await press(page, camera);
    await expect(page.getByRole("button", { name: camera, exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(1500);
    pictures.add((await court(page).screenshot()).toString("base64"));
  }
  expect(pictures.size).toBe(4);
});

test("the drawings of the coach can be hidden", async ({ page }) => {
  await open(page);
  await expect(line(page)).toHaveAttribute("aria-valuetext", /^Derecha by/, { timeout: 40_000 });
  await press(page, "Pause");
  await page.waitForTimeout(2500);
  const tactics = page.getByRole("button", { name: "Tactics" });
  await expect(tactics).toHaveAttribute("aria-pressed", "true");
  // Only the turf: the sea never stands still, not even on a pause.
  const turf = () => page.screenshot({ clip: { x: 520, y: 480, width: 400, height: 230 } });
  /** The camera and the resolution settle at their own pace, so this waits for two equal pictures. */
  const settled = async () => {
    let last = await turf();
    await expect(async () => {
      const now = await turf();
      const same = now.equals(last);
      last = now;
      expect(same).toBe(true);
    }).toPass({ intervals: [600], timeout: 30_000 });
    return last;
  };
  // The rings never stop, so there is nothing to wait for before they are gone.
  await tactics.click();
  await expect(tactics).toHaveAttribute("aria-pressed", "false");
  const plain = await settled();
  await tactics.click();
  await expect(tactics).toHaveAttribute("aria-pressed", "true");
  await expect(async () => expect((await turf()).equals(plain)).toBe(false)).toPass({ timeout: 10_000 });
  await tactics.click();
  await expect(async () => expect((await turf()).equals(plain)).toBe(true)).toPass({ intervals: [600], timeout: 20_000 });
});

test("the turf colours the whole page", async ({ page }) => {
  await open(page);
  await press(page, "Terracotta turf");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(185, 73, 43)");
  await press(page, "Green turf");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(23, 105, 76)");
});

test("sound can be switched on and off", async ({ page }) => {
  await open(page);
  const sound = page.getByRole("button", { name: "Sound" });
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("everything is within reach", async ({ page }) => {
    await open(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    for (const name of ["Pause", "Report", "Above", "0.2×", "Green turf", "Download a video of the last point"]) {
      await expect(page.getByRole("button", { name, exact: true })).toBeInViewport({ ratio: 1 });
    }
    await press(page, "Report");
    await expect(report(page)).toBeInViewport();
  });
});
