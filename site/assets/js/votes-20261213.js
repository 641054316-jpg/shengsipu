/**
 * 盛世普 · 点赞 / 点踩 / 浏览量（前端）
 * ------------------------------------------------------------------
 * 与 api/server.mjs 配合。SPA 与静态文章页共用本文件。
 *
 * - 页面加载时上报一次浏览（同一会话内同一篇只报一次）
 * - 点赞 / 点踩：同一用户可改投或取消，服务端用 Cookie 去重
 * - 计数结果缓存在内存，供排序使用（window.SP_STATS）
 *
 * 服务端不可用时静默降级：不报错、不阻塞页面，排序回退到按日期。
 * ------------------------------------------------------------------
 */
(function () {
  "use strict";

  var API = "/api";
  var LS_KEY = "jzhub.voted";
  var SS_VIEWED = "jzhub.viewed";
  var stats = Object.create(null);
  window.SP_STATS = stats;

  /* ---------- 本地记录（避免重复上报 / 恢复按钮状态） ---------- */

  function readMap(key) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (e) {
      return {};
    }
  }
  function writeMap(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
  }

  var voted = readMap(LS_KEY); // { id: 1 | -1 }

  // 浏览去重按「会话」计：localStorage 会让同一台设备永远只算一次浏览，
  // 对浏览量统计来说过严；sessionStorage 在每次新会话重新计数。
  function readViewed() {
    try {
      var v = JSON.parse(sessionStorage.getItem(SS_VIEWED) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (e) {
      return {};
    }
  }
  function writeViewed(val) {
    try {
      sessionStorage.setItem(SS_VIEWED, JSON.stringify(val));
    } catch (e) {}
  }
  var viewed = readViewed(); // { id: 1 }

  /* ---------- 网络 ---------- */

  function post(path, body) {
    return fetch(API + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
      keepalive: true
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  function fetchStats(ids) {
    var q = ids && ids.length ? "?ids=" + encodeURIComponent(ids.join(",")) : "";
    return fetch(API + "/stats" + q, { credentials: "same-origin" })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then(function (d) {
        if (d && d.items) {
          Object.keys(d.items).forEach(function (id) {
            stats[id] = d.items[id];
          });
        }
        return stats;
      });
  }

  /* ---------- 上报 ---------- */

  function reportView(id) {
    if (!id || viewed[id]) return;
    viewed[id] = 1;
    writeViewed(viewed);
    post("/view", { id: id })
      .then(function (d) {
        stats[id] = { v: d.v, l: d.l, d: d.d };
        paint(id);
        document.dispatchEvent(new CustomEvent("sp:stats"));
      })
      .catch(function () {
        // 静默失败：服务端不在时不打扰用户
      });
  }

  function vote(id, dir) {
    return post("/vote", { id: id, dir: dir })
      .then(function (d) {
        stats[id] = { v: d.v, l: d.l, d: d.d };
        voted[id] = d.mine;
        writeMap(LS_KEY, voted);
        paint(id);
        document.dispatchEvent(new CustomEvent("sp:stats"));
        return d;
      })
      .catch(function () {
        toast("网络不稳定，请稍后再试");
      });
  }

  /* ---------- 渲染 ---------- */

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove("is-show");
    }, 1800);
  }

  function fmt(n) {
    n = Number(n) || 0;
    if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, "") + " 万";
    return String(n);
  }

  // 把计数刷到页面上所有该 id 的控件
  function paint(id) {
    var s = stats[id] || { v: 0, l: 0, d: 0 };
    var mine = voted[id] || 0;
    // 有真实数据才显示数字，避免整站挂着一片「0 次浏览」
    var hasCount = (Number(s.v) || 0) > 0 || (Number(s.l) || 0) > 0 || (Number(s.d) || 0) > 0;

    document.querySelectorAll('[data-vote-id="' + id + '"]').forEach(function (root) {
      var up = root.querySelector(".vote__up");
      var down = root.querySelector(".vote__down");
      var vc = root.querySelector(".vote__views");
      if (up) {
        var ln = up.querySelector(".vote__n");
        // 投票按钮本身要一直在（供人点击），只在 0 时不显示数字
        if (ln) ln.textContent = (Number(s.l) || 0) > 0 ? fmt(s.l) : "";
        up.classList.toggle("has-count", (Number(s.l) || 0) > 0);
        up.classList.toggle("is-on", mine === 1);
        up.setAttribute("aria-pressed", mine === 1 ? "true" : "false");
      }
      if (down) {
        var dn = down.querySelector(".vote__n");
        if (dn) dn.textContent = (Number(s.d) || 0) > 0 ? fmt(s.d) : "";
        down.classList.toggle("has-count", (Number(s.d) || 0) > 0);
        down.classList.toggle("is-on", mine === -1);
        down.setAttribute("aria-pressed", mine === -1 ? "true" : "false");
      }
      if (vc) {
        vc.hidden = !hasCount;
        vc.textContent = (Number(s.v) || 0) > 0 ? fmt(s.v) + " 次浏览" : "";
      }
    });

    // 列表卡片上的小计数
    document.querySelectorAll('[data-art-stats="' + id + '"]').forEach(function (el) {
      el.hidden = !hasCount;
      el.textContent = hasCount ? "👍 " + fmt(s.l) + " · 👀 " + fmt(s.v) : "";
    });
  }

  /* ---------- 事件 ---------- */

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-vote]");
    if (!btn) return;
    e.preventDefault();
    var root = btn.closest("[data-vote-id]");
    if (!root) return;
    var id = root.getAttribute("data-vote-id");
    var dir = Number(btn.getAttribute("data-vote"));
    // 再点同一按钮 = 取消
    var next = (voted[id] || 0) === dir ? 0 : dir;
    vote(id, next);
  });

  /* ---------- 初始化 ---------- */

  function init() {
    // 1) 当前页面的文章 id（SPA 由 app.js 设置 data-page-article）
    var holder = document.querySelector("[data-page-article]");
    var pageId = holder ? holder.getAttribute("data-page-article") : null;

    // 2) 预取列表里出现的全部 id，用于排序
    var ids = [];
    document.querySelectorAll("[data-vote-id]").forEach(function (el) {
      ids.push(el.getAttribute("data-vote-id"));
    });
    document.querySelectorAll("[data-art-stats]").forEach(function (el) {
      ids.push(el.getAttribute("data-art-stats"));
    });
    document.querySelectorAll("[data-art-id]").forEach(function (el) {
      ids.push(el.getAttribute("data-art-id"));
    });
    ids = ids.filter(function (v, i) {
      return v && ids.indexOf(v) === i;
    });

    // 只请求还没缓存的 id，避免每次重渲染都打一次接口
    var missing = ids.filter(function (id) {
      return !stats[id];
    });

    if (missing.length) {
      fetchStats(missing)
        .then(function () {
          ids.forEach(paint);
          document.dispatchEvent(new CustomEvent("sp:stats"));
        })
        .catch(function () {});
    } else if (ids.length) {
      // 全部命中缓存：直接按缓存重绘
      ids.forEach(paint);
    }

    if (pageId) reportView(pageId);
  }

  // 重绘页面上所有已缓存的计数（SPA 每次重渲染后调用，不重新请求）
  function repaintAll() {
    document.querySelectorAll("[data-vote-id]").forEach(function (el) {
      paint(el.getAttribute("data-vote-id"));
    });
    document.querySelectorAll("[data-art-stats]").forEach(function (el) {
      paint(el.getAttribute("data-art-stats"));
    });
  }

  window.SP_VOTES = {
    init: init,
    paint: paint,
    repaintAll: repaintAll,
    reportView: reportView,
    refresh: fetchStats,
    stats: stats,
    fmt: fmt,
    score: score
  };

  /* ---------- 排序 ---------- */

  /**
   * 综合热度：浏览量（对数缩放）+ 赞踩净值 + 时效衰减
   * 没有统计数据时退化为纯时效排序，保证首屏可用。
   */
  function score(article) {
    var s = stats[article.id] || { v: 0, l: 0, d: 0 };
    var d = String(article.date || "");
    var iso = /^\d{2}-\d{2}$/.test(d) ? "2026-" + d : d;
    var t = Date.parse(iso);
    var ageDays = isNaN(t) ? 999 : Math.max(0, (Date.now() - t) / 86400000);
    var recency = Math.max(0, 30 - ageDays); // 30 天内线性给分，越新越高
    return Math.log(1 + (Number(s.v) || 0)) * 3 + ((Number(s.l) || 0) - (Number(s.d) || 0)) * 2 + recency * 0.5;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();