import { expect } from "@playwright/test";

export async function openExplorer(page) {
  const errors = [];
  const onError = (error) => errors.push(error.message);
  const onConsole = (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  };
  const onFailure = (request) =>
    errors.push(`${request.url()} ${request.failure()?.errorText}`);

  page.on("pageerror", onError);
  page.on("console", onConsole);
  page.on("requestfailed", onFailure);
  try {
    await page.goto("/");
    // Cold start includes two federated imports and synchronous canvas rendering.
    await expect(page.locator("article h1")).toHaveText("Saturn", {
      timeout: 15_000,
    });
  } catch (error) {
    if (errors.length) console.error("Explorer startup errors", errors);
    throw error;
  } finally {
    page.off("pageerror", onError);
    page.off("console", onConsole);
    page.off("requestfailed", onFailure);
  }
}
