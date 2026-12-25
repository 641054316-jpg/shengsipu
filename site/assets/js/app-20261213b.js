/**
 * 盛世普 · 页面逻辑
 * 纯前端、零依赖：hash 路由 + 本地存储（主题 / 收藏）
 */
(function () {
  "use strict";

  var SITES = window.SITES_DATA || { categories: [] };
  var SERIES = window.SERIES_DATA || { catalog: [] };
  // 推荐位：先用静态文件兜底，随后异步从后台接口覆盖（后台改动能生效）
  var PICKS = ((window.EDITOR_PICKS || {}).entries || []).slice();

  // 自动收集所有增量数据文件（window.ARTICLES_* / window.NEWS_*）。
  // 以后只需在 index.html 里多加一个 <script>，不必改这里。
  function collect(prefix, field, dedupeKey) {
    var out = [];
    var seen = {};
    Object.keys(window).forEach(function (k) {
      if (k !== prefix && k.indexOf(prefix + "_") !== 0) return;
      var s = window[k];
      if (!s || !Array.isArray(s[field])) return;
      s[field].forEach(function (item) {
        var key = dedupeKey(item);
        if (seen[key]) return;
        seen[key] = 1;
        out.push(item);
      });
    });
    return out;
  }

  var NEWS = (function () {
    var base = window.NEWS_DATA || {};
    return {
      items: collect("NEWS", "items", function (n) { return (n.date || "") + "|" + (n.title || ""); }),
      notice: base.notice || "",
      updatedAt: base.updatedAt || ""
    };
  })();

  // 文章日期有两种写法："12-13"（MM-DD）和 "2026-12-13"，统一成可比较的键。
  // MM-DD 不带年份：按「当年」补全，若补全后落在未来则退一年，
  // 这样跨年后新文章仍能正确判定为「新发布」，不会因硬编码年份失效。
  function articleDateKey(a) {
    var d = String(a.date || "");
    if (!/^\d{2}-\d{2}$/.test(d)) return d;
    var now = new Date();
    var y = now.getFullYear();
    var candidate = y + "-" + d;
    if (Date.parse(candidate) > now.getTime()) candidate = (y - 1) + "-" + d;
    return candidate;
  }

  // 未写 series 字段的省小钱文章归入 cashback 系列
  var ARTICLES = {
    articles: collect("ARTICLES", "articles", function (a) { return a.id || ""; })
      .sort(function (x, y) { return articleDateKey(y).localeCompare(articleDateKey(x)); })
  };

  // 资讯模块总开关。资讯数据（site/data/news*.js）长期未更新，
  // 首页「最新资讯」、分类页资讯、搜索里的资讯、tab3 的「资讯」子标签一并收起。
  // 数据文件仍保留在仓库里，日后恢复更新把这里改成 true 即可。
  var SHOW_NEWS = false;

  // 排序评分：浏览 + 赞踩 + 时效（由 votes.js 提供，未加载时退化为纯时效）
  function scoreOf(a) {
    var V = window.SP_VOTES;
    if (V && typeof V.score === "function") return V.score(a);
    return Date.parse(articleDateKey(a)) || 0;
  }

  // 按热度排序（返回新数组，不改动原数据）
  function ranked(list) {
    return list.slice().sort(function (x, y) {
      var d = scoreOf(y) - scoreOf(x);
      if (d !== 0) return d;
      return articleDateKey(y).localeCompare(articleDateKey(x));
    });
  }

  /* ---------- 相对热度标签（全部基于真实数据） ---------- */

  // 新发布：3 天内
  function isNewArticle(a) {
    var t = Date.parse(articleDateKey(a));
    if (isNaN(t)) return false;
    return (Date.now() - t) / 86400000 <= 3;
  }

  // 热门：在有真实浏览数据的文章里取前 20%。
  // 样本太少（<3 篇有数据）时不打标，避免「只有 1 篇也算热门」。
  // 结果按「有多少篇有数据 + 这些数据的总浏览量」缓存：
  // 计数一到达就会失效重算，但同一次渲染里不会每张卡都重算一遍（否则 O(n²)）。
  var hotCache = { key: null, set: {} };
  function hotIdSet() {
    var st = window.SP_STATS || {};
    var arr = [];
    var sum = 0;
    ARTICLES.articles.forEach(function (a) {
      var s = st[a.id];
      if (s && Number(s.v) > 0) {
        arr.push({ id: a.id, v: Number(s.v) });
        sum += Number(s.v);
      }
    });
    var key = arr.length + ":" + sum;
    if (hotCache.key === key) return hotCache.set;

    if (arr.length < 3) return {};
    arr.sort(function (x, y) { return y.v - x.v; });
    var cut = Math.max(1, Math.ceil(arr.length * 0.2));
    var set = {};
    arr.slice(0, cut).forEach(function (o) { set[o.id] = 1; });
    hotCache = { key: key, set: set };
    return set;
  }

  // 编辑推荐：来自 data/featured.js 的人工挑选
  function pickById(id) {
    for (var i = 0; i < PICKS.length; i++) {
      if (PICKS[i].id === id) return PICKS[i];
    }
    return null;
  }
  var KEY_THEME = "jzhub.theme";
  var KEY_FAV = "jzhub.fav";

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    main: $("main"),
    chips: $("chips"),
    search: $("searchInput"),
    cancel: $("searchCancel"),
    tabbar: $("tabbar"),
    themeToggle: $("themeToggle"),
    topbar: $("topbar"),
    toast: $("toast")
  };

  var state = {
    route: "home",
    query: "",
    cat: "all",
    artId: null,
    seriesId: null,
    tag: null,
    tagsOpen: false,
    newsTab: "guide",
    // 查商品优惠默认选中的平台：美团（tab 第一位，进页面直接看活动列表）。
    // 未接通的平台在 tab 上置灰，走不到这里。
    convPlatform: "meituan",
    fav: readJSON(KEY_FAV, []),
    theme: localStorage.getItem(KEY_THEME) || "auto"
  };

  /* ---------------- 工具 ---------------- */

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      var val = raw ? JSON.parse(raw) : null;
      return Array.isArray(val) ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveFav() {
    try { localStorage.setItem(KEY_FAV, JSON.stringify(state.fav)); } catch (e) {}
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function allSites() {
    var out = [];
    SITES.categories.forEach(function (cat) {
      (cat.sites || []).forEach(function (site) {
        out.push({
          name: site.name,
          url: site.url,
          desc: site.desc || "",
          hot: !!site.hot,
          catId: cat.id,
          catName: cat.name,
          color: cat.color
        });
      });
    });
    return out;
  }

  function catById(id) {
    for (var i = 0; i < SITES.categories.length; i++) {
      if (SITES.categories[i].id === id) return SITES.categories[i];
    }
    return null;
  }

  function seriesById(id) {
    for (var i = 0; i < SERIES.catalog.length; i++) {
      if (SERIES.catalog[i].id === id) return SERIES.catalog[i];
    }
    return null;
  }

  function seriesOf(a) {
    if (a.series) return seriesById(a.series);
    return a.cat === "省小钱" ? seriesById("cashback") : null;
  }

  function articleById(id) {
    for (var i = 0; i < ARTICLES.articles.length; i++) {
      if (ARTICLES.articles[i].id === id) return ARTICLES.articles[i];
    }
    return null;
  }

  function articlesOf(catName) {
    return ARTICLES.articles.filter(function (a) { return a.cat === catName; });
  }

  function articlesInSeries(seriesId) {
    return ARTICLES.articles.filter(function (a) {
      var ser = seriesOf(a);
      return ser && ser.id === seriesId;
    });
  }

  // 某大类下按 tag 聚合（只统计该大类的文章）
  function tagIndexOf(catName) {
    var map = {};
    articlesOf(catName).forEach(function (a) {
      (a.tags || []).forEach(function (t) {
        var key = String(t).trim();
        if (!key) return;
        if (!map[key]) map[key] = { tag: key, count: 0 };
        map[key].count++;
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (x, y) { return y.count - x.count || x.tag.localeCompare(y.tag); });
  }

  // 按 tag 聚合文章：返回 [{ tag, count, articles }]，按文章数倒序
  function tagIndex() {
    var map = {};
    ARTICLES.articles.forEach(function (a) {
      (a.tags || []).forEach(function (t) {
        var key = String(t).trim();
        if (!key) return;
        if (!map[key]) map[key] = { tag: key, count: 0, articles: [] };
        map[key].count++;
        map[key].articles.push(a);
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (x, y) { return y.count - x.count || x.tag.localeCompare(y.tag); });
  }

  function articlesByTag(tag) {
    if (!tag) return [];
    return ARTICLES.articles.filter(function (a) {
      return (a.tags || []).some(function (t) { return String(t).trim() === tag; });
    });
  }

  // 标签胶囊：按文章数倒序，limit 为 0 时全量输出
  // collapsible 为真时最多显示 3 行，其余收起（由 render 后测量决定是否显示按钮）
  function tagChips(cat, limit, collapsible) {
    var list = tagIndexOf(cat.name);
    if (!list.length) return "";
    var open = collapsible && state.tagsOpen;
    var shown = (limit && !open) ? list.slice(0, limit) : list;
    var clamped = collapsible && !open;
    var html = '<div class="chips chips--wrap' + (clamped ? " is-clamped" : "") + '">' + shown.map(function (t) {
      return '<a class="chip" href="#/tag/' + encodeURIComponent(t.tag) + '">' +
        esc(t.tag) + '<span class="chip__n">' + t.count + '</span></a>';
    }).join("");
    if (limit && list.length > shown.length) {
      html += '<a class="chip chip--more" href="#/cats/' + esc(cat.id) + '">全部 ' + list.length + ' 个 ›</a>';
    }
    html += '</div>';
    if (collapsible) {
      html += '<button class="more-toggle" type="button" data-action="toggle-tags">' +
        (open ? '收起' : '展开全部 ' + list.length + ' 个标签') + ' ›</button>';
    }
    return html;
  }

  // 攻略的类别标签：赚小钱 / 赚大钱 → 赚钱攻略；省小钱 / 省大钱 → 省钱攻略
  function guideLabel(catName) {
    if (!catName) return "赚钱省钱攻略";
    if (catName.charAt(0) === "赚") return "赚钱攻略";
    if (catName.charAt(0) === "省") return "省钱攻略";
    return catName + "攻略";
  }

  // 首页攻略：四大类轮流取，保证赚钱与省钱两类都出现
  function featuredArticles(n) {
    // 每类内部先按热度排序，再轮流取，兼顾分类均衡与热度
    var buckets = SITES.categories.map(function (c) { return ranked(articlesOf(c.name)); });
    var out = [];
    for (var i = 0; out.length < n; i++) {
      var added = false;
      for (var b = 0; b < buckets.length && out.length < n; b++) {
        if (buckets[b][i]) { out.push(buckets[b][i]); added = true; }
      }
      if (!added) break;
    }
    return out;
  }

  // 由名称生成稳定的柔和底色，用作站点图标
  function hueOf(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return h;
  }

  function glyph(name) {
    return name.trim().charAt(0).toUpperCase();
  }

  function iconStyle(name) {
    // 色相收进暖色区间（朱红 8° ~ 琥珀 52°），与站点主色一致；
    // 不同站点仍靠落在区间内的不同角度区分。
    var h = 8 + (hueOf(name) % 45);
    return "background:hsl(" + h + " 72% 94%);color:hsl(" + h + " 58% 38%)";
  }

  function isFav(url) {
    return state.fav.indexOf(url) !== -1;
  }

  var toastTimer = null;
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.classList.remove("is-show");
    }, 1600);
  }

  // 复制兜底：老浏览器没有 navigator.clipboard 时走 textarea + execCommand
  function legacyCopy(text, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok && typeof done === "function") done();
      else toast("复制没成功，请长按选中");
    } catch (e) {
      toast("复制没成功，请长按选中");
    }
  }

  /* ---------------- 主题 ---------------- */

  function applyTheme() {
    var root = document.documentElement;
    if (state.theme === "auto") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", state.theme);
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    var dark = state.theme === "dark" ||
      (state.theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (meta) meta.setAttribute("content", dark ? "#0e1014" : "#f6f7f9");
    els.themeToggle.classList.toggle("is-on", dark);
  }

  function setTheme(mode) {
    state.theme = mode;
    try { localStorage.setItem(KEY_THEME, mode); } catch (e) {}
    applyTheme();
    if (state.route === "me") render();
  }

  /* ---------------- 搜索 ---------------- */

  function normalize(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, "");
  }

  function searchSites(q) {
    var nq = normalize(q);
    if (!nq) return [];
    return allSites().filter(function (s) {
      return normalize(s.name + s.desc + s.catName).indexOf(nq) !== -1;
    });
  }

  function searchNews(q) {
    var nq = normalize(q);
    if (!nq) return [];
    return NEWS.items.filter(function (n) {
      return normalize(n.title + n.desc + n.source + n.cat).indexOf(nq) !== -1;
    });
  }

  function searchArticles(q) {
    var nq = normalize(q);
    if (!nq) return [];
    return ARTICLES.articles.filter(function (a) {
      var ser = seriesOf(a);
      return normalize(a.title + a.excerpt + a.cat + (ser ? ser.name : "") +
        (a.tags || []).join("")).indexOf(nq) !== -1;
    });
  }

  /* ---------------- 片段 ---------------- */

  function siteCard(site) {
    var on = isFav(site.url);
    return '' +
      '<div class="card">' +
        '<a class="card__main" href="' + esc(site.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="card__icon" style="' + iconStyle(site.name) + '">' + esc(glyph(site.name)) + '</span>' +
          '<span class="card__text">' +
            '<span class="card__name">' + esc(site.name) + '</span>' +
            '<span class="card__desc">' + esc(site.desc || site.catName) + '</span>' +
          '</span>' +
        '</a>' +
        '<button class="star' + (on ? " is-on" : "") + '" type="button" data-fav="' + esc(site.url) + '" ' +
          'aria-label="' + (on ? "取消收藏" : "收藏") + '" aria-pressed="' + (on ? "true" : "false") + '">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">' +
            '<path d="M12 4.2l2.5 5.1 5.6.8-4 3.9 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4-3.9 5.6-.8z"></path>' +
          '</svg>' +
        '</button>' +
      '</div>';
  }

  function siteTile(site) {
    return '' +
      '<a class="tile" href="' + esc(site.url) + '" target="_blank" rel="noopener noreferrer">' +
        '<span class="tile__icon" style="' + iconStyle(site.name) + '">' + esc(glyph(site.name)) + '</span>' +
        '<span class="tile__name">' + esc(site.name) + '</span>' +
      '</a>';
  }

  function newsCard(item) {
    return '' +
      '<a class="news" href="' + esc(item.url || "#") + '" target="_blank" rel="noopener noreferrer">' +
        '<div class="news__meta">' +
          '<span class="news__cat">' + esc(item.cat) + '</span>' +
          '<span>' + esc(item.source) + '</span>' +
          '<span>·</span>' +
          '<span>' + esc(item.date) + '</span>' +
        '</div>' +
        '<h3 class="news__title">' + esc(item.title) + '</h3>' +
        '<p class="news__desc">' + esc(item.desc) + '</p>' +
      '</a>';
  }

  function articleCard(a) {
    var ser = seriesOf(a);
    // 相对热度标签：全部基于真实数据（新发布看日期，热门看真实浏览量排名）
    var badge = "";
    if (pickById(a.id)) badge = '<span class="art__badge art__badge--pick">推荐</span>';
    else if (hotIdSet()[a.id]) badge = '<span class="art__badge art__badge--hot">热门</span>';
    else if (isNewArticle(a)) badge = '<span class="art__badge art__badge--new">新发布</span>';
    return '' +
      '<a class="art" href="/a/' + esc(a.id) + '.html">' +
        '<div class="art__body">' +
          '<div class="art__meta">' +
            '<span class="news__cat">' + esc(a.cat) + '</span>' +
            '<span>' + esc(a.date) + '</span>' +
            '<span>·</span>' +
            '<span>' + esc(a.read || "") + '</span>' +
            badge +
          '</div>' +
          '<h3 class="art__title">' + esc(a.title) + '</h3>' +
          '<p class="art__excerpt">' + esc(a.excerpt) + '</p>' +
          '<div class="art__tags">' + (ser
            ? '<span class="seriestag" style="color:' + esc(ser.color) + '">' + esc(ser.name) + '</span>'
            : "") + (a.tags || []).map(function (t) {
            return '<span>' + esc(t) + '</span>';
          }).join("") + '</div>' +
          // 列表不展示浏览数与点赞数；这个占位只作为热度排序取数据的锚点
          '<div class="art__stats" data-art-stats="' + esc(a.id) + '" hidden></div>' +
        '</div>' +
      '</a>';
  }

  // 点赞 / 点踩条：文章底部
  function voteHTML(a) {
    return '' +
      '<div class="vote" data-vote-id="' + esc(a.id) + '">' +
        '<button class="vote__btn vote__up" type="button" data-vote="1" ' +
          'aria-pressed="false" aria-label="有帮助">👍 <span class="vote__n">0</span></button>' +
        '<button class="vote__btn vote__down" type="button" data-vote="-1" ' +
          'aria-pressed="false" aria-label="没帮助">👎 <span class="vote__n">0</span></button>' +
        '<span class="vote__views">0 次浏览</span>' +
      '</div>';
  }

  function emptyBox(title, desc) {
    return '' +
      '<div class="empty">' +
        '<div class="empty__icon">🔍</div>' +
        '<div class="empty__title">' + esc(title) + '</div>' +
        '<div class="empty__desc">' + esc(desc) + '</div>' +
      '</div>';
  }

  function sectionHead(title, moreHref, moreText, color) {
    var dotStyle = color ? ' style="background:' + esc(color) + '"' : "";
    return '' +
      '<div class="section__head">' +
        '<h2 class="section__title"><span class="dot"' + dotStyle + '></span>' + esc(title) + '</h2>' +
        (moreHref ? '<a class="section__more" href="' + moreHref + '">' + esc(moreText || "全部") + ' ›</a>' : "") +
      '</div>';
  }

  // 首页首屏：对四类需求都成立的一句话（愿景移入关于页）
  function heroBlock() {
    return '' +
      '<div class="vision">' +
        '<div class="vision__label">个人与家庭的钱与生活</div>' +
        '<p class="vision__text">多挣一点、少花一点、让钱慢慢增值、避免一次大损失。</p>' +
        '<p class="vision__hint">按你现在想解决的事，进入下面的分类。</p>' +
      '</div>';
  }

  function visionBlock() {
    if (!SITES.vision) return "";
    return '' +
      '<div class="vision">' +
        '<div class="vision__label">我们的愿景</div>' +
        '<p class="vision__text">' + esc(SITES.vision) + '</p>' +
      '</div>';
  }

  // 四大分类每类回答的一个问题：首页卡片直接写出来，让人一眼知道该进哪一类
  var CAT_QUESTION = {
    "赚小钱": "怎么多挣一点",
    "省小钱": "怎么少花一点",
    "赚大钱": "怎么让钱长期增值",
    "省大钱": "怎么避免一次大损失"
  };

  // 各类的阅读顺序：只用已有文章，不新写内容；与静态栏目页 tools/build-pages.mjs 保持一致
  var READING_ORDER = {
    "赚小钱": [
      { id: "wzl-fraud", note: "先排除骗局：先交钱的都是骗局" },
      { id: "rijie-duanqigong", note: "看一篇有来源的经验：别人怎么找活、拿了多少" },
      { id: "rijie-pit", note: "接活前核对押金、扣证、阴阳价" }
    ],
    "省小钱": [
      { id: "yitao", note: "从最常见的淘宝返利开始" },
      { id: "price-protect", note: "买完降价可以退差价" }
    ],
    "赚大钱": [
      { id: "fin-compound", note: "先理解复利，再谈收益" },
      { id: "alloc-four", note: "把家里的钱分成四笔" }
    ],
    "省大钱": [
      { id: "ins-order", note: "保险先买对顺序，再谈买什么" },
      { id: "harm-label", note: "三秒看懂配料表" }
    ]
  };

  // 栏目页的「先读这几篇」：链到已有文章，附一句为什么先读它
  function readingOrderBlock(catName) {
    var plan = READING_ORDER[catName];
    if (!plan || !plan.length) return "";
    var rows = plan.map(function (p) {
      var a = articleById(p.id);
      if (!a) return "";
      return '<li><a href="#/article/' + esc(a.id) + '">' + esc(a.title) + '</a>：' + esc(p.note) + '</li>';
    }).filter(Boolean).join("");
    if (!rows) return "";
    return '<section class="section">' +
      sectionHead("先读这几篇") +
      '<ol class="readorder">' + rows + '</ol>' +
    '</section>';
  }

  // 四大分类入口：2×2 大卡片，名称 + 它回答的问题 + 定位
  function catCards() {
    return '<div class="catgrid">' + SITES.categories.map(function (c) {
      return '' +
        '<a class="catcard" href="/c/' + esc(c.id) + '.html" style="--cat-color:' + esc(c.color || "#b8201a") + '">' +
          '<span class="catcard__bar"></span>' +
          '<span class="catcard__name">' + esc(c.name) + '</span>' +
          '<span class="catcard__q">' + esc(CAT_QUESTION[c.name] || "") + '</span>' +
          '<span class="catcard__tag">' + esc(c.tagline || "") + '</span>' +
        '</a>';
    }).join("") + '</div>';
  }

  // 起步路线：目前只有省小钱起步；赚小钱起步还没做，做好之前不放它的入口
  function routeBlock() {
    return '<section class="section">' +
      sectionHead("起步路线") +
      '<div class="routelist">' +
        '<a class="route" href="/routes/save-small-start.html">' +
          '<span class="route__name">省小钱起步</span>' +
          '<span class="route__desc">先从返利、比价和优惠券入手，把日常开销里的官方优惠用上。</span>' +
        '</a>' +
      '</div>' +
    '</section>';
  }

  /* ---------------- 视图 ---------------- */

  function renderHome() {
    var q = state.query;
    if (q) return renderSearch(q);

    var latest = sortedNews(NEWS.items || []).slice(0, 3);
    var featured = featuredArticles(10);
    var html = "";

    // 首屏：对四类需求都成立的一句话（愿景移到关于页）
    html += heroBlock();

    html += '<section class="section">' +
      sectionHead("四大分类") +
      catCards() +
    '</section>';

    // 编辑推荐：人工挑选，附一句推荐理由（非算法、非虚增数据）
    var picks = PICKS.map(function (p) {
      var a = articleById(p.id);
      return a ? { article: a, note: p.note || "" } : null;
    }).filter(Boolean);

    if (picks.length) {
      html += '<section class="section">' +
        sectionHead("编辑推荐") +
        '<div class="pick-list">' + picks.map(function (o) {
          return '<a class="pick" href="/a/' + esc(o.article.id) + '.html">' +
            '<div class="pick__body">' +
              '<span class="pick__cat">' + esc(o.article.cat) + '</span>' +
              '<h3 class="pick__title">' + esc(o.article.title) + '</h3>' +
            '</div>' +
          '</a>';
        }).join("") + '</div>' +
      '</section>';
    }

    // 起步路线：目前只有省小钱起步
    html += routeBlock();

    if (featured.length) {
      html += '<section class="section">' +
        sectionHead("赚钱省钱攻略", "#/articles", "全部") +
        '<div class="art-list">' + featured.map(articleCard).join("") + '</div>' +
      '</section>';
    }

    if (SHOW_NEWS && latest.length) {
      html += '<section class="section">' +
        sectionHead("最新资讯", "#/news", "更多") +
        '<div class="news-list">' + latest.map(newsCard).join("") + '</div>' +
      '</section>';
    }

    return html;
  }

  function renderSearch(q) {
    var sites = searchSites(q);
    var news = searchNews(q).slice(0, 5);
    var arts = searchArticles(q).slice(0, 5);
    var html = "";

    html += '<section class="section">' +
      sectionHead('站点 · ' + sites.length) +
      (sites.length
        ? '<div class="list">' + sites.map(siteCard).join("") + '</div>'
        : emptyBox("没有匹配的站点", "换个关键词，或到「分类」里浏览全部站点。")) +
    '</section>';

    if (arts.length) {
      html += '<section class="section">' +
        sectionHead(guideLabel(catNameOf(state.cat)) + ' · ' + arts.length) +
        '<div class="art-list">' + arts.map(articleCard).join("") + '</div>' +
      '</section>';
    }

    if (SHOW_NEWS && news.length) {
      html += '<section class="section">' +
        sectionHead('资讯 · ' + news.length) +
        '<div class="news-list">' + news.map(newsCard).join("") + '</div>' +
      '</section>';
    }

    return html;
  }

  function renderCats() {
    // 1) 标签详情：#/tag/<tag> —— 该 tag 下的文章集合
    if (state.tag) {
      var tagged = articlesByTag(state.tag);
      return '' +
        '<a class="artpage__back" href="#/cats">‹ 返回分类</a>' +
        '<div class="cathead" style="--cat-color:var(--accent)">' +
          '<div class="cathead__tag">文章标签</div>' +
          '<h2 class="cathead__name">' + esc(state.tag) + '</h2>' +
          '<p class="cathead__desc">共 ' + tagged.length + ' 篇文章</p>' +
        '</div>' +
        '<section class="section">' +
          sectionHead('相关攻略 · ' + tagged.length) +
          (tagged.length
            ? '<div class="art-list">' + tagged.map(articleCard).join("") + '</div>'
            : emptyBox("这个标签下还没有文章", "换个标签看看，或回到分类总览。")) +
        '</section>';
    }

    var cat = state.cat === "all" ? null : catById(state.cat);

    // 2) 单个大类：#/cats/<id> —— 标签集合 + 攻略 + 资讯
    if (cat) {
      var tags = tagIndexOf(cat.name);
      var arts = ranked(articlesOf(cat.name));
      var catNews = sortedNews((NEWS.items || []).filter(function (n) {
        return n.cat === cat.name;
      }));
      var html = '' +
        '<a class="artpage__back" href="#/cats">‹ 返回分类</a>' +
        '<div class="cathead" style="--cat-color:' + esc(cat.color || "#2b6ef5") + '">' +
          '<div class="cathead__tag">' + esc(cat.tagline || "") + '</div>' +
          '<h2 class="cathead__name">' + esc(cat.name) + '</h2>' +
          '<p class="cathead__desc">' + esc(cat.desc || "") + '</p>' +
        '</div>';

      // 阅读顺序：这一类的读者先看哪几篇（只用已有文章）
      html += readingOrderBlock(cat.name);

      if (tags.length) {
        html += '<section class="section">' +
          sectionHead('标签 · ' + tags.length) +
          tagChips(cat, 0, true) +
        '</section>';
      }

      // 攻略：按系列分组，每系列最多 8 篇；超出时标题右侧进系列页看全部
      if (arts.length) {
        var bySeries = {};
        var loose = [];
        arts.forEach(function (a) {
          var ser = seriesOf(a);
          if (ser) (bySeries[ser.id] = bySeries[ser.id] || []).push(a);
          else loose.push(a);
        });

        SERIES.catalog.forEach(function (s) {
          var list = bySeries[s.id];
          if (!list || !list.length) return;
          var overflow = list.length > 8;
          html += '<section class="section">' +
            sectionHead(
              s.name + ' · ' + list.length,
              overflow ? "#/series/" + s.id : null,
              overflow ? "全部 " + list.length + " 篇" : "",
              s.color
            ) +
            '<div class="art-list">' + list.slice(0, 8).map(articleCard).join("") + '</div>' +
            (overflow
              ? '<a class="more-toggle" href="#/series/' + s.id + '">查看全部 ' + list.length + ' 篇 ›</a>'
              : "") +
          '</section>';
        });

        if (loose.length) {
          html += '<section class="section">' +
            sectionHead('其他攻略 · ' + loose.length, null, null) +
            '<p class="section__note">下面这' + (loose.length > 1 ? '几篇' : '一篇') + '单独成篇，暂不归入任何系列。</p>' +
            '<div class="art-list">' + loose.slice(0, 8).map(articleCard).join("") + '</div>' +
          '</section>';
        }
      }

      // 省小钱有起步路线页；赚小钱起步还没做，做好之前不放它的入口
      if (cat.id === "save-small") {
        html += '<section class="section">' +
          '<a class="route" href="/routes/save-small-start.html">' +
            '<span class="route__name">省小钱起步路线</span>' +
            '<span class="route__desc">从最常见的返利和比价开始，一步步把省钱的通道用上。</span>' +
          '</a>' +
        '</section>';
      }

      if (SHOW_NEWS && catNews.length) {
        html += '<section class="section">' +
          sectionHead('最新资讯 · ' + catNews.length + ' 条', "#/news/" + cat.id, "更多") +
          '<div class="news-list">' + catNews.map(newsCard).join("") + '</div>' +
        '</section>';
      }

      if (!tags.length && !arts.length && !(SHOW_NEWS && catNews.length)) {
        html += emptyBox("这个分类还没有内容", "稍后再来看看，或到「分类」里浏览其他内容。");
      }
      return html;
    }

    // 3) 分类总览：四大分类 + 每类的标签集合（替代原站点导航）
    var out = '<section class="section">' +
      sectionHead("四大分类") +
      catCards() +
    '</section>';

    SITES.categories.forEach(function (c) {
      var list = tagIndexOf(c.name);
      if (!list.length) return;
      out += '<section class="section">' +
        sectionHead(c.name + ' · ' + list.length + ' 个标签', "#/cats/" + c.id) +
        tagChips(c, 12) +
      '</section>';
    });

    return out;
  }

  function renderNews() {
    var items = sortedNews(NEWS.items).filter(function (n) {
      return state.cat === "all" || n.cat === catNameOf(state.cat);
    });
    var notice = NEWS.notice
      ? '<div class="notice"><span>ⓘ</span><span>' + esc(NEWS.notice) + '</span></div>'
      : "";
    // 与其他攻略列表一致：按热度（浏览 + 赞踩 + 时效）排序
    var arts = ranked(ARTICLES.articles.filter(function (a) {
      return state.cat === "all" || a.cat === catNameOf(state.cat);
    }));

    // 顶部切换：攻略（默认） / 资讯
    // 资讯关闭时这个 tab 就是纯「攻略」，不再显示切换器
    var tab = SHOW_NEWS && state.newsTab === "news" ? "news" : "guide";
    var seg = SHOW_NEWS
      ? '<div class="segment segment--page">' +
          '<button type="button" data-action="news-tab" data-tab3="guide"' +
            (tab === "guide" ? ' class="is-active"' : "") + '>攻略 · ' + arts.length + '</button>' +
          '<button type="button" data-action="news-tab" data-tab3="news"' +
            (tab === "news" ? ' class="is-active"' : "") + '>资讯 · ' + items.length + '</button>' +
        '</div>'
      : '';

    if (tab === "guide") {
      return seg + '<section class="section">' +
        sectionHead(guideLabel(catNameOf(state.cat)) + ' · ' + arts.length,
          SHOW_NEWS && state.cat === "all" ? "#/articles" : (SHOW_NEWS ? "#/articles/" + state.cat : null),
          SHOW_NEWS ? "全部" : "") +
        (arts.length
          ? '<div class="art-list">' + arts.slice(0, SHOW_NEWS ? 12 : 24).map(articleCard).join("") + '</div>'
          : emptyBox("这个分类还没有攻略", "换个分类看看，或选择「全部」。")) +
      '</section>';
    }

    return seg + '<section class="section">' +
      sectionHead('资讯 · ' + items.length + ' 条') +
      notice +
      (items.length
        ? '<div class="news-list">' + items.map(newsCard).join("") + '</div>'
        : emptyBox("这个分类还没有资讯", "换个分类看看，或选择「全部」。")) +
    '</section>';
  }

  function catNameOf(id) {
    var c = catById(id);
    return c ? c.name : "";
  }

  // 资讯按日期倒序（date 为 YYYY-MM-DD，字典序即时间序）
  function sortedNews(list) {
    return list.slice().sort(function (a, b) {
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
  }

  function renderMe() {
    var sites = allSites();
    var favCount = state.fav.length;
    var themeOpts = [["auto", "跟随系统"], ["light", "浅色"], ["dark", "深色"]];
    var seg = themeOpts.map(function (o) {
      return '<button type="button" data-theme-set="' + o[0] + '"' +
        (state.theme === o[0] ? ' class="is-active"' : "") + '>' + o[1] + '</button>';
    }).join("");

    return '' +
      '<div class="profile">' +
        '<div class="profile__avatar"><img src="assets/icon-20261213.svg" alt="盛世普·生财有道"></div>' +
        '<div>' +
          '<div class="profile__name">' + esc((SITES.site && SITES.site.name) || "盛世普") + '</div>' +
          '<div class="profile__sub">' + esc(SITES.vision || "移动端资讯与导航门户") + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="stats">' +
        '<div class="stat"><div class="stat__num">' + sites.length + '</div><div class="stat__label">站点</div></div>' +
        '<div class="stat"><div class="stat__num">' + ARTICLES.articles.length + '</div><div class="stat__label">攻略</div></div>' +
        '<div class="stat"><div class="stat__num">' + favCount + '</div><div class="stat__label">收藏</div></div>' +
      '</div>' +

      '<section class="section">' +
        '<div class="group">' +
          '<div class="row"><span class="row__label">外观</span>' +
            '<span class="segment">' + seg + '</span></div>' +
          '<button class="row" type="button" data-action="clear-fav">' +
            '<span class="row__label">清空收藏</span>' +
            '<span class="row__value">' + favCount + ' 项</span></button>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="group">' +
          '<div class="row"><span class="row__label">收藏数据</span>' +
            '<span class="row__value">仅保存在本机浏览器</span></div>' +
        '</div>' +
      '</section>';
  }

  /* ---------------- 攻略 ---------------- */

  /* ---------------- 找优惠券 ---------------- */

  var COUPON = window.COUPON_PLATFORMS || { platforms: [], converters: [] };
  /*
   * 美团活动列表（不是转换框）。数据在 data/meituan-activities.js。
   * 形态：banner 图 + 复制口令；点图、点按钮都是复制同一条口令。
   * banner 图是从活动中心截图裁出来的，已裁掉红色的「商品归因 %／立即推广／
   * 有效期」三行（它们在标题下方），图自带的营销文字保留。
   */
  var MT_ACTIVITIES = (((window.MEITUAN_ACTIVITIES || {}).items) || []).filter(function (a) {
    return a && a.token && a.name;
  });

  // 平台入口，两种走法：
  //
  // 1) 配了 go（推广链接）：直接打开 go，不再先调 App scheme。
  //    原因：推广链接本身已带推广位参数，且平台侧会自己处理「装了就跳 App、
  //    没装就看移动页」。如果我们先跳 App scheme，用户进了 App 首页，
  //    推广链接根本没被访问，佣金就丢了。
  //
  // 2) 没配 go：先试唤起 App，约 1.5 秒没跳走就落到 m 站。
  //    用 visibilitychange 判定「已经切走」，避免用户从 App 返回时又被踢到浏览器。
  function openPlatform(p) {
    if (!p) return;

    if (p.go) {
      window.open(p.go, "_blank", "noopener");
      return;
    }

    var web = p.m || "";
    if (!web) return;
    if (!p.app) {
      window.open(web, "_blank", "noopener");
      return;
    }
    var left = false;
    var mark = function () {
      if (document.hidden) left = true;
    };
    document.addEventListener("visibilitychange", mark);
    var t0 = Date.now();
    try {
      location.href = p.app;
    } catch (e) {
      /* 唤起失败不阻断流程，下面兜底 */
    }
    setTimeout(function () {
      document.removeEventListener("visibilitychange", mark);
      if (left || document.hidden) return;
      // 没切走说明没装上，落 m 站
      if (Date.now() - t0 < 3000) window.open(web, "_blank", "noopener");
    }, 1500);
  }

  function platformTile(p) {
    // 有官方图标就用图标；加载失败时退回首字母，避免出现空白方块
    // 注意顺序：先取 parentNode 再 remove()，否则 parentNode 已为 null
    var inner = p.icon
      ? '<img class="tile__logo" src="' + esc(p.icon) + '" alt="" loading="lazy" ' +
          'onerror="var b=this.parentNode;this.remove();' +
          'b.classList.add(\'tile__icon--fallback\');b.textContent=\'' + esc(glyph(p.name)) + '\'">'
      : esc(glyph(p.name));
    var style = p.icon ? "" : ' style="' + iconStyle(p.name) + '"';
    return '<button class="tile" type="button" data-platform="' + esc(p.name) + '">' +
      '<span class="tile__icon" data-glyph="' + esc(glyph(p.name)) + '"' +
        ' data-style="' + esc(iconStyle(p.name)) + '"' + style + '>' + inner + '</span>' +
      '<span class="tile__name">' + esc(p.name) + '</span>' +
    '</button>';
  }

  // 平台 tab：京东已接通，其余按 data/coupon-platforms.js 里的 ready 决定是否可点。
  // 没调通的置灰并标「即将支持」，调通一个就把 ready 改成 true，代码不用动。
  function convTabs() {
    var list = COUPON.converters || [];
    if (!list.length) return "";
    // 选中的平台必须在可用列表里，否则回落到第一个可用平台
    var ready = list.filter(function (c) { return c.ready; });
    if (!ready.some(function (c) { return c.id === state.convPlatform; })) {
      state.convPlatform = ready.length ? ready[0].id : "";
    }

    return '<div class="convtabs">' + list.map(function (c) {
      var active = c.id === state.convPlatform;
      return '<button class="convtab' + (active ? " is-active" : "") +
        (c.ready ? "" : " is-off") + '" type="button"' +
        // 注意：这里不能用 data-platform —— 页面上方「常逛的平台」图标也用这个属性，
        // 那个处理器在前，会先把点击吃掉，导致 tab 点了没反应。
        ' data-action="conv-platform" data-convplatform="' + esc(c.id) + '"' +
        (c.ready ? "" : ' aria-disabled="true"') + '>' +
        esc(c.name) +
        (c.ready ? "" : '<span class="convtab__soon">即将支持</span>') +
      '</button>';
    }).join("") + '</div>';
  }

  // 输入框文案随平台变化：各平台能接受的东西不一样，提示要跟着说清楚。
  // 提示里不出现平台内部词（联盟/推广/转链/权限），只说读者能做什么。
  function convInputLabel() {
    if (state.convPlatform === "jd") return "商品名 / 商品链接 / 商品编号";
    if (state.convPlatform === "taobao") return "商品链接 / 分享口令 / 商品名";
    return "商品名 / 商品链接";
  }

  function convPlaceholder() {
    if (state.convPlatform === "jd") {
      return "例如：羽绒服、洗衣液，或 https://item.jd.com/100012043978.html";
    }
    if (state.convPlatform === "taobao") {
      // 整串分享口令直接粘进来就能用：服务端会自己取里面的链接和商品名。
      return "直接粘贴淘宝复制的内容（含链接或口令），或输入商品名";
    }
    return "例如：商品名或商品链接";
  }

  /*
   * 美团活动列表：美团没有对外的商品转换接口，形态是「活动会场 + 口令」。
   * 整张卡片都可点（活动图或按钮），复制的都是同一条口令，复制成功有提示。
   * banner 图是从活动中心截图裁出来的，已裁掉红色的「商品归因 %／立即推广／
   * 有效期」三行（它们在标题下方），图自带的营销文字保留。
   */
  function meituanList() {
    if (!MT_ACTIVITIES.length) {
      return '<div class="feat__hint">美团活动正在整理，稍后再来看看。</div>';
    }
    return '<div class="mt-tip">点活动图或「复制口令」，口令会自动复制到剪贴板；打开美团 App 即可领取。</div>' +
      '<div class="mt-list">' + MT_ACTIVITIES.map(function (a) {
        var img = a.image
          ? '<img class="mt-card__img" src="' + esc(a.image) + '" alt="' + esc(a.name) + '" loading="lazy">'
          : "";
        return '<div class="mt-card" data-copy="' + esc(a.token) + '"' +
                ' data-copy-tip="美团口令已复制，打开美团 App 粘贴">' +
          img +
          '<div class="mt-card__body">' +
            '<div class="mt-card__text">' +
              '<div class="mt-card__name">' + esc(a.name) + '</div>' +
              (a.desc ? '<div class="mt-card__desc">' + esc(a.desc) + '</div>' : "") +
              /*
               * 有效期：原图里它排在红色归因行的下面，只裁图没法只留它，
               * 所以从截图 OCR 出来当文本渲染（灰字，不跟平台用红色）。
               * 有 4 个活动是截图里最后一张卡、有效期被导航栏截掉，
               * 取不到就不编造日期，改为指向 App 内。
               */
              '<div class="mt-card__expiry">' +
                esc(a.expiry ? "有效期 " + a.expiry : "有效期以美团 App 内为准") +
              '</div>' +
            '</div>' +
            '<button class="mt-card__copy" type="button">复制口令</button>' +
          '</div>' +
        '</div>';
      }).join("") + '</div>';
  }

  function renderCoupon() {
    // 只显示已配置推广链接的平台。
    // 没有 go 的平台点下去只能到 App 首页或 m 站首页，兑现不了「到达领券页面」，
    // 补齐推广链接后会自动出现在这里，不需要改代码。
    var platforms = (COUPON.platforms || []).filter(function (p) {
      return !!(p && p.go);
    });
    // 转换器是否开放，由数据文件里的开关控制。
    // 京东联盟接口接通前先关闭，页面只留平台入口；接通后把开关改成 true 即可。
    var convOn = !!COUPON.converterEnabled;

    var html = '<div class="couphead">' +
      '<h1 class="couptitle">找优惠券</h1>' +
      '<p class="coupdesc">' + (convOn
        ? "输入商品名、商品链接或商品编号，帮你查查这件商品有没有隐藏优惠券。很多券不摆在商品页上，领了再下单能省一笔。"
        : "各购物网站入口接入了优惠券的聚合入口，点击即可快速打开 App 到达对应领券页面。") +
      '</p>' +
    '</div>';

    // 一、查商品优惠：这是这个页面的主要用途，放在最前面。
    //    先选平台（tab）；美团是活动列表，其余平台是转换框。
    if (convOn) {
      html += '<section class="section">' +
        sectionHead("查商品优惠") +
        convTabs() +
        (state.convPlatform === "meituan"
          ? meituanList()
          : '<div class="conv">' +
              '<label class="conv__label" for="convInput">' + esc(convInputLabel()) + '</label>' +
              '<textarea class="conv__input" id="convInput" rows="3" ' +
                'placeholder="' + esc(convPlaceholder()) + '"></textarea>' +
              '<button class="conv__submit" type="button" data-action="convert">查优惠</button>' +
              '<div class="conv__result" id="convResult" hidden></div>' +
            '</div>') +
      '</section>';
    }

    // 二、平台入口：放在查优惠之后，作为「直接去各平台领券」的次要入口
    html += '<section class="section">' +
      sectionHead("常逛的平台") +
      '<div class="tiles">' + platforms.map(platformTile).join("") + '</div>' +
    '</section>';

    return html;
  }

  /* ---------------- 查商品优惠：渲染小工具 ---------------- */

  // 金额：整数不带小数，有角分才显示两位，避免出现「559.00」
  function yuan(n) {
    if (n === null || n === undefined || !isFinite(n)) return "";
    return String(Math.round(Number(n) * 100) / 100);
  }

  // 转换器：读者输入商品名 / 商品链接 / 商品编号，直接出结果卡片
  // （商品图 + 标题 + 优惠券 + 价格），点卡片才现算推广链接跳走。
  // 密钥全程在服务端，浏览器只拿到 /api/promo/... 这样的站内地址。
  function searchCard(it) {
    var hasCoupon = !!(it.coupon && Number(it.coupon.discount) > 0);
    var couponText;
    if (hasCoupon) {
      couponText = Number(it.coupon.quota) > 0
        ? "满" + yuan(it.coupon.quota) + "减" + yuan(it.coupon.discount)
        : "立减" + yuan(it.coupon.discount);
    } else {
      couponText = "暂无优惠券";
    }

    // 有券就显示券后价，没券就显示原价；价格缺失则整行不显示
    var showPrice = hasCoupon && it.couponPrice != null ? it.couponPrice : it.price;
    var origPrice = hasCoupon && it.price != null && showPrice !== it.price ? it.price : null;
    var hasPrice = showPrice !== null && showPrice !== undefined && isFinite(showPrice);

    var img = it.image
      ? '<img class="feat__img" src="' + esc(it.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'
      : '<span class="feat__img feat__img--none"></span>';

    var sub = [];
    if (it.shop) sub.push(esc(it.shop));
    if (it.sales30d) {
      sub.push("30天售 " + (it.sales30d >= 10000
        ? Math.floor(it.sales30d / 10000) + "万+"
        : it.sales30d));
    }

    // 复制按钮必须放在 <a> 外面：嵌在链接里点它会连带触发跳转。
    return '<div class="feat-wrap">' +
      '<a class="feat" href="' + esc(it.go) + '"' +
          ' target="_blank" rel="noopener noreferrer nofollow">' +
        img +
        '<span class="feat__body">' +
          '<span class="feat__title">' + esc(it.title) + '</span>' +
          (hasPrice
            ? '<span class="feat__meta">' +
                '<span class="feat__price">¥' + esc(yuan(showPrice)) + '</span>' +
                (origPrice ? '<span class="feat__orig">¥' + esc(yuan(origPrice)) + '</span>' : "") +
              '</span>'
            : "") +
          '<span class="feat__coupon' + (hasCoupon ? "" : " is-none") + '">' + esc(couponText) + '</span>' +
          (sub.length ? '<span class="feat__shop">' + sub.join(" · ") + '</span>' : "") +
        '</span>' +
      '</a>' +
      '<span class="feat__actions">' +
        '<button class="feat__copy" type="button" data-copylink="' + esc(it.sku) + '">复制链接</button>' +
      '</span>' +
    '</div>';
  }

  // 本站短链：/g/<code>。复制到剪贴板时要带域名的完整地址，
  // 站内 <a> 跳转用相对路径即可。
  function shortAbs(code) {
    return location.origin + "/g/" + code;
  }

  // 「粘贴链接」这条路的结果卡。
  // 链接在服务端已经转好；商品图/标题/券是从商品页解析出来的，
  // 解析不到（比如链接落到活动页）就只给链接，不编造商品信息。
  function linkCard(d) {
    var p = d.product;
    // 服务端给了 code 就用本站短链；没有（落活动页等）退回联盟长链
    var jumpUrl = d.code ? "/g/" + d.code : (d.shortUrl || "");
    var copyUrl = d.code ? shortAbs(d.code) : (d.shortUrl || "");
    if (!p) {
      return '<div class="convres__row">' +
        '<span class="convres__k">链接</span>' +
        '<span class="convres__v">' + esc(copyUrl) + '</span>' +
        '<button class="convres__copy" type="button" data-copy="' + esc(copyUrl) + '">复制</button>' +
      '</div>';
    }

    // coupons === null 表示「这条路径无法判断有没有券」，此时整块不显示，
    // 不能写「暂无优惠券」——那是在替未知下结论，会误导读者。
    var coupons = p.coupons;
    var couponKnown = Array.isArray(coupons);
    var hasCoupon = couponKnown && coupons.length > 0;
    var couponText = hasCoupon
      ? coupons.slice(0, 2).join(" / ") + (coupons.length > 2 ? " 等" : "")
      : "";

    var img = p.image
      ? '<img class="feat__img" src="' + esc(p.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'
      : '<span class="feat__img feat__img--none"></span>';

    var sub = [];
    if (p.sku) sub.push("编号 " + esc(p.sku));
    if (p.priceHidden) sub.push("价格需登录查看");

    return '<div class="feat-wrap">' +
      '<a class="feat" href="' + esc(jumpUrl) + '"' +
          ' target="_blank" rel="noopener noreferrer nofollow">' +
        img +
        '<span class="feat__body">' +
          '<span class="feat__title">' + esc(p.title) + '</span>' +
          (couponKnown
            ? '<span class="feat__coupon' + (hasCoupon ? "" : " is-none") + '">' +
                esc(couponText || "暂无优惠券") + '</span>'
            : "") +
          (sub.length ? '<span class="feat__shop">' + sub.join(" · ") + '</span>' : "") +
        '</span>' +
      '</a>' +
      '<span class="feat__actions">' +
        '<button class="feat__copy" type="button" data-copy="' + esc(copyUrl) + '">复制链接</button>' +
      '</span>' +
    '</div>';
  }

  // 「淘宝」这条路的结果卡：淘口令 + 短链（服务端实时生成）。
  // 口令有时效，卡片只展示前一段；读者点按钮复制完整内容。
  // 卡片主体打开短链（m.tb.cn，淘宝自己生成的，落地带本站 pid）。
  function taobaoCard(d) {
    var kouling = d.taokouling || "";
    var shortLink = d.shortLink || "";
    // 跳转用 url（带 e= 令牌的合法联盟链接），没有才退回短链
    var jumpUrl = d.url || shortLink || kouling;
    var sub = [];
    if (d.itemId) sub.push("编号 " + esc(d.itemId));
    if (d.shop) sub.push(esc(d.shop));

    var img = d.image
      ? '<img class="feat__img" src="' + esc(d.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'
      : '<span class="feat__img feat__img--none"></span>';

    // couponKnown=false 表示这条路径拿不到券信息，整块不显示（不谎报「暂无优惠券」）
    var couponTag = "";
    if (d.couponKnown) {
      var c = d.coupon;
      var txt = c && Number(c.discount) > 0
        ? (Number(c.quota) > 0 ? "满" + yuan(c.quota) + "减" + yuan(c.discount) : "立减" + yuan(c.discount))
        : (d.couponInfo || "暂无优惠券");
      couponTag = '<span class="feat__coupon' +
        (c && Number(c.discount) > 0 ? "" : " is-none") + '">' + esc(txt) + '</span>';
    }

    var priceTag = "";
    if (d.price != null && isFinite(d.price)) {
      priceTag = '<span class="feat__meta">' +
        '<span class="feat__price">¥' + esc(yuan(d.price)) + '</span>' +
        (d.originalPrice != null && d.originalPrice !== d.price
          ? '<span class="feat__orig">¥' + esc(yuan(d.originalPrice)) + '</span>' : "") +
        '</span>';
    }

    return '<div class="feat-wrap">' +
      '<a class="feat" href="' + esc(jumpUrl) + '"' +
          ' target="_blank" rel="noopener noreferrer nofollow">' +
        img +
        '<span class="feat__body">' +
          '<span class="feat__title">' + esc(d.title || "已生成淘宝优惠口令") + '</span>' +
          priceTag +
          couponTag +
          (kouling
            ? '<span class="feat__shop">口令 ' + esc(kouling.slice(0, 40)) + '…</span>'
            : "") +
          (sub.length ? '<span class="feat__shop">' + sub.join(" · ") + '</span>' : "") +
        '</span>' +
      '</a>' +
      '<span class="feat__actions">' +
        (kouling
          ? '<button class="feat__copy" type="button" data-copy="' + esc(kouling) + '">复制口令</button>'
          : "") +
        (jumpUrl
          ? '<button class="feat__copy" type="button" data-copy="' + esc(jumpUrl) + '">复制链接</button>'
          : "") +
      '</span>' +
    '</div>';
  }

  // 「贴的是京东主站链接，但没开通主站转链权限」时的卡片。
  // 不再丢一句「功能没开通」了事：把商品本身显示出来（标题/主图/编号都能拿到），
  // 然后告诉读者下一步做什么——去联盟后台生成一条链接，再贴回来。
  function needLinkCard(d) {
    var p = d.product || {};
    var img = p.image
      ? '<img class="feat__img" src="' + esc(p.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'
      : '<span class="feat__img feat__img--none"></span>';

    var sub = [];
    if (p.sku) sub.push("编号 " + esc(p.sku));
    if (p.priceHidden) sub.push("价格需登录查看");

    return '<div class="feat feat--static">' +
        img +
        '<span class="feat__body">' +
          '<span class="feat__title">' + esc(p.title || "已找到这件商品") + '</span>' +
          '<span class="feat__coupon is-none">暂时取不到优惠信息</span>' +
          (sub.length ? '<span class="feat__shop">' + sub.join(" · ") + '</span>' : "") +
        '</span>' +
      '</div>' +
      '<div class="conv__tip">' + esc(d.message || "") +
        (p.url
          ? '<a class="conv__tip-link" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">先在京东打开这件商品</a>'
          : "") +
      '</div>';
  }

  function runConvert() {
    var input = document.getElementById("convInput");
    var box = document.getElementById("convResult");
    if (!input || !box) return;

    var text = (input.value || "").trim();
    box.hidden = false;

    if (!text) {
      box.className = "conv__result is-error";
      box.textContent = "先输入商品名、商品链接或商品编号。";
      return;
    }

    box.className = "conv__result is-loading";
    box.textContent = "正在查优惠…";

    /*
     * 分流规则（踩过的坑，别改回去）：
     *   · 淘宝：整条输入都交给转链接口，前端不分流。服务端自己走两条路：
     *       - 带 e= 令牌的联盟链接（淘宝联盟 App 分享）→ 直接生成口令
     *       - 普通分享 / 商品名 / 关键词 → 官方「物料搜索·升级版」找回合法
     *         联盟链接，顺带拿到主图、价格、券，再生成口令
     *   · 京东联盟推广链接（u.jd.com / union-click.jd.com）→ 交给转链接口。
     *     这类链接接口本来就接受，能把任意商品换成带自己 siteId 的链接。
     *   · 京东其它输入（商品名 / 主站链接 / 编号）→ 交给搜索接口。
     *     主站链接以前被误判为「转链」输入，于是走了一条注定失败的路，
     *     而同一件商品用商品名搜却能出来——用户看到的就是「贴标题行、贴链接不行」。
     *     搜索接口内部会先把主站链接解析成商品名，再回索引里找同款。
     */
    if (state.convPlatform === "taobao") {
      fetch("/api/promo/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ platform: "taobao", input: text })
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          var d = res.d || {};
          if (!res.ok || !d.ok) {
            box.className = "conv__result is-error";
            box.textContent = d.message || "这条链接暂时用不了，换一个试试。";
            return;
          }
          box.className = "conv__result conv__result--list";
          box.innerHTML = '<div class="feat-list">' + taobaoCard(d) + "</div>";
        })
        .catch(function () {
          box.className = "conv__result is-error";
          box.textContent = "网络不通，没查到，稍后再试。";
        });
      return;
    }

    var isPromoLink = /^https?:\/\/(u\.jd\.com|union-click\.jd\.com)\//i.test(text);
    if (isPromoLink) {
      fetch("/api/promo/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ platform: state.convPlatform || "jd", input: text })
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          var d = res.d || {};
          if (!res.ok || !d.ok) {
            // 京东主站链接能确认到商品，但转链需要联盟后台生成的链接。
            // 这种情况把商品本身显示出来，并给出下一步，别只丢一句报错。
            if (d.needPromoLink && d.product) {
              box.className = "conv__result conv__result--list";
              box.innerHTML = '<div class="feat-list">' + needLinkCard(d) + "</div>";
              return;
            }
            box.className = "conv__result is-error";
            box.textContent = d.message || "这条链接暂时用不了，换一个试试。";
            return;
          }
          box.className = "conv__result conv__result--list";
          box.innerHTML = '<div class="feat-list">' + linkCard(d) + "</div>";
        })
        .catch(function () {
          box.className = "conv__result is-error";
          box.textContent = "网络不通，没查到，稍后再试。";
        });
      return;
    }

    fetch("/api/promo/search?q=" + encodeURIComponent(text), { credentials: "same-origin" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var items = (d && d.items) || [];
        if (items.length) {
          box.className = "conv__result conv__result--list";
          box.innerHTML = '<div class="feat-list">' + items.map(searchCard).join("") + '</div>';
          return;
        }
        // 没搜到：如实说明原因，不拿别的商品硬凑
        box.className = "conv__result" + (d && d.ok ? "" : " is-error");
        box.textContent = (d && d.message) || "没找到这件商品，换个关键词试试。";
      })
      .catch(function () {
        box.className = "conv__result is-error";
        box.textContent = "网络不通，没查到，稍后再试。";
      });
  }

  // 点「复制链接」：向后端现取链接再写进剪贴板。
  // 优先用本站短链（/g/<code>，带完整域名方便站外粘贴）；没有 code 才退回联盟长链。
  function copyPromoLink(sku) {
    if (!sku) return;
    toast("正在取链接…");
    fetch("/api/promo/link?sku=" + encodeURIComponent(sku), { credentials: "same-origin" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.shortUrl) {
          toast((d && d.message) || "没取到链接");
          return;
        }
        var done = function () { toast("链接已复制"); };
        var url = d.code ? shortAbs(d.code) : d.shortUrl;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done).catch(function () {
            legacyCopy(url, done);
          });
        } else {
          legacyCopy(url, done);
        }
      })
      .catch(function () { toast("网络不通，没取到链接"); });
  }

  // 正文只认 bodyHtml，并先过白名单。清洗脚本没加载时不把原文塞进页面。
  function articleBody(a) {
    var raw = a && typeof a.bodyHtml === "string" ? a.bodyHtml : "";
    if (typeof window.sanitizeArticleHtml === "function") return window.sanitizeArticleHtml(raw);
    return "";
  }

  function renderArticles() {
    var items = ARTICLES.articles.filter(function (a) {
      return state.cat === "all" || a.cat === catNameOf(state.cat);
    });
    var head = (state.cat === "all"
      ? '赚钱省钱攻略 · ' + items.length
      : guideLabel(catNameOf(state.cat)) + ' · ' + items.length);
    var html = '<section class="section">' + sectionHead(head) + '</section>';
    if (!items.length) {
      return html + emptyBox("这个分类还没有攻略", "稍后再来看看，或先逛逛分类页的站点。");
    }
    // 按系列分组（主干结构），系列内按数据文件顺序排列
    SERIES.catalog.forEach(function (s) {
      var list = items.filter(function (a) {
        var ser = seriesOf(a);
        return ser && ser.id === s.id;
      });
      if (!list.length) return;
      html += '<section class="section">' +
        sectionHead(s.name + ' · ' + list.length, "/s/" + s.id + ".html", "系列页", s.color) +
        '<div class="art-list">' + list.map(articleCard).join("") + '</div>' +
      '</section>';
    });
    var misc = items.filter(function (a) { return !seriesOf(a); });
    if (misc.length) {
      html += '<section class="section">' +
        sectionHead('其他攻略 · ' + misc.length) +
        '<div class="art-list">' + misc.map(articleCard).join("") + '</div>' +
      '</section>';
    }
    return html;
  }

  function renderSeries() {
    var s = state.seriesId ? seriesById(state.seriesId) : null;
    if (!s) return renderArticles();
    var list = articlesInSeries(s.id);
    return '' +
      '<a class="artpage__back" href="#/articles">‹ 返回攻略列表</a>' +
      '<div class="cathead" style="--cat-color:' + esc(s.color || "#2b6ef5") + '">' +
        '<div class="cathead__tag">' + esc(s.tagline || "系列") + '</div>' +
        '<h2 class="cathead__name">' + esc(s.name) + '</h2>' +
        '<p class="cathead__desc">' + esc(s.desc || "") + '</p>' +
      '</div>' +
      '<section class="section">' +
        sectionHead('系列文章 · ' + list.length) +
        (list.length
          ? '<div class="art-list">' + list.map(articleCard).join("") + '</div>'
          : emptyBox("这个系列还没有文章", "回攻略列表看看其他系列。")) +
      '</section>';
  }

  function renderArticle() {
    var a = state.artId ? articleById(state.artId) : null;
    if (!a) return renderArticles();

    var pool = ARTICLES.articles.filter(function (x) { return x.id !== a.id; });
    var same = pool.filter(function (x) { return x.cat === a.cat; });
    var others = same.concat(pool.filter(function (x) { return x.cat !== a.cat; })).slice(0, 3);

    return '' +
      '<div class="artpage" data-page-article="' + esc(a.id) + '">' +
        '<a class="artpage__back" href="#/articles">‹ 返回攻略列表</a>' +
        '<h1 class="arttitle">' + esc(a.title) + '</h1>' +
        '<div class="artmeta">' +
          '<span class="news__cat">' + esc(a.cat) + '</span>' +
          '<span>' + esc(a.date) + '</span>' +
          '<span>·</span>' +
          '<span>' + esc(a.read || "") + '</span>' +
        '</div>' +
        '<div class="art__tags">' + (a.tags || []).map(function (t) {
          return '<span>' + esc(t) + '</span>';
        }).join("") + '</div>' +
        (function () {
          var ser = seriesOf(a);
          return ser ? '<a class="serlink" href="/s/' + esc(ser.id) + '.html' +
            '" style="color:' + esc(ser.color) + '">所属系列：' + esc(ser.name) + ' ›</a>' : "";
        })() +
        '<div class="abody">' + articleBody(a) + '</div>' +
        voteHTML(a) +
        shareHTML(a) +
        (a.links && a.links.length
          ? '<section class="section">' +
            sectionHead("官方入口") +
            '<div class="alinks">' + a.links.map(function (l) {
              return '<a class="alink" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' +
                '<span>' + esc(l.name) + '</span><span class="arr">前往 ›</span></a>';
            }).join("") + '</div>' +
          '</section>'
          : "") +
        (others.length
          ? '<section class="section">' +
            sectionHead("继续读") +
            '<div class="art-list">' + others.map(articleCard).join("") + '</div>' +
          '</section>'
          : "") +
      '</div>';
  }

  // 分享条：链接用静态页永久地址（对爬虫与 IM 卡片最友好）
  function articlePerm(a) {
    var domain = SITES.site && SITES.site.domain;
    if (domain) return "https://" + domain + "/a/" + a.id + ".html";
    return location.origin + location.pathname + "#/article/" + a.id;
  }

  function shareHTML(a) {
    return '' +
      '<section class="section">' +
        '<div class="share" data-share-root' +
          ' data-share-url="' + esc(articlePerm(a)) + '"' +
          ' data-share-title="' + esc(a.title) + '"' +
          ' data-share-desc="' + esc(a.excerpt) + '">' +
          '<span class="share__label">分享</span>' +
          (typeof window.shareButtonsHTML === "function" ? window.shareButtonsHTML() : "") +
        '</div>' +
      '</section>';
  }

  /* ---------------- 顶栏分类条 ---------------- */

  function renderChips() {
    // 首页已有四大分类卡片，顶部再放分类条会重复；分类浏览交给「分类」页
    var show = state.route === "cats" ||
      state.route === "news" || state.route === "articles" || state.route === "series";
    if (!show) {
      els.chips.hidden = true;
      return;
    }
    els.chips.hidden = false;

    var list = [{ id: "all", name: "全部" }].concat(SITES.categories.map(function (c) {
      return { id: c.id, name: c.name };
    }));

    var active = state.cat;

    els.chips.innerHTML = list.map(function (c) {
      return '<button class="chip' + (active === c.id ? " is-active" : "") + '" type="button" ' +
        'data-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>';
    }).join("");
  }

  /* ---------------- 路由 ---------------- */

  function parseHash() {
    var mArt = location.hash.match(/^#\/article\/([^/?#]+)/);
    if (mArt && articleById(mArt[1])) { location.replace('/a/' + encodeURIComponent(mArt[1]) + '.html'); return; }
    state.seriesId = null;
    state.tag = null;
    var h = location.hash.replace(/^#\/?/, "");
    var parts = h.split("/").filter(Boolean);
    var route = parts[0] || "home";
    if (["home", "cats", "news", "coupon", "me", "articles", "article", "series", "tag"].indexOf(route) === -1) route = "home";
    state.route = route;
    if (route === "cats") {
      state.cat = parts[1] && catById(parts[1]) ? parts[1] : "all";
    } else if (route === "tag") {
      // #/tag/<tag> 走分类语境渲染
      state.route = "cats";
      state.cat = "all";
      state.tag = parts[1] ? decodeURIComponent(parts.slice(1).join("/")) : null;
      if (!state.tag) state.route = "cats";
    } else if (route === "news") {
      state.cat = parts[1] && catById(parts[1]) ? parts[1] : "all";
    } else if (route === "articles") {
      state.artId = null;
      state.cat = parts[1] && catById(parts[1]) ? parts[1] : "all";
    } else if (route === "series") {
      state.cat = "all";
      state.seriesId = parts[1] && seriesById(parts[1]) ? parts[1] : null;
      if (!state.seriesId) state.route = "articles";
    } else if (route === "article") {
      state.artId = parts[1] || null;
      if (!articleById(state.artId)) {
        state.artId = null;
        state.route = "articles";
      }
    } else if (route === "home") {
      state.artId = null;
      state.cat = "all";
    }
  }

  function render() {
    var html = "";
    if (state.route === "home") html = renderHome();
    else if (state.route === "cats") html = renderCats();
    else if (state.route === "news") html = renderNews();
    else if (state.route === "coupon") html = renderCoupon();
    else if (state.route === "articles") html = renderArticles();
    else if (state.route === "series") html = renderSeries();
    else if (state.route === "article") html = renderArticle();
    else html = renderMe();

    els.main.innerHTML = html;
    renderChips();

    var routeForTab = state.route;
    // 底栏已隐藏「分类」「我的」，这两类语境下的页面统一高亮到「攻略」，
    // 避免出现整条底栏都没有选中项的情况。
    if (routeForTab === "article" || routeForTab === "articles" ||
        routeForTab === "series" || routeForTab === "cats" || routeForTab === "me") {
      routeForTab = "news";
    }
    Array.prototype.forEach.call(els.tabbar.querySelectorAll(".tab"), function (tab) {
      tab.classList.toggle("is-active", tab.dataset.tab === routeForTab);
    });

    els.search.value = state.query;
    els.cancel.hidden = !state.query;
    window.scrollTo(0, 0);
    syncVotes();
  }

  // 每次路由切换后刷新投票控件：上报浏览、绘制计数。
  // votes.js 的 init() 只在页面加载跑一次，hash 路由切换必须手动触发。
  function syncVotes() {
    var V = window.SP_VOTES;
    if (V && typeof V.init === "function") V.init();
  }

  // 只重绘内容、保留滚动位置（用于折叠/展开这类局部交互）
  function renderKeepScroll() {
    var y = window.scrollY;
    var html = "";
    if (state.route === "home") html = renderHome();
    else if (state.route === "cats") html = renderCats();
    else if (state.route === "news") html = renderNews();
    else if (state.route === "coupon") html = renderCoupon();
    else if (state.route === "articles") html = renderArticles();
    else if (state.route === "series") html = renderSeries();
    else if (state.route === "article") html = renderArticle();
    else html = renderMe();

    els.main.innerHTML = html;
    window.scrollTo(0, y);
    // 这里不调 syncVotes：本函数由 sp:stats 触发，再调会形成回环
  }

  /* ---------------- 交互 ---------------- */

  function navigate(path) {
    if (location.hash === "#" + path) render();
    else location.hash = path;
  }

  window.addEventListener("hashchange", function () {
    parseHash();
    render();
  });

  // 计数到达后重排一次（热度排序依赖投票数据）。
  // 每个路由只重排一次，避免反复重绘；同一路由内不再触发。
  var rerankedFor = {};
  document.addEventListener("sp:stats", function () {
    var key = state.route + "|" + state.cat + "|" + (state.tag || "");
    if (rerankedFor[key]) return;
    rerankedFor[key] = 1;
    // 只有列表类视图需要重排，文章详情不动
    if (state.route === "home" || state.route === "cats" ||
        state.route === "articles" || state.route === "news") {
      renderKeepScroll();
      // 重排会重建 DOM，计数占位回到 0，必须按缓存重绘一次
      var V = window.SP_VOTES;
      if (V && typeof V.repaintAll === "function") V.repaintAll();
    }
  });
  els.search.addEventListener("input", function (e) {
    state.query = e.target.value.trim();
    els.cancel.hidden = !state.query;
    if (state.route !== "home" && state.query) {
      state.route = "home";
      state.cat = "all";
      state.artId = null;
      history.replaceState(null, "", "#/home");
      Array.prototype.forEach.call(els.tabbar.querySelectorAll(".tab"), function (tab) {
        tab.classList.toggle("is-active", tab.dataset.tab === "home");
      });
    }
    els.main.innerHTML = state.query ? renderSearch(state.query) : renderHome();
    renderChips();
  });

  els.cancel.addEventListener("click", function () {
    state.query = "";
    els.search.value = "";
    els.cancel.hidden = true;
    els.main.innerHTML = renderHome();
    els.search.blur();
  });

  els.chips.addEventListener("click", function (e) {
    var btn = e.target.closest(".chip");
    if (!btn) return;
    // 页面内的标签胶囊是真链接，交给浏览器跳转
    if (btn.tagName === "A") return;
    var id = btn.dataset.cat;
    state.cat = id;
    // 从标签页切换大类时，必须清掉标签上下文
    state.tag = null;
    if (state.route === "home") {
      if (id === "all") render();
      else navigate("/cats/" + id);
      return;
    }
    if (state.route === "articles") {
      history.replaceState(null, "", id === "all" ? "#/articles" : "#/articles/" + id);
    }
    if (state.route === "series") {
      navigate(id === "all" ? "/articles" : "/articles/" + id);
      return;
    }
    if (state.route === "cats") {
      navigate(id === "all" ? "/cats" : "/cats/" + id);
      return;
    }
    render();
  });

  els.main.addEventListener("click", function (e) {
    var star = e.target.closest("[data-fav]");
    if (star) {
      e.preventDefault();
      var url = star.dataset.fav;
      var idx = state.fav.indexOf(url);
      if (idx === -1) {
        state.fav.push(url);
        toast("已收藏");
      } else {
        state.fav.splice(idx, 1);
        toast("已取消收藏");
      }
      saveFav();
      star.classList.toggle("is-on", idx === -1);
      star.setAttribute("aria-pressed", idx === -1 ? "true" : "false");
      star.setAttribute("aria-label", idx === -1 ? "取消收藏" : "收藏");
      if (state.route === "me") render();
      return;
    }

    // 转换结果里的「复制」
    var copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) {
      e.preventDefault();
      var val = copyBtn.getAttribute("data-copy") || "";
      if (!val) return;
      // 美团口令等内容带自己的提示语（data-copy-tip），其余仍是「已复制」
      var done = function () {
        toast(copyBtn.getAttribute("data-copy-tip") || "已复制");
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(function () {
          legacyCopy(val, done);
        });
      } else {
        legacyCopy(val, done);
      }
      return;
    }

    // 检索结果里的「复制链接」：向后端现取一条链接再写入剪贴板
    var copyLinkBtn = e.target.closest("[data-copylink]");
    if (copyLinkBtn) {
      e.preventDefault();
      e.stopPropagation();
      copyPromoLink(copyLinkBtn.getAttribute("data-copylink") || "");
      return;
    }

    // 找优惠券：平台入口（先试唤起 App，失败落 m 站）
    var plat = e.target.closest("[data-platform]");
    if (plat) {
      e.preventDefault();
      var want = plat.getAttribute("data-platform");
      var target = (COUPON.platforms || []).filter(function (p) { return p.name === want; })[0];
      if (target) openPlatform(target);
      return;
    }

    var themeBtn = e.target.closest("[data-theme-set]");
    if (themeBtn) {
      setTheme(themeBtn.dataset.themeSet);
      toast("外观：" + themeBtn.textContent);
      return;
    }

    var action = e.target.closest("[data-action]");
    if (action) {
      var kind = action.dataset.action;
      if (kind === "toggle-tags") {
        state.tagsOpen = !state.tagsOpen;
        renderKeepScroll();
        return;
      }
      if (kind === "news-tab") {
        var t3 = action.getAttribute("data-tab3");
        if (t3 === state.newsTab) return;
        state.newsTab = t3 === "news" ? "news" : "guide";
        render();
        return;
      }
      if (kind === "conv-platform") {
        var pid = action.getAttribute("data-convplatform") || "";
        var conf = (COUPON.converters || []).filter(function (c) { return c.id === pid; })[0];
        // 没接通的平台点了只提示，不切换——避免选中一个空壳 tab
        if (!conf || !conf.ready) {
          toast(conf ? conf.name + "还在接通中，先看京东" : "这个平台还没接通");
          return;
        }
        if (pid === state.convPlatform) return;
        state.convPlatform = pid;
        render();
        return;
      }
      if (kind === "clear-fav") {
        if (!state.fav.length) return toast("还没有收藏");
        state.fav = [];
        saveFav();
        render();
        toast("已清空收藏");
      }
      if (kind === "convert") {
        runConvert();
        return;
      }
    }
  });

  els.themeToggle.addEventListener("click", function () {
    var dark = document.documentElement.getAttribute("data-theme");
    if (!dark) {
      dark = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    setTheme(dark === "dark" ? "light" : "dark");
  });

  window.addEventListener("scroll", function () {
    els.topbar.classList.toggle("is-scrolled", window.scrollY > 4);
  }, { passive: true });

  /* ---------------- 启动 ---------------- */

  if (!location.hash) history.replaceState(null, "", "#/home");
  // ICP 备案号统一由 data/sites.js 的 site.icp 提供，页脚只此一处来源
  var icpLink = document.getElementById("icpLink");
  if (icpLink && SITES.site && SITES.site.icp) icpLink.textContent = SITES.site.icp;
  applyTheme();
  parseHash();
  render();

  // 推荐位以后台为准：后台改完刷新页面即生效；接口不可用时保留静态文件里的兜底
  fetch("/api/featured", { credentials: "same-origin" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !Array.isArray(d.entries)) return;
      PICKS = d.entries;
      if (state.route === "home" && !state.query) {
        var y = window.scrollY;
        els.main.innerHTML = renderHome();
        if (window.SP_VOTES && window.SP_VOTES.repaintAll) window.SP_VOTES.repaintAll();
        window.scrollTo(0, y);
      }
    })
    .catch(function () {});
})();