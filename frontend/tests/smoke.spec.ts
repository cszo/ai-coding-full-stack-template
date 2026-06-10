import { expect, test } from "@playwright/test"

test("renders public auth pages", async ({ page }) => {
  await page.goto("/login")
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible()

  await page.getByRole("link", { name: "Create account" }).click()
  await expect(
    page.getByRole("heading", { name: "Create account" }),
  ).toBeVisible()
})

test("redirects protected routes to login", async ({ page }) => {
  await page.goto("/")
  await expect(page).toHaveURL(/\/login$/)
})
