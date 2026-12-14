import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("status pages from the home page", () => {
  test("opens the error page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Page d'erreur" }).click();

    await expect(page.getByRole("alert")).toContainText("Erreur de démonstration");
    await expect(page.getByRole("button", { name: "Réessayer" })).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(["wcag2aa"]).analyze();
    expect(results.violations).toEqual([]);
  });

  test("shows the pending page, then comes back home", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Page de chargement" }).click();

    await expect(page.getByRole("status")).toHaveText("Chargement…");
    await expect(page).toHaveURL("/", { timeout: 10_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("opens the not found page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Page 404" }).click();

    await expect(page.getByRole("heading", { name: "Page introuvable" })).toBeVisible();
    await page.getByRole("link", { name: "Retour à l'accueil" }).click();
    await expect(page).toHaveURL("/");
  });
});
