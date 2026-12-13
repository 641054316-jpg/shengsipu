/**
 * 盛世普 · 分享平台图标（内联 SVG，SPA 与静态文章页共用）
 * ------------------------------------------------------------------
 * 定义一次，两处复用：
 *   - SPA：index.html 引入本文件，app.js 调 window.shareButtonsHTML()
 *   - 静态页：tools/build-pages.mjs 用 vm 载入本文件，生成同样的按钮
 * 图标用 currentColor，颜色由 CSS 的平台色类控制。
 * ------------------------------------------------------------------
 */
(function () {
  "use strict";

  var ICONS = {
    // 微信：双气泡
    wechat:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M9.4 4C5.3 4 2 6.7 2 10c0 1.8 1 3.4 2.6 4.5l-.7 2.2 2.5-1.2c.7.2 1.5.3 2.3.3h.4a5.2 5.2 0 0 1-.2-1.4c0-3.1 3-5.6 6.8-5.6h.5C15.9 6 13 4 9.4 4Zm-2.6 3a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Zm5.2 0a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"/>' +
      '<path d="M16.9 9.6c-3.3 0-6 2.2-6 5s2.7 5 6 5c.7 0 1.4-.1 2-.3l2 .9-.5-1.7c1.3-.9 2.1-2.3 2.1-3.9 0-2.8-2.7-5-6.1-5Zm-2 2.6a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9Zm4.1 0a.95.95 0 1 1 0 1.9.95.95 0 0 1 0-1.9Z"/>' +
      "</svg>",
    // 小红书：笔记
    xhs:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6.5A1.5 1.5 0 0 1 5 19.5v-15Zm3 2v2.2h8V6.5H8Zm0 4v2.2h8v-2.2H8Zm0 4v2.2h5v-2.2H8Z"/>' +
      "</svg>",
    // 微博：眼
    weibo:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M10.2 7.5c-4 0-7.2 2.9-7.2 6.5s3.2 6.5 7.2 6.5 7.2-2.9 7.2-6.5-3.2-6.5-7.2-6.5Zm-1.3 10.2c-1.6.2-3-.6-3.1-1.7-.2-1.2 1-2.3 2.6-2.5 1.6-.2 3 .6 3.1 1.7.2 1.1-1 2.3-2.6 2.5Z"/>' +
      '<path d="M19.3 4.2a6.4 6.4 0 0 0-5.8-1.9.85.85 0 1 0 .3 1.67 4.7 4.7 0 0 1 4.25 1.4 4.7 4.7 0 0 1 1.1 4.35.85.85 0 0 0 1.65.42 6.4 6.4 0 0 0-1.5-5.94Z"/>' +
      "</svg>",
    // QQ 空间：星
    qzone:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="m12 2.6 2.95 5.98 6.6.96-4.77 4.65 1.12 6.57L12 17.65l-5.9 3.11 1.12-6.57L2.45 9.54l6.6-.96L12 2.6Z"/>' +
      "</svg>",
    // 复制链接：链环
    copy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M10 13.5a4.5 4.5 0 0 0 6.4.4l2.6-2.6a4.5 4.5 0 0 0-6.4-6.4L11.4 6"/>' +
      '<path d="M14 10.5a4.5 4.5 0 0 0-6.4-.4l-2.6 2.6a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>' +
      "</svg>",
  };

  // cls 对应 CSS 里的平台品牌色
  var BTNS = [
    { cls: "s-wx", kind: "native", icon: "wechat", label: "分享到微信" },
    { cls: "s-xhs", kind: "xhs", icon: "xhs", label: "分享到小红书" },
    { cls: "s-wb", kind: "weibo", icon: "weibo", label: "分享到微博" },
    { cls: "s-qq", kind: "qzone", icon: "qzone", label: "分享到 QQ 空间" },
    { cls: "s-cp", kind: "copy", icon: "copy", label: "复制链接" },
  ];

  window.SHARE_ICONS = ICONS;

  /** 生成分享按钮组（不含外层 .share 容器） */
  window.shareButtonsHTML = function () {
    return BTNS.map(function (b) {
      return (
        '<button type="button" class="share__btn ' + b.cls + '"' +
        ' data-share="' + b.kind + '"' +
        ' aria-label="' + b.label + '" title="' + b.label + '">' +
        ICONS[b.icon] +
        "</button>"
      );
    }).join("");
  };
})();