# 自定义域名接入记录：shengsipu.com → Sealos 应用

> 记录时间：2026-12-13
> 项目：`domain-bind-demo` ｜ 应用：`static-host-domain-bind-demo`
> 区域：`bja.sealos.run` ｜ 命名空间：`ns-fgimtj76`
> 状态：**已验证可用**（HTTP / HTTPS / www 全部 200）

---

## 一、为什么要绕一层 CDN

Sealos 北京区底层是火山引擎网络（入口 IP `101.126.38.12`，APNIC netname `VOLCANO-ENGINE`）。

在该网络上，自定义域名如果**没有以火山引擎作为接入商完成 ICP 备案接入**，公网访问会被拦截：

- `http://` → 302 跳转到 `https://webblock.volcengine.com`（火山引擎备案拦截页）
- `https://` → TLS 握手直接被重置（`Connection reset by peer`）

注意一个常见误解：**备案不是"全网通行证"，而是"域名 × 接入商"绑定**。
同一张备案下，`shengsipu.icu` 走阿里云链路能正常访问，`shengsipu.com` 指到火山引擎就被拦——差别只在接入商，不在"有没有备案"。

### 采用的方案：阿里云 CDN 前置

让流量先进入**阿里云**网络（`shengsipu.com` 的接入商是阿里云），由 CDN 用**平台域名**回源到 Sealos。
这样进入 Sealos/火山引擎网络的 Host 始终是已处理的平台域名，备案拦截不会触发，**不需要变更备案**。

---

## 二、当前架构链路

```
用户浏览器
   │  https://shengsipu.com  /  https://www.shengsipu.com
   ▼
阿里云 CDN（证书 cert-u4fro，DigiCert）
   │  回源 Host = fqkkbdnjvrdp.sealosbja.site   ← 关键
   │  回源协议 HTTP / 端口 80
   ▼
Sealos 平台地址 fqkkbdnjvrdp.sealosbja.site（101.126.38.12）
   │  ingress → service:80 → container:80
   ▼
应用 static-host-domain-bind-demo（nginx 静态站，1/1 Running）
```

---

## 三、三方配置明细

### 3.1 Sealos 应用侧（唯一源站形态）

| 项目 | 值 |
|---|---|
| 应用 | `static-host-domain-bind-demo`（Deployment） |
| 端口 | `[80]` |
| 公网地址 | `fqkkbdnjvrdp.sealosbja.site`（HTTP，80） |
| 自定义域名 | **无**（`customDomains: -`） |

**为什么应用上不绑自定义域名：**
两个原因，都很重要——

1. 平台规则是**一个端口只能有一个公网地址**。绑了自定义域名就会顶掉平台地址，而平台地址正是 CDN 的回源目标，必须保留。
2. 域名解析切到 CDN 后，平台给该域名续证书（约 90 天一次）需要走 HTTP 校验，请求会绕到 CDN 再回源，**续期可能失败**。所以只留平台地址做源站最干净。

> 曾经试过"给应用加 8080 端口挂自定义域名"的双路方案，验证可行但最终废弃——因为 CDN 方案更彻底，且不需要改容器配置。

### 3.2 阿里云 CDN

对 `shengsipu.com` 和 `www.shengsipu.com` **分别**创建加速域名（两个域名是相互独立的配置）。

| 配置项 | 值 |
|---|---|
| 加速域名 | `shengsipu.com` / `www.shengsipu.com` |
| 业务类型 | 图片小文件 |
| 源站类型 | **源站域名** |
| 源站地址 | `fqkkbdnjvrdp.sealosbja.site` |
| 源站端口 | 80 |
| **回源 Host** | **`fqkkbdnjvrdp.sealosbja.site`**（自定义） |
| 回源协议 | HTTP |
| HTTPS | 已开启 |
| 证书 | `cert-u4fro`（DigiCert，SAN 覆盖 `shengsipu.com` + `www.shengsipu.com`，到期 **2027-02-16**） |
| HTTP/2 | 未开启 |
| OCSP Stapling | 未开启 |

### 3.3 阿里云云解析 DNS

| 主机记录 | 类型 | 记录值 |
|---|---|---|
| `@` | CNAME | `shengsipu.com.w.kunlunea.com` |
| `www` | CNAME | `www.shengsipu.com.w.kunlunaq.com` |
| `@` | TXT | `google-site-verification=...`（保留） |
| `_dnsauth` | TXT | 证书校验记录（保留） |

> CDN 的 CNAME 值形如 `<域名>.w.kunlunea.com` / `.w.kunlunaq.com`，是阿里云随机分配的，
> **只能去 CDN 控制台复制，不能猜**。

---

## 四、四个踩过的坑（重点）

### 坑 1：回源 Host 填错 → 502（最主要）

