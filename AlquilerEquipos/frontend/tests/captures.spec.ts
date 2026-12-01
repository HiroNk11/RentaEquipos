import { test, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
test("official demo views are 1440x1080 and make no API requests", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1080 });
  await page.clock.setFixedTime(new Date("2026-12-01T15:00:00Z"));
  const requests: string[] = [];
  page.on("request", (r) => {
    if (/\/api\//.test(new URL(r.url()).pathname)) requests.push(r.url());
  });
  const output = resolve(
    process.env.UPDATE_SCREENSHOTS === "1"
      ? "../../docs/screenshots"
      : "test-results/captures",
  );
  await mkdir(output, { recursive: true });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Resumen de operaciones", exact: true }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(output, "resumen.png") });
  if (process.env.UPDATE_SCREENSHOTS === "1") {
    await mkdir("docs", { recursive: true });
    await page.screenshot({ path: "docs/resumen-demo.png" });
  }
  await page.locator('nav a[href="/reservas"]').click();
  await expect(
    page.getByRole("heading", { name: "Reservas de alquiler", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: resolve(output, "reservas.png") });
  await page.getByRole("link", { name: "Disponibilidad", exact: true }).click();
  await page.getByRole("button", { name: "Consultar disponibilidad" }).click();
  await expect(page.getByText("Consultando...")).toHaveCount(0);
  await page.screenshot({ path: resolve(output, "disponibilidad.png") });
  expect(requests).toEqual([]);
});
