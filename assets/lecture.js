document.addEventListener("DOMContentLoaded", function () {
  var catalog = Array.isArray(window.COURSE_HUB_CATALOG)
    ? window.COURSE_HUB_CATALOG.slice().sort(function (a, b) {
        return (a.title || "").localeCompare(b.title || "", "zh-CN", { numeric: true });
      })
    : [];

  var lastReadKey = "course-note-hub-last-read";
  function readLastVisit() {
    try {
      var raw = localStorage.getItem(lastReadKey);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function saveLastVisit(noteId, hash) {
    try {
      localStorage.setItem(lastReadKey, JSON.stringify({ id: noteId, hash: hash || "" }));
    } catch (e) {}
  }

  /* 1. Homepage course catalog, search, filter & chapter quick-jump */
  var hubCourseList = document.getElementById("hubCourseList");
  var hubFilterBar = document.getElementById("hubFilterBar");
  var hubSearchInput = document.getElementById("hubSearchInput");
  var hubEmpty = document.getElementById("hubEmpty");
  var hubResetBtn = document.getElementById("hubResetBtn");
  if (hubCourseList && catalog.length) {
    var categoryOrder = ["数学", "物理", "电子", "计算机"];
    var categories = [];
    catalog.forEach(function (item) {
      var cat = item.category || item.course;
      if (cat && categories.indexOf(cat) === -1) categories.push(cat);
    });
    categories.sort(function (a, b) {
      var ia = categoryOrder.indexOf(a);
      var ib = categoryOrder.indexOf(b);
      if (ia === -1 && ib === -1) return 0;
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    var activeCategory = "ALL";
    var query = "";
    var lastVisit = readLastVisit();

    function matchesQuery(item, q) {
      if (!q) return true;
      var hay = [item.title, item.shortTitle, item.category, item.course, item.summary]
        .concat((item.sections || []).map(function (s) { return s.label; }))
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) !== -1;
    }

    function renderHubList() {
      var q = query.trim().toLowerCase();
      var filtered = catalog.filter(function (item) {
        var cat = item.category || item.course;
        var okCat = activeCategory === "ALL" || cat === activeCategory;
        return okCat && matchesQuery(item, q);
      });
      hubCourseList.innerHTML = "";
      if (hubEmpty) hubEmpty.hidden = filtered.length > 0;

      filtered.forEach(function (item, idx) {
        var li = document.createElement("li");
        li.className = "course-entry";

        var a = document.createElement("a");
        a.className = "course-item";
        var isLast = lastVisit && lastVisit.id === item.id;
        a.href = isLast && lastVisit.hash ? item.path + lastVisit.hash : item.path;

        var num = document.createElement("span");
        num.className = "course-index";
        num.setAttribute("aria-hidden", "true");
        num.textContent = (idx + 1 < 10 ? "0" : "") + (idx + 1);

        var row = document.createElement("div");
        row.className = "course-item-row";
        var title = document.createElement("span");
        title.className = "course-item-title";
        title.textContent = item.title;
        if (isLast) {
          var badge = document.createElement("span");
          badge.className = "course-resume-badge";
          badge.textContent = "上次阅读";
          title.appendChild(badge);
        }

        var right = document.createElement("span");
        right.className = "course-item-right";
        var date = document.createElement("span");
        date.className = "course-item-date";
        date.textContent = item.date || "";
        var arrow = document.createElement("span");
        arrow.className = "course-item-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        right.appendChild(date);
        right.appendChild(arrow);

        row.appendChild(title);
        row.appendChild(right);

        a.appendChild(num);
        a.appendChild(row);
        li.appendChild(a);
        hubCourseList.appendChild(li);
      });
    }

    function syncFilterButtons(activeBtn) {
      if (!hubFilterBar) return;
      Array.prototype.slice.call(hubFilterBar.querySelectorAll(".hub-filter-btn")).forEach(function (b) {
        b.classList.toggle("is-active", b === activeBtn);
      });
    }

    if (hubFilterBar) {
      if (categories.length > 1) {
        hubFilterBar.hidden = false;
        hubFilterBar.innerHTML = "";
        var allBtn = document.createElement("button");
        allBtn.type = "button";
        allBtn.className = "hub-filter-btn is-active";
        allBtn.textContent = "全部";
        allBtn.addEventListener("click", function () {
          activeCategory = "ALL";
          syncFilterButtons(allBtn);
          renderHubList();
        });
        hubFilterBar.appendChild(allBtn);

        categories.forEach(function (catName) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hub-filter-btn";
          btn.textContent = catName;
          btn.addEventListener("click", function () {
            activeCategory = catName;
            syncFilterButtons(btn);
            renderHubList();
          });
          hubFilterBar.appendChild(btn);
        });
      } else {
        hubFilterBar.hidden = true;
      }
    }

    if (hubSearchInput) {
      hubSearchInput.addEventListener("input", function () {
        query = hubSearchInput.value;
        renderHubList();
      });
      hubSearchInput.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          hubSearchInput.value = "";
          query = "";
          renderHubList();
          hubSearchInput.blur();
        }
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
          var tag = document.activeElement && document.activeElement.tagName;
          if (tag !== "INPUT" && tag !== "TEXTAREA") {
            e.preventDefault();
            hubSearchInput.focus();
          }
        }
      });
    }

    if (hubResetBtn) {
      hubResetBtn.addEventListener("click", function () {
        activeCategory = "ALL";
        query = "";
        if (hubSearchInput) hubSearchInput.value = "";
        if (hubFilterBar) syncFilterButtons(hubFilterBar.querySelector(".hub-filter-btn"));
        renderHubList();
      });
    }

    renderHubList();
  }

  /* Record last read note & section hash for quick resume */
  var activeNoteId = document.body.getAttribute("data-note-id");
  if (activeNoteId) {
    saveLastVisit(activeNoteId, window.location.hash);
    window.addEventListener("hashchange", function () {
      saveLastVisit(activeNoteId, window.location.hash);
    });
  }

  /* 2. In-note sidebar course switcher */
  var tocCourseList = document.getElementById("tocCourseList");
  if (tocCourseList && catalog.length) {
    var currentNoteId = document.body.getAttribute("data-note-id") || "";
    var rootPrefix = document.body.getAttribute("data-root-prefix") || "../";
    tocCourseList.innerHTML = "";
    catalog.forEach(function (item) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = rootPrefix + item.path;
      if (item.id === currentNoteId) {
        a.setAttribute("aria-current", "page");
      }
      var titleNode = document.createTextNode(item.shortTitle || item.title);
      a.appendChild(titleNode);
      var metaLabel = item.category || item.course;
      if (metaLabel) {
        var sub = document.createElement("span");
        sub.className = "toc-course-meta";
        sub.textContent = metaLabel + (item.date ? " · " + item.date : "");
        a.appendChild(sub);
      }
      li.appendChild(a);
      tocCourseList.appendChild(li);
    });
  }

  /* 3. KaTeX auto-render */
  if (window.renderMathInElement) {
    renderMathInElement(document.body, {
      delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
      throwOnError: false
    });
  }

  /* 4. Note page TOC, scrollspy, collapsible sidebar & sidenotes */
  var tocList = document.getElementById("tocList");
  var tocRail = document.getElementById("tocRail");
  var tocToggle = document.getElementById("tocToggle");
  var tocBackdrop = document.getElementById("tocBackdrop");
  var tocCollapseBtn = document.getElementById("tocCollapseBtn");
  var tocHoverZone = document.getElementById("tocHoverZone");
  var tocEdgeTab = document.getElementById("tocEdgeTab");
  var tocTopLink = document.getElementById("tocTopLink");
  var noteBottomTop = document.getElementById("noteBottomTop");

  function scrollToPageTop(e) {
    if (e) e.preventDefault();
    if (typeof clearClickLocks === "function") clearClickLocks();
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  }
  if (noteBottomTop) noteBottomTop.addEventListener("click", scrollToPageTop);

  if (!tocList || !tocRail) return;

  var headings = Array.prototype.slice.call(document.querySelectorAll(".lecture-main h1:not(.cover-title):not(.note-header-title), .lecture-main h2"));
  headings.forEach(function (h, idx) {
    if (!h.id) h.id = "sec-auto-" + idx;
    if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
    var li = document.createElement("li");
    li.className = h.tagName === "H2" ? "toc-h2" : "toc-h1";
    var a = document.createElement("a");
    a.href = "#" + h.id;
    var clone = h.cloneNode(true);
    Array.prototype.slice.call(clone.querySelectorAll(".anno, .ts, .tag")).forEach(function (el) { el.remove(); });
    var secNum = clone.querySelector(".sec-num");
    var labelText = clone.textContent.replace(/\[\d{2}:\d{2}\]/g, "").trim();
    if (secNum) {
      var numText = secNum.textContent.trim();
      var restText = labelText.slice(numText.length).trim();
      labelText = numText + " " + restText;
    }
    a.textContent = labelText;
    li.appendChild(a);
    tocList.appendChild(li);
  });

  var tocLinks = Array.prototype.slice.call(tocList.querySelectorAll("a"));
  var headingTops = [];
  var cachedScrollOffset = 28;
  var cachedMaxScroll = 0;
  var currentActiveIndex = -1;
  var lastTopVisible = null;
  var pendingClickIndex = -1;
  var pendingClickTimer = 0;
  var settledBottomIndex = -1;
  var settledBottomScrollY = 0;
  var headingRefreshRaf = 0;

  function readScrollOffset() {
    var raw = window.getComputedStyle
      ? parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue("--scroll-offset"))
      : NaN;
    if (!isNaN(raw) && raw > 0) return raw;
    return window.innerWidth < 1220 ? 68 : 28;
  }

  function clearClickLocks() {
    if (pendingClickTimer) {
      clearTimeout(pendingClickTimer);
      pendingClickTimer = 0;
    }
    pendingClickIndex = -1;
    settledBottomIndex = -1;
  }

  function setActiveIndex(idx, allowRailScroll) {
    if (idx === currentActiveIndex) return;
    if (currentActiveIndex >= 0 && tocLinks[currentActiveIndex]) {
      tocLinks[currentActiveIndex].classList.remove("is-active");
      tocLinks[currentActiveIndex].removeAttribute("aria-current");
    }
    currentActiveIndex = idx;
    var activeLink = idx >= 0 ? tocLinks[idx] : null;
    if (activeLink) {
      activeLink.classList.add("is-active");
      activeLink.setAttribute("aria-current", "location");
    }
    if (allowRailScroll !== false && activeLink && tocRail && tocRail.scrollHeight > tocRail.clientHeight) {
      var railRect = tocRail.getBoundingClientRect();
      var linkRect = activeLink.getBoundingClientRect();
      var pad = 36;
      if (linkRect.top < railRect.top + pad) {
        tocRail.scrollTop += linkRect.top - railRect.top - pad;
      } else if (linkRect.bottom > railRect.bottom - pad) {
        tocRail.scrollTop += linkRect.bottom - railRect.bottom + pad;
      }
    }
  }

  function findActiveHeadingIndex(scrollY) {
    if (!headingTops.length) return -1;
    if (cachedMaxScroll > 4 && scrollY >= cachedMaxScroll - 4) {
      return headingTops.length - 1;
    }
    var activationY = scrollY + cachedScrollOffset + 20;
    var lo = 0;
    var hi = headingTops.length - 1;
    var ans = 0;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (headingTops[mid] <= activationY) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }

  function updateScrollspy(allowRailScroll) {
    if (!headingTops.length) return;
    var sy = window.scrollY || window.pageYOffset || 0;
    if (pendingClickIndex >= 0) {
      setActiveIndex(pendingClickIndex, false);
      return;
    }
    if (settledBottomIndex >= 0) {
      if (Math.abs(sy - settledBottomScrollY) <= 6) return;
      settledBottomIndex = -1;
    }
    var idx = findActiveHeadingIndex(sy);
    setActiveIndex(idx, allowRailScroll);
  }

  function settlePendingClick() {
    if (pendingClickIndex < 0) return;
    var targetIdx = pendingClickIndex;
    if (pendingClickTimer) {
      clearTimeout(pendingClickTimer);
      pendingClickTimer = 0;
    }
    pendingClickIndex = -1;
    var sy = window.scrollY || window.pageYOffset || 0;
    if (cachedMaxScroll > 4 && sy >= cachedMaxScroll - 4 && targetIdx < headingTops.length - 1) {
      settledBottomIndex = targetIdx;
      settledBottomScrollY = sy;
      setActiveIndex(targetIdx, false);
    } else {
      updateScrollspy(false);
    }
  }

  function refreshHeadingTops() {
    if (!headings.length) return;
    var sy = window.scrollY || window.pageYOffset || 0;
    cachedScrollOffset = readScrollOffset();
    cachedMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    var nextTops = new Array(headings.length);
    for (var i = 0; i < headings.length; i++) {
      nextTops[i] = headings[i].getBoundingClientRect().top + sy;
    }
    headingTops = nextTops;
    updateScrollspy(false);
  }

  function scheduleHeadingRefresh() {
    if (headingRefreshRaf) return;
    headingRefreshRaf = requestAnimationFrame(function () {
      headingRefreshRaf = 0;
      refreshHeadingTops();
    });
  }

  var desktopQuery = window.matchMedia("(min-width: 1220px)");
  var storageKey = "lecture-note-toc-collapsed";
  var peekOpenTimer = null;
  var peekCloseTimer = null;
  var scrollTicking = false;

  function syncTopLink(scrollY) {
    if (!tocTopLink) return;
    var visible = scrollY > 360;
    if (visible !== lastTopVisible) {
      lastTopVisible = visible;
      tocTopLink.classList.toggle("is-visible", visible);
    }
  }

  function onPageScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      scrollTicking = false;
      var sy = window.scrollY || window.pageYOffset || 0;
      updateScrollspy(true);
      syncTopLink(sy);
    });
  }

  function releaseLocksOnUserScroll() {
    if (pendingClickIndex >= 0 || settledBottomIndex >= 0) {
      clearClickLocks();
      onPageScroll();
    }
  }

  window.addEventListener("scroll", onPageScroll, { passive: true });
  window.addEventListener("wheel", releaseLocksOnUserScroll, { passive: true });
  window.addEventListener("touchstart", releaseLocksOnUserScroll, { passive: true });
  document.addEventListener("scrollend", function () {
    if (pendingClickIndex >= 0) {
      settlePendingClick();
    }
    var curMaxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (Math.abs(curMaxScroll - cachedMaxScroll) > 2) {
      refreshHeadingTops();
    }
  });
  window.addEventListener("hashchange", function () {
    if (pendingClickIndex < 0) {
      requestAnimationFrame(function () { updateScrollspy(true); });
    }
  });
  syncTopLink(window.scrollY || window.pageYOffset || 0);

  function readCollapsedPref() {
    try { return localStorage.getItem(storageKey) === "1"; } catch (e) { return false; }
  }
  function writeCollapsedPref(collapsed) {
    try { localStorage.setItem(storageKey, collapsed ? "1" : "0"); } catch (e) {}
  }

  function syncCollapseButton() {
    if (!tocCollapseBtn) return;
    var collapsed = document.body.classList.contains("toc-collapsed");
    var labelEl = tocCollapseBtn.querySelector(".toc-collapse-label");
    if (desktopQuery.matches) {
      tocCollapseBtn.setAttribute("aria-label", collapsed ? "固定目录" : "收起目录");
      tocCollapseBtn.setAttribute("title", collapsed ? "固定在左侧槽位" : "收起目录");
      tocCollapseBtn.setAttribute("aria-expanded", String(!collapsed));
      if (labelEl) labelEl.textContent = collapsed ? "固定" : "收起";
    } else {
      tocCollapseBtn.setAttribute("aria-label", "关闭目录");
      tocCollapseBtn.setAttribute("title", "关闭目录");
      tocCollapseBtn.setAttribute("aria-expanded", String(tocRail.classList.contains("is-open")));
      if (labelEl) labelEl.textContent = "关闭";
    }
  }

  function setDesktopCollapsed(collapsed, persist) {
    clearTimeout(peekOpenTimer);
    clearTimeout(peekCloseTimer);
    document.body.classList.toggle("toc-collapsed", collapsed);
    document.body.classList.remove("toc-peeking");
    if (collapsed && tocRail && tocRail.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    if (persist) writeCollapsedPref(collapsed);
    syncCollapseButton();
  }

  function showPeek(delay) {
    if (!desktopQuery.matches || !document.body.classList.contains("toc-collapsed")) return;
    clearTimeout(peekCloseTimer);
    clearTimeout(peekOpenTimer);
    if (delay && delay > 0) {
      peekOpenTimer = setTimeout(function () {
        document.body.classList.add("toc-peeking");
      }, delay);
    } else {
      document.body.classList.add("toc-peeking");
    }
  }

  function scheduleHidePeek() {
    clearTimeout(peekOpenTimer);
    clearTimeout(peekCloseTimer);
    peekCloseTimer = setTimeout(function () {
      if (tocRail && tocRail.querySelector(":focus-visible")) return;
      document.body.classList.remove("toc-peeking");
    }, 220);
  }

  function setMobileTocOpen(open) {
    tocRail.classList.toggle("is-open", open);
    tocBackdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("toc-mobile-open", open && !desktopQuery.matches);
    if (tocToggle) tocToggle.setAttribute("aria-expanded", String(open));
    syncCollapseButton();
  }
  function closeToc() { setMobileTocOpen(false); }

  if (readCollapsedPref()) setDesktopCollapsed(true, false);
  else syncCollapseButton();

  if (tocCollapseBtn) {
    tocCollapseBtn.addEventListener("click", function () {
      if (desktopQuery.matches) {
        setDesktopCollapsed(!document.body.classList.contains("toc-collapsed"), true);
      } else {
        closeToc();
        if (tocToggle) tocToggle.focus();
      }
    });
  }
  if (tocHoverZone) {
    tocHoverZone.addEventListener("mouseenter", function () { showPeek(0); });
    tocHoverZone.addEventListener("mouseleave", scheduleHidePeek);
  }
  if (tocEdgeTab) {
    tocEdgeTab.addEventListener("click", function () {
      showPeek(0);
      if (tocCollapseBtn) tocCollapseBtn.focus();
    });
  }
  if (tocRail) {
    tocRail.addEventListener("mouseenter", function () { showPeek(0); });
    tocRail.addEventListener("mouseleave", scheduleHidePeek);
    tocRail.addEventListener("focusin", function () {
      if (tocRail.querySelector(":focus-visible")) showPeek(0);
    });
    tocRail.addEventListener("focusout", function () {
      requestAnimationFrame(scheduleHidePeek);
    });
  }
  if (tocToggle) {
    tocToggle.addEventListener("click", function () {
      setMobileTocOpen(!tocRail.classList.contains("is-open"));
    });
  }
  if (tocBackdrop) tocBackdrop.addEventListener("click", closeToc);
  tocLinks.forEach(function (a, idx) {
    a.addEventListener("click", function () {
      clearClickLocks();
      pendingClickIndex = idx;
      setActiveIndex(idx, false);
      pendingClickTimer = setTimeout(settlePendingClick, 900);
      if (!desktopQuery.matches) closeToc();
    });
  });
  if (tocTopLink) {
    tocTopLink.addEventListener("click", function (e) {
      clearClickLocks();
      scrollToPageTop(e);
      if (!desktopQuery.matches) closeToc();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "PageUp" || e.key === "PageDown" || e.key === "Home" || e.key === "End" || e.key === " ") {
      releaseLocksOnUserScroll();
    }
    if (e.key === "Escape") {
      if (document.body.classList.contains("toc-peeking")) {
        document.body.classList.remove("toc-peeking");
        if (tocEdgeTab) tocEdgeTab.focus();
      } else if (tocRail.classList.contains("is-open")) {
        closeToc();
        if (tocToggle) tocToggle.focus();
      }
    }
  });
  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", function () {
      if (desktopQuery.matches) document.body.classList.remove("toc-mobile-open");
      syncCollapseButton();
      scheduleAllLayout(true);
    });
  }

  /* 5. Code block copy button (progressive enhancement) */
  if (navigator.clipboard && navigator.clipboard.writeText) {
    Array.prototype.slice.call(document.querySelectorAll(".lecture-main pre")).forEach(function (pre) {
      if (pre.parentElement && pre.parentElement.classList.contains("code-block-wrap")) return;
      var wrap = document.createElement("div");
      wrap.className = "code-block-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "code-copy-btn";
      btn.textContent = "复制";
      btn.setAttribute("aria-label", "复制代码");
      var timer = null;
      btn.addEventListener("click", function () {
        var codeEl = pre.querySelector("code");
        var text = codeEl ? codeEl.textContent : pre.textContent;
        navigator.clipboard.writeText(text).then(function () {
          clearTimeout(timer);
          btn.textContent = "已复制";
          btn.classList.add("is-copied");
          timer = setTimeout(function () {
            btn.textContent = "复制";
            btn.classList.remove("is-copied");
          }, 1600);
        }).catch(function () {});
      });
      wrap.appendChild(btn);
    });
  }

  /* 6. Section-scoped sidenotes, wide split-notes & overflow fade masks */
  var mainEl = document.querySelector(".lecture-main");
  Array.prototype.slice.call(document.querySelectorAll(".sidenote-wrap")).forEach(function (wrap) {
    var btn = wrap.querySelector(".sidenote-toggle");
    var note = wrap.querySelector(".sidenote");
    if (btn && note) {
      btn.addEventListener("click", function () {
        var expanded = !note.classList.contains("is-open");
        note.classList.toggle("is-open", expanded);
        btn.setAttribute("aria-expanded", String(expanded));
        scheduleHeadingRefresh();
      });
    }
  });

  var supportsScrollFade = !!(window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll(self inline)"));
  var supportsDetailsAnim = !!(window.CSS && CSS.supports && CSS.supports("interpolate-size: allow-keywords") && CSS.supports("selector(::details-content)"));
  var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  var buckets = [];
  var bucketByEl = typeof WeakMap === "function" ? new WeakMap() : null;
  function registerBucket(el) {
    var allSplits = Array.prototype.slice.call(el.querySelectorAll(".split-note"));
    var eligibleSplits = [];
    allSplits.forEach(function (s) {
      if (s.closest(".lecture-section") && s.closest(".lecture-section") !== el) return;
      var canWiden = !s.closest(".knot, .yourturn, .selftest, details, .note, .quoted, table") && !s.querySelector(".sidenote, .svg-figure--margin");
      if (canWiden) eligibleSplits.push(s);
      else s.classList.remove("is-wide");
    });
    var notes = Array.prototype.slice.call(el.querySelectorAll(".sidenote, .svg-figure--margin")).filter(function (n) {
      if (n.closest(".lecture-section") && n.closest(".lecture-section") !== el) return false;
      if (n.classList.contains("svg-figure--margin")) {
        if (n.closest(".knot, .yourturn, .selftest, details, .note, .quoted, table, .split-note")) return false;
        if (!n._marginAnchor) {
          var anchor = document.createElement("span");
          anchor.className = "margin-anchor";
          anchor.setAttribute("aria-hidden", "true");
          n.parentNode.insertBefore(anchor, n);
          n._marginAnchor = anchor;
        }
      }
      return true;
    });
    var scrollables = supportsScrollFade
      ? Array.prototype.slice.call(el.querySelectorAll(".katex-display, .table-wrap")).filter(function (node) {
          return !node.closest(".lecture-section") || node.closest(".lecture-section") === el;
        })
      : [];
    var bucket = {
      el: el,
      overflowDirty: scrollables.length > 0,
      resetWide: true,
      notes: notes,
      splits: eligibleSplits,
      scrollables: scrollables,
      lastMinHeight: 0,
      rafId: 0
    };
    buckets.push(bucket);
    if (bucketByEl) bucketByEl.set(el, bucket);
    return bucket;
  }

  if (mainEl) {
    var sectionEls = Array.prototype.slice.call(mainEl.querySelectorAll(".lecture-section"));
    sectionEls.forEach(function (sec) {
      registerBucket(sec);
    });
    var looseNotes = Array.prototype.slice.call(mainEl.querySelectorAll(".sidenote, .svg-figure--margin")).filter(function (n) {
      return !n.closest(".lecture-section");
    });
    var looseSplits = Array.prototype.slice.call(mainEl.querySelectorAll(".split-note")).filter(function (s) {
      return !s.closest(".lecture-section");
    });
    if (looseNotes.length || looseSplits.length || !sectionEls.length) {
      registerBucket(mainEl);
    }
  }

  function syncScrollableFades(bucket) {
    if (!supportsScrollFade || !bucket.scrollables.length) {
      bucket.overflowDirty = false;
      return;
    }
    var states = [];
    for (var i = 0; i < bucket.scrollables.length; i++) {
      var node = bucket.scrollables[i];
      var cw = node.clientWidth;
      if (cw === 0) continue;
      var hasOverflow = node.scrollWidth > cw + 1;
      if (node._hasXOverflow !== hasOverflow) {
        states.push({ node: node, value: hasOverflow });
      }
    }
    for (var j = 0; j < states.length; j++) {
      states[j].node.classList.toggle("has-x-overflow", states[j].value);
      states[j].node._hasXOverflow = states[j].value;
    }
    bucket.overflowDirty = false;
  }

  function layoutBucket(bucket, resetWide) {
    if (!bucket) return;
    if (resetWide) bucket.resetWide = true;

    var el = bucket.el;
    var notes = bucket.notes;
    var splits = bucket.splits;
    var isMobile = window.innerWidth < 960;

    if (notes.length || splits.length) {
      if (isMobile) {
        for (var i = 0; i < notes.length; i++) {
          if (notes[i]._lastTop !== null && notes[i]._lastTop !== undefined) {
            notes[i].style.top = "";
            notes[i]._lastTop = null;
          }
        }
        for (var j = 0; j < splits.length; j++) {
          if (splits[j].classList.contains("is-wide")) {
            splits[j].classList.remove("is-wide");
          }
        }
        if (bucket.lastMinHeight > 0) {
          el.style.minHeight = "";
          bucket.lastMinHeight = 0;
        }
      } else {
        if (bucket.resetWide && splits.length) {
          for (var w = 0; w < splits.length; w++) {
            if (!splits[w].classList.contains("is-wide")) {
              splits[w].classList.add("is-wide");
            }
          }
        }
        if (bucket.lastMinHeight > 0) {
          el.style.minHeight = "";
          bucket.lastMinHeight = 0;
        }

        var buffer = 12;
        var pass = 0;
        var lastBottom = 0;
        var containerHeight = 0;
        while (pass < 4) {
          pass++;
          var containerRect = el.getBoundingClientRect();
          containerHeight = containerRect.height;
          var measurements = [];
          for (var m = 0; m < notes.length; m++) {
            var n = notes[m];
            var h = n.offsetHeight;
            if (h === 0) continue;
            var anchorEl = n._marginAnchor || n.parentElement;
            measurements.push({
              node: n,
              anchorTop: anchorEl.getBoundingClientRect().top - containerRect.top,
              height: h
            });
          }

          lastBottom = 0;
          var noteBoxes = [];
          var topUpdates = [];
          for (var k = 0; k < measurements.length; k++) {
            var item = measurements[k];
            var top = Math.round(Math.max(item.anchorTop, lastBottom));
            var bottom = top + item.height;
            noteBoxes.push({ top: top, bottom: bottom });
            lastBottom = bottom + 14;
            if (item.node._lastTop !== top) {
              topUpdates.push({ node: item.node, top: top });
            }
          }

          var splitsToNarrow = [];
          if (noteBoxes.length && splits.length) {
            for (var sIdx = 0; sIdx < splits.length; sIdx++) {
              var sp = splits[sIdx];
              if (!sp.classList.contains("is-wide")) continue;
              var sRect = sp.getBoundingClientRect();
              var sTop = sRect.top - containerRect.top - buffer;
              var sBottom = sRect.bottom - containerRect.top + buffer;
              for (var bIdx = 0; bIdx < noteBoxes.length; bIdx++) {
                if (sTop < noteBoxes[bIdx].bottom && sBottom > noteBoxes[bIdx].top) {
                  splitsToNarrow.push(sp);
                  break;
                }
              }
            }
          }

          for (var u = 0; u < topUpdates.length; u++) {
            topUpdates[u].node.style.top = topUpdates[u].top + "px";
            topUpdates[u].node._lastTop = topUpdates[u].top;
          }
          for (var r = 0; r < splitsToNarrow.length; r++) {
            splitsToNarrow[r].classList.remove("is-wide");
          }

          if (!splitsToNarrow.length) break;
        }

        if (lastBottom > containerHeight) {
          var minH = Math.ceil(lastBottom);
          el.style.minHeight = minH + "px";
          bucket.lastMinHeight = minH;
        }
      }
    }

    bucket.resetWide = false;
    if (bucket.overflowDirty) {
      syncScrollableFades(bucket);
    }
  }

  function scheduleBucketLayout(bucket, resetWide) {
    if (!bucket) return;
    if (resetWide) bucket.resetWide = true;
    if (bucket.rafId) return;
    bucket.rafId = requestAnimationFrame(function () {
      bucket.rafId = 0;
      layoutBucket(bucket, bucket.resetWide);
      refreshHeadingTops();
    });
  }

  var allLayoutRaf = 0;
  function layoutSidenotes(markOverflow) {
    if (!mainEl) return;
    for (var i = 0; i < buckets.length; i++) {
      if (markOverflow && buckets[i].scrollables.length) {
        buckets[i].overflowDirty = true;
      }
      layoutBucket(buckets[i], true);
    }
    refreshHeadingTops();
  }
  function scheduleAllLayout(markOverflow) {
    if (allLayoutRaf) return;
    allLayoutRaf = requestAnimationFrame(function () {
      allLayoutRaf = 0;
      layoutSidenotes(markOverflow);
    });
  }

  layoutSidenotes(true);
  window.addEventListener("resize", function () { scheduleAllLayout(true); }, { passive: true });
  window.addEventListener("load", function () { scheduleAllLayout(true); });

  var detailsPending = typeof WeakMap === "function" ? new WeakMap() : null;
  function clearPendingDetails(details) {
    if (!detailsPending || !detailsPending.has(details)) return;
    var pending = detailsPending.get(details);
    clearTimeout(pending.timer);
    details.removeEventListener("transitionend", pending.onDone);
    details.removeEventListener("transitioncancel", pending.onDone);
    detailsPending.delete(details);
  }
  function getBucketForNode(node) {
    var sec = node && node.closest ? node.closest(".lecture-section") : null;
    if (sec && bucketByEl && bucketByEl.has(sec)) return bucketByEl.get(sec);
    if (mainEl && bucketByEl && bucketByEl.has(mainEl)) return bucketByEl.get(mainEl);
    for (var i = 0; i < buckets.length; i++) {
      if (buckets[i].el === sec || buckets[i].el === mainEl) return buckets[i];
    }
    return null;
  }

  document.addEventListener("toggle", function (e) {
    var details = e.target;
    if (!details || details.tagName !== "DETAILS" || !mainEl || !mainEl.contains(details)) return;
    var bucket = getBucketForNode(details);
    if (!bucket) return;

    clearPendingDetails(details);
    var needsSidenoteLayout = bucket.notes.length > 0 || bucket.splits.length > 0;
    var needsOverflowCheck = supportsScrollFade && details.open && details.querySelector(".katex-display, .table-wrap") !== null;

    function finishDetailsUpdate() {
      clearPendingDetails(details);
      if (needsOverflowCheck) bucket.overflowDirty = true;
      if (needsSidenoteLayout || needsOverflowCheck) {
        scheduleBucketLayout(bucket, needsSidenoteLayout);
      } else {
        scheduleHeadingRefresh();
      }
    }

    var willAnimate = details.classList.contains("answer") && supportsDetailsAnim && !reducedMotionQuery.matches;
    if (!willAnimate) {
      finishDetailsUpdate();
      return;
    }

    var onDone = function (ev) {
      if (ev.target !== details) return;
      if (ev.propertyName && ev.propertyName !== "block-size") return;
      finishDetailsUpdate();
    };
    details.addEventListener("transitionend", onDone);
    details.addEventListener("transitioncancel", onDone);
    var timer = setTimeout(finishDetailsUpdate, 320);
    if (detailsPending) detailsPending.set(details, { timer: timer, onDone: onDone });
  }, true);

  var lastMainW = mainEl ? Math.round(mainEl.getBoundingClientRect().width) : 0;
  if ("ResizeObserver" in window && mainEl) {
    var ro = new ResizeObserver(function (entries) {
      if (!entries || !entries.length) return;
      var w = Math.round(entries[0].contentRect.width);
      if (Math.abs(w - lastMainW) >= 1) {
        lastMainW = w;
        scheduleAllLayout(true);
      }
    });
    ro.observe(mainEl);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { scheduleAllLayout(true); });
  }
});
