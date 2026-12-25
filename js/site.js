/* Dustfish portfolio — 讀 data/site.js(由 build.py 產生)來畫頁面 */
(function () {
  "use strict";

  var SITE = window.SITE;
  var HOME = { slug: "home", name: "Home", nameZh: "首頁" };
  var CONTACT_EMAIL = "dustfishillustration@gmail.com";

  /* ---------- 中英切換 ----------
     語言在 <head> 的小程式就先決定好了(data-lang)。這裡放介面文字。 */
  var LANG = document.documentElement.getAttribute("data-lang") === "zh" ? "zh" : "en";
  var UI = {
    en: { site: "Dustfish 灰塵魚 · Yi-Chen Lee 李宜蓁, Illustrator", short: "Dustfish 灰塵魚 · Yi-Chen Lee", work: "Work",
          back: "← Back", notFound: "This project could not be found. ", backHome: "Back to home",
          meta: ["Discipline", "Client", "Year", "Role"], partners: "Partners", credits: "製作資訊",
          empty: ": new work is being added.", ask: "Looking for something specific? ", write: "Write to me",
          from: "Artwork from " },
    zh: { site: "灰塵魚 Dustfish · 李宜蓁 插畫家", short: "灰塵魚 Dustfish", work: "作品",
          back: "← 返回", notFound: "找不到這個作品。", backHome: "回首頁",
          meta: ["類型", "客戶", "年份", "負責項目"], partners: "合作單位", credits: "製作資訊",
          empty: "：新作品整理中。", ask: "想找特定的作品嗎？", write: "寫信給我",
          from: "作品：" }
  };
  function t(k) { return UI[LANG][k]; }
  // 中文版有填就用中文,沒填就用英文
  function L(en, zh) {
    if (LANG !== "zh") return en;
    if (Array.isArray(zh)) return zh.length ? zh : en;
    return zh || en;
  }
  var onLang = function () {};
  function setLang(l) {
    if (l === LANG) return;
    LANG = l;
    try { localStorage.setItem("lang", l); } catch (e) {}
    document.documentElement.setAttribute("data-lang", l);
    document.documentElement.lang = l === "zh" ? "zh-Hant" : "en";
    markLang();
    onLang();
  }
  function markLang() {
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === LANG ? "true" : "false");
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-set-lang]");
    if (b) setLang(b.getAttribute("data-set-lang"));
  });
  markLang();

  /* ---------- 手機版選單 ---------- */
  var NARROW = window.matchMedia("(max-width: 899px)");
  function setMenu(open) {
    var col = document.querySelector(".column"), btn = document.querySelector(".menu-btn");
    if (!col || !btn) return;
    col.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".menu-btn")) {
      setMenu(!document.querySelector(".column").classList.contains("open"));
    }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* 手機:往下捲時頂端橫條收起來,往上捲就出現(回首頁、返回隨時拿得到) */
  var lastY = window.scrollY;
  window.addEventListener("scroll", function () {
    var col = document.querySelector(".column"), y = window.scrollY;
    if (!col || !NARROW.matches) return;
    if (Math.abs(y - lastY) < 6) return;
    var hide = y > lastY && y > 120 && !col.classList.contains("open");
    col.classList.toggle("bar-hidden", hide);
    lastY = y;
  }, { passive: true });

  /* ---------- 防右鍵存圖(只擋圖片) ---------- */
  document.addEventListener("contextmenu", function (e) {
    if (e.target.tagName === "IMG") e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    if (e.target.tagName === "IMG") e.preventDefault();
  });

  function el(tag, attrs, children) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "style") n.setAttribute("style", attrs[k]);
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  // 動圖:電腦設定「減少動態效果」的人看到靜止版
  var CALM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function pic(it) { return CALM && it.still ? it.still : it.src; }

  function px(v) { return Math.round(v * 100) / 100 + "px"; }
  function cellPx() {
    // 讀實際的格子大小(CSS clamp 算出來的值)
    var probe = el("div", { style: "position:absolute;visibility:hidden;width:var(--u)" });
    document.body.appendChild(probe);
    var u = probe.getBoundingClientRect().width;
    probe.remove();
    return u;
  }

  /* ---------- 左欄 ---------- */
  function buildColumn(current) {
    var list = document.querySelector(".nav");
    var cats = [HOME].concat(SITE.categories);
    list.innerHTML = "";
    cats.forEach(function (c, i) {
      var a = el("a", { href: c.slug === "home" ? "index.html" : "index.html?cat=" + c.slug, "data-cat": c.slug, "data-row": i, text: L(c.name, c.nameZh) });
      if (c.slug === current) a.setAttribute("aria-current", "page");
      list.appendChild(el("li", null, [a]));
    });
    // 最後一項:回到房間開門頁(about.html)
    list.appendChild(el("li", { class: "nav-about" }, [el("a", { href: "about.html", text: L("About me", "關於我") })]));
    var tail = el("span", { class: "fishtail", "aria-hidden": "true" });
    tail.innerHTML = '<svg viewBox="0 0 20 48" preserveAspectRatio="none"><path d="M0 12 H20 V36 L10 29 L0 36 Z" fill="#c8442f"/></svg>';
    list.appendChild(tail);
    moveTail(current);
  }

  function moveTail(slug) {
    var tail = document.querySelector(".fishtail");
    var link = document.querySelector('.nav a[data-cat="' + slug + '"]');
    if (!tail) return;
    if (!link) { tail.style.opacity = "0"; return; }
    tail.style.opacity = "1";
    tail.style.setProperty("--row", link.getAttribute("data-row"));
    document.querySelectorAll(".nav a").forEach(function (a) {
      if (a === link) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  /* ---------- 分類頁 ---------- */
  function itemsFor(slug) {
    var cat = SITE.categories.find(function (c) { return c.slug === slug; });
    return cat ? cat.items.map(function (it) { return Object.assign({ from: slug }, it); }) : [];
  }

  function renderPlates(slug, animate) {
    var grid = document.querySelector(".plates");
    grid.innerHTML = "";
    grid.hidden = slug === "home";   // 首頁只有開場角色和經歷
    if (grid.hidden) return;
    var items = itemsFor(slug);
    grid.classList.remove("laying");
    if (!items.length) {
      var c0 = SITE.categories.find(function (c) { return c.slug === slug; }) || { name: "Work" };
      grid.appendChild(el("div", { class: "empty" }, [
        el("p", { text: L(c0.name, c0.nameZh) + t("empty") }),
        el("p", null, [document.createTextNode(t("ask")),
          el("a", { href: "mailto:" + CONTACT_EMAIL, text: t("write") })])
      ]));
      return;
    }
    // 一欄有幾格寬(電腦 8 格;手機依畫面寬度)
    var cells = (parseFloat(getComputedStyle(grid).gridTemplateColumns) || 8 * cellPx()) / cellPx();
    items.forEach(function (it, i) {
      // 高度依比例取整數格(最少半欄高),再加 1 格放標題
      var span = Math.max(Math.round(cells / 2), Math.round(cells * it.h / it.w)) + 1;
      var href = "project.html?id=" + encodeURIComponent(it.project) + "&from=" + it.from + "#" + it.anchor;
      var a = el("a", { class: "plate", href: href, style: "--span:" + span + ";--i:" + i }, [
        el("div", { class: "plate-img" }, [el("img", { src: it.thumb, alt: L(it.title, it.titleZh) + ": " + L(it.label, it.labelZh), loading: i > 5 ? "lazy" : "eager", width: it.w, height: it.h })]),
        el("div", { class: "plate-cap" }, [
          el("div", { class: "plate-name" }, [el("b", { text: L(it.title, it.titleZh) })].concat(
            it.subtitle || it.subtitleZh ? [el("span", { class: "plate-sub", text: L(it.subtitle, it.subtitleZh) })] : []))
        ])
      ]);
      a.addEventListener("click", function (e) {
        // 一般點擊:開大圖;按 Ctrl/⌘/中鍵 仍照連結開新分頁
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openLightbox(items, i, a);
      });
      grid.appendChild(a);
    });
    if (animate) { void grid.offsetWidth; grid.classList.add("laying"); }
  }

  /* ---------- 大圖(lightbox):分類頁點縮圖先看大圖,下面再連到整個專案 ---------- */
  var LB = null;
  function openLightbox(items, index, opener) {
    if (!LB) {
      var arrow = function (d) {
        return '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      };
      LB = { box: el("div", { class: "lightbox", role: "dialog", "aria-modal": "true", hidden: "" }) };
      LB.img = el("img", { class: "lb-img", alt: "" });
      LB.title = el("b");
      LB.label = el("span", { class: "lb-label" });
      LB.link = el("a", { class: "lb-link" });
      LB.count = el("span", { class: "lb-count" });
      LB.close = el("button", { class: "lb-close", type: "button", "aria-label": "Close" });
      LB.close.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3 3 13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      LB.prev = el("button", { class: "lb-nav lb-prev", type: "button", "aria-label": "Previous" });
      LB.prev.innerHTML = arrow("M15 6H2M6.5 1.5 2 6l4.5 4.5");
      LB.next = el("button", { class: "lb-nav lb-next", type: "button", "aria-label": "Next" });
      LB.next.innerHTML = arrow("M1 6h13M9.5 1.5 14 6l-4.5 4.5");
      LB.box.appendChild(el("figure", { class: "lb-stage" }, [LB.img]));
      LB.box.appendChild(el("div", { class: "lb-cap" }, [
        el("div", { class: "lb-text" }, [LB.title, LB.label]), LB.link]));
      [LB.count, LB.close, LB.prev, LB.next].forEach(function (n) { LB.box.appendChild(n); });
      document.body.appendChild(LB.box);

      LB.close.addEventListener("click", closeLightbox);
      LB.prev.addEventListener("click", function () { showLb(LB.i - 1); });
      LB.next.addEventListener("click", function () { showLb(LB.i + 1); });
      LB.box.addEventListener("click", function (e) {
        if (e.target === LB.box || e.target.classList.contains("lb-stage")) closeLightbox();
      });
      document.addEventListener("keydown", function (e) {
        if (LB.box.hidden) return;
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") showLb(LB.i - 1);
        else if (e.key === "ArrowRight") showLb(LB.i + 1);
      });
      // 手機:左右滑動換圖
      var sx = null, sy = 0;
      LB.box.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
      LB.box.addEventListener("touchend", function (e) {
        if (sx === null) return;
        var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) showLb(LB.i + (dx < 0 ? 1 : -1));
        sx = null;
      });
    }
    LB.items = items;
    LB.opener = opener;
    showLb(index);
    LB.box.hidden = false;
    document.documentElement.classList.add("lb-open");
    LB.close.focus();
  }
  function showLb(i) {
    var n = LB.items.length;
    LB.i = (i + n) % n;
    var it = LB.items[LB.i];
    LB.img.src = it.thumb;           // 先放縮圖,大圖載好再換
    var big = new Image();
    big.onload = function () { if (LB.items[LB.i] === it) LB.img.src = it.src; };
    big.src = it.src;
    LB.img.alt = L(it.title, it.titleZh) + ": " + L(it.label, it.labelZh);
    LB.title.textContent = L(it.title, it.titleZh);
    LB.label.textContent = [L(it.label, it.labelZh), it.year].filter(Boolean).join(" · ");
    LB.link.textContent = LANG === "zh" ? "看完整專案 →" : "View full project →";
    LB.link.href = "project.html?id=" + encodeURIComponent(it.project) + "&from=" + it.from;
    LB.count.textContent = (LB.i + 1) + " / " + n;
    LB.prev.hidden = LB.next.hidden = n < 2;
  }
  function closeLightbox() {
    LB.box.hidden = true;
    LB.img.removeAttribute("src");
    document.documentElement.classList.remove("lb-open");
    if (LB.opener) LB.opener.focus({ preventScroll: true });
  }

  /* ---------- 首頁開場:去背角色(專案資料夾裡的 hero 圖) ----------
     第 1 張:右邊最大。第 2 張:左下。第 3 張:左邊中間(空間夠才放)。
     第 4 張之後:往下排,兩張一排,最後單獨一張時放大。 */
  function renderStage() {
    var stage = document.querySelector(".stage");
    if (!stage) return;
    stage.querySelectorAll(".hero").forEach(function (n) { n.remove(); });
    var more = document.querySelector(".more");
    more.innerHTML = "";
    var list = SITE.heroes || [];
    stage.classList.toggle("bare", !list.length);
    var FLOOR = 15.2;   // 左下角色站的位置(第幾格)
    var freeBottom = FLOOR;

    function fit(it, maxW, maxH) {
      var r = it.w / it.h, w = Math.min(maxW, maxH * r);
      return { w: w, h: w / r };
    }
    function u(n) { return "calc(var(--u) * " + Math.round(n * 1000) / 1000 + ")"; }
    function heroLink(it, cls, style, loading) {
      // 標題後面的小箭頭:提示可以點
      var title = el("b", { text: L(it.title, it.titleZh) + "\u00a0" });
      title.insertAdjacentHTML("beforeend", '<svg class="go" viewBox="0 0 16 12" aria-hidden="true"><path d="M1 6h13M9.5 1.5 14 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>');
      if (it.w / it.h > 1.8) cls += " wide";   // 橫長的角色:手機上佔滿一排
      return el("a", {
        class: cls,
        href: "project.html?id=" + encodeURIComponent(it.project) + "&from=home",
        style: style
      }, [
        el("img", { class: "hero-img", src: pic(it), alt: t("from") + L(it.title, it.titleZh), width: it.w, height: it.h, loading: loading }),
        el("span", { class: "hero-cap" }, [title, el("span", { text: [L(it.subtitle, it.subtitleZh) || L(it.type, it.typeZh), it.year].filter(Boolean).join(LANG === "zh" ? "，" : ", ") })])
      ]);
    }
    function place(it, x, y, size) {
      stage.appendChild(heroLink(it, it === list[0] ? "hero main-hero" : "hero",
        "left:" + u(x) + ";top:" + u(y) + ";width:" + u(size.w), "eager"));
    }

    if (list[0]) {
      var a = fit(list[0], 11.5, 11.8);
      place(list[0], 19 - a.w, 1.5 + (11.8 - a.h) / 2, a);
    }
    if (list[1]) {
      // 橫長的圖(例如一排角色)可以放寬一點
      var wide = list[1].w / list[1].h > 2.5;
      var b = fit(list[1], wide ? 10.5 : 6.5, 6.5);
      place(list[1], 0, FLOOR - b.h, b);
      freeBottom = FLOOR - b.h;
    }
    var rest = list.slice(3);
    if (list[2]) {
      var role = stage.querySelector(".stage-role");   // 亮點數字搬到 about.html 了,改從職稱下面算
      var top = (role.offsetTop + role.offsetHeight) / cellPx() + 0.6;
      var room = freeBottom - top - 1.4;   // 扣掉圖說
      if (room >= 2.5) {
        var c = fit(list[2], 6, room);
        place(list[2], 0, top + room - c.h, c);
      } else {
        rest.unshift(list[2]);
      }
    }

    rest.forEach(function (it, i) {
      var alone = i === rest.length - 1 && i % 2 === 0;
      var s = alone ? fit(it, 12, 9) : fit(it, 8, 8);
      more.appendChild(heroLink(it, alone ? "hero alone" : "hero", "width:" + u(s.w), "lazy"));
    });
  }

  function initIndex() {
    var params = new URLSearchParams(location.search);
    var slug = params.get("cat") || "home";
    if (slug !== "home" && !SITE.categories.some(function (c) { return c.slug === slug; })) slug = "home";
    buildColumn(slug);
    renderPlates(slug, false);
    setTitle(slug);
    function current() {
      var s = new URLSearchParams(location.search).get("cat") || "home";
      return SITE.categories.some(function (c) { return c.slug === s; }) ? s : "home";
    }
    onLang = function () { var s = current(); buildColumn(s); renderPlates(s, false); setTitle(s); };
    var stageTimer, lastW = window.innerWidth;
    window.addEventListener("resize", function () {
      clearTimeout(stageTimer);
      stageTimer = setTimeout(function () {
        if (!document.querySelector(".stage").hidden) renderStage();
        if (window.innerWidth !== lastW) { lastW = window.innerWidth; renderPlates(current(), false); }
      }, 200);
    });

    document.querySelector(".nav").addEventListener("click", function (e) {
      var a = e.target.closest("a[data-cat]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var s = a.getAttribute("data-cat");
      setMenu(false);
      if (LB && !LB.box.hidden) closeLightbox();
      if (NARROW.matches) window.scrollTo(0, 0);
      history.pushState({ cat: s }, "", a.getAttribute("href"));
      moveTail(s);
      renderPlates(s, true);
      setTitle(s);
    });
    window.addEventListener("popstate", function () {
      if (LB && !LB.box.hidden) closeLightbox();
      var s = new URLSearchParams(location.search).get("cat") || "home";
      moveTail(s);
      renderPlates(s, true);
      setTitle(s);
    });
  }

  function setTitle(slug) {
    var cat = SITE.categories.find(function (c) { return c.slug === slug; });
    document.title = (cat ? L(cat.name, cat.nameZh) + " — " : "") + t("site");
    var h = document.querySelector(".page-heading");
    if (h) h.textContent = cat ? L(cat.name, cat.nameZh) : t("work");
    var isHome = !cat;
    if (h) h.hidden = isHome;   // 首頁的大標題是名字
    document.querySelectorAll(".stage, .more").forEach(function (n) { n.hidden = !isHome; });
    if (isHome) renderStage();   // 顯示之後才量得到文字高度
  }

  /* ---------- 專案頁 ---------- */
  function figure(it, w, h) {
    var fig = el("figure", { class: "figure", style: "width:" + px(w) }, [
      el("div", { class: "frame", style: "height:" + px(h) }, [
        el("img", { src: pic(it), alt: L(it.caption, it.captionZh) || "", loading: "lazy", width: it.w, height: it.h })
      ])
    ]);
    var cap = L(it.caption, it.captionZh);
    if (cap) fig.appendChild(el("figcaption", { text: cap }));
    return fig;
  }

  // 圖和圖之間的距離:半格
  function gapOf(u) { return u / 2; }

  function layoutRow(items, W, u) {
    // 同一列:高度一樣、寬度依原圖比例,總寬剛好是 W,圖片不裁切
    var g = gapOf(u);
    var gaps = (items.length - 1) * g;
    var ratioSum = items.reduce(function (s, it) { return s + it.w / it.h; }, 0);
    var total = W - gaps;
    var hs = total / ratioSum;
    // 太高的直圖不要超過一個畫面:高度上限,寬度跟著縮
    var maxH = Math.max(u * 6, window.innerHeight - u * 3);
    if (hs > maxH) { hs = maxH; total = hs * ratioSum; }
    var row = el("div", { class: "row", style: "gap:" + px(g) });
    items.forEach(function (it) {
      row.appendChild(figure(it, hs * it.w / it.h, hs));
    });
    return row;
  }

  function layoutColumns(row, W, u) {
    // 左右兩欄:讓兩欄總高度一樣,圖片不裁切
    var g = gapOf(u);
    var sL = row.left.reduce(function (s, it) { return s + it.h / it.w; }, 0);
    var sR = row.right.reduce(function (s, it) { return s + it.h / it.w; }, 0);
    var gL = (row.left.length - 1) * g, gR = (row.right.length - 1) * g;
    var avail = W - g;
    // 解 wL*sL + gL = wR*sR + gR,且 wL + wR = avail
    var wL = (avail * sR + gR - gL) / (sL + sR);
    var wR = avail - wL;
    var wrap = el("div", { class: "cols", style: "gap:" + px(g) });
    [[row.left, wL], [row.right, wR]].forEach(function (pair) {
      var stack = el("div", { class: "stack", style: "width:" + px(pair[1]) + ";gap:" + px(g) });
      pair[0].forEach(function (it) { stack.appendChild(figure(it, pair[1], pair[1] * it.h / it.w)); });
      wrap.appendChild(stack);
    });
    return wrap;
  }

  function initProject() {
    var params = new URLSearchParams(location.search);
    var p = SITE.projects.find(function (x) { return x.id === params.get("id"); });
    var from = params.get("from") || "home";
    var root = document.querySelector(".project");
    var target = decodeURIComponent(location.hash.slice(1));
    var sectionsBox;

    function render(first) {
      buildColumn(from);
      root.innerHTML = "";
      if (!p) {
        root.appendChild(el("p", { text: t("notFound") }));
        root.appendChild(el("a", { class: "back", href: "index.html", text: t("backHome") }));
        return;
      }
      document.title = L(p.title, p.titleZh) + " — " + t("short");

      var back = el("a", { class: "back", href: (from === "home" || from === "all") ? "index.html" : "index.html?cat=" + from, text: t("back") });
      // 中文版:中文名稱當大標題,英文名稱放下面;英文版相反
      var title = el("h1", { class: "project-title" });
      if (LANG === "zh" && p.titleZh) {
        title.appendChild(document.createTextNode(p.titleZh));
        title.appendChild(el("span", { lang: "en", text: p.title }));
      } else {
        title.appendChild(document.createTextNode(p.title));
        if (p.titleZh) title.appendChild(el("span", { lang: "zh-Hant", text: p.titleZh }));
      }
      // 副標緊接在大標題下面
      var sub = L(p.subtitle, p.subtitleZh);
      if (sub) title.insertBefore(el("span", { class: "project-sub", text: sub }), title.childNodes[1] || null);
      var meta = el("dl", { class: "project-meta" });
      var names = t("meta");
      [L(p.types, p.typesZh), L(p.client, p.clientZh), p.year, L(p.role, p.roleZh)].forEach(function (v, i) {
        var lines = [].concat(v || []);   // 類型可能有好幾項,一項一行
        if (!lines.length) return;
        meta.appendChild(el("div", null, [el("dt", { text: names[i] })].concat(lines.map(function (x) { return el("dd", { text: x }); }))));
      });
      var summary = el("div", { class: "project-summary" });
      L(p.summary, p.summaryZh).forEach(function (x) { summary.appendChild(el("p", { text: x })); });
      root.appendChild(back);
      // 手機頂端橫條也放一個返回箭頭
      var bar = document.querySelector(".bar"), old = bar && bar.querySelector(".bar-back");
      if (old) old.remove();
      if (bar) {
        var bb = el("a", { class: "bar-back", href: back.getAttribute("href"), "aria-label": t("back").replace("← ", "") });
        bb.innerHTML = '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M15 6H2M6.5 1.5 2 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        bar.insertBefore(bb, bar.firstChild);
      }
      root.appendChild(el("header", { class: "project-head" }, [title, meta, summary]));

      sectionsBox = el("div");
      root.appendChild(sectionsBox);
      renderSections();

      // 最下面:英文合作單位、中文製作資訊(英文版兩種都有就並排;中文版有製作資訊就只放它)
      var lists = LANG === "zh" && p.creditsZh.length
        ? [creditList(t("credits"), p.creditsZh, true)]
        : [creditList(t("partners"), p.partners), creditList(t("credits"), p.creditsZh, true)];
      lists = lists.filter(Boolean);
      if (lists.length) root.appendChild(el("footer", { class: "credits" }, lists));

      if (first && target) {
        var tg = document.getElementById(target);
        if (tg) requestAnimationFrame(function () { tg.scrollIntoView({ block: "start" }); });
      }
    }

    function renderSections() {
      if (!sectionsBox) return;
      var u = cellPx();
      var W = root.getBoundingClientRect().width;
      var narrow = NARROW.matches;
      sectionsBox.innerHTML = "";
      p.sections.forEach(function (s) {
        var sec = el("section", { class: "section" + (s.anchor === target ? " is-target" : ""), id: s.anchor }, [
          el("h2", { class: "section-title", text: L(s.name, s.nameZh) })
        ]);
        s.rows.forEach(function (r) {
          if (!narrow) {
            sec.appendChild(r.type === "row" ? layoutRow(r.items, W, u) : layoutColumns(r, W, u));
            return;
          }
          // 手機:一張一排;一列有 3 張以上的小圖改成兩張一排
          var items = r.type === "row" ? r.items : r.left.concat(r.right);
          var per = items.length >= 3 ? 2 : 1;
          for (var i = 0; i < items.length; i += per) sec.appendChild(layoutRow(items.slice(i, i + per), W, u));
        });
        sectionsBox.appendChild(sec);
      });
    }

    // 「Published by: 名稱」或「主辦單位｜名稱」:前面是角色(淡色),後面是名稱
    function creditList(heading, lines, zh) {
      if (!lines || !lines.length) return null;
      var dl = el("dl", zh ? { class: "credit-list", lang: "zh-Hant" } : { class: "credit-list" }, [el("dt", { text: heading })]);
      lines.forEach(function (x) {
        var m = x.match(/^([^|｜]{1,40})[|｜]\s*(.+)$/) || x.match(/^([^:：]{1,30})[:：]\s*(.+)$/);
        dl.appendChild(m
          ? el("dd", null, [el("span", { class: "credit-role", text: m[1].trim() }), el("span", { text: m[2].trim() })])
          : el("dd", { text: x }));
      });
      return dl;
    }

    render(true);
    onLang = function () { render(false); };

    var resizeTimer, lastW = window.innerWidth;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (window.innerWidth !== lastW) { lastW = window.innerWidth; renderSections(); }
      }, 200);
    });
  }

  if (!SITE) {
    document.body.insertAdjacentHTML("beforeend", "<p style='margin:48px'>Site data is missing. Run <code>python build.py</code>.</p>");
    return;
  }
  if (document.querySelector(".plates")) initIndex();
  if (document.querySelector(".project")) initProject();
})();
