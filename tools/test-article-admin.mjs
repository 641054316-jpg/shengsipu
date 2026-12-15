#!/usr/bin/env node
/**
 * 阶段 2：文章草稿 / 预览 / 发布。
 * 用法：node tools/test-article-admin.mjs
 *
 * 测试凭据只存在于本进程，不是线上管理员账号。
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createArticleHtml } from "../api/article-html.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "site");
const DATA = fs.mkdtempSync(path.join(os.tmpdir(), "ssp-article-admin-"));
const PORT = 18765;
const BASE = `http://127.0.0.1:${PORT}`;
const PHONE = "13800138000";
const CODE = "246810";

const studio = createArticleHtml(SITE);
const yitao = studio.byId("yitao");
assert.ok(yitao, "缺少 yitao");

let longestTitle = 0;
let longestExcerpt = 0;
for (const article of studio.articles) {
  longestTitle = Math.max(longestTitle, String(article.title || "").length);
  longestExcerpt = Math.max(longestExcerpt, String(article.excerpt || "").length);
  const clean = studio.sanitize(article.bodyHtml || "");
  assert.equal(clean, article.bodyHtml || "", `清洗改变了原文 ${article.id}`);
  const file = fs.readFileSync(path.join(SITE, "a", `${article.id}.html`), "utf8");
  assert.ok(
    file.includes(`<div class="abody">${article.bodyHtml}</div>`),
    `已生成页面的正文与来源不一致 ${article.id}`
  );
}
assert.ok(longestTitle <= 200, `标题最长 ${longestTitle}，超过后台上限`);
assert.ok(longestExcerpt <= 600, `摘要最长 ${longestExcerpt}，超过后台上限`);

const rendered = studio.renderArticle(yitao);
const committed = fs.readFileSync(path.join(SITE, "a", "yitao.html"), "utf8");
if (rendered !== committed) {
  let i = 0;
  const limit = Math.max(rendered.length, committed.length);
  while (i < limit && rendered[i] === committed[i]) i++;
  const around = (s) => JSON.stringify(s.slice(Math.max(0, i - 80), i + 80));
  throw new Error(`渲染结果与现有 yitao.html 不一致，位置 ${i}\n现有 ${around(committed)}\n渲染 ${around(rendered)}`);
}

const evil =
  '<p>阶段二标记 PHASE2-MARKER</p>' +
  '<img src="/assets/img/cover-coin.svg" alt="步骤图" onerror="alert(1)">' +
  '<video src="/assets/video/demo.mp4" poster="/assets/img/cover-coin.svg"></video>' +
  '<video><source src="/assets/video/demo.webm"></video>' +
  '<p><a href="https://example.com/help">官方说明</a></p>' +
  '<p><a href="javascript:alert(1)">坏链接</a></p>' +
  '<div class="token"><span class="token__text">口令ABC</span><button class="token__copy">复制口令</button></div>' +
  '<script>alert("xss")</script>' +
  '<img src="javascript:alert(1)" alt="x">';
const evilPage = studio.renderArticle({ ...yitao, title: "阶段二标题", excerpt: "阶段二摘要", bodyHtml: evil });
assert.ok(!evilPage.includes("<script>alert"));
assert.ok(!evilPage.includes("onerror"));
assert.ok(!evilPage.includes("javascript:"));
assert.ok(evilPage.includes("PHASE2-MARKER"));
assert.ok(evilPage.includes('<img src="/assets/img/cover-coin.svg" alt="步骤图">'));
assert.ok(evilPage.includes('src="/assets/video/demo.mp4"'));
assert.ok(evilPage.includes('src="/assets/video/demo.webm"'));
assert.ok(evilPage.includes('href="https://example.com/help"'));
assert.ok(evilPage.includes("口令ABC"));
assert.ok(evilPage.includes('class="token__copy"'));
assert.ok(evilPage.includes("data-copy-token"));
assert.ok(fs.readFileSync(path.join(ROOT, "tools", "build-pages.mjs"), "utf8").includes("renderArticle"));

const baselinePage = fs.readFileSync(path.join(SITE, "a", "yitao.html"), "utf8");
const indexHtml = fs.readFileSync(path.join(SITE, "index.html"), "utf8");
assert.ok(indexHtml.includes('<meta name="baidu-site-verification" content="codeva-1hHi7TGLtZ" />'));
assert.ok(indexHtml.includes('<meta name="sogou_site_verification" content="1aHx1wOBAd" />'));
assert.ok(!indexHtml.includes("/admin"));

const child = spawn(process.execPath, [path.join(ROOT, "api", "server.mjs")], {
  env: {
    ...process.env,
    PORT: String(PORT),
    SITE_DIR: SITE,
    DATA_DIR: DATA,
    ADMIN_PHONE: PHONE,
    ADMIN_CODE: CODE,
    ADMIN_SECRET: "test-secret-test-secret-test-secret-12",
  },
  stdio: ["ignore", "pipe", "pipe"],
});
let serverLog = "";
child.stdout.on("data", (buf) => {
  serverLog += buf;
});
child.stderr.on("data", (buf) => {
  serverLog += buf;
});

function fail(error) {
  child.kill("SIGTERM");
  console.error(serverLog);
  throw error;
}

async function waitForServer() {
  const started = Date.now();
  while (Date.now() - started < 8000) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  fail(new Error("服务没有启动\n" + serverLog));
}

async function login() {
  const res = await fetch(`${BASE}/api/admin/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ phone: PHONE, code: CODE }),
  });
  assert.equal(res.status, 200);
  const cookie = res.headers.get("set-cookie");
  assert.ok(cookie && cookie.includes("sp_admin="));
  assert.ok(cookie.includes("HttpOnly"));
  return cookie.split(";")[0];
}

try {
  await waitForServer();
  const anon = await fetch(`${BASE}/api/admin/article/draft`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: "yitao", title: "x", excerpt: "y", bodyHtml: "<p>z</p>" }),
  });
  assert.equal(anon.status, 401);

  const cookie = await login();
  const headers = { "content-type": "application/json", cookie };

  const home = await fetch(`${BASE}/`);
  const homeHtml = await home.text();
  assert.ok(homeHtml.includes('<meta name="baidu-site-verification" content="codeva-1hHi7TGLtZ" />'));
  assert.ok(homeHtml.includes('<meta name="sogou_site_verification" content="1aHx1wOBAd" />'));

  const adminPage = await fetch(`${BASE}/admin`);
  const adminHtml = await adminPage.text();
  assert.equal(adminPage.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.ok(adminHtml.includes("文章正文"));
  assert.ok(adminHtml.includes("保存草稿"));
  assert.ok(!adminHtml.includes(PHONE));
  assert.ok(!adminHtml.includes(CODE));

  const before = await fetch(`${BASE}/a/yitao.html`);
  assert.equal(await before.text(), baselinePage);

  const draftRes = await fetch(`${BASE}/api/admin/article/draft`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: "yitao",
      title: "阶段二草稿标题",
      excerpt: "阶段二草稿摘要",
      bodyHtml: evil,
    }),
  });
  const draftJson = await draftRes.json();
  assert.equal(draftRes.status, 200, JSON.stringify(draftJson));
  assert.equal(draftJson.stripped, true);
  assert.ok(!draftJson.draft.bodyHtml.includes("<script"));
  assert.ok(draftJson.draft.bodyHtml.includes("PHASE2-MARKER"));
  assert.equal(fs.readFileSync(path.join(SITE, "a", "yitao.html"), "utf8"), baselinePage);
  assert.equal(fs.existsSync(path.join(DATA, "article-pages", "yitao.html")), false);
  const duringDraftText = await (await fetch(`${BASE}/a/yitao.html`)).text();
  assert.equal(duringDraftText, baselinePage);
  assert.equal(duringDraftText.includes("PHASE2-MARKER"), false);

  const previewRes = await fetch(`${BASE}/api/admin/article/preview`, {
    method: "POST",
    headers,
    body: JSON.stringify({ id: "yitao", title: "阶段二预览标题", excerpt: "阶段二预览摘要", bodyHtml: evil }),
  });
  const previewJson = await previewRes.json();
  assert.equal(previewRes.status, 200, JSON.stringify(previewJson));
  assert.ok(previewJson.html.includes("阶段二预览标题"));
  assert.ok(previewJson.html.includes('content="noindex,nofollow"'));
  assert.ok(!previewJson.html.includes("<script>alert"));
  assert.ok(!previewJson.html.includes("javascript:"));
  assert.ok(previewJson.html.includes("口令ABC"));
  assert.ok(previewJson.html.includes('src="/assets/video/demo.mp4"'));
  assert.equal(await (await fetch(`${BASE}/a/yitao.html`)).text(), baselinePage);

  const featuredGet = await fetch(`${BASE}/api/admin/featured`, { headers });
  const featuredBefore = await featuredGet.json();
  assert.ok(Array.isArray(featuredBefore.entries));
  const featuredSave = await fetch(`${BASE}/api/admin/featured`, {
    method: "POST",
    headers,
    body: JSON.stringify({ entries: [{ id: "yitao", note: "阶段二推荐理由" }] }),
  });
  const featuredJson = await featuredSave.json();
  assert.equal(featuredSave.status, 200, JSON.stringify(featuredJson));
  assert.equal(featuredJson.entries[0].id, "yitao");
  assert.equal(featuredJson.entries[0].note, "阶段二推荐理由");

  const stats = await fetch(`${BASE}/api/admin/stats`, { headers });
  assert.equal(stats.status, 200);
  const statsJson = await stats.json();
  assert.ok(statsJson.items && typeof statsJson.items === "object");

  const publishRes = await fetch(`${BASE}/api/admin/article/publish`, {
    method: "POST",
    headers,
    body: JSON.stringify({ id: "yitao", title: "阶段二发布标题", excerpt: "阶段二发布摘要", bodyHtml: evil }),
  });
  const publishJson = await publishRes.json();
  assert.equal(publishRes.status, 200, JSON.stringify(publishJson));
  assert.equal(publishJson.publicPath, "/a/yitao.html");
  assert.ok(!publishJson.published.bodyHtml.includes("onerror"));
  assert.ok(publishJson.published.bodyHtml.includes("口令ABC"));

  const publishedPage = await (await fetch(`${BASE}/a/yitao.html`)).text();
  assert.ok(publishedPage.includes("阶段二发布标题"));
  assert.ok(publishedPage.includes("PHASE2-MARKER"));
  assert.ok(publishedPage.includes('src="/assets/video/demo.webm"'));
  assert.ok(!publishedPage.includes("<script>alert"));
  assert.ok(!publishedPage.includes("javascript:"));
  assert.ok(publishedPage.includes('content="index,follow"'));
  assert.equal(fs.readFileSync(path.join(SITE, "a", "yitao.html"), "utf8"), baselinePage);
  const generated = fs.readFileSync(path.join(DATA, "article-pages", "yitao.html"), "utf8");
  assert.equal(generated, publishedPage);
  assert.equal(fs.existsSync(path.join(DATA, "article-drafts.json")), true);
  const drafts = JSON.parse(fs.readFileSync(path.join(DATA, "article-drafts.json"), "utf8"));
  assert.equal(drafts.items.yitao, undefined);

  const other = await (await fetch(`${BASE}/a/taojinbi.html`)).text();
  assert.equal(other, fs.readFileSync(path.join(SITE, "a", "taojinbi.html"), "utf8"));

  const list = await (await fetch(`${BASE}/api/admin/articles`, { headers })).json();
  const row = list.articles.find((item) => item.id === "yitao");
  assert.equal(row.hasPublished, true);
  assert.equal(row.hasDraft, false);

  console.log(`ok articles=${studio.articles.length} titleMax=${longestTitle} excerptMax=${longestExcerpt}`);
  child.kill("SIGTERM");
  process.exit(0);
} catch (error) {
  fail(error);
}
