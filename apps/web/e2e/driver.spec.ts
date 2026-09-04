import { test, expect } from "@playwright/test";

test("driver can sign in and see Istanbul facilities", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("driver@smartparking.demo");
  await page.getByLabel("Password", { exact: true }).fill("ParkFlow!2026");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Taksim Smart Park")).toBeVisible({ timeout: 20000 });
});

test("driver can reserve parking and see the booking", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("driver@smartparking.demo");
  await page.getByLabel("Password", { exact: true }).fill("ParkFlow!2026");
  await page.getByRole("button", { name: "Sign in" }).click();

  await page.getByText("Taksim Smart Park", { exact: true }).first().click();
  await page.getByRole("button", { name: "Reserve parking" }).click();
  await page.getByRole("button", { name: "Confirm reservation" }).click();

  await expect(page).toHaveURL(/\/bookings\/b_/);
  await expect(page.getByRole("heading", { name: /PF-\d+/ })).toBeVisible();

  await page.getByRole("button", { name: "Simulate arrival" }).click();
  await expect(page.getByText("ACTIVE", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Simulate exit" }).click();
  await expect(page.getByText("COMPLETED", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Bookings" }).click();
  await expect(page.getByRole("heading", { name: "History" })).toBeVisible();
  await expect(page.getByText(/PF-\d+/).first()).toBeVisible();
});
