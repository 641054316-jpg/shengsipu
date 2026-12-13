/**
 * 盛世普 · 文章分享（零依赖）
 * SPA 与静态文章页共用的分享逻辑：元素上放 data-share 类型按钮 +
 * data-share-root 容器（data-share-url / -title / -desc），自动绑定点击。
 * 微信走系统分享面板或「右上角转发」提示；小红书走「复制文案」；
 * 微博 / QQ空间 / QQ 走官方分享端点；另有复制链接。
 * 在微信内置浏览器中，第三方网页无法唤起微信分享，标准做法即右上角菜单转发。
 */
(function () {
  "use strict";

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-show"); }, 1800);
  }

  function legacyCopy(text, done) {
    var ta = document.createElement("textarea");
    var ok = false;
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.width = "1px";
    ta.style.height = "1px";
    ta.style.fontSize = "16px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { ta.setSelectionRange(0, ta.value.length); } catch (e) { /* 部分旧内核对只读框会抛 */ }
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    document.body.removeChild(ta);
    if (ok) done();
    else toast("复制失败，请长按文字手动复制");
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text, done); });
    } else {
      legacyCopy(text, done);
    }
  }

  function isWeChat() {
    return navigator.userAgent.indexOf("MicroMessenger") !== -1;
  }

  function fullText(root) {
    return root.dataset.shareTitle + "\n" + root.dataset.shareDesc + "\n" + root.dataset.shareUrl;
  }

  function openShare(u) {
    window.open(u, "_blank", "noopener,width=640,height=560");
  }

  function copyToken(btn) {
    var box = btn.closest(".token");
    var textEl = box ? box.querySelector(".token__text") : null;
    var text = textEl ? String(textEl.textContent || "").replace(/^\s+|\s+$/g, "") : "";
    if (!text) { toast("没有可复制的口令"); return; }
    copyText(text, function () { toast("口令已复制"); });
  }

  function handleClick(e) {
    var tokenBtn = e.target.closest("[data-copy-token]");
    if (tokenBtn) {
      e.preventDefault();
      copyToken(tokenBtn);
      return;
    }
    var btn = e.target.closest("[data-share]");
    if (!btn) return;
    e.preventDefault();
    var root = btn.closest("[data-share-root]");
    var kind = btn.dataset.share;
    var url = root ? root.dataset.shareUrl : location.href;
    var title = root ? root.dataset.shareTitle : document.title;
    var desc = root ? root.dataset.shareDesc : "";

    if (kind === "native") {
      if (isWeChat()) {
        toast("点右上角「···」选择「发送给朋友」");
        return;
      }
      if (navigator.share) {
        navigator.share({ title: title, text: title + "\n" + desc, url: url }).catch(function () {});
      } else {
        copyText(fullText(root), function () { toast("已复制标题和链接，粘贴给朋友即可"); });
      }
      return;
    }
    if (kind === "weibo") {
      openShare("https://service.weibo.com/share/share.php?url=" + encodeURIComponent(url) +
        "&title=" + encodeURIComponent(title + " " + desc));
      return;
    }
    if (kind === "qzone") {
      openShare("https://sns.qzone.qq.com/cgi-bin/qzshare/cgi_qzshare_onekey?url=" + encodeURIComponent(url) +
        "&title=" + encodeURIComponent(title) + "&summary=" + encodeURIComponent(desc));
      return;
    }
    if (kind === "qq") {
      openShare("https://connect.qq.com/widget/shareqq/index.html?url=" + encodeURIComponent(url) +
        "&title=" + encodeURIComponent(title) + "&summary=" + encodeURIComponent(desc));
      return;
    }
    if (kind === "xhs") {
      copyText(fullText(root), function () { toast("文案已复制，打开小红书粘贴发布"); });
      return;
    }
    if (kind === "copy") {
      copyText(url, function () { toast("链接已复制"); });
      return;
    }
  }

  document.body.addEventListener("click", handleClick);
})();