// Run with ego-browser nodejs. The reference server only serves the eight local drafts and local fonts.
const { createServer } = await import("node:http");
const fs = await import("node:fs/promises");
const path = await import("node:path");

const repo = globalThis.studioRepo;
const referenceRoot = globalThis.studioReferenceRoot;
const origin = "http://127.0.0.1:3100";
if (!repo || !path.isAbsolute(repo)) throw Error("studioRepo 절대 경로가 필요합니다");
if (referenceRoot && !path.isAbsolute(referenceRoot)) throw Error("studioReferenceRoot는 절대 경로여야 합니다");
const artifactDir = path.join(repo, ".git", "studio-visual-artifacts");
const taskName = "AIO MAKE STUDIO 로컬 시안 대조";
const pages = {
  home: ["100_시안_메인", "/", ".hero .main"],
  work: ["101_시안_작품/work", "/works/ai-boyfriend", ".whero .poster"],
  episode: ["101_시안_작품/episode", "/works/ai-boyfriend/1", ".vbox"],
  people: ["102_시안_인플루언서/influencers", "/influencers", ".pp .pic"],
  person: [
    "102_시안_인플루언서/person",
    "/influencers/babwoosung",
    ".portrait .disc",
  ],
  brands: ["103_시안_협업문의소개/brands", "/brands", ".bhero img"],
  contact: [
    "103_시안_협업문의소개/contact",
    "/contact?kind=sponsorship&work=ai-boyfriend",
    ".cpg .card",
  ],
  about: ["103_시안_협업문의소개/about", "/about", ".ab h1"],
};
const sizes = [
  [1440, 900],
  [390, 844],
];
const localFonts = [
  ...[
    ["Medium", 500],
    ["Bold", 700],
    ["ExtraBold", 800],
    ["Black", 900],
  ].map(([name, weight]) => [
    "Gothic A1",
    "GothicA1-" + name + ".woff2",
    String(weight),
  ]),
  ["Noto Sans KR", "NotoSansKR-studio.woff2", "100 900"],
  ["Unbounded", "Unbounded-latin.woff2", "200 900"],
];
const faceCss = localFonts
  .map(
    ([family, file, weight]) =>
      '@font-face{font-family:"' +
      family +
      '";src:url("/fonts/' +
      file +
      '");font-weight:' +
      weight +
      ";font-display:swap}",
  )
  .join("");
const fontNames = new Set(localFonts.map(([, name]) => name));

