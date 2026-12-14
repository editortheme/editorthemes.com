import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";

const baseURL = process.env.PLAYGROUND_URL ?? "http://127.0.0.1:4321";
// Native Neovim with the pinned plugins, nvim_get_hl: Normal fg/bg, Comment fg, Visual bg.
const expected = {
  mocha: ["cdd6f4", "1e1e2e", "9399b2", "45475a"],
  macchiato: ["cad3f5", "24273a", "939ab7", "494d64"],
  frappe: ["c6d0f5", "303446", "949cbb", "51576d"],
  latte: ["4c4f69", "eff1f5", "7c7f93", "bcc0cc"],
  night: ["c0caf5", "1a1b26", "565f89", "283457"],
  storm: ["c0caf5", "24283b", "565f89", "2e3c64"],
  moon: ["c8d3f5", "222436", "636da6", "2d3f76"],
  day: ["3760bf", "e1e2e7", "848cb5", "b7c1e3"],
};
const rgb = (hex) =>
  "rgb(" +
  hex
    .match(/../g)
    .map((pair) => parseInt(pair, 16))
    .join(", ") +
  ")";

async function test(browser) {
  const page = await browser.newPage({ baseURL, viewport: { width: 1240, height: 900 } });
  const errors = [];
  const requests = [];
  page.on("pageerror", (error) => errors.push([page.url(), String(error)]));
  page.on("request", (req) => requests.push(req.url()));
  page.setDefaultTimeout(15000);
  await page.goto("/editors/neovim/dracula", { waitUntil: "networkidle" });
  assert.equal(
    await page.locator("[data-playground]:visible").getAttribute("href"),
    "/playground/neovim?theme=dracula&variant=dracula",
  );
  const detail = await page.goto("/editors/neovim/catppuccin");
  assert(!detail.headers()["cross-origin-embedder-policy"]);
  const tab = (name) => page.getByRole("tab", { name, exact: true });
  const actions = page.locator("[data-playground]:visible");
  assert.deepEqual(await actions.allInnerTexts(), ["Try in Neovim"]);
  await tab("JetBrains").click();
  assert.equal(await actions.count(), 0);
  await tab("VS Code").click();
  assert.deepEqual(await actions.allInnerTexts(), ["Try in VS Code"]);
  assert.equal(
    await actions.getAttribute("href"),
    "https://vscode.dev/editor/theme/Catppuccin.catppuccin-vsc/Catppuccin%20Mocha",
  );
  await tab("Zed").click();
  assert.equal(await actions.count(), 0);
  assert(await page.locator('[data-mockup="zed"]').isVisible());
  assert.equal(await page.locator('[data-playground="zed"]').count(), 0);
  for (const editor of ["Emacs", "Vim", "Helix"]) {
    await tab(editor).click();
    assert.deepEqual(await actions.allInnerTexts(), ["Try in " + editor]);
    assert.equal(
      await actions.getAttribute("href"),
      "/playground/" + editor.toLowerCase() + "?theme=catppuccin&variant=mocha",
    );
  }
  await page.goto("/editors/neovim/tokyo-night/moon?editor=jetbrains");
  assert.equal(await actions.count(), 0);
  await tab("VS Code").click();
  assert.equal(await actions.count(), 0);
  await tab("Neovim").click();
  assert.deepEqual(await actions.allInnerTexts(), ["Try in Neovim"]);
  assert.equal(await actions.getAttribute("href"), "/playground/neovim?theme=tokyo-night&variant=moon");
  await page.goto("/editors/neovim/catppuccin");
  assert(!requests.some((url) => url.includes("/playground/")));
  await page.getByRole("link", { name: "Try in Neovim" }).click();
  const ready = () => page.waitForSelector("#theme:enabled");
  const mode = (name) => page.waitForSelector('#grid[data-mode="' + name + '"]');
  const grid = page.locator("#grid");
  const text = (value) => page.waitForFunction((v) => document.querySelector("#grid").textContent.includes(v), value);
  const key = (key) => page.keyboard.press(key);
  await ready();
  assert(await page.evaluate(() => crossOriginIsolated));
  await text("import { readFile }");
  if (browser.browserType() === chromium && (await page.isVisible("#expand"))) {
    await page.click("#expand");
    await page.waitForSelector('#expand[aria-pressed="true"]');
    await page.click("#expand");
    await page.waitForSelector('#expand[aria-pressed="false"]');
  }
  await key("i");
  await mode("insert");
  await page.keyboard.type("Hello<123> ");
  await key("Escape");
  await mode("normal");
  await text("Hello<123> import");
  const cursor = () => page.locator("[data-cursor]").evaluate((el) => el.getBoundingClientRect().left);
  const left = await cursor();
  const schemes = JSON.parse(await page.locator("main").getAttribute("data-schemes"));
  assert(schemes.length > 500);
  const native = schemes.filter((s) => s.command);
  assert.equal(native.length, 8);
  for (const scheme of native) {
    const { theme, variant } = scheme;
    if (theme !== (await page.inputValue("#theme"))) {
      await page.selectOption("#theme", theme);
      await ready();
    }
    if (variant !== (await page.inputValue("#variant"))) {
      await page.selectOption("#variant", variant);
      await ready();
    }
    const [fg, bg, comment, visual] = expected[variant].map(rgb);
    await page.waitForFunction(
      (color) => getComputedStyle(document.querySelector("section")).backgroundColor === color,
      bg,
    );
    assert.equal(await grid.evaluate((el) => getComputedStyle(el).color), fg);
    assert.equal(
      await page
        .locator("#grid span")
        .filter({ hasText: "Load a theme" })
        .first()
        .evaluate((el) => getComputedStyle(el).color),
      comment,
    );
    assert.equal(new URL(page.url()).searchParams.get("variant"), variant);
    assert.equal(await cursor(), left);
    await text("Hello<123> import");
    await key("v");
    await key("l");
    await mode("visual");
    await page.waitForFunction(
      (color) => [...document.querySelectorAll("#grid span")].some((el) => el.style.backgroundColor === color),
      visual,
    );
    await key("Escape");
    await key("h");
    await mode("normal");
  }
  await page.selectOption("#theme", "dracula");
  await ready();
  await page.getByText(/Approximate colors/).waitFor();
  await text("Hello<123> import");
  await page.selectOption("#theme", "tokyo-night");
  await ready();
  await page.getByText(/Native Neovim/).waitFor();
  await key("u");
  await page.waitForFunction(() => !document.querySelector("#grid").textContent.includes("Hello<123>"));
  await page.keyboard.type("/CACHE_TTL");
  await key("Enter");
  await mode("normal");
  await page.waitForFunction(() => document.querySelector("[data-cursor]")?.textContent === "C");
  await page.keyboard.type(":set nonumber");
  await key("Enter");
  await page.waitForFunction(() => document.querySelector("#grid").textContent.startsWith("import"));
  for (const [id, first] of [
    ["py", "from dataclasses"],
    ["rs", "use std::"],
    ["go", "package themes"],
    ["css", ":root"],
    ["html", "<!doctype html>"],
    ["ts", "import { readFile }"],
  ]) {
    await page.locator('[data-file="' + id + '"]').click();
    await ready();
    await text(first);
    assert.equal(new URL(page.url()).searchParams.get("lang"), id);
  }
  await page.keyboard.type("iDiscardMe");
  await key("Escape");
  await text("DiscardMe");
  await page.locator('[data-file="py"]').click();
  await page.locator('[data-file="ts"]').click();
  await text("DiscardMe");
  const rows = await grid.locator("div").count();
  await page.setViewportSize({ width: 860, height: 690 });
  await page.waitForFunction((previous) => document.querySelectorAll("#grid div").length < previous, rows);
  const previous = page.workers().find((w) => w.url().endsWith("/nvim-worker.js"));
  const closed = previous.waitForEvent("close", { timeout: 5000 });
  await page.click("#reset");
  await ready();
  await text("import { readFile }");
  assert(!(await grid.textContent()).includes("DiscardMe"));
  await closed;
  assert.equal(page.workers().filter((w) => w.url().endsWith("/nvim-worker.js")).length, 1);
  await page.goto("/playground/neovim?theme=tokyo-night&variant=moon&lang=py");
  await ready();
  await text("from dataclasses");
  assert.equal(await page.inputValue("#variant"), "moon");
  assert.equal(await page.getAttribute("#back", "href"), "/editors/neovim/tokyo-night/moon");
  await page.keyboard.type(":colorscheme catppuccin-latte");
  await key("Enter");
  await page.waitForURL("**/playground/neovim?theme=catppuccin&variant=latte&lang=py");
  await page.keyboard.type(":qa!");
  await key("Enter");
  await page.getByText(/Session ended/).waitFor();
  await page.click("#back");
  await page.waitForURL("**/editors/neovim/catppuccin/latte", { waitUntil: "networkidle" });
  assert.deepEqual(await actions.allInnerTexts(), ["Try in Neovim"]);
  await tab("VS Code").click();
  assert.equal(
    await actions.getAttribute("href"),
    "https://vscode.dev/editor/theme/Catppuccin.catppuccin-vsc/Catppuccin%20Latte",
  );
  await page.route("**/playground/assets/plugins-*.json", (route) => route.fulfill({ status: 503 }));
  await page.goto("/playground/neovim?theme=unknown&lang=bad");
  await page.getByText(/couldn’t load/).waitFor();
  assert.equal(await page.inputValue("#variant"), "mocha");
  await page.unroute("**/playground/assets/plugins-*.json");
  await page.click("#reset");
  await ready();
  await text("import { readFile }");
  // Simulate a browser that cannot share memory with the worker.
  await page.addInitScript(() => Object.defineProperty(window, "SharedArrayBuffer", { value: undefined }));
  await page.goto("/playground/neovim");
  await page.getByText(/shared WebAssembly memory/).waitFor();
  assert.equal(await page.getAttribute("#back", "href"), "/editors/neovim/catppuccin");
  assert(await page.isDisabled("#reset"));
  assert.deepEqual(errors, []);
}

