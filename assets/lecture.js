document.addEventListener("DOMContentLoaded", function () {
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
          throwOnError: false
        });
      }

      /* Build TOC from h1/h2 headings */
      var tocList = document.getElementById("tocList");
      var tocRail = document.getElementById("tocRail");
      var tocToggle = document.getElementById("tocToggle");
      var tocBackdrop = document.getElementById("tocBackdrop");
      var tocCollapseBtn = document.getElementById("tocCollapseBtn");
      var tocHoverZone = document.getElementById("tocHoverZone");
      var tocEdgeTab = document.getElementById("tocEdgeTab");
      var tocTopLink = document.getElementById("tocTopLink");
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

      /* Scrollspy */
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

      /* Mobile drawer & desktop collapsible sidebar */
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
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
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

      /* Sidenotes collision-free layout */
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