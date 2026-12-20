/**
 * 盛世普 · 文章正文白名单清洗
 * ------------------------------------------------------------------
 * 浏览器与 Node 共用这一份（无第三方依赖）。
 * 管理后台保存、预览、发布，以及 tools/build-pages.mjs 生成文章页时，都先经过 sanitizeArticleHtml。
 * 保留排版、安全图片、自托管 mp4/webm、链接和口令块。
 * script、事件属性、javascript: 链接和 iframe 嵌入会被去掉。
 * ------------------------------------------------------------------
 */
(function (root) {
  "use strict";

  var ALLOWED = {
    p: 1, h2: 1, h3: 1, h4: 1,
    ul: 1, ol: 1, li: 1,
    strong: 1, em: 1, b: 1, i: 1,
    a: 1, br: 1, blockquote: 1,
    div: 1, span: 1,
    img: 1, video: 1, source: 1, button: 1,
    // 对照表：纯结构标签，属性只保留 colspan / rowspan 且必须是 1-20 的整数
    table: 1, thead: 1, tbody: 1, tr: 1, th: 1, td: 1
  };

  var CLASS_OK = {
    div: { steps: 1, step: 1, atip: 1, awarn: 1, aquote: 1, token: 1 },
    span: { step__no: 1, step__text: 1, token__text: 1 },
    button: { token__copy: 1 }
  };

  // 整段丢弃（含内部文本）。video 不在这里：只允许自托管 mp4/webm，不允许 iframe。
  var DROP = {
    script: 1, style: 1, iframe: 1, object: 1, embed: 1, noscript: 1,
    noembed: 1, template: 1, textarea: 1, title: 1, svg: 1, math: 1,
    link: 1, meta: 1, base: 1, frame: 1, frameset: 1, applet: 1,
    xml: 1, head: 1, plaintext: 1, xmp: 1, audio: 1, canvas: 1
  };

  var VOID = {
    area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1,
    input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1
  };

  function isWs(c) {
    return c === " " || c === "\n" || c === "\r" || c === "\t" || c === "\f";
  }

  function isEntity(ent) {
    var i, c;
    if (!ent) return false;
    if (ent.charAt(0) === "#") {
      if (ent.charAt(1) === "x" || ent.charAt(1) === "X") {
        if (ent.length < 3) return false;
        for (i = 2; i < ent.length; i++) {
          c = ent.charAt(i);
          if (!((c >= "0" && c <= "9") || (c >= "a" && c <= "f") || (c >= "A" && c <= "F"))) return false;
        }
        return true;
      }
      if (ent.length < 2) return false;
      for (i = 1; i < ent.length; i++) {
        c = ent.charAt(i);
        if (c < "0" || c > "9") return false;
      }
      return true;
    }
    c = ent.charAt(0);
    if (!((c >= "a" && c <= "z") || (c >= "A" && c <= "Z"))) return false;
    for (i = 1; i < ent.length; i++) {
      c = ent.charAt(i);
      if (!((c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || (c >= "0" && c <= "9"))) return false;
    }
    return true;
  }

  function escText(s) {
    var out = "", i, c, semi, ent;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === "\u0000") continue;
      if (c === "<") { out += "&lt;"; continue; }
      if (c === ">") { out += "&gt;"; continue; }
      if (c === "&") {
        semi = s.indexOf(";", i + 1);
        ent = semi > i ? s.substring(i + 1, semi) : "";
        if (semi > i && semi - i <= 32 && isEntity(ent)) {
          out += "&" + ent + ";";
          i = semi;
          continue;
        }
        out += "&amp;";
        continue;
      }
      out += c;
    }
    return out;
  }

  function escAttr(s) {
    return escText(s).replace(/"/g, "&quot;");
  }

  function decodeBasicEntities(s) {
    var out = "", i, semi, ent, cp, ch;
    for (i = 0; i < s.length; i++) {
      if (s.charAt(i) !== "&") { out += s.charAt(i); continue; }
      semi = s.indexOf(";", i + 1);
      if (semi < 0 || semi - i > 12) { out += "&"; continue; }
      ent = s.substring(i + 1, semi);
      ch = null;
      if (ent === "amp") ch = "&";
      else if (ent === "lt") ch = "<";
      else if (ent === "gt") ch = ">";
      else if (ent === "quot") ch = "\"";
      else if (ent === "apos") ch = "'";
      else if (ent.charAt(0) === "#") {
        cp = (ent.charAt(1) === "x" || ent.charAt(1) === "X")
          ? parseInt(ent.substring(2), 16)
          : parseInt(ent.substring(1), 10);
        if (cp && cp > 0 && cp <= 0x10FFFF) {
          try { ch = String.fromCodePoint(cp); } catch (e) { ch = ""; }
        } else ch = "";
      }
      if (ch === null) { out += "&"; continue; }
      out += ch;
      i = semi;
    }
    return out;
  }

  function readName(html, i) {
    var j = i, name = "", c;
    while (j < html.length) {
      c = html.charAt(j);
      if (!((c >= "a" && c <= "z") || (c >= "A" && c <= "Z") || (c >= "0" && c <= "9"))) break;
      name += c;
      j++;
    }
    return { name: name.toLowerCase(), next: j };
  }

  function readTag(html, i) {
    var n = html.length, j, name, attrs, an, av, q, c, end;
    if (html.substring(i, i + 4) === "<!--") {
      end = html.indexOf("-->", i + 4);
      return { type: "skip", next: end < 0 ? n : end + 3 };
    }
    if (html.substring(i, i + 9).toLowerCase() === "<![cdata[") {
      end = html.indexOf("]]>", i + 9);
      return { type: "skip", next: end < 0 ? n : end + 3 };
    }
    if (html.charAt(i + 1) === "!" || html.charAt(i + 1) === "?") {
      end = html.indexOf(">", i + 2);
      return { type: "skip", next: end < 0 ? n : end + 1 };
    }
    j = i + 1;
    if (html.charAt(j) === "/") {
      j++;
      name = readName(html, j);
      if (!name.name) return { type: "text", next: i + 1 };
      end = html.indexOf(">", name.next);
      return { type: "end", name: name.name, next: end < 0 ? n : end + 1 };
    }
    name = readName(html, j);
    if (!name.name) return { type: "text", next: i + 1 };
    j = name.next;
    attrs = {};
    while (j < n) {
      while (j < n && isWs(html.charAt(j))) j++;
      if (j >= n) break;
      c = html.charAt(j);
      if (c === ">") return { type: "start", name: name.name, attrs: attrs, self: false, next: j + 1 };
      if (c === "/" && html.charAt(j + 1) === ">") {
        return { type: "start", name: name.name, attrs: attrs, self: true, next: j + 2 };
      }
      an = "";
      while (j < n) {
        c = html.charAt(j);
        if (isWs(c) || c === "=" || c === ">" || c === "/") break;
        an += c;
        j++;
      }
      an = an.toLowerCase();
      while (j < n && isWs(html.charAt(j))) j++;
      av = "";
      if (html.charAt(j) === "=") {
        j++;
        while (j < n && isWs(html.charAt(j))) j++;
        q = html.charAt(j);
        if (q === "\"" || q === "'") {
          j++;
          while (j < n && html.charAt(j) !== q) { av += html.charAt(j); j++; }
          if (html.charAt(j) === q) j++;
        } else {
          while (j < n && !isWs(html.charAt(j)) && html.charAt(j) !== ">") {
            av += html.charAt(j);
            j++;
          }
        }
      }
      if (an && !Object.prototype.hasOwnProperty.call(attrs, an)) attrs[an] = av;
    }
    return { type: "start", name: name.name, attrs: attrs, self: false, next: j };
  }

  function skipDropped(html, i, name) {
    var depth = 1, j = i, lt, tag;
    if (VOID[name]) return i;
    while (j < html.length && depth > 0) {
      lt = html.indexOf("<", j);
      if (lt < 0) return html.length;
      tag = readTag(html, lt);
      if (tag.type === "text") { j = lt + 1; continue; }
      if (tag.type === "end" && tag.name === name) {
        depth--;
        j = tag.next;
        continue;
      }
      if (tag.type === "start" && tag.name === name && !tag.self && !VOID[name]) {
        depth++;
        j = tag.next;
        continue;
      }
      j = tag.next > lt ? tag.next : lt + 1;
    }
    return j;
  }

  function filterClass(tag, value) {
    var allow = CLASS_OK[tag], decoded, parts, kept, i;
    if (!allow) return "";
    decoded = decodeBasicEntities(String(value || ""));
    parts = decoded.split(/\s+/);
    kept = [];
    for (i = 0; i < parts.length; i++) {
      if (allow[parts[i]]) kept.push(parts[i]);
    }
    return kept.join(" ");
  }

  function hasDotSegment(url) {
    var path = String(url).split("#")[0].split("?")[0].split("/");
    var i;
    for (i = 0; i < path.length; i++) {
      if (path[i] === "." || path[i] === "..") return true;
    }
    return false;
  }

  function safeHref(raw) {
    var decoded = decodeBasicEntities(String(raw || ""));
    var trimmed = decoded.replace(/[\u0000-\u001F\u007F]+/g, "").replace(/^\s+|\s+$/g, "");
    var probe, colon, proto;
    if (!trimmed || trimmed.indexOf("\\") !== -1 || hasDotSegment(trimmed)) return null;
    probe = trimmed.replace(/[\u0000-\u0020\u007F-\u009F\u200B-\u200D\uFEFF]+/g, "").toLowerCase();
    if (probe.indexOf("javascript:") === 0 || probe.indexOf("data:") === 0 ||
        probe.indexOf("vbscript:") === 0 || probe.indexOf("file:") === 0 ||
        probe.indexOf("blob:") === 0) return null;
    if (trimmed.indexOf("//") === 0) return null;
    if (trimmed.charAt(0) === "/") return trimmed;
    colon = probe.indexOf(":");
    if (colon <= 0) return null;
    proto = probe.substring(0, colon);
    if (proto !== "http" && proto !== "https") return null;
    return trimmed;
  }

  // 图片和视频只收站内绝对路径（/assets/...）或 https，这样 / 和 /a/<id>.html 都能打开。
  function safeAssetUrl(raw) {
    var decoded = decodeBasicEntities(String(raw || ""));
    var trimmed = decoded.replace(/[\u0000-\u001F\u007F]+/g, "").replace(/^\s+|\s+$/g, "");
    var probe;
    if (!trimmed || trimmed.indexOf("\\") !== -1 || hasDotSegment(trimmed)) return null;
    probe = trimmed.replace(/[\u0000-\u0020\u007F-\u009F\u200B-\u200D\uFEFF]+/g, "").toLowerCase();
    if (probe.indexOf("javascript:") === 0 || probe.indexOf("data:") === 0 ||
        probe.indexOf("vbscript:") === 0 || probe.indexOf("file:") === 0 ||
        probe.indexOf("blob:") === 0) return null;
    if (trimmed.indexOf("//") === 0) return null;
    if (trimmed.charAt(0) === "/") return trimmed;
    if (probe.indexOf("https:") === 0) return trimmed;
    return null;
  }

  function videoType(url) {
    var path = String(url).split("#")[0].split("?")[0].toLowerCase();
    if (path.length >= 4 && path.substring(path.length - 4) === ".mp4") return "video/mp4";
    if (path.length >= 5 && path.substring(path.length - 5) === ".webm") return "video/webm";
    return "";
  }

  function safeVideoUrl(raw) {
    var url = safeAssetUrl(raw);
    if (!url || !videoType(url)) return "";
    return url;
  }

  function stackHas(stack, name) {
    var i;
    for (i = stack.length - 1; i >= 0; i--) if (stack[i] === name) return true;
    return false;
  }

  function renderOpen(tag, stack) {
    var href, cls, src, poster, vtype;
    if (tag.name === "br") return "<br>";
    if (tag.name === "a") {
      href = safeHref(tag.attrs.href || "");
      if (!href) return "";
      // 只放行 target="_blank" 这一种取值；其它 target（如 _self、自定义窗口名）一律丢弃。
      // 配合 rel="noopener noreferrer"，新标签页无法通过 window.opener 影响本站页面。
      var tg = String(tag.attrs.target || "").toLowerCase();
      var targetAttr = tg === "_blank" ? " target=\"_blank\"" : "";
      return "<a href=\"" + escAttr(href) + "\"" + targetAttr + " rel=\"noopener noreferrer\">";
    }
    if (tag.name === "img") {
      src = safeAssetUrl(tag.attrs.src || "");
      if (!src) return "";
      return "<img src=\"" + escAttr(src) + "\" alt=\"" + escAttr(tag.attrs.alt || "") + "\">";
    }
    if (tag.name === "video") {
      src = safeVideoUrl(tag.attrs.src || "");
      poster = safeAssetUrl(tag.attrs.poster || "");
      var open = "<video controls playsinline preload=\"metadata\"";
      if (src) open += " src=\"" + escAttr(src) + "\"";
      if (poster) open += " poster=\"" + escAttr(poster) + "\"";
      return open + ">";
    }
    if (tag.name === "source") {
      if (!stackHas(stack, "video")) return "";
      src = safeVideoUrl(tag.attrs.src || "");
      vtype = src ? videoType(src) : "";
      if (!src || !vtype) return "";
      return "<source src=\"" + escAttr(src) + "\" type=\"" + vtype + "\">";
    }
    if (tag.name === "button") {
      cls = filterClass("button", tag.attrs["class"] || "");
      if (cls !== "token__copy") return "";
      return "<button type=\"button\" class=\"token__copy\" data-copy-token>";
    }
    if (tag.name === "div" || tag.name === "span") {
      cls = filterClass(tag.name, tag.attrs["class"] || "");
      if (!cls) return "";
      return "<" + tag.name + " class=\"" + escAttr(cls) + "\">";
    }
    if (tag.name === "th" || tag.name === "td") {
      // 只放行合并单元格，且必须是 1-20 的整数，其它属性一律不输出
      var span = "";
      var cs = parseInt(tag.attrs.colspan, 10);
      var rs = parseInt(tag.attrs.rowspan, 10);
      if (cs > 1 && cs <= 20) span += " colspan=\"" + cs + "\"";
      if (rs > 1 && rs <= 20) span += " rowspan=\"" + rs + "\"";
      return "<" + tag.name + span + ">";
    }
    if (!ALLOWED[tag.name]) return "";
    return "<" + tag.name + ">";
  }

  function sanitizeArticleHtml(input) {
    var html = String(input == null ? "" : input);
    var out = [];
    var stack = [];
    var i = 0;
    var n = html.length;
    var lt, tag, idx, open;

    while (i < n) {
      if (html.charAt(i) !== "<") {
        lt = html.indexOf("<", i);
        if (lt < 0) lt = n;
        out.push(escText(html.substring(i, lt)));
        i = lt;
        continue;
      }
      tag = readTag(html, i);
      if (tag.type === "text") {
        out.push(escText("<"));
        i = tag.next;
        continue;
      }
      if (tag.type === "skip") {
        i = tag.next;
        continue;
      }
      if (tag.type === "end") {
        i = tag.next;
        idx = stack.length - 1;
        while (idx >= 0 && stack[idx] !== tag.name) idx--;
        if (idx < 0) continue;
        while (stack.length > idx) out.push("</" + stack.pop() + ">");
        continue;
      }
      i = tag.next;
      if (DROP[tag.name]) {
        if (!(VOID[tag.name] || tag.self)) i = skipDropped(html, i, tag.name);
        continue;
      }
      if (VOID[tag.name] || tag.self) {
        if (ALLOWED[tag.name]) {
          open = renderOpen(tag, stack);
          if (open) {
            out.push(open);
            if (tag.self && !VOID[tag.name]) out.push("</" + tag.name + ">");
          }
        }
        continue;
      }
      if (!ALLOWED[tag.name]) continue;
      open = renderOpen(tag, stack);
      if (!open) continue;
      out.push(open);
      stack.push(tag.name);
    }
    while (stack.length) out.push("</" + stack.pop() + ">");
    return out.join("");
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { sanitizeArticleHtml: sanitizeArticleHtml };
  }
  root.sanitizeArticleHtml = sanitizeArticleHtml;
})(typeof globalThis !== "undefined" ? globalThis : this);