async function testEditor(browser, editor) {
  const page = await browser.newPage({ baseURL, viewport: { width: 1200, height: 820 } });
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  // Vim paints individual glyphs onto a canvas. Record the last text drawn
  // at each position so the same assertions exercise all four editors.
  if (editor === "vim")
    await page.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.fillText;
      const clear = CanvasRenderingContext2D.prototype.fillRect;
      const rows = new Map();
      CanvasRenderingContext2D.prototype.fillText = function (value, x, y, ...args) {
        if (!rows.has(y)) rows.set(y, new Map());
        rows.get(y).set(x, value);
        draw.call(this, value, x, y, ...args);
      };
      CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
        for (const [row, cells] of rows)
          if (row >= y && row < y + h) {
            for (const col of cells.keys()) if (col >= x && col < x + w) cells.delete(col);
          }
        clear.call(this, x, y, w, h);
      };
      window.clearCanvasText = () => rows.clear();
      window.canvasText = () =>
        [...rows.values()]
          .map((row) =>
            [...row]
              .sort(([a], [b]) => a - b)
              .map((entry) => entry[1])
              .join(""),
          )
          .join("\n");
    });
  const ready = () => page.waitForSelector("#theme:enabled");
  const text = (value) =>
    page.waitForFunction(
      (v) => (window.canvasText?.() ?? document.querySelector("#grid").innerText).replace(/\s+/g, "").includes(v),
      value,
    );
  try {
    await page.goto("/playground/" + editor + "?theme=catppuccin&variant=mocha&lang=py");
    await ready();
    await text("fromdataclasses");
    assert(!(await page.locator("#grid").innerText()).includes("Trust this workspace"));
    assert.match(await page.locator("#fidelity").innerText(), editor === "helix" ? /Native Helix/ : /Approximate colors/);
    if (editor === "vim" || editor === "helix") await page.keyboard.press("i");
    await page.keyboard.type("Edited");
    if (editor === "vim" || editor === "helix") await page.keyboard.press("Escape");
    await text("Edited");
    await page.click('[data-file="rs"]');
    await ready();
    await text("usestd");
    await page.click('[data-file="py"]');
    await ready();
    await text("Edited");
    await page.selectOption("#variant", "latte");
    await ready();
    await text("Edited");
    assert.equal(new URL(page.url()).searchParams.get("variant"), "latte");
    assert.equal(await page.locator("main section").evaluate((e) => getComputedStyle(e).backgroundColor), rgb("eff1f5"));
    const old = page.workers().find((w) => w.url().includes("/playground/"));
    const stopped = old?.waitForEvent("close");
    if (editor === "vim") await page.evaluate(() => window.clearCanvasText());
    await page.click("#reset");
    await ready();
    await stopped;
    await text("fromdataclasses");
    assert(
      !(await page.evaluate(() =>
        (window.canvasText?.() ?? document.querySelector("#grid").innerText).includes("Edited"),
      )),
    );
    assert.deepEqual(errors, []);
    console.log(browser.browserType().name(), editor, "passed");
  } catch (error) {
    console.error(
      editor,
      page.url(),
      await page.locator("#status").innerText(),
      await page.evaluate(() => (window.canvasText?.() ?? document.querySelector("#grid").innerText).slice(0, 140)),
      errors,
    );
    throw error;
  } finally {
    await page.close();
  }
}

for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch();
  try {
    await test(browser);
    for (const id of ["vim", "emacs", "helix"]) await testEditor(browser, id);
    console.log(engine.name(), "passed");
  } catch (error) {
    const page = browser.contexts()[0]?.pages()[0];
    if (page)
      console.error(
        engine.name(),
        page.url(),
        await page
          .locator("#grid")
          .getAttribute("data-mode", { timeout: 500 })
          .catch(() => null),
        (
          await page
            .locator("#grid")
            .textContent({ timeout: 500 })
            .catch(() => "")
        )
          .replace(/ +/g, " ")
          .slice(0, 300),
      );
    throw error;
  } finally {
    await browser.close();
  }
}
