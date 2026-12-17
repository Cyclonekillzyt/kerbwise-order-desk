import { loadEnvConfig } from "@next/env";
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";

loadEnvConfig(process.cwd());

const API_URL = process.env.ORDERS_API_URL;
const API_KEY = process.env.ORDERS_API_KEY;

const headers = { Authorization: `Bearer ${API_KEY}` };

const rows = (page: Page) => page.locator("tbody tr");
const orderRow = (page: Page, number: number) =>
  rows(page).filter({
    has: page.getByRole("cell", { name: String(number), exact: true }),
  });
const search = (page: Page) =>
  page.getByRole("searchbox", { name: "Search orders" });
const statusFilter = (page: Page) => page.getByLabel("Filter orders by status");
const fulfilButton = (page: Page) =>
  page.getByRole("button", { name: "Mark as fulfilled" });

async function firstOrder(request: APIRequestContext, status: string) {
  const response = await request.get(
    `${API_URL}/orders?status=${status}&pageSize=1`,
    { headers },
  );
  return (await response.json()).orders[0];
}

async function findOrder(page: Page, number: number) {
  await search(page).fill(String(number));
  await search(page).press("Enter");
  await expect(orderRow(page, number)).toHaveCount(1);
}

async function openOrder(page: Page, number: number) {
  await findOrder(page, number);
  await orderRow(page, number).click();
  await expect(page.getByRole("dialog")).toContainText(`Order #${number}`);
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(rows(page)).toHaveCount(25);
});

test("finds an order by number, as a barcode scanner would", async ({
  page,
}) => {
  await search(page).focus();
  await page.keyboard.type("2201");
  await page.keyboard.press("Enter");
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page)).toContainText("Ben Wright");
});

test("finds orders by customer name", async ({ page }) => {
  await search(page).fill("Ben Wright");
  await expect(rows(page).filter({ hasNotText: "Ben Wright" })).toHaveCount(0);
  await expect(rows(page).first()).toContainText("Ben Wright");
});

test("shows an empty message", async ({ page }) => {
  await search(page).fill("zzzzzz");
  await expect(
    page.getByText("No orders match your search or filter."),
  ).toBeVisible();
});

test("filters by status", async ({ page }) => {
  await statusFilter(page).selectOption("cancelled");
  await expect(rows(page).filter({ hasNotText: "Cancelled" })).toHaveCount(0);
  await expect(rows(page).first()).toContainText("Cancelled");
});

test("sorts by total", async ({ page }) => {
  await page.getByRole("button", { name: "Total", exact: true }).click();
  await expect(async () => {
    const cells = await page.locator("tbody td:nth-child(6)").allInnerTexts();
    const totals = cells.map((text) => Number(text.replace(/[£,]/g, "")));
    expect(totals).toHaveLength(25);
    expect(totals).toEqual([...totals].sort((a, b) => b - a));
  }).toPass();
});

test("moves between pages", async ({ page }) => {
  const pageNumber = page.getByLabel("Page number");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(pageNumber).toHaveValue("2");
  await page.getByRole("button", { name: "Previous" }).click();
  await expect(pageNumber).toHaveValue("1");
});

test("fulfils a paid order and updates the table", async ({
  page,
  request,
}) => {
  const order = await firstOrder(request, "paid");
  await openOrder(page, order.number);
  await fulfilButton(page).click();
  await expect(page.getByText("Order successfully fulfilled.")).toBeVisible();
  await expect(fulfilButton(page)).toBeHidden();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(rows(page).first()).toContainText("Fulfilled");
});

test("never fulfils an unpaid order", async ({ page, request }) => {
  const order = await firstOrder(request, "new");
  await openOrder(page, order.number);
  await expect(fulfilButton(page)).toBeHidden();

  const response = await request.patch(`/api/orders/${order.id}`, {
    data: { status: "fulfilled", version: order.version },
  });
  expect(response.status()).toBe(422);
});

test("handles someone else changing the order", async ({ page, request }) => {
  const order = await firstOrder(request, "paid");
  await openOrder(page, order.number);
  await request.patch(`${API_URL}/orders/${order.id}`, {
    headers,
    data: { status: "cancelled", version: order.version },
  });
  await fulfilButton(page).click();
  await expect(
    page.getByText("Another user updated this order."),
  ).toBeVisible();
  await expect(fulfilButton(page)).toBeHidden();
});

test("never sends phone numbers to the browser", async ({ request }) => {
  const list = await (await request.get("/api/orders")).json();
  for (const order of list.orders) expect(order).not.toHaveProperty("phone");
  const one = await (
    await request.get(`/api/orders/${list.orders[0].id}`)
  ).json();
  expect(one).not.toHaveProperty("phone");
});

test("shows an error when orders cannot load", async ({ page }) => {
  await page.route("**/api/orders?**", (route) =>
    route.fulfill({ status: 500, json: { error: "Server is down" } }),
  );
  await page.reload();
  await expect(page.getByText("Server is down")).toBeVisible();
});

test("exports every matching order to Excel", async ({ page, request }) => {
  const response = await request.get(
    `${API_URL}/orders?status=paid&pageSize=1`,
    {
      headers,
    },
  );
  const { total } = await response.json();
  await statusFilter(page).selectOption("paid");

  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export to Excel" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(
    /^kerbwise-orders-\d{4}-\d{2}-\d{2}\.xlsx$/,
  );

  const book = XLSX.read(readFileSync(await download.path()));
  const data = XLSX.utils.sheet_to_json<object>(book.Sheets["Orders"]);
  expect(data).toHaveLength(total);
  expect(Object.keys(data[0])).not.toContain("Phone");
});

test("tells the user when the export fails", async ({ page }) => {
  await page.route("**/api/orders?**pageSize=50**", (route) =>
    route.fulfill({ status: 500, json: { error: "Server is down" } }),
  );
  await page.getByRole("button", { name: "Export to Excel" }).click();
  await expect(
    page.getByText("Export failed. Please try again."),
  ).toBeVisible();
});

test("remembers dark mode", async ({ page }) => {
  await page.getByRole("button", { name: "Toggle dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("does not scroll sideways on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
});

test("announces a new order", async ({ page, request }) => {
  test.setTimeout(60000);
  const response = await request.post(`${API_URL}/dev/new-order`, { headers });
  test.skip(!response.ok(), "needs the mock started with --real");
  await expect(page.getByText("New order received.")).toBeVisible({
    timeout: 40000,
  });
});
