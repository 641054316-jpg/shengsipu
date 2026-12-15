/**
 * 盛世普 · 管理后台
 * ------------------------------------------------------------------
 * 能力：登录（手机号+验证码）、文章推荐位增删改、文章正文草稿/预览/发布、真实数据只读概览。
 *
 * 凭据全部来自环境变量，绝不写进前端页面：
 *   ADMIN_PHONE   管理员手机号
 *   ADMIN_CODE    验证码
 *   ADMIN_SECRET  会话签名密钥（未配置则自动生成并持久化到数据目录）
 *
 * 文章正文存在数据目录（与推荐位同一块持久卷），不写进仓库：
 *   article-drafts.json      草稿。保存草稿不改变读者看到的页面。
 *   article-published.json   已发布的标题、摘要、超文本正文。
 *   article-pages/<id>.html  由已发布内容生成的文章页。发布只生成这份页面，不部署。
 *
 * 安全：
 *   - 登录成功下发 HttpOnly + SameSite=Strict + Secure 的签名 Cookie，12 小时有效
 *   - 登录按 IP 限流（10 分钟 5 次），手机号与验证码用定长比较防时序侧信道
 *   - 页面本身不含任何凭据，源码里也搜不到手机号
 *   - 正文在预览、保存、发布和生成页面前都经过白名单清洗
 *
 * 不提供「修改浏览量 / 点赞数」接口：读者看到的计数必须真实。
 * ------------------------------------------------------------------
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createArticleHtml } from "./article-html.mjs";
import { createArticleStore, isArticleId } from "./article-store.mjs";

const COOKIE = "sp_admin";
const SESSION_HOURS = 12;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const LOGIN_MAX_TRIES = 5;
const BODY_LIMIT = 32 * 1024;
const ARTICLE_BODY_LIMIT = 512 * 1024;
const TITLE_MAX = 200;
const EXCERPT_MAX = 600;
const BODY_MAX = 200000;

function plainText(value) {
  return String(value == null ? "" : value)
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

function cleanArticleFields(body, sanitize) {
  const title = plainText(body && body.title);
  const excerpt = plainText(body && body.excerpt);
  const raw = String(body && body.bodyHtml != null ? body.bodyHtml : "");
  if (!title) return { error: "请填写标题" };
  if (title.length > TITLE_MAX) return { error: "标题过长" };
  if (!excerpt) return { error: "请填写摘要" };
  if (excerpt.length > EXCERPT_MAX) return { error: "摘要过长" };
  if (raw.length > BODY_MAX) return { error: "正文过长" };
  const bodyHtml = sanitize(raw);
  if (!String(bodyHtml).trim()) {
    return { error: "正文清洗后是空的。请保留段落、标题、列表、图片、视频、链接或口令块。" };
  }
  return { title, excerpt, bodyHtml, stripped: bodyHtml !== raw };
}

function json(res, code, data, headers = {}) {
  res.writeHead(code, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    ...headers,
  });
  res.end(JSON.stringify(data));
}

function timingEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function readBody(req, limit = BODY_LIMIT) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error("payload too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("invalid json"));
      }
    });
    req.on("error", reject);
  });
}

function cookies(req) {
  const out = {};
  (req.headers.cookie || "").split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i < 0) return;
    out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

const ipOf = (req) => {
  const xf = req.headers["x-forwarded-for"];
  if (typeof xf === "string" && xf) return xf.split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
};

/* ---------------- 后台页面（无凭据） ---------------- */