const reference = createServer(async (req, res) => {
  try {
    const [page, folder, name] = new URL(req.url, origin).pathname
      .split("/")
      .slice(1);
    if (page === "fonts" && fontNames.has(folder) && !name) {
      res.setHeader("content-type", "font/woff2");
      res.end(await fs.readFile(path.join(repo, "public", "fonts", folder)));
      return;
    }
    if (!Object.hasOwn(pages, page)) throw Error("reference not found");
    const dir = path.join(referenceRoot, pages[page][0]);
    if (
      folder === "img" &&
      /^[\w.-]+\.(jpg|jpeg|png|webp)$/i.test(name ?? "") &&
      name !== "phone_full.jpg"
    ) {
      const asset = await fs.readFile(path.join(dir, "img", name));
      res.setHeader(
        "content-type",
        "image/" +
          (name.endsWith(".jpg") ? "jpeg" : path.extname(name).slice(1)),
      );
      res.end(asset);
      return;
    }
    if (folder !== "index.html" || name) throw Error("reference not found");
    const source = (await fs.readFile(path.join(dir, "index.html"), "utf8"))
      .replace(/<link\b[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>/gi, "")
      .replace(/<img\b[^>]*phone_full\.jpg[^>]*>/gi, "");
    const headerAt = source.indexOf("<header");
    const wrapped =
      '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      source.slice(0, headerAt) +
      "<style>" +
      faceCss +
      ".kit,.ov,.draft{display:none!important}html{scrollbar-width:none}</style></head><body>" +
      source.slice(headerAt) +
      "</body></html>";
    res.setHeader("content-type", "text/html; charset=utf-8");
    res.end(wrapped);
  } catch {
    res.statusCode = 404;
    res.end();
  }
});
if (referenceRoot) {
  await new Promise((resolve, reject) => {
    reference.once("error", reject);
    reference.listen(0, "127.0.0.1", resolve);
  });
}

function changes(baseline, current) {
  const left = [...baseline];
  const right = [];
  for (const line of current) {
    const index = left.indexOf(line);
    if (index === -1) right.push(line);
    else left.splice(index, 1);
  }
  return {
    referenceOnly: left,
    implementationOnly: right,
    sameOrder: baseline.join("\n") === current.join("\n"),
  };
}

await fs.mkdir(artifactDir, { recursive: true });

const results = [];
const controls = [];
const backgrounds = [];
try {
  const state = (await listTaskSpaces()).find(
    (space) => space.name === taskName,
  );
  const resumeTaskSpace = useTaskSpace;
  const task = state
    ? await resumeTaskSpace(taskName)
    : await createTaskSpace(taskName);
  const page = task.page("p1");
  const baselineOrigin = referenceRoot
    ? "http://127.0.0.1:" + reference.address().port
    : null;
  for (const [key, [, route, selector]] of Object.entries(pages)) {
    for (const [width, height] of sizes) {
      await page.cdp("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        mobile: width === 390,
        deviceScaleFactor: 1,
      });
      const pair = {};
      const sides = [["implementation", origin + route]];
      if (baselineOrigin) sides.unshift(["reference", baselineOrigin + "/" + key + "/index.html"]);
      for (const [side, url] of sides) {
        await page.goto(url);
        if (width === 1440)
          await page.evaluate(() => {
            document.documentElement.style.scrollbarWidth = "none";
          });
        pair[side] = await page.evaluate(
          async ({ selector, width }) => {
            await document.fonts.ready;
            const images = [...document.querySelectorAll("img")].filter(
              (image) => !image.closest(".kit,.ov"),
            );
            for (const image of images) image.loading = "eager";
            await Promise.all(
              images.map((image) => image.decode().catch(() => null)),
            );
            for (
              let top = 0;
              top < document.documentElement.scrollHeight;
              top += innerHeight
            ) {
              window.scrollTo({ top, behavior: "instant" });
              await new Promise(requestAnimationFrame);
            }
            window.scrollTo({ top: 0, behavior: "instant" });
            await new Promise(requestAnimationFrame);
            const text = (node) =>
              (node?.innerText ?? "")
                .split("\n")
                .map((line) => line.replace(/[\s\u00a0]+/g, " ").trim())
                .filter(Boolean);
            const content = document.querySelector("main");
            const box = (node) => {
              const rect = node?.getBoundingClientRect();
              return rect
                ? Object.fromEntries(
                    ["x", "y", "width", "height"].map((key) => [
                      key,
                      Math.round(rect[key] * 10) / 10,
                    ]),
                  )
                : null;
            };
            const lines = text(content);
            const entries = performance.getEntriesByType("resource");
            const visibleTitle = [
              ...document.querySelectorAll("main h1"),
            ].filter((h) => h.getClientRects().length);
            return {
              width,
              viewport: innerWidth,
              clientWidth: document.documentElement.clientWidth,
              height: document.documentElement.scrollHeight,
              overflow:
                document.documentElement.scrollWidth -
                document.documentElement.clientWidth,
              broken: images
                .filter((image) => !image.complete || !image.naturalWidth)
                .map((image) => image.getAttribute("src")),
              endings: lines.filter((line) => /[.。]$/.test(line)),
              lines,
              title: visibleTitle.map((title) => title.innerText),
              box: box(content?.querySelector(selector)),
              partnerBoxes: [...document.querySelectorAll("main .rt .th")].map(
                box,
              ),
              fontLoads: [...document.fonts]
                .filter((face) => face.status === "loaded")
                .map((face) => face.family),
              footerRows: [...document.querySelectorAll(".foot nav a")].map(
                (link) => Math.round(link.getBoundingClientRect().top),
              ),
              thirdPartyPlayerRequests: entries.filter(({ name }) =>
                /youtube(?:-nocookie)?\.com\/embed/.test(name),
              ).length,
            };
          },
          { selector, width },
        );
        const stem = path.join(artifactDir, key + "-" + width + "-" + side);
        await page.screenshot({ path: stem + "-first.png" });
        await page.screenshot({ path: stem + "-full.png", fullPage: true });
        if (side === "implementation") {
          if (width === 390) {
            await page.click(".studio .menu");
            await page.waitForSelector("#studio-drawer:not([hidden])", {
              timeout: 5000,
            });
          }
          const interaction = await page.evaluate(() => {
            const button = document.querySelector(".studio .menu");
            const drawer = document.querySelector("#studio-drawer");
            const business = document.querySelector(".studio .bizd");
            if (!button || !drawer || !business) return null;

            business.open = true;
            return {
              drawerLinks: drawer.hidden
                ? 0
                : drawer.querySelectorAll("a").length,
              businessLines: business.querySelectorAll(".biz span").length,
              widthDelta:
                document.documentElement.scrollWidth -
                document.documentElement.clientWidth,
            };
          });
          controls.push({ key, width, ...interaction });
          if (interaction)
            await page.screenshot({ path: stem + "-open.png", fullPage: true });
        }
      }
      const compare = pair.reference
        ? changes(pair.reference.lines, pair.implementation.lines)
        : null;
      results.push({ key, route, width, ...pair, ...compare });
      console.log(
        JSON.stringify({
          key,
          width,
          referenceBox: pair.reference?.box,
          implementationBox: pair.implementation.box,
          overflow: pair.implementation.overflow,
          broken: pair.implementation.broken.length,
          endings: pair.implementation.endings.length,
          refOnly: compare?.referenceOnly.length,
          implOnly: compare?.implementationOnly.length,
          sameOrder: compare?.sameOrder,
          footerRows: pair.implementation.footerRows,
        }),
      );
    }
  }
  for (const width of [759, 760, 761]) {
    await page.cdp("Emulation.setDeviceMetricsOverride", {
      width,
      height: 900,
      mobile: false,
      deviceScaleFactor: 1,
    });
    await page.goto(origin + "/");
    backgrounds.push(
      await page.evaluate(() => ({
        width: innerWidth,
        menu: getComputedStyle(document.querySelector(".studio .menu")).display,
        nav: getComputedStyle(document.querySelector(".studio .nav")).display,
      })),
    );
  }
  await fs.writeFile(
    path.join(artifactDir, "result.json"),
    JSON.stringify({ results, controls, boundaries: backgrounds }, null, 2) +
      "\n",
  );
  const errors = results.filter(
    ({ width, implementation }) =>
      !implementation.box ||
      implementation.viewport !== width ||
      implementation.overflow !== 0 ||
      implementation.broken.length ||
      implementation.endings.length ||
      implementation.title.length !== 1 ||
      (width === 390 &&
        (implementation.footerRows.length !== 5 ||
          new Set(implementation.footerRows).size !== 1)) ||
      implementation.thirdPartyPlayerRequests !== 0,
  );
  const failedControls = controls.filter(
    ({ width, drawerLinks, businessLines, widthDelta }) =>
      drawerLinks !== (width === 390 ? 5 : 0) ||
      businessLines !== 5 ||
      widthDelta !== 0,
  );
  if (errors.length || failedControls.length) {
    throw Error(
      JSON.stringify({
        visualErrors: errors.map(({ key, width }) => [key, width]),
        failedControls,
      }),
    );
  }
} finally {
  if (reference.listening) reference.close();
}
