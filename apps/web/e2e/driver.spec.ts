import { test, expect } from "@playwright/test";

test("driver can sign in and see Istanbul facilities", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill("driver@smartparking.demo");
  await page.getByLabel("Password").fill("ParkFlow!2026");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Taksim Smart Park")).toBeVisible({ timeout: 20000 });
});
