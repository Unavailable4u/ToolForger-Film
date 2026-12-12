import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const DESK_SCALE = 1600 / 1920;
const ANCHOR_NAMES = [
  "nav:registry",
  "nav:approvals",
  "nav:sessions",
  "nav:wanted",
  "nav:attacks",
  "nav:bench",
  "nav:live",
  "btn:promote",
  "row:0",
  "row:1",
  "row:2",
  "row:3",
  "row:4",
  "row:5",
  "terminal:tail",
  "dash:center",
  "terminal:center",
];

function readCommitted(source) {
  const match = source.match(
    /export const ANCHORS: Record<string, \{ x: number; y: number \}> = (\{[\s\S]*?\});\r?\n\r?\nexport function anchor/,
  );
  if (!match) throw new Error("Could not read the ANCHORS table");
  return JSON.parse(match[1]);
}

function measurePage(browser, serveUrl, composition, frame) {
  let resolveCapture;
  let rejectCapture;
  const captured = new Promise((resolve, reject) => {
    resolveCapture = resolve;
    rejectCapture = reject;
  });
  browser.captureAnchors = { resolve: resolveCapture, reject: rejectCapture };
  return renderStill({
    serveUrl,
    composition,
    frame,
    inputProps: { anchorMode: true },
    puppeteerInstance: browser,
    logLevel: "error",
  })
    .then(() => captured)
    .finally(() => {
      browser.captureAnchors = null;
    });
}

function collectAnchors(browser, serveUrl, composition) {
  const originalNewPage = browser.newPage.bind(browser);
  browser.newPage = async (options) => {
    const page = await originalNewPage(options);
    const capture = browser.captureAnchors;
    if (capture) {
      const close = page.close.bind(page);
      page.close = async () => {
        try {
          const anchors = await page.evaluate(async () => {
            await document.fonts.ready;
            return Array.from(document.querySelectorAll("[data-anchor]")).flatMap((element) => {
              const rect = element.getBoundingClientRect();
              const names = (element.getAttribute("data-anchor") ?? "").split(/[\s,]+/).filter(Boolean);
              return names.map((name) => ({
                name,
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width: rect.width,
                height: rect.height,
              }));
            });
          });
          capture.resolve(anchors);
        } catch (error) {
          capture.reject(error);
        }
        return close();
      };
    }
    return page;
  };
  return (frame) => measurePage(browser, serveUrl, composition, frame);
}

function mergeMeasured(target, anchors) {
  for (const item of anchors) {
    if (item.width <= 0 || item.height <= 0) throw new Error(`Anchor ${item.name} has no visible size`);
    const position = {
      x: Number((item.x * DESK_SCALE).toFixed(2)),
      y: Number((item.y * DESK_SCALE).toFixed(2)),
    };
    if (position.x < 0 || position.y < 0 || position.x > 1600 || position.y > 900) {
      throw new Error(`Anchor ${item.name} is outside the desk`);
    }
    target[item.name] = position;
  }
}

function anchorSource(anchors) {
  return `export const ANCHORS: Record<string, { x: number; y: number }> = ${JSON.stringify(anchors, null, 2)};

export function anchor(name: string, dx = 0, dy = 0): { x: number; y: number } {
  const point = ANCHORS[name];
  if (!point) throw new Error(\`Unknown anchor: \${name}\`);
  return { x: point.x + dx, y: point.y + dy };
}
`;
}

async function main() {
  const check = process.argv.includes("--check");
  const root = process.cwd();
  const anchorPath = resolve(root, "src/state/anchors.ts");
  const temporary = await mkdtemp(join(tmpdir(), "toolforge-anchors-"));
  let browser;

  try {
    const serveUrl = await bundle({
      entryPoint: resolve(root, "src/index.ts"),
      outDir: join(temporary, "bundle"),
    });
    browser = await openBrowser("chrome", { logLevel: "error" });
    const composition = await selectComposition({
      serveUrl,
      id: "DevDesk",
      inputProps: { anchorMode: true },
      puppeteerInstance: browser,
      logLevel: "error",
    });
    const measure = collectAnchors(browser, serveUrl, composition);
    const measured = {};
    mergeMeasured(measured, await measure(20));
    mergeMeasured(measured, await measure(220));

    for (const name of ANCHOR_NAMES) {
      if (!measured[name]) throw new Error(`Anchor ${name} was not rendered`);
    }
    const ordered = Object.fromEntries(ANCHOR_NAMES.map((name) => [name, measured[name]]));
    if (!check) {
      await writeFile(anchorPath, anchorSource(ordered));
      console.log(`Wrote ${ANCHOR_NAMES.length} anchors to src/state/anchors.ts`);
      return;
    }

    const committed = readCommitted(await readFile(anchorPath, "utf8"));
    const committedNames = Object.keys(committed).sort();
    const expectedNames = [...ANCHOR_NAMES].sort();
    if (JSON.stringify(committedNames) !== JSON.stringify(expectedNames)) {
      throw new Error("Committed anchor names do not match the measured anchor set");
    }
    for (const name of ANCHOR_NAMES) {
      const expected = committed[name];
      const actual = measured[name];
      if (!expected || Math.abs(expected.x - actual.x) > 1 || Math.abs(expected.y - actual.y) > 1) {
        throw new Error(
          `${name} differs from the committed anchor by more than 1 px: committed ${JSON.stringify(expected)}, measured ${JSON.stringify(actual)}`,
        );
      }
    }
    console.log(`Anchor check passed for ${ANCHOR_NAMES.length} anchors`);
  } finally {
    if (browser) await browser.close({ silent: true });
    await rm(temporary, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
