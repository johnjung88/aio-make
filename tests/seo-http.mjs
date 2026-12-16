import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { assertNoPrivateNames, privateNamePatterns } from "./support/private-names.mjs";

export async function checkStudioSeo(origin) {
  const canonical = "https://aio-make.com";
  const paths = [
    "/",
    "/about",
    "/works/ai-boyfriend",
    "/influencers",
    "/brands",
    "/contact",
    "/privacy",
    "/terms",
  ];
  const results = [];
  const privateNames = privateNamePatterns();
  const titles = new Set();
  const links = new Set();
  const code = (path, headers) => fetch(origin + path, { headers, redirect: "manual" });
  for (const path of paths) {
    try {
      const response = await code(path);
      assert.equal(response.status, 200);
      const html = await response.text();
      const head = html.split("</head>")[0];
      const title = head.match(/<title>([^<]+)<\/title>/)?.[1];
      assert.match(title ?? "", /AIO MAKE STUDIO/);
      assert.ok(!titles.has(title), "페이지 제목 중복");
      titles.add(title);
      const canonicalHref = head.match(
        /<link rel="canonical" href="([^"]+)"/,
      )?.[1];
      assert.equal(new URL(canonicalHref).href, new URL(canonical + path).href);
      assert.match(head, /name="description" content="[^"]{20,}"/);
      assert.match(head, /og:image[^>]+\/studio\/share-card\.png/);
      assert.match(head, /twitter:image[^>]+\/studio\/share-card\.png/);
      assert.match(html, /"@type":"Organization"/);
      assert.doesNotMatch(
        html,
        /올인원 에이전시|6편까지|1화 공개 중|data-ph=|phone_full|VideoObject/,
      );
      assertNoPrivateNames(html, privateNames);
      assert.doesNotMatch(
        html,
        /href="\/(content|marketing|lab|work)(?:[/"?])/,
      );
      if (path === "/") assert.match(html, /"@type":"WebSite"/);
      for (const match of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g))
        links.add(match[1]);
      results.push({ path, pass: true });
    } catch (error) {
      results.push({ path, pass: false, error: error.message });
    }
  }
  async function check(path, test) {
    try {
      await test(await code(path));
      results.push({ path, pass: true });
    } catch (error) {
      results.push({ path, pass: false, error: error.message });
    }
  }
  for (const path of paths) {
    const label = path + " (RSC)";
    try {
      const response = await code(path, { RSC: "1" });
      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type") ?? "", /^text\/x-component\b/);
      assertNoPrivateNames(await response.text(), privateNames);
      results.push({ path: label, pass: true });
    } catch (error) {
      results.push({ path: label, pass: false, error: error.message });
    }
  }
  for (const [path, status] of [
    ["/works", 307],
    ["/works/ai-boyfriend/1", 404],
    ["/influencers/babwoosung", 404],
  ]) {
    for (const rsc of [false, true]) {
      const label = path + (rsc ? " (RSC)" : " (HTML)");
      try {
        const response = await code(path, rsc ? { RSC: "1" } : undefined);
        const type = response.headers.get("content-type") ?? "";
        const body = await response.text();
        if (rsc && response.status === 200) {
          // App Router may carry redirects and not-found status in the Flight payload.
          assert.match(type, /^text\/x-component\b/);
          assert.match(
            body,
            status === 307
              ? /NEXT_REDIRECT;.*\/works\/ai-boyfriend;307;/
              : /NEXT_HTTP_ERROR_FALLBACK;404/,
          );
        } else {
          assert.equal(response.status, status);
        }
        assertNoPrivateNames(body, privateNames);
        results.push({ path: label, pass: true });
      } catch (error) {
        results.push({ path: label, pass: false, error: error.message });
      }
    }
  }
  await check("/sitemap.xml", async (response) => {
    const sitemap = await response.text();
    assert.equal(response.status, 200);
    assertNoPrivateNames(sitemap, privateNames);
    assert.deepEqual(
      new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])),
      new Set(paths.map((path) => canonical + path)),
    );
  });
  await check("/robots.txt", async (response) => {
    const text = await response.text();
    assert.match(text, /Disallow: \/admin/);
    assert.match(text, /Disallow: \/api/);
    assert.match(text, /Disallow: \/go/);
  });
  await check("/llms.txt", async (response) => {
    const text = await response.text();
    assert.match(text, /# AIO MAKE STUDIO/);
    assertNoPrivateNames(text, privateNames);
    assert.doesNotMatch(text, /\/content[)/]|\/marketing|\/lab|만 원|공개 중/);
  });
  await check("/manifest.webmanifest", async (response) => {
    const manifest = await response.json();
    assert.equal(manifest.name, "AIO MAKE STUDIO");
    assert.equal(manifest.lang, "ko");
    assert.equal(manifest.start_url, "/");
  });
  await check("/studio/share-card.png", async (response) => {
    assert.equal(response.status, 200);
    const image = await sharp(
      Buffer.from(await response.arrayBuffer()),
    ).metadata();
    assert.deepEqual(
      [image.width, image.height, image.format],
      [1200, 630, "png"],
    );
  });
  for (const path of [
    "/works/ai-boyfriend/1",
    "/influencers/babwoosung",
    "/studio/phone_full.jpg",
    "/studio/c_chae.jpg",
    "/studio/v1.jpg",
    "/quote-service-detail/index.html",
    "/social/main-seo2.jpg",
    "/lab-renewal/sources.json",
  ]) {
    await check(path, (response) => assert.equal(response.status, 404, path));
  }
  for (const path of ["/admin/login", "/api/admin/inquiries", "/go/a001/ig"]) {
    await check(path, (response) =>
      assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/),
    );
  }
  for (const link of links) {
    if (paths.includes(link)) continue;
    await check(link, (response) =>
      assert.ok([200, 307].includes(response.status), link),
    );
  }
  return results;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const results = await checkStudioSeo(
    process.argv[2] ?? "http://127.0.0.1:3100",
  );
  const failed = results.filter((result) => !result.pass);
  console.log(
    JSON.stringify({ passed: results.length - failed.length, failed }, null, 2),
  );
  if (failed.length > 0) process.exitCode = 1;
}