绕过 CDN 直连源站（`101.126.38.12:80`），用不同 Host 请求，实测结果：

| 回源 Host | 源站返回 | CDN 结果 |
|---|---|---|
| `fqkkbdnjvrdp.sealosbja.site` | **200** ✅ | 200 |
| 源站 IP `101.126.38.12` | 503 ❌ | 502 |
| `shengsipu.com`（加速域名） | 302 → webblock ❌ | 502/302 |
| 任意不存在的域名 | 503 ❌ | 502 |

CDN 报 `X-Swift-Error: orig response 5xx error` + `502 Bad Gateway`（Tengine），
**根因就是回源 Host 用了默认值（IP 或加速域名）**。

**必须**在「回源配置 → 回源 Host」选「自定义」并填平台域名。
选择"源站域名"作为源站类型，回源 Host 会自动正确，少一个出错点。

反向验证：如果源站返回 200，说明 Host 对了；返回 3xx 说明填了加速域名；返回 5xx 说明 Host 不认识。

### 坑 2：HTTPS 要每个加速域名**单独**开启

证书 SAN 覆盖 `www` ≠ `www` 自动有 HTTPS。
`www.shengsipu.com` 刚配好时 HTTPS 握手 `SSL alert 40 (handshake failure)`，就是因为它自己没开 HTTPS。

### 坑 3：一个端口只能绑一个公网地址

Sealos 平台限制：同一端口不能同时有平台地址和自定义域名。
报错原文：`port 80 already has a public URL; nothing was changed`。
要让自定义域名生效，是**替换**该端口上的地址，不是新增。

### 坑 4：域名拼写

本次排查初期一直查不到记录，根因是域名被打成了 `shengshipu.com`（多一个 h），
而实际域名是 `shengsipu.com`。**whois 返回 `No match for domain` 时先核对拼写。**

---

## 五、验证清单（可反复执行）

```bash
# 1. 解析是否指向 CDN
dig +short shengsipu.com @223.5.5.5
dig +short www.shengsipu.com @223.5.5.5

# 2. 两个域名 HTTPS 状态（期望 200，ssl_verify=0）
curl -sS -o /dev/null -w '%{http_code} %{size_download}B ssl_verify=%{ssl_verify_result}\n' https://shengsipu.com/
curl -sS -o /dev/null -w '%{http_code} %{size_download}B ssl_verify=%{ssl_verify_result}\n' https://www.shengsipu.com/

# 3. 证书信息（期望 CN=shengsipu.com，DigiCert）
echo | openssl s_client -connect shengsipu.com:443 -servername shengsipu.com 2>/dev/null | openssl x509 -noout -subject -issuer -dates

# 4. 确认走的是 CDN（响应头应含 Via: ...kunlun...）
curl -sSI https://shengsipu.com/ | grep -iE '^HTTP|^Via|X-Swift-Error'

# 5. 源站健康（期望 200）
curl -sS -o /dev/null -w '%{http_code}\n' https://fqkkbdnjvrdp.sealosbja.site/

# 6. 源站 Host 对照（诊断 502 专用）
curl -sS -o /dev/null -w 'platform-host: %{http_code}\n' -H 'Host: fqkkbdnjvrdp.sealosbja.site' http://101.126.38.12/
curl -sS -o /dev/null -w 'app-domain:    %{http_code}\n' -H 'Host: shengsipu.com' http://101.126.38.12/
```

### 最近一次验证结果（2026-12-13 15:05）

| 检查项 | 结果 |
|---|---|
| `https://shengsipu.com` | 200，10790B，`ssl_verify=0` |
| `http://shengsipu.com` | 200 |
| `https://www.shengsipu.com` | 200，10790B，`ssl_verify=0` |
| `http://www.shengsipu.com` | 200 |
| 证书 | `CN=shengsipu.com`，DigiCert Encryption Everywhere DV TLS CA，至 2027-02-16 |
| 页面标题 | 盛世普·生财有道·消除信息差 |
| 静态资源 | `/index.html` `/robots.txt` `/sitemap.xml` `/llms.txt` 均 200 |
| 源站 `https://fqkkbdnjvrdp.sealosbja.site` | 200，10790B |
| 稳定性 | 连续 4 次 200，约 0.9s |

---

## 六、日常维护

### 6.1 证书到期（重要）

`cert-u4fro` 有效期至 **2027-02-16**。
阿里云云盾免费证书约 3 个月一签，**必须在证书控制台确认自动续期已开启**；
否则到期后 HTTPS 会突然失效（HTTP 仍通）。

### 6.2 源站 IP 变化