const PAGE = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>管理后台 · 盛世普</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f6f7f9;color:#101828;font:15px/1.6 -apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}
.wrap{max-width:960px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:19px;margin:0 0 2px}
.sub{color:#6b7280;font-size:12.5px;margin-bottom:18px}
.card{background:#fff;border-radius:14px;box-shadow:0 1px 2px rgba(16,24,40,.06);padding:18px;margin-bottom:14px}
label{display:block;font-size:12.5px;color:#6b7280;margin:10px 0 5px}
input,select,textarea{width:100%;padding:10px 12px;border:1px solid #e7e9ee;border-radius:10px;font:inherit;background:#fff}
textarea{resize:vertical}
textarea.code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;line-height:1.55;min-height:320px}
#previewFrame{width:100%;height:78vh;min-height:560px;border:1px solid #e7e9ee;border-radius:12px;margin-top:14px;background:#fff}
button{padding:10px 18px;border-radius:10px;border:0;background:#2b6ef5;color:#fff;font:inherit;font-weight:600;cursor:pointer}
button.ghost{background:transparent;color:#6b7280;border:1px solid #e7e9ee;font-weight:500}
.row{display:flex;gap:10px;align-items:center;margin-top:14px;flex-wrap:wrap}
.msg{margin-top:10px;font-size:13px;color:#e5484d;min-height:18px}
.ok{color:#0f9d58}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{text-align:left;padding:7px 6px;border-bottom:1px solid #eef0f4}
th{color:#6b7280;font-weight:500;font-size:12px}
.pick{display:flex;gap:8px;align-items:center;margin-bottom:8px}
.hint{font-size:12px;color:#6b7280;line-height:1.65;margin-top:8px}
.hide{display:none}
</style>
</head>
<body>
<div class="wrap">
  <h1>管理后台</h1>
  <div class="sub">盛世普 · shengsipu.com</div>

  <div class="card" id="loginCard">
    <label for="phone">手机号</label>
    <input id="phone" inputmode="numeric" autocomplete="username">
    <label for="code">验证码</label>
    <input id="code" inputmode="numeric" autocomplete="one-time-code">
    <div class="row"><button id="loginBtn">登录</button></div>
    <div class="msg" id="loginMsg"></div>
  </div>

  <div id="panel" class="hide">
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong>编辑推荐位</strong>
        <button class="ghost" id="logoutBtn" style="padding:6px 12px">退出</button>
      </div>
      <div class="hint">顺序即首页展示顺序。推荐理由为人工撰写的一句话。</div>
      <div id="picks" style="margin-top:14px"></div>
      <div class="row">
        <button class="ghost" id="addBtn">+ 增加一条</button>
        <button id="saveBtn">保存推荐</button>
      </div>
      <div class="msg" id="pickMsg"></div>
    </div>

    <div class="card" id="articleCard">
      <strong>文章正文</strong>
      <div class="hint">直接改标题、摘要和超文本正文。保存草稿不会改变读者看到的页面。发布只在本机数据目录生成文章页，不会部署到线上。</div>
      <label for="articleFilter">文章</label>
      <input id="articleFilter" placeholder="搜索标题或编号" autocomplete="off">
      <select id="articleSelect" style="margin-top:8px"></select>
      <div class="hint" id="articleStatus"></div>
      <label for="articleTitle">标题</label>
      <input id="articleTitle" autocomplete="off">
      <label for="articleExcerpt">摘要</label>
      <textarea id="articleExcerpt" rows="3"></textarea>
      <label for="articleBody">正文（超文本）</label>
      <textarea id="articleBody" class="code" spellcheck="false"></textarea>
      <div class="hint">可用段落、小标题、列表、步骤（div.steps）、提示（div.atip / div.awarn / div.aquote）、图片（地址以 / 或 https:// 开头）、自托管 mp4 / webm 视频、链接，以及口令块（div.token）。脚本、事件属性和 javascript: 链接会在预览和保存时去掉。栏目、日期、封面仍用原文。</div>
      <div class="row">
        <button class="ghost" id="previewBtn" type="button">预览</button>
        <button class="ghost" id="draftBtn" type="button">保存草稿</button>
        <button id="publishBtn" type="button">发布</button>
        <button class="ghost" id="revertBtn" type="button">恢复站内原文</button>
      </div>
      <div class="msg" id="articleMsg"></div>
      <iframe id="previewFrame" class="hide" title="文章预览"></iframe>
    </div>

    <div class="card">
      <strong>真实数据概览（只读）</strong>
      <div class="hint">读者真实产生的计数。本站不提供修改浏览量 / 点赞数的功能——展示的数字必须对应真实行为。</div>
      <table style="margin-top:10px">
        <thead><tr><th>文章</th><th>浏览</th><th>赞</th><th>踩</th></tr></thead>
        <tbody id="statsBody"></tbody>
      </table>
      <div class="hint" id="statsMsg"></div>
    </div>
  </div>
</div>
<script>
(function(){
  var $=function(i){return document.getElementById(i)};
  var arts=[],cur=[];
  function api(p,o){
    return fetch(p,Object.assign({credentials:"same-origin",headers:{"content-type":"application/json"}},o||{}))
      .then(function(r){return r.json().then(function(d){return{ok:r.ok,data:d}})});
  }
  $("loginBtn").onclick=function(){
    var phone=$("phone").value.trim(),code=$("code").value.trim();
    $("loginMsg").textContent="";
    if(!phone||!code){$("loginMsg").textContent="请填写手机号和验证码";return}
    api("/api/admin/login",{method:"POST",body:JSON.stringify({phone:phone,code:code})}).then(function(r){
      if(!r.ok){$("loginMsg").textContent=(r.data&&r.data.error)||"登录失败";return}
      $("code").value="";enter();
    }).catch(function(){$("loginMsg").textContent="网络错误"});
  };
  $("logoutBtn").onclick=function(){
    api("/api/admin/logout",{method:"POST"}).then(function(){
      $("panel").classList.add("hide");$("loginCard").classList.remove("hide");
    });
  };
  function renderPicks(){
    var box=$("picks");box.innerHTML="";
    cur.forEach(function(p,i){
      var row=document.createElement("div");row.className="pick";
      var sel=document.createElement("select");
      sel.innerHTML='<option value="">— 选择文章 —</option>'+arts.map(function(a){
        return '<option value="'+a.id+'"'+(a.id===p.id?" selected":"")+'>['+a.cat+'] '+a.title.replace(/</g,"&lt;")+'</option>';
      }).join("");
      sel.onchange=function(){cur[i].id=sel.value};
      var note=document.createElement("input");
      note.placeholder="推荐理由";note.value=p.note||"";
      note.oninput=function(){cur[i].note=note.value};
      var del=document.createElement("button");
      del.className="ghost";del.textContent="删除";
      del.onclick=function(){cur.splice(i,1);renderPicks()};
      row.appendChild(sel);row.appendChild(note);row.appendChild(del);
      box.appendChild(row);
    });
  }
  $("addBtn").onclick=function(){
    if(cur.length>=12){$("pickMsg").textContent="最多 12 条";return}
    cur.push({id:"",note:""});renderPicks();
  };
  $("saveBtn").onclick=function(){
    var entries=cur.filter(function(p){return p.id}).map(function(p){return{id:p.id,note:(p.note||"").slice(0,80)}});
    $("pickMsg").textContent="";
    api("/api/admin/featured",{method:"POST",body:JSON.stringify({entries:entries})}).then(function(r){
      if(!r.ok){$("pickMsg").className="msg";$("pickMsg").textContent=(r.data&&r.data.error)||"保存失败";return}
      cur=r.data.entries||entries;renderPicks();
      $("pickMsg").className="msg ok";$("pickMsg").textContent="已保存，前台刷新后生效";
    }).catch(function(){$("pickMsg").textContent="网络错误"});
  };
  function renderStats(){
    api("/api/admin/stats").then(function(r){
      if(!r.ok)return;
      var items=r.data.items||{},tb=$("statsBody");tb.innerHTML="";
      var rows=Object.keys(items).map(function(id){
        var a=arts.filter(function(x){return x.id===id})[0];
        return{title:a?a.title:id,v:items[id].v,l:items[id].l,d:items[id].d};
      }).sort(function(x,y){return y.v-x.v});
      $("statsMsg").textContent=rows.length?("共 "+rows.length+" 篇有数据"):"还没有读者产生的计数。";
      rows.forEach(function(o){
        var tr=document.createElement("tr");
        tr.innerHTML="<td>"+o.title.replace(/</g,"&lt;")+"</td><td>"+o.v+"</td><td>"+o.l+"</td><td>"+o.d+"</td>";
        tb.appendChild(tr);
      });
    });
  }
  var articleState={id:"",source:null,dirty:false};
  function whenText(s){
    if(!s)return "";
    var d=new Date(s);
    if(isNaN(d.getTime()))return s;
    return d.toLocaleString("zh-CN",{hour12:false});
  }
  function fillArticleSelect(){
    var q=$("articleFilter").value.trim().toLowerCase();
    var sel=$("articleSelect");
    var keep=articleState.id;
    sel.innerHTML="";
    var blank=document.createElement("option");
    blank.value="";
    blank.textContent="— 选择文章 —";
    sel.appendChild(blank);
    arts.forEach(function(a){
      var hay=(a.cat+" "+a.title+" "+a.id).toLowerCase();
      if(q&&hay.indexOf(q)<0)return;
      var mark=a.hasDraft?" · 草稿":(a.hasPublished?" · 已发布":"");
      var opt=document.createElement("option");
      opt.value=a.id;
      opt.textContent="["+a.cat+"] "+a.title+mark;
      sel.appendChild(opt);
    });
    sel.value=keep&&Array.prototype.some.call(sel.options,function(o){return o.value===keep})?keep:"";
  }
  function articlePayload(){
    return{title:$("articleTitle").value,excerpt:$("articleExcerpt").value,bodyHtml:$("articleBody").value};
  }
  function setArticleMsg(text,ok){
    $("articleMsg").className=ok?"msg ok":"msg";
    $("articleMsg").textContent=text||"";
  }
  function applyEditing(data){
    var editing=data.editing||{};
    articleState.id=data.id;
    articleState.source=data.source||null;
    $("articleTitle").value=editing.title||"";
    $("articleExcerpt").value=editing.excerpt||"";
    $("articleBody").value=editing.bodyHtml||"";
    articleState.dirty=false;
    var from=editing.from;
    var at=whenText(editing.updatedAt);
    if(from==="draft"){
      $("articleStatus").textContent="正在编辑草稿"+(at?"（"+at+"）":"")+"。读者看到的页面还不会变。";
    }else if(from==="published"){
      $("articleStatus").textContent="正在编辑已发布内容"+(at?"（"+at+"）":"")+"。本机文章页是 "+data.publicPath+"。线上站点不会因此更新。";
    }else{
      $("articleStatus").textContent="正在编辑站内原文（"+data.cat+" · "+data.id+"）。后台还没有草稿或发布记录。";
    }
  }
  function loadArticle(id){
    if(!id){
      articleState={id:"",source:null,dirty:false};
      $("articleTitle").value="";
      $("articleExcerpt").value="";
      $("articleBody").value="";
      $("articleStatus").textContent="先选择一篇文章。";
      $("previewFrame").classList.add("hide");
      return;
    }
    setArticleMsg("");
    api("/api/admin/article?id="+encodeURIComponent(id)).then(function(r){
      if(!r.ok){setArticleMsg((r.data&&r.data.error)||"读取失败");return}
      applyEditing(r.data);
      $("previewFrame").classList.add("hide");
    }).catch(function(){setArticleMsg("网络错误")});
  }
  $("articleFilter").oninput=function(){fillArticleSelect()};
  ["articleTitle","articleExcerpt","articleBody"].forEach(function(id){
    $(id).oninput=function(){articleState.dirty=true};
  });
  $("articleSelect").onchange=function(){
    var next=$("articleSelect").value;
    if(articleState.dirty&&next!==articleState.id){
      if(!confirm("当前修改还没保存，确定切换文章？")){
        $("articleSelect").value=articleState.id;
        return;
      }
    }
    loadArticle(next);
  };
  $("revertBtn").onclick=function(){
    if(!articleState.source){setArticleMsg("先选择一篇文章");return}
    if(!confirm("用站内原文覆盖编辑区？还没保存的修改会丢掉。"))return;
    $("articleTitle").value=articleState.source.title||"";
    $("articleExcerpt").value=articleState.source.excerpt||"";
    $("articleBody").value=articleState.source.bodyHtml||"";
    articleState.dirty=true;
    setArticleMsg("已填回站内原文，尚未保存",true);
  };
  function refreshArticleFlags(id,patch){
    arts.forEach(function(a){if(a.id===id)Object.assign(a,patch)});
    fillArticleSelect();
  }
  $("previewBtn").onclick=function(){
    if(!articleState.id){setArticleMsg("先选择一篇文章");return}
    setArticleMsg("");
    api("/api/admin/article/preview",{method:"POST",body:JSON.stringify(Object.assign({id:articleState.id},articlePayload()))}).then(function(r){
      if(!r.ok){setArticleMsg((r.data&&r.data.error)||"预览失败");return}
      $("articleTitle").value=r.data.title||"";
      $("articleExcerpt").value=r.data.excerpt||"";
      $("articleBody").value=r.data.bodyHtml||"";
      $("previewFrame").classList.remove("hide");
      $("previewFrame").srcdoc=r.data.html||"";
      setArticleMsg(r.data.stripped?"已按白名单清洗，脚本等内容已去掉。预览不会保存，也不会改公开页。":"这是清洗后的文章页预览，还没有保存。",true);
    }).catch(function(){setArticleMsg("网络错误")});
  };
  $("draftBtn").onclick=function(){
    if(!articleState.id){setArticleMsg("先选择一篇文章");return}
    setArticleMsg("");
    api("/api/admin/article/draft",{method:"POST",body:JSON.stringify(Object.assign({id:articleState.id},articlePayload()))}).then(function(r){
      if(!r.ok){setArticleMsg((r.data&&r.data.error)||"保存失败");return}
      var draft=r.data.draft||{};
      $("articleTitle").value=draft.title||"";
      $("articleExcerpt").value=draft.excerpt||"";
      $("articleBody").value=draft.bodyHtml||"";
      articleState.dirty=false;
      refreshArticleFlags(articleState.id,{hasDraft:true});
      $("articleStatus").textContent="草稿已保存"+(draft.updatedAt?"（"+whenText(draft.updatedAt)+"）":"")+"。读者看到的页面没有变。";
      setArticleMsg(r.data.stripped?"草稿已保存，并去掉了不允许的内容。公开页未改。":"草稿已保存。公开页未改。",true);
    }).catch(function(){setArticleMsg("网络错误")});
  };
  $("publishBtn").onclick=function(){
    if(!articleState.id){setArticleMsg("先选择一篇文章");return}
    if(!confirm("发布后，本机文章页会换成这份内容。线上站点不会更新。确定发布？"))return;
    setArticleMsg("");
    api("/api/admin/article/publish",{method:"POST",body:JSON.stringify(Object.assign({id:articleState.id},articlePayload()))}).then(function(r){
      if(!r.ok){setArticleMsg((r.data&&r.data.error)||"发布失败");return}
      var published=r.data.published||{};
      $("articleTitle").value=published.title||"";
      $("articleExcerpt").value=published.excerpt||"";
      $("articleBody").value=published.bodyHtml||"";
      articleState.dirty=false;
      refreshArticleFlags(articleState.id,{hasDraft:false,hasPublished:true});
      $("articleStatus").textContent="已发布到本机"+(published.updatedAt?"（"+whenText(published.updatedAt)+"）":"")+"。文章页 "+(r.data.publicPath||"")+" 已更新。线上站点未部署。";
      setArticleMsg(r.data.stripped?"已发布，并去掉了不允许的内容。":"已发布。本机文章页已更新。",true);
    }).catch(function(){setArticleMsg("网络错误")});
  };
  function enter(){
    $("loginCard").classList.add("hide");$("panel").classList.remove("hide");
    Promise.all([api("/api/admin/featured"),api("/api/admin/articles")]).then(function(rs){
      arts=(rs[1].data&&rs[1].data.articles)||[];
      cur=(rs[0].data&&rs[0].data.entries)||[];
      renderPicks();renderStats();fillArticleSelect();
    });
  }
  api("/api/admin/session").then(function(r){if(r.ok&&r.data&&r.data.ok)enter()});
})();
</script>
</body>
</html>`;

/* ---------------- 工厂 ---------------- */

export function createAdmin({ dataDir, siteDir, getCounters, defaultFeatured }) {
  const FEATURED_FILE = path.join(dataDir, "featured.json");
  const SECRET_FILE = path.join(dataDir, "admin-secret");
  const studio = createArticleHtml(siteDir);
  const store = createArticleStore(dataDir);
  const ADMIN_PHONE = process.env.ADMIN_PHONE || "";
  const ADMIN_CODE = process.env.ADMIN_CODE || "";

  let secret = process.env.ADMIN_SECRET || "";
  if (!secret) {
    try {
      secret = fs.readFileSync(SECRET_FILE, "utf8").trim();
    } catch {}
    if (!secret || secret.length < 32) {
      secret = crypto.randomBytes(32).toString("hex");
      try {
        fs.mkdirSync(dataDir, { recursive: true });
        fs.writeFileSync(SECRET_FILE, secret, { mode: 0o600 });
      } catch (e) {
        console.warn("[admin] 会话密钥无法持久化：", e.message);
      }
    }
  }
  if (!ADMIN_PHONE || !ADMIN_CODE) {
    console.warn("[admin] 未配置 ADMIN_PHONE / ADMIN_CODE，后台登录不可用");
  }

  const sign = (exp) => crypto.createHmac("sha256", secret).update(String(exp)).digest("hex");
  function issueToken() {
    const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
    return `${exp}.${sign(exp)}`;
  }
  function authed(req) {
    const t = cookies(req)[COOKIE];
    if (!t) return false;
    const i = t.indexOf(".");
    if (i < 0) return false;
    const exp = Number(t.slice(0, i));
    if (!Number.isFinite(exp) || exp < Date.now()) return false;
    return timingEqual(t.slice(i + 1), sign(exp));
  }
  const setCookie = (v) => `${COOKIE}=${v}; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=${SESSION_HOURS * 3600}`;

  const tries = new Map();
  function blocked(ip) {
    const now = Date.now();
    let t = tries.get(ip);
    if (!t || now > t.resetAt) {
      t = { n: 0, resetAt: now + LOGIN_WINDOW_MS };
      tries.set(ip, t);
    }
    t.n++;
    return t.n > LOGIN_MAX_TRIES;
  }
  // 登录成功后清零，避免管理员自己把自己锁住
  function resetTries(ip) {
    tries.delete(ip);
  }

  function seedFeatured() {
    // 从 site/data/featured.js 提取默认推荐（只读解析，不执行）
    if (Array.isArray(defaultFeatured) && defaultFeatured.length) return defaultFeatured;
    try {
      const src = fs.readFileSync(path.join(siteDir, "data", "featured.js"), "utf8");
      const out = [];
      const re = /\{\s*id:\s*"([a-z0-9-]+)"\s*,\s*note:\s*"((?:[^"\\]|\\.)*)"/g;
      let m;
      while ((m = re.exec(src))) out.push({ id: m[1], note: m[2].replace(/\\"/g, '"') });
      return out;
    } catch {
      return [];
    }
  }

  function readFeatured() {
    try {
      const d = JSON.parse(fs.readFileSync(FEATURED_FILE, "utf8"));
      if (Array.isArray(d.entries)) return { updatedAt: d.updatedAt || "", entries: d.entries };
    } catch {}
    return { updatedAt: "", entries: seedFeatured() };
  }
  function writeFeatured(entries) {
    const payload = { updatedAt: new Date().toISOString(), entries };
    fs.mkdirSync(dataDir, { recursive: true });
    const tmp = FEATURED_FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(payload), "utf8");
    fs.renameSync(tmp, FEATURED_FILE);
    return payload;
  }

  function articleIndex() {
    return studio.list();
  }

  function mergedArticle(source, fields) {
    return {
      ...source,
      title: fields.title,
      excerpt: fields.excerpt,
      bodyHtml: fields.bodyHtml,
    };
  }

  async function readArticleBody(req, res) {
    try {
      return await readBody(req, ARTICLE_BODY_LIMIT);
    } catch (error) {
      json(res, 400, { error: error.message === "payload too large" ? "内容过长" : "请求格式错误" });
      return null;
    }
  }

  /* 返回 true 表示已处理该请求 */
  return async function handle(req, res, url) {
    const p = url.pathname.replace(/\/+$/, "") || "/";

    // 后台页面
    if (p === "/admin" && (req.method === "GET" || req.method === "HEAD")) {
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": "noindex, nofollow",
        "x-frame-options": "DENY",
        "referrer-policy": "no-referrer",
      });
      res.end(req.method === "HEAD" ? undefined : PAGE);
      return true;
    }

    // 前台读取推荐位（公开，只返回 id 与理由）
    if (p === "/api/featured" && req.method === "GET") {
      json(res, 200, readFeatured());
      return true;
    }

    if (!p.startsWith("/api/admin/")) return false;

    if (p === "/api/admin/session" && req.method === "GET") {
      json(res, 200, { ok: authed(req) });
      return true;
    }

    if (p === "/api/admin/login" && req.method === "POST") {
      if (blocked(ipOf(req))) {
        json(res, 429, { error: "尝试过于频繁，请 10 分钟后再试" });
        return true;
      }
      if (!ADMIN_PHONE || !ADMIN_CODE) {
        json(res, 503, { error: "后台未配置管理员凭据" });
        return true;
      }
      let body;
      try {
        body = await readBody(req);
      } catch {
        json(res, 400, { error: "请求格式错误" });
        return true;
      }
      const okPhone = timingEqual(String(body.phone || "").trim(), ADMIN_PHONE);
      const okCode = timingEqual(String(body.code || "").trim(), ADMIN_CODE);
      if (!okPhone || !okCode) {
        json(res, 401, { error: "手机号或验证码不正确" });
        return true;
      }
      // 登录成功即清零该 IP 的失败计数，避免管理员把自己锁住
      resetTries(ipOf(req));
      json(res, 200, { ok: true }, { "set-cookie": setCookie(issueToken()) });
      return true;
    }

    if (!authed(req)) {
      json(res, 401, { error: "未登录" });
      return true;
    }

    if (p === "/api/admin/logout" && req.method === "POST") {
      json(res, 200, { ok: true }, { "set-cookie": `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=0` });
      return true;
    }

    if (p === "/api/admin/articles" && req.method === "GET") {
      const flags = store.flags();
      json(res, 200, {
        articles: articleIndex().map((article) => ({
          ...article,
          hasDraft: flags.drafts.has(article.id),
          hasPublished: flags.published.has(article.id),
        })),
      });
      return true;
    }

    if (p === "/api/admin/article" && req.method === "GET") {
      const id = String(url.searchParams.get("id") || "");
      const source = isArticleId(id) ? studio.byId(id) : null;
      if (!source) {
        json(res, 404, { error: "没有这篇文章" });
        return true;
      }
      const draft = store.getDraft(id);
      const published = store.getPublished(id);
      const picked = draft || published;
      json(res, 200, {
        id: source.id,
        cat: source.cat,
        date: source.date || "",
        publicPath: `/a/${source.id}.html`,
        source: { title: source.title, excerpt: source.excerpt, bodyHtml: source.bodyHtml || "" },
        draft,
        published,
        editing: picked
          ? { ...picked, from: draft ? "draft" : "published" }
          : { title: source.title, excerpt: source.excerpt, bodyHtml: source.bodyHtml || "", updatedAt: "", from: "source" },
      });
      return true;
    }

    if (p === "/api/admin/article/preview" && req.method === "POST") {
      const body = await readArticleBody(req, res);
      if (!body) return true;
      const id = String(body.id || "");
      const source = isArticleId(id) ? studio.byId(id) : null;
      if (!source) {
        json(res, 404, { error: "没有这篇文章" });
        return true;
      }
      const fields = cleanArticleFields(body, studio.sanitize);
      if (fields.error) {
        json(res, 400, { error: fields.error });
        return true;
      }
      json(res, 200, {
        html: studio.renderArticle(mergedArticle(source, fields), { preview: true }),
        title: fields.title,
        excerpt: fields.excerpt,
        bodyHtml: fields.bodyHtml,
        stripped: fields.stripped,
      });
      return true;
    }

    if (p === "/api/admin/article/draft" && req.method === "POST") {
      const body = await readArticleBody(req, res);
      if (!body) return true;
      const id = String(body.id || "");
      const source = isArticleId(id) ? studio.byId(id) : null;
      if (!source) {
        json(res, 404, { error: "没有这篇文章" });
        return true;
      }
      const fields = cleanArticleFields(body, studio.sanitize);
      if (fields.error) {
        json(res, 400, { error: fields.error });
        return true;
      }
      try {
        const draft = store.saveDraft(id, fields);
        json(res, 200, { ok: true, draft, stripped: fields.stripped });
      } catch (error) {
        json(res, 500, { error: "保存失败：" + error.message });
      }
      return true;
    }

    if (p === "/api/admin/article/publish" && req.method === "POST") {
      const body = await readArticleBody(req, res);
      if (!body) return true;
      const id = String(body.id || "");
      const source = isArticleId(id) ? studio.byId(id) : null;
      if (!source) {
        json(res, 404, { error: "没有这篇文章" });
        return true;
      }
      const fields = cleanArticleFields(body, studio.sanitize);
      if (fields.error) {
        json(res, 400, { error: fields.error });
        return true;
      }
      try {
        const html = studio.renderArticle(mergedArticle(source, fields));
        const published = store.savePublished(id, fields, html);
        json(res, 200, {
          ok: true,
          published,
          stripped: fields.stripped,
          publicPath: `/a/${id}.html`,
        });
      } catch (error) {
        json(res, 500, { error: "发布失败：" + error.message });
      }
      return true;
    }

    if (p === "/api/admin/featured") {
      if (req.method === "GET") {
        json(res, 200, readFeatured());
        return true;
      }
      if (req.method === "POST") {
        let body;
        try {
          body = await readBody(req);
        } catch {
          json(res, 400, { error: "请求格式错误" });
          return true;
        }
        const entries = Array.isArray(body.entries) ? body.entries : [];
        if (entries.length > 12) {
          json(res, 400, { error: "推荐位最多 12 条" });
          return true;
        }
        const ids = new Set(articleIndex().map((a) => a.id));
        const clean = [];
        for (const e of entries) {
          const id = String((e && e.id) || "").trim();
          if (!id || !ids.has(id)) continue;
          clean.push({ id, note: String((e && e.note) || "").slice(0, 80) });
        }
        try {
          json(res, 200, writeFeatured(clean));
        } catch (err) {
          json(res, 500, { error: "保存失败：" + err.message });
        }
        return true;
      }
    }

    if (p === "/api/admin/stats" && req.method === "GET") {
      const c = getCounters ? getCounters() : { items: {} };
      const items = {};
      Object.keys(c.items || {}).forEach((id) => {
        const b = c.items[id];
        items[id] = { v: b.v || 0, l: b.l || 0, d: b.d || 0 };
      });
      json(res, 200, { updatedAt: c.updatedAt || "", items });
      return true;
    }

    json(res, 404, { error: "not found" });
    return true;
  };
}