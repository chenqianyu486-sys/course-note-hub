document.addEventListener("DOMContentLoaded", function () {
  var catalog = Array.isArray(window.COURSE_HUB_CATALOG) ? window.COURSE_HUB_CATALOG : [];

  /* 1. Homepage course catalog & filter */
  var hubCourseList = document.getElementById("hubCourseList");
  var hubFilterBar = document.getElementById("hubFilterBar");
  var hubCount = document.getElementById("hubCount");
  if (hubCourseList && catalog.length) {
    var courses = [];
    catalog.forEach(function (item) {
      if (item.course && courses.indexOf(item.course) === -1) courses.push(item.course);
    });
    var activeCourse = "ALL";

    function renderHubList() {
      var filtered = activeCourse === "ALL"
        ? catalog
        : catalog.filter(function (item) { return item.course === activeCourse; });
      if (hubCount) hubCount.textContent = "共 " + filtered.length + " 篇";
      hubCourseList.innerHTML = "";
      filtered.forEach(function (item) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.className = "course-card";
        a.href = item.path;

        var head = document.createElement("div");
        head.className = "course-card-head";
        var title = document.createElement("span");
        title.className = "course-card-title";
        title.textContent = item.title;
        var date = document.createElement("span");
        date.className = "course-card-date";
        date.textContent = item.date || "";
        head.appendChild(title);
        head.appendChild(date);

        var desc = document.createElement("p");
        desc.className = "course-card-desc";
        desc.textContent = item.summary || "";

        var meta = document.createElement("div");
        meta.className = "course-card-meta";
        var tagsWrap = document.createElement("div");
        tagsWrap.className = "course-card-tags";
        (item.tags || []).forEach(function (tagText, idx) {
          var span = document.createElement("span");
          span.className = idx === 0 ? "tag tag--thm" : (idx === 2 ? "tag tag--eg" : "tag");
          span.textContent = tagText;
          tagsWrap.appendChild(span);
        });
        var enter = document.createElement("span");
        enter.className = "course-card-enter";
        enter.textContent = "开始阅读 →";
        meta.appendChild(tagsWrap);
        meta.appendChild(enter);

        a.appendChild(head);
        a.appendChild(desc);
        a.appendChild(meta);
        li.appendChild(a);
        hubCourseList.appendChild(li);
      });
    }

    if (hubFilterBar) {
      if (courses.length > 1) {
        hubFilterBar.hidden = false;
        hubFilterBar.innerHTML = "";
        var allBtn = document.createElement("button");
        allBtn.type = "button";
        allBtn.className = "hub-filter-btn is-active";
        allBtn.textContent = "全部 (" + catalog.length + ")";
        allBtn.addEventListener("click", function () {
          activeCourse = "ALL";
          syncFilterButtons(allBtn);
          renderHubList();
        });
        hubFilterBar.appendChild(allBtn);

        courses.forEach(function (courseName) {
          var count = catalog.filter(function (i) { return i.course === courseName; }).length;
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "hub-filter-btn";
          btn.textContent = courseName + " (" + count + ")";
          btn.addEventListener("click", function () {
            activeCourse = courseName;
            syncFilterButtons(btn);
            renderHubList();
          });
          hubFilterBar.appendChild(btn);
        });

        function syncFilterButtons(activeBtn) {
          Array.prototype.slice.call(hubFilterBar.querySelectorAll(".hub-filter-btn")).forEach(function (b) {
            b.classList.toggle("is-active", b === activeBtn);
          });
        }
      } else {
        hubFilterBar.hidden = true;
      }
    }
    renderHubList();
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
      if (item.course) {
        var sub = document.createElement("span");
        sub.className = "toc-course-meta";
        sub.textContent = item.course + (item.date ? " · " + item.date : "");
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

  /* 5. Sidenotes collision-free layout */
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
  function layoutSidenotes() {
    if (!mainEl) return;
    var notes = Array.prototype.slice.call(document.querySelectorAll(".sidenote"));
    if (window.innerWidth < 960 || !notes.length) {
      notes.forEach(function (n) { n.style.top = ""; });
      mainEl.style.minHeight = "";
      return;
    }
    mainEl.style.minHeight = "";
    var mainRect = mainEl.getBoundingClientRect();
    var lastBottom = 0;
    notes.forEach(function (n) {
      var anchorTop = n.parentElement.getBoundingClientRect().top - mainRect.top;
      var top = Math.max(anchorTop, lastBottom);
      n.style.top = top + "px";
      lastBottom = top + n.offsetHeight + 14;
    });
    if (lastBottom > mainEl.offsetHeight) {
      mainEl.style.minHeight = Math.ceil(lastBottom) + "px";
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
    var ro = new ResizeObserver(function () { requestAnimationFrame(layoutSidenotes); });
    ro.observe(mainEl);
  }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(layoutSidenotes); }
});
