/**
 * 极简 S3 客户端（SigV4 签名，零第三方依赖）
 * ------------------------------------------------------------------
 * 只实现发布需要的动作：PUT 对象、GET 对象。
 * 兼容 S3 协议（Sealos 对象存储等 S3 兼容端点）。
 * ------------------------------------------------------------------
 */
import crypto from "node:crypto";

const enc = (s) =>
  encodeURIComponent(s).replace(/[!'()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());

const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const hmac = (key, data) => crypto.createHmac("sha256", key).update(data).digest();

/**
 * @param {{endpoint:string,region?:string,bucket:string,accessKey:string,secretKey:string}} cfg
 */
export function createClient(cfg) {
  const url = new URL(cfg.endpoint);
  const host = url.host;
  const basePath = url.pathname.replace(/\/$/, "");
  const region = cfg.region || "us-east-1";

  function sign(method, key, body, contentType) {
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);

    const canonicalUri = `${basePath}/${cfg.bucket}/${key.split("/").map(enc).join("/")}`;
    const payloadHash = sha256(body == null ? "" : body);

    const headers = {
      host,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    };
    if (contentType) headers["content-type"] = contentType;

    const sortedKeys = Object.keys(headers).sort();
    const canonicalHeaders = sortedKeys.map((k) => `${k}:${String(headers[k]).trim()}\n`).join("");
    const signedHeaders = sortedKeys.join(";");

    const canonicalRequest = [method, canonicalUri, "", canonicalHeaders, signedHeaders, payloadHash].join("\n");
    const scope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonicalRequest)].join("\n");

    let k = hmac("AWS4" + cfg.secretKey, dateStamp);
    k = hmac(k, region);
    k = hmac(k, "s3");
    k = hmac(k, "aws4_request");
    const signature = crypto.createHmac("sha256", k).update(stringToSign).digest("hex");

    headers.authorization =
      `AWS4-HMAC-SHA256 Credential=${cfg.accessKey}/${scope}, ` +
      `SignedHeaders=${signedHeaders}, Signature=${signature}`;

    return { url: `${url.origin}${canonicalUri}`, headers };
  }

  return {
    async put(key, body, contentType = "application/octet-stream") {
      const buf = Buffer.isBuffer(body) ? body : Buffer.from(String(body));
      const { url: u, headers } = sign("PUT", key, buf, contentType);
      const res = await fetch(u, { method: "PUT", headers, body: buf });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        throw new Error(`PUT ${key} → ${res.status} ${res.statusText} ${detail}`);
      }
      return res.status;
    },
    async get(key) {
      const { url: u, headers } = sign("GET", key, null);
      const res = await fetch(u, { method: "GET", headers });
      return { status: res.status, text: await res.text() };
    },
  };
}

/** 从环境变量读取配置；缺项时报清楚缺哪个 */
export function loadConfig(env) {
  const required = ["S3_ENDPOINT", "S3_BUCKET", "S3_ACCESS_KEY", "S3_SECRET_KEY"];
  const missing = required.filter((k) => !env[k]);
  if (missing.length) {
    throw new Error(
      `缺少配置项：${missing.join(", ")}\n` +
        `请填写 ~/.shengsipu/s3.env（模板见 ~/.shengsipu/s3.env.example）`
    );
  }
  return {
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION || "bja",
    bucket: env.S3_BUCKET,
    accessKey: env.S3_ACCESS_KEY,
    secretKey: env.S3_SECRET_KEY,
  };
}