当前 CDN 源站建议配置为**源站域名** `fqkkbdnjvrdp.sealosbja.site`，而不是 IP。
平台换节点时 IP 会变（曾观察到入口在 `101.126.38.12`），域名不会。
如果早期配的是 IP，建议尽快改成源站域名。

### 6.3 强制 HTTPS 跳转（2026-12-13 决定：暂不开启）

当前 `http://` 直接返回 200，不跳转。**经评估后决定先不动**。

不开启的代价（均不致命）：
- 浏览器地址栏显示"不安全"，影响信任感
- 首屏那一次 http 请求是明文，可能被链路中间节点篡改
- `http://` 与 `https://` 两个 URL 都被搜索引擎视为正式地址，权重分散
- 浏览器敏感 API（定位、剪贴板、Service Worker 等）不可用

不受影响的部分：HTTPS 访问正常、证书不会报错、CDN 回源链路本来就走 HTTPS、站点可用性。

**以后要开启时**的操作位置（阿里云 CDN 控制台）：
「域名管理」→ 进入域名 → HTTPS 配置 → **「协议重定向」→ ✏️ 修改配置** →
跳转类型从「默认」改为 **「HTTPS 跳转」**（有状态码选项时选 301）→ 保存。
`shengsipu.com` 和 `www.shengsipu.com` 需**分别设置**，是两条独立配置。

验证：`http://` 应返回 301 + `Location: https://...`，`https://` 仍为 200。

> 开启前务必先确认证书自动续期已开——开了强制跳转后，若证书过期未续，
> http 会跳到打不开的 https，站点直接白屏（比现在"http 还能兜底"更脆弱）。
>
> 同页面的 HSTS 开关**更不要急着开**：它让浏览器在有效期内永久拒绝 http 且无法撤销，
> 建议强制跳转稳定运行一两周后再考虑。

### 6.4 CDN 会有费用

HTTPS 功能开通后会产生 **HTTPS 静态请求数费用**（默认后付费）。
量小可忽略，量大时可在 CDN 侧购买请求数资源包抵扣。

---

## 七、以后新增域名 / 换源站的操作顺序

**顺序不能反：先 CDN，后 DNS。** DNS 里改什么值，取决于 CDN 分配给你的 CNAME，猜不出来。

1. **CDN 添加加速域名**（新域名）
   - 源站类型：源站域名 → `fqkkbdnjvrdp.sealosbja.site`
   - 回源 Host：自定义 → `fqkkbdnjvrdp.sealosbja.site`
   - 回源协议：HTTP，端口 80
2. **开启该域名的 HTTPS**，选择已有证书（SAN 覆盖即可）或申请免费证书
3. **复制 CDN 给出的 CNAME 值**
4. **云解析添加/修改 CNAME 记录** → 粘贴上一步的 CNAME 值
5. **等 1~5 分钟** CDN 状态从「配置中」→「正常运行」
6. 按第五节清单验证

### 如果以后要换源站（比如重新部署、换应用）

只需改 CDN 的「源站地址」和「回源 Host」为新平台域名，
DNS 和证书都不用动，`shengsipu.com` 对用户始终不变。

---

## 八、备选方案（未采用，留档）

### 方案 A：做火山引擎「新增接入」备案

让 `shengsipu.com` 在火山引擎完成接入备案，即可直连 Sealos、不需要 CDN。

- 前提：需要在火山引擎有账号和该平台下的云资源实例/备案服务号
- **Sealos 北京的集群资源是否在用户自己的火山账号下，未确认**——如果不是，用户自己做不了接入备案，需向 Sealos 官方确认是否协助
- 路径：火山引擎控制台 → 备案 → **新增接入**（不是"新增网站"/"新增域名"）
- 材料：营业执照/身份证、负责人证件、人脸核验、域名证书、真实性核验单
- 周期：火山初审 1~2 工作日 + 管局审核 1~20 工作日
- 通过后现有配置**无需改动**，自动生效

### 方案 B（已采用）：阿里云 CDN 前置

见上文。优点是不需要变更备案、当天即可生效。

---

## 九、相关资源速查

| 资源 | 值 |
|---|---|
| 应用名 | `static-host-domain-bind-demo` |
| 应用镜像 | `harbor.bja.sealos.run/ns-fgimtj76/domain-bind-demo/shengsipu:20261212-151439` |
| 平台源站地址 | `https://fqkkbdnjvrdp.sealosbja.site` |
| 平台入口 IP | `101.126.38.12`（VOLCANO-ENGINE / 火山引擎） |
| 主域名 CDN CNAME | `shengsipu.com.w.kunlunea.com` |
| www CDN CNAME | `www.shengsipu.com.w.kunlunaq.com` |
| CDN 证书 | `cert-u4fro`（DigiCert，至 2027-02-16） |
| 存储桶 | `domain-bind-demo`（publicRead，未参与本次链路） |