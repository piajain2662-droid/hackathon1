import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
const capture = async (p, name) => {
  const dir = path.resolve("../docs/screenshots");
  fs.mkdirSync(dir, { recursive: true });
  await p.screenshot({ path: path.join(dir, name + ".png") });
};
test("student and educator share only consented outcomes", async ({
  page,
  browser,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(
    page.getByRole("heading", { name: "Learning should evolve with you." }),
  ).toBeVisible();
  await capture(page, "landing");
  const stamp = Date.now();
  async function register(p, name, role) {
    await p.goto("/#/register");
    await p.getByLabel("Your name").fill(name);
    await p.getByLabel("Account type").selectOption(role);
    await p
      .getByLabel("Email", { exact: true })
      .fill(name.toLowerCase() + stamp + "@example.test");
    await p.getByLabel("Password", { exact: true }).fill("test-account-only");
    await p.getByRole("button", { name: "Create account" }).click();
  }
  await register(page, "Asha", "student");
  await page
    .getByLabel("Learning objective")
    .fill("Explain two-child deletion in a BST");
  await page.getByRole("button", { name: "Save learning profile" }).click();
  await expect(
    page.getByRole("heading", { name: "Welcome, Asha." }),
  ).toBeVisible();
  await capture(page, "workspace");
  await page.getByRole("link", { name: "Study Materials" }).click();
  await page
    .getByLabel("File", { exact: true })
    .setInputFiles(path.resolve("../sample_data/bst-notes.md"));
  await page.getByRole("button", { name: "Upload and index" }).click();
  await expect(
    page.getByRole("heading", { name: "bst-notes.md" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Doubt Detective" }).click();
  await page
    .getByLabel("Source material")
    .selectOption({ label: "bst-notes.md" });
  await page.getByRole("button", { name: "Start diagnostic" }).click();
  for (const a of [
    "Any larger key should work.",
    "47 is the smallest key in the right subtree.",
    "29 is the minimum in the right subtree.",
    "Remove the original successor and promote its right child.",
  ]) {
    await page.getByLabel("Your reasoning").fill(a);
    await page
      .getByRole("button", { name: /Submit response|Finish assessment/ })
      .click();
    if (!a.startsWith("Remove"))
      await expect(page.getByLabel("Your reasoning")).toHaveValue("");
  }
  await expect(
    page.getByRole("heading", { name: "Evidence from your viva" }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText("Spaced revision recommended.")).toBeVisible();
  await page
    .getByText("Practical application · Supported", { exact: true })
    .click();
  await expect(
    page
      .getByRole("region", { name: "Viva rubric" })
      .getByText("Select 29 in the given tree."),
  ).toBeVisible();
  await page.getByRole("link", { name: "Open study planner" }).click();
  await expect(
    page.getByRole("heading", { name: /Spaced revision/ }),
  ).toBeVisible();
  const tc = await browser.newContext();
  const teacher = await tc.newPage();
  await register(teacher, "Educator", "teacher");
  await teacher.getByLabel("Classroom name").fill("DSA seminar");
  await teacher.getByRole("button", { name: "Create classroom" }).click();
  const code = await teacher.locator(".code").innerText();
  await page.getByRole("link", { name: "Classrooms", exact: true }).click();
  await page.getByLabel("Classroom code").fill(code);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Join classroom" }).click();
  await expect(
    page.getByRole("heading", { name: "DSA seminar" }),
  ).toBeVisible();
  await teacher.reload();
  await expect(teacher.getByRole("heading", { name: "Asha" })).toBeVisible();
  await capture(teacher, "educator");
  await teacher
    .getByText("Review assessment decisions", { exact: true })
    .click();
  await teacher.getByText("Assessment breakdown", { exact: true }).click();
  await expect(
    teacher.getByText("Practical application · Supported", { exact: true }),
  ).toBeVisible();
  await expect(
    teacher.getByText("29 is the minimum in the right subtree.", {
      exact: true,
    }),
  ).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/studio/home");
  await expect(
    page.getByRole("heading", { name: "Welcome, Asha." }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByLabel("Toggle studio navigation").click();
  await page.getByRole("link", { name: "Knowledge Map" }).click();
  await expect(
    page.getByRole("heading", { name: "Knowledge map." }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  await tc.close();
});

test("public navigation, validation, loading and sign-in recovery", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore how it works" }).click();
  await expect(
    page.getByRole("heading", {
      name: "A learning cycle that remembers your reasoning.",
    }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Log in", exact: true }).click();
  await page.getByRole("button", { name: "Log in" }).click();
  expect(
    await page
      .getByLabel("Email", { exact: true })
      .evaluate((el) => el.validity.valueMissing),
  ).toBe(true);
  await page.getByLabel("Email", { exact: true }).fill("unknown@example.test");
  await page.getByLabel("Password").fill("only-a-test");
  let release;
  const gate = new Promise((resolve) => (release = resolve));
  await page.route("**/api/auth/login", async (route) => {
    await gate;
    await route.continue();
  });
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(
    page.getByRole("button", { name: "Please wait…" }),
  ).toBeDisabled();
  release();
  await expect(page.getByRole("alert")).toContainText(
    "Check your email and password",
  );
  await expect(page.getByRole("button", { name: "Log in" })).toBeEnabled();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByLabel("Toggle navigation").click();
  await page.getByRole("link", { name: "For educators" }).click();
  await expect(
    page.getByRole("heading", {
      name: "See where your class needs another explanation.",
    }),
  ).toBeVisible();
});
