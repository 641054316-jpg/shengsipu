#!/usr/bin/env node
/**
 * 盛世普 · 发布脚本
 * ------------------------------------------------------------------
 * 流程：生成静态页 → 上传数据与页面到对象存储 → 校验线上可读。
 *
 * 用法：
 *   node tools/publish.mjs            正式发布
 *   node tools/publish.mjs --dry-run  只生成，不上传
 *
 * 凭据从 ~/.shengsipu/s3.env 读取（不入库、不进聊天）：
 *   S3_ENDPOINT=https://objectstorageapi.bja.sealos.run
 *   S3_REGION=bja
 *   S3_BUCKET=fgimtj76-domain-bind-demo
 *   S3_ACCESS_KEY=...
 *   S3_SECRET_KEY=...
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { createClient, loadConfig } from "./s3.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const SITE_DIR = path.join(ROOT, "site");
const ENV_FILE = path.join(os.homedir(), ".shengsipu", "s3.env");
const dryRun = process.argv.includes("--dry-run");

const log = (...a) => console.log(...a);

function readEnvFile(file) {
  const env = {};
  if (!fs.existsSync(file)) return env;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    env[t.slice(0, i).trim()] = t
      .slice(i + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
  }
  return env;
}

/* ---------- 1. 生成静态页 ---------- */
log("▶ 生成静态文章页…");
execFileSync(process.execPath, [path.join(ROOT, "tools", "build-pages.mjs")], { stdio: "inherit" });

if (dryRun) {
  log("\n✓ dry-run 结束（未上传）");
  process.exit(0);
}

/* ---------- 2. 上传 ---------- */
const cfg = loadConfig(readEnvFile(ENV_FILE));
const s3 = createClient(cfg);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function walk(dir, base = "") {
  const out = [];
  for (const name of fs.readdirSync(dir)) {
    if (name.startsWith(".")) continue;
    const full = path.join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    if (fs.statSync(full).isDirectory()) out.push(...walk(full, rel));
    else out.push({ rel, full });
  }
  return out;
}

const files = walk(SITE_DIR);
log(`\n▶ 上传 ${files.length} 个文件 → ${cfg.bucket}`);

let ok = 0;
const failed = [];
for (const f of files) {
  const type = MIME[path.extname(f.rel).toLowerCase()] || "application/octet-stream";
  try {
    await s3.put(f.rel, fs.readFileSync(f.full), type);
    ok++;
    if (ok % 20 === 0) log(`  … 已上传 ${ok}/${files.length}`);
  } catch (e) {
    failed.push({ file: f.rel, error: e.message });
  }
}

log(`\n✓ 上传完成：成功 ${ok}，失败 ${failed.length}`);
if (failed.length) {
  for (const f of failed.slice(0, 10)) log(`  ✗ ${f.file}: ${f.error}`);
  process.exitCode = 1;
}

/* ---------- 3. 校验 ---------- */
const probe = await s3.get("data/news.js");
log(`\n▶ 线上校验 data/news.js：HTTP ${probe.status}`);
if (probe.status !== 200) process.exitCode = 1;

log("\n✅ 发布完成");
log(`   数据入口：${cfg.endpoint}/${cfg.bucket}/`);