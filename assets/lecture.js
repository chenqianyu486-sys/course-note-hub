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
    var categoryOrder = ["数学", "物理", "计算机"];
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
  var supportsScrollTargetGroup = window.CSS && CSS.supports && CSS.supports("scroll-target-group: auto");
  function setActiveLink(activeLink) {
    tocLinks.forEach(function (link) {
      var active = link === activeLink;
      if (!supportsScrollTargetGroup) link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    if (activeLink && activeLink.scrollIntoView && tocRail && tocRail.scrollHeight > tocRail.clientHeight) {
      var railRect = tocRail.getBoundingClientRect();
      var linkRect = activeLink.getBoundingClientRect();
      if (linkRect.top < railRect.top + 36 || linkRect.bottom > railRect.bottom - 36) {
        activeLink.scrollIntoView({ block: "nearest" });
      }
    }
  }
  function updateScrollspyFallback() {
    if (!headings.length) return;
    var offset = (window.innerWidth < 1220 ? 84 : 48);
    var current = headings[0];
    var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) {
      current = headings[headings.length - 1];
    } else {
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top <= offset) current = headings[i];
        else break;
      }
    }
    var targetHref = "#" + current.id;
    var match = tocLinks.filter(function (l) { return l.getAttribute("href") === targetHref; })[0];
    setActiveLink(match || null);
  }

  var desktopQuery = window.matchMedia("(min-width: 1220px)");
  var storageKey = "lecture-note-toc-collapsed";
  var peekOpenTimer = null;
  var peekCloseTimer = null;
  var scrollTicking = false;

  if (supportsScrollTargetGroup) {
    var syncNativeAria = function () {
      var currentLink = tocList.querySelector("a:target-current");
      setActiveLink(currentLink);
    };
    syncNativeAria();
    document.addEventListener("scrollend", syncNativeAria);
  } else {
    updateScrollspyFallback();
  }

  function onPageScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      scrollTicking = false;
      if (!supportsScrollTargetGroup) updateScrollspyFallback();
      if (tocTopLink) tocTopLink.classList.toggle("is-visible", window.scrollY > 360);
    });
  }
  window.addEventListener("scroll", onPageScroll, { passive: true });
  if (tocTopLink) tocTopLink.classList.toggle("is-visible", window.scrollY > 360);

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
  tocLinks.forEach(function (a) {
    a.addEventListener("click", function () {
      if (!desktopQuery.matches) closeToc();
    });
  });
  if (tocTopLink) {
    tocTopLink.addEventListener("click", function (e) {
      scrollToPageTop(e);
      if (!desktopQuery.matches) closeToc();
    });
  }
  document.addEventListener("keydown", function (e) {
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
      requestAnimationFrame(layoutSidenotes);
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

  /* 6. Sidenotes collision-free layout & non-conflicting wide split-note */
  var mainEl = document.querySelector(".lecture-main");
  Array.prototype.slice.call(document.querySelectorAll(".sidenote-wrap")).forEach(function (wrap) {
    var btn = wrap.querySelector(".sidenote-toggle");
    var note = wrap.querySelector(".sidenote");
    if (btn && note) {
      btn.addEventListener("click", function () {
        var expanded = !note.classList.contains("is-open");
        note.classList.toggle("is-open", expanded);
        btn.setAttribute("aria-expanded", String(expanded));
      });
    }
  });
  var isLayouting = false;
  var lastMainW = 0;
  var lastMainH = 0;
  function layoutSidenotes() {
    if (!mainEl || isLayouting) return;
    isLayouting = true;
    try {
      var notes = Array.prototype.slice.call(document.querySelectorAll(".sidenote"));
      var splits = Array.prototype.slice.call(mainEl.querySelectorAll(".split-note"));
      if (window.innerWidth < 960) {
        notes.forEach(function (n) { n.style.top = ""; });
        splits.forEach(function (s) { s.classList.remove("is-wide"); });
        mainEl.style.minHeight = "";
        lastMainW = mainEl.offsetWidth;
        lastMainH = mainEl.offsetHeight;
        return;
      }

      var eligible = [];
      splits.forEach(function (s) {
        var canWiden = !s.closest(".knot, .selftest, details, .note, .quoted, table") && !s.querySelector(".sidenote");
        if (canWiden) {
          s.classList.add("is-wide");
          eligible.push(s);
        } else {
          s.classList.remove("is-wide");
        }
      });

      var buffer = 12;
      var pass = 0;
      var lastBottom = 0;
      while (pass < 4) {
        pass++;
        mainEl.style.minHeight = "";
        var mainRect = mainEl.getBoundingClientRect();
        lastBottom = 0;
        var noteBoxes = [];
        notes.forEach(function (n) {
          var anchorTop = n.parentElement.getBoundingClientRect().top - mainRect.top;
          var top = Math.max(anchorTop, lastBottom);
          n.style.top = top + "px";
          var bottom = top + n.offsetHeight;
          noteBoxes.push({ top: top, bottom: bottom });
          lastBottom = bottom + 14;
        });

        var changed = false;
        if (noteBoxes.length && eligible.length) {
          eligible.forEach(function (s) {
            if (!s.classList.contains("is-wide")) return;
            var rect = s.getBoundingClientRect();
            var sTop = rect.top - mainRect.top - buffer;
            var sBottom = rect.bottom - mainRect.top + buffer;
            for (var i = 0; i < noteBoxes.length; i++) {
              if (sTop < noteBoxes[i].bottom && sBottom > noteBoxes[i].top) {
                s.classList.remove("is-wide");
                changed = true;
                break;
              }
            }
          });
        }
        if (!changed) break;
      }

      if (lastBottom > mainEl.offsetHeight) {
        mainEl.style.minHeight = Math.ceil(lastBottom) + "px";
      }
      lastMainW = mainEl.offsetWidth;
      lastMainH = mainEl.offsetHeight;
    } finally {
      isLayouting = false;
    }
  }
  layoutSidenotes();
  window.addEventListener("resize", layoutSidenotes);
  window.addEventListener("load", layoutSidenotes);
  document.addEventListener("toggle", function (e) {
    if (e.target && e.target.tagName === "DETAILS") {
      requestAnimationFrame(layoutSidenotes);
      setTimeout(layoutSidenotes, 260);
    }
  }, true);
  if ("ResizeObserver" in window && mainEl) {
    var ro = new ResizeObserver(function () {
      if (!isLayouting && (mainEl.offsetWidth !== lastMainW || mainEl.offsetHeight !== lastMainH)) {
        requestAnimationFrame(layoutSidenotes);
      }
    });
    ro.observe(mainEl);
  }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(layoutSidenotes); }
});
