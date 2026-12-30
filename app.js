/**
 * ZANDCLASS — 多頁式靜態渲染引擎
 * 支援：首頁整合（含條列頁碼）、AI 觀察專欄與文章頁、
 * 免費工具箱與使用說明頁、專案／模型／軟體細分探索、核心服務、課程與聯繫頁。
 */

(function () {
  "use strict";

  const ICONS = {
    arrowUpRight:
      '<svg class="card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
    arrowLeft:
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>',
    menu:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    close:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
    search:
      '<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    globe:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8"/><path d="M3.6 15h16.8"/><path d="M11.5 3a17 17 0 0 0 0 18"/><path d="M12.5 3a17 17 0 0 1 0 18"/></svg>',
    feather:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>',
    compass:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    book:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    youtube:
      '<svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><polygon points="10 9.5 15.5 12 10 14.5 10 9.5" fill="currentColor" stroke="none"/></svg>',
    sticker:
      '<svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/><path d="M8.5 13.5c.8 1.2 2 1.8 3.5 1.8s2.7-.6 3.5-1.8"/><circle cx="9.25" cy="10.25" r="0.75" fill="currentColor"/><circle cx="14.75" cy="10.25" r="0.75" fill="currentColor"/></svg>',
    music:
      '<svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    threads:
      '<svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12a7 7 0 1 0-3.2 5.9"/><path d="M15.2 12.2c0 2.1-1.3 3.3-3.2 3.3-1.8 0-3-1.1-3-2.6 0-1.6 1.3-2.7 3.3-2.7 1.1 0 2.1.2 2.9.6 0-2.1-1.1-3.3-3.2-3.3-1.3 0-2.4.5-3 1.3"/><path d="M15.2 10.8v2.6c0 1.3.7 2.1 1.8 2.1 1.3 0 2-1.2 2-3.5"/></svg>',
    instagram:
      '<svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none"/></svg>',
    facebook:
      '<svg class="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getBase() {
    const raw =
      (document.body && document.body.dataset && document.body.dataset.base) ||
      ".";
    return raw.replace(/\/+$/, "");
  }

  function url(path) {
    if (!path) return "";
    if (/^(https?:|mailto:|tel:|#|\/)/i.test(path)) return path;
    const clean = path.replace(/^\.\//, "");
    const base = getBase();
    return `${base}/${clean}`;
  }

  function articleHref(id) {
    return url(`articles/${encodeURIComponent(id)}.html`);
  }

  function toolHref(id) {
    return url(`tool-guides/${encodeURIComponent(id)}.html`);
  }

  function linkAttrs(href) {
    if (!href) return "";
    const isExternal = /^https?:\/\//i.test(href);
    return isExternal
      ? `href="${esc(href)}" target="_blank" rel="noopener noreferrer"`
      : `href="${esc(url(href))}"`;
  }

  function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  }

  /* ========================================================================
     Shared Header & Footer
     ======================================================================== */
  function renderHeader(cfg, activePage) {
    const el = document.getElementById("site-header");
    if (!el) return;

    // Map detail subpages back to parent nav highlight
    const navPage =
      activePage === "article"
        ? "column"
        : activePage === "tool"
        ? "tools"
        : activePage;

    const desktopLinks = cfg.nav
      .map((item) => {
        const active = item.id === navPage ? " is-active" : "";
        const aria = item.id === navPage ? ' aria-current="page"' : "";
        return `<a class="nav-link${active}" href="${esc(url(item.href))}"${aria}>${esc(
          item.label
        )}</a>`;
      })
      .join("");

    const mobileLinks = cfg.nav
      .map((item) => {
        const active = item.id === navPage ? " is-active" : "";
        const aria = item.id === navPage ? ' aria-current="page"' : "";
        return `<a class="mobile-nav-link${active}" href="${esc(
          url(item.href)
        )}"${aria}><span>${esc(item.label)}</span>${ICONS.arrowUpRight}</a>`;
      })
      .join("");

    el.innerHTML = `
      <div class="nav-inner">
        <a class="brand-link" href="${esc(url("./index.html"))}" aria-label="${esc(
          cfg.site.name
        )} 首頁">
          <img class="brand-logo" src="${esc(url(cfg.site.logo))}" alt="${esc(
      cfg.site.name
    )} Logo" width="28" height="28" />
          <span class="brand-name">${esc(cfg.site.name)}</span>
        </a>
        <nav class="nav-links" aria-label="主導覽列">${desktopLinks}</nav>
        <button
          class="nav-toggle"
          id="nav-toggle"
          type="button"
          aria-expanded="false"
          aria-controls="mobile-drawer"
          aria-label="開啟選單"
        >${ICONS.menu}</button>
      </div>
      <div class="mobile-drawer" id="mobile-drawer">
        <nav class="mobile-nav-list" aria-label="行動版導覽列">${mobileLinks}</nav>
      </div>
    `;

    const toggleBtn = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
        toggleBtn.innerHTML = isOpen ? ICONS.close : ICONS.menu;
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("is-open")) {
          drawer.classList.remove("is-open");
          toggleBtn.setAttribute("aria-expanded", "false");
          toggleBtn.innerHTML = ICONS.menu;
        }
      });
    }
  }

  function renderFooter(cfg) {
    const el = document.getElementById("site-footer");
    if (!el) return;

    const logoHtml = cfg.site.logo
      ? `<img class="footer-logo" src="${esc(url(cfg.site.logo))}" alt="${esc(
          cfg.site.name
        )} Logo" width="22" height="22" loading="lazy" decoding="async" />`
      : "";

    el.innerHTML = `
      <footer class="site-footer">
        <p class="footer-copy">${esc(cfg.site.copyright)}</p>
        <span class="footer-brand">
          ${logoHtml}
          <span class="footer-mark">${esc(cfg.site.name)}</span>
        </span>
      </footer>
    `;
  }

  /* ========================================================================
     Shared UI Helpers
     ======================================================================== */
  function sectionHeaderHtml(eyebrow, title, moreHref, moreLabel, inlineFiltersHtml) {
    const moreHtml = moreHref
      ? `<a class="section-more" style="flex-shrink: 0;" href="${esc(url(moreHref))}"><span>${esc(
          moreLabel || "查看全部"
        )}</span>${ICONS.arrowUpRight}</a>`
      : "";
    return `
      <div class="section-header">
        <div class="section-heading-group">
          <span class="eyebrow">${esc(eyebrow)}</span>
          <div class="section-title-row">
            <h2 class="section-title">${esc(title)}</h2>
            ${inlineFiltersHtml || ""}
          </div>
        </div>
        ${moreHtml}
      </div>
    `;
  }

  function inlineFilterBarHtml(barId, ariaLabel, options) {
    const pills = options
      .map(
        (opt, idx) =>
          `<button type="button" class="inline-filter-pill${
            idx === 0 ? " is-active" : ""
          }" data-filter="${esc(opt.value)}"${
            opt.title ? ` title="${esc(opt.title)}"` : ""
          }>${esc(opt.label)}</button>`
      )
      .join("");
    return `<div class="inline-filter-bar" id="${esc(
      barId
    )}" role="tablist" aria-label="${esc(ariaLabel)}">${pills}</div>`;
  }

  function bindInlineFilterBar(barId, onSelect) {
    const bar = document.getElementById(barId);
    if (!bar) return;
    bar.addEventListener("click", (e) => {
      const btn = e.target.closest(".inline-filter-pill");
      if (!btn) return;
      const val = btn.dataset.filter;
      bar
        .querySelectorAll(".inline-filter-pill")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      onSelect(val);
    });
  }

  function pageHeroHtml(eyebrow, title, lead) {
    return `
      <header class="page-hero reveal">
        <span class="eyebrow">${esc(eyebrow)}</span>
        <h1 class="page-title">${esc(title)}</h1>
        <p class="page-lead">${esc(lead)}</p>
      </header>
    `;
  }

  function heroSectionHtml(cfg) {
    const profile = cfg.profile;
    const ctas = profile.ctas.filter((cta) => {
      if (
        cta.href &&
        cta.href.includes("zandclass.org") &&
        !cta.href.startsWith("mailto:")
      ) {
        return Boolean(cfg.site.legacyWebsite);
      }
      return true;
    });

    const ctasHtml = ctas
      .map((cta) => {
        const cls =
          cta.variant === "primary" ? "btn btn-primary" : "btn btn-secondary";
        const arrow = cta.external ? ICONS.arrowUpRight : "";
        return `<a class="${cls}" ${linkAttrs(cta.href)}>${esc(
          cta.label
        )}${arrow}</a>`;
      })
      .join("");

    const titleParts = String(profile.title || "")
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    const heroTitleHtml =
      titleParts.length >= 2
        ? `<span class="hero-title-main">${esc(
            titleParts[0]
          )}</span><span class="hero-title-sep" aria-hidden="true"></span><span class="hero-title-sub">${esc(
            titleParts.slice(1).join(" ")
          )}</span>`
        : esc(profile.title);

    return `
      <section class="reveal" aria-label="個人識別與簡介">
        <div class="card hero-card">
          <div class="hero-grid">
            <div class="hero-identity">
              <div class="avatar-frame">
                <div class="avatar-inner" id="avatar-container">
                  <img
                    class="avatar-img"
                    src="${esc(url(profile.avatar))}"
                    alt="${esc(profile.avatarAlt)}"
                    width="104"
                    height="104"
                    decoding="async"
                  />
                </div>
              </div>
              <div class="hero-titles">
                <span class="eyebrow">${esc(profile.eyebrow)}</span>
                <h1 class="hero-title">${heroTitleHtml}</h1>
                <p class="hero-subtitle">${esc(profile.subtitle)}</p>
              </div>
            </div>
            <div class="hero-body">
              <p class="hero-tagline">${esc(profile.tagline)}</p>
              <div class="hero-actions">${ctasHtml}</div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function bindAvatarFallback(profile) {
    const img = document.querySelector(".avatar-img");
    if (!img) return;
    img.addEventListener("error", () => {
      const container = document.getElementById("avatar-container");
      if (container) {
        container.innerHTML = `<span class="avatar-fallback" aria-label="${esc(
          profile.avatarAlt
        )}">${esc(profile.monogram || "Z")}</span>`;
      }
    });
  }

  function columnCardHtml(article, spanClass, defaultAuthor) {
    const author = article.author || defaultAuthor;
    const authorChipHtml = author
      ? `
        <span class="card-author-chip">
          <img class="author-avatar-sm" src="${esc(url(author.avatar))}" alt="${esc(
            author.name
          )}" width="22" height="22" loading="lazy" decoding="async" />
          <span class="author-chip-name">${esc(author.name)}${
            author.nickname
              ? `<span class="author-sep" aria-hidden="true"></span><span class="author-nick">${esc(
                  author.nickname
                )}</span>`
              : ""
          }</span>
        </span>
      `
      : "";

    return `
      <a class="card card-interactive news-card ${spanClass}" href="${esc(
      articleHref(article.id)
    )}">
        <div>
          <div class="news-meta-row">
            <span class="tag">${esc(article.category)}</span>
            <span class="news-date">${esc(article.date)}</span>
          </div>
          <h3 class="card-title" style="margin-top: 14px;">${esc(
            article.title
          )}</h3>
          <p class="card-desc">${esc(article.summary)}</p>
        </div>
        <div class="card-footer-split">
          ${authorChipHtml}
          <span class="card-footer-link" style="padding-top: 0; margin-top: 0;">
            <span>閱讀全文</span>
            ${ICONS.arrowUpRight}
          </span>
        </div>
      </a>
    `;
  }

  function repoCardHtml(repo, spanClass) {
    const tagsHtml = (repo.tags || [])
      .map((t) => `<span class="tag tag-subtle">${esc(t)}</span>`)
      .join("");

    return `
      <a class="card card-interactive repo-card ${spanClass}" ${linkAttrs(
      repo.href
    )}>
        <div>
          <div class="repo-meta-row">
            <span class="repo-lang">
              <span class="repo-lang-dot"></span>
              ${esc(repo.language)}
            </span>
            ${ICONS.arrowUpRight}
          </div>
          <h3 class="repo-name">${esc(repo.name)}</h3>
          <p class="card-desc">${esc(repo.summary)}</p>
        </div>
        <div class="tag-row" style="padding-top: 14px; margin-top: auto;">
          ${tagsHtml}
        </div>
      </a>
    `;
  }

  function socialGridHtml(socialSection) {
    const groupsHtml = socialSection.groups
      .map((group) => {
        const linksHtml = group.links
          .map((link) => {
            const iconSvg = ICONS[link.icon] || ICONS.globe;
            return `
              <li>
                <a class="social-link" ${linkAttrs(link.href)}>
                  <span class="social-link-left">
                    ${iconSvg}
                    <span class="social-text">
                      <span class="social-name">${esc(link.label)}</span>
                      ${
                        link.meta
                          ? `<span class="social-meta">${esc(link.meta)}</span>`
                          : ""
                      }
                    </span>
                  </span>
                  ${ICONS.arrowUpRight}
                </a>
              </li>
            `;
          })
          .join("");

        return `
          <div class="card social-group-card">
            <h3 class="social-group-title">${esc(group.title)}</h3>
            <ul class="social-list">${linksHtml}</ul>
          </div>
        `;
      })
      .join("");

    return `<div class="social-grid">${groupsHtml}</div>`;
  }

  function buildPaginationHtml(currentPage, totalPages, totalItems, extraClass) {
    const pages = [];
    if (totalPages <= 5) {
      for (let p = 1; p <= totalPages; p++) pages.push(p);
    } else {
      pages.push(1);
      const startP = Math.max(2, currentPage - 1);
      const endP = Math.min(totalPages - 1, currentPage + 1);
      if (startP > 2) pages.push("...");
      for (let p = startP; p <= endP; p++) pages.push(p);
      if (endP < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }

    const pageButtons = pages.map((p) =>
      p === "..."
        ? `<span class="page-info" style="padding: 0 4px;">…</span>`
        : `<button type="button" class="page-btn${
            p === currentPage ? " is-active" : ""
          }" data-page="${p}" aria-label="第 ${p} 頁">${p}</button>`
    );

    const cls = extraClass ? `pagination ${extraClass}` : "pagination";

    return `
      <div class="${cls}" aria-label="頁碼導覽">
        <span class="page-info">第 ${currentPage} / ${totalPages} 頁・共 ${totalItems} 項</span>
        <div class="page-controls">
          <button type="button" class="page-btn" data-nav="prev" aria-label="上一頁" title="上一頁" ${
            currentPage === 1 ? "disabled" : ""
          }>&laquo;</button>
          ${pageButtons.join("")}
          <button type="button" class="page-btn" data-nav="next" aria-label="下一頁" title="下一頁" ${
            currentPage === totalPages ? "disabled" : ""
          }>&raquo;</button>
        </div>
      </div>
    `;
  }

  /**
   * 綁定條列 + 智慧頁碼選單（首頁「AI 觀察專欄」、「免費程式工具箱」、「專案、模型與軟體探索」共用）
   */
  function mountPaginatedList(containerId, initialItems, pageSize, renderRowFn) {
    const container = document.getElementById(containerId);
    if (!container) return null;

    let items = initialItems || [];
    let currentPage = 1;

    function draw() {
      const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;

      if (!items.length) {
        container.innerHTML = `<div class="empty-state" style="border: none; padding: 28px 20px;">此分類目前尚無內容。</div>`;
        return;
      }

      const start = (currentPage - 1) * pageSize;
      const slice = items.slice(start, start + pageSize);
      const rowsHtml = slice.map((item) => `<li>${renderRowFn(item)}</li>`).join("");

      container.innerHTML = `
        <ul class="line-list">${rowsHtml}</ul>
        ${buildPaginationHtml(currentPage, totalPages, items.length)}
      `;
    }

    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".page-btn");
      if (!btn || btn.disabled) return;
      const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
      if (btn.dataset.nav === "prev" && currentPage > 1) {
        currentPage -= 1;
      } else if (btn.dataset.nav === "next" && currentPage < totalPages) {
        currentPage += 1;
      } else if (btn.dataset.page) {
        currentPage = Number(btn.dataset.page);
      }
      draw();
    });

    draw();

    return {
      setItems(nextItems) {
        items = nextItems || [];
        currentPage = 1;
        draw();
      },
    };
  }

  /* ========================================================================
     Page 1: 首頁（重點整合頁）
     ======================================================================== */
  function renderHomePage(cfg, root) {
    const book = cfg.bookSection;

    const columnFilterOptions = (cfg.column.categories || ["全部"]).map(
      (cat) => ({ value: cat, label: cat })
    );

    const rawToolCats =
      cfg.toolsSection.categories && cfg.toolsSection.categories.length
        ? cfg.toolsSection.categories
        : [
            "全部",
            ...Array.from(
              new Set(
                cfg.toolsSection.items.map(
                  (t) => t.category || t.platform || "免費工具"
                )
              )
            ),
          ];
    const toolFilterOptions = rawToolCats.map((cat) => ({
      value: cat,
      label: cat,
    }));

    const githubShortMap = {};
    cfg.githubExplore.categories.forEach((c) => {
      githubShortMap[c.id] = c.shortName || c.name;
    });

    const githubFilterOptions = [
      { value: "all", label: "全部", title: "全部項目" },
      ...cfg.githubExplore.categories.map((c) => ({
        value: c.id,
        label: c.shortName || c.name,
        title: c.name,
      })),
    ];

    const bookActionsHtml = book.actions
      .map((a) => {
        const cls =
          a.variant === "primary"
            ? "btn btn-primary btn-sm"
            : "btn btn-secondary btn-sm";
        return `<a class="${cls}" ${linkAttrs(a.href)}>${esc(a.label)}${
          ICONS.arrowUpRight
        }</a>`;
      })
      .join("");

    root.innerHTML = `
      ${heroSectionHtml(cfg)}

      <!-- 第一欄：AI 觀察專欄（固定列最新 4 篇：一行標題、一行簡介、閱讀全文在後 + 智慧頁碼） -->
      <section class="reveal reveal-delay-1" aria-label="AI 觀察專欄">
        ${sectionHeaderHtml(
          cfg.column.eyebrow,
          cfg.column.title,
          "./column.html",
          "全部專欄文章",
          inlineFilterBarHtml(
            "home-column-filters",
            "AI 觀察專欄小分類",
            columnFilterOptions
          )
        )}
        <div class="card line-list-card" id="home-column-list"></div>
      </section>

      <!-- 免費程式工具箱（單行文字條列，最多 6 列 + 智慧頁碼） -->
      <section class="reveal reveal-delay-2" aria-label="免費程式工具箱">
        ${sectionHeaderHtml(
          cfg.toolsSection.eyebrow,
          cfg.toolsSection.title,
          "./tools.html",
          "小卡總覽與說明",
          inlineFilterBarHtml(
            "home-tools-filters",
            "免費程式工具箱小分類",
            toolFilterOptions
          )
        )}
        <div class="card line-list-card" id="home-tools-list"></div>
      </section>

      <!-- 專案、模型與軟體探索（單行文字條列，最多 6 列 + 智慧頁碼） -->
      <section class="reveal reveal-delay-2" aria-label="${esc(
        cfg.githubExplore.title
      )}">
        ${sectionHeaderHtml(
          cfg.githubExplore.eyebrow,
          cfg.githubExplore.title,
          "./github.html",
          "依分類探索全部",
          inlineFilterBarHtml(
            "home-github-filters",
            `${cfg.githubExplore.title}小分類`,
            githubFilterOptions
          )
        )}
        <div class="card line-list-card" id="home-github-list"></div>
      </section>

      <!-- 核心服務 × 課程（首頁概述，點進分類頁詳述） -->
      <section class="reveal reveal-delay-3" aria-label="核心服務與課程概述">
        ${sectionHeaderHtml("SERVICES & COURSES", "核心服務與課程")}
        <div class="bento-grid">
          <a class="card card-interactive bento-card span-6" href="./services.html">
            <div>
              <div class="bento-card-header">
                <div class="bento-meta">
                  <span class="icon-badge">${ICONS.globe}</span>
                  <span class="category-label">${esc(
                    cfg.servicesSection.eyebrow
                  )}</span>
                </div>
                ${ICONS.arrowUpRight}
              </div>
              <h3 class="card-title" style="margin-top: 16px;">${esc(
                cfg.servicesSection.title
              )}</h3>
              <p class="card-desc">${esc(cfg.servicesSection.homeSummary)}</p>
              <ul class="feature-list">
                ${cfg.servicesSection.homeHighlights
                  .map((h) => `<li>${esc(h)}</li>`)
                  .join("")}
              </ul>
            </div>
            <div class="card-footer-link">
              <span>查看完整服務與合作實績</span>
            </div>
          </a>

          <a class="card card-interactive bento-card span-6" href="./courses.html">
            <div>
              <div class="bento-card-header">
                <div class="bento-meta">
                  <span class="icon-badge">${ICONS.compass}</span>
                  <span class="category-label">${esc(
                    cfg.coursesSection.eyebrow
                  )}</span>
                </div>
                ${ICONS.arrowUpRight}
              </div>
              <h3 class="card-title" style="margin-top: 16px;">${esc(
                cfg.coursesSection.title
              )}</h3>
              <p class="card-desc">${esc(cfg.coursesSection.homeSummary)}</p>
              <ul class="feature-list">
                ${cfg.coursesSection.homeHighlights
                  .map((h) => `<li>${esc(h)}</li>`)
                  .join("")}
              </ul>
            </div>
            <div class="card-footer-link">
              <span>查看完整課程介紹與報名</span>
            </div>
          </a>
        </div>
      </section>

      <!-- 著作（放首頁） -->
      <section class="reveal reveal-delay-3" aria-label="著作出版">
        ${sectionHeaderHtml(book.eyebrow, "專書著作")}
        <article class="card book-card">
          <div class="bento-meta">
            <span class="icon-badge">${ICONS.book}</span>
            <span class="category-label">PUBLISHED BOOK</span>
          </div>
          <h3 class="card-title" style="margin-top: 6px; font-size: 20px;">${esc(
            book.title
          )}</h3>
          <p class="book-authors">${esc(book.authors)}</p>
          <p class="card-desc">${esc(book.description)}</p>
          <div class="card-actions-row">${bookActionsHtml}</div>
          <p class="book-note">${esc(book.groupOrderNote)}</p>
        </article>
      </section>

      <!-- 社群維持 -->
      <section class="reveal reveal-delay-4" aria-label="影音頻道、創作與社群">
        ${sectionHeaderHtml(
          cfg.socialSection.eyebrow,
          cfg.socialSection.title,
          "./contact.html",
          "與我聯繫"
        )}
        ${socialGridHtml(cfg.socialSection)}
      </section>
    `;

    bindAvatarFallback(cfg.profile);

    // 掛載首頁「AI 觀察專欄」列表（固定最新 4 篇 + 智慧頁碼 + 小分類篩選）
    const columnList = mountPaginatedList(
      "home-column-list",
      cfg.column.items,
      cfg.column.homePageSize || 4,
      (article) => `
        <a class="line-row line-row-column" href="${esc(articleHref(article.id))}">
          <span class="line-row-stack">
            <span class="line-row-headline">
              <span class="line-row-tag">${esc(article.category)}</span>
              <span class="line-row-title-full">${esc(article.title)}</span>
            </span>
            <span class="line-row-summary">${esc(article.summary)}</span>
          </span>
          <span class="line-row-readmore">
            <span>閱讀全文</span>
            ${ICONS.arrowUpRight}
          </span>
        </a>
      `
    );

    bindInlineFilterBar("home-column-filters", (cat) => {
      if (!columnList) return;
      const filtered =
        cat === "全部"
          ? cfg.column.items
          : cfg.column.items.filter((a) => a.category === cat);
      columnList.setItems(filtered);
    });

    // 掛載首頁「免費程式工具箱」條列（最多 6 列 + 智慧頁碼 + 小分類篩選）
    const toolsList = mountPaginatedList(
      "home-tools-list",
      cfg.toolsSection.items,
      cfg.toolsSection.homePageSize || 6,
      (tool) => `
        <a class="line-row" href="${esc(toolHref(tool.id))}">
          <span class="line-row-main">
            <span class="line-row-tag">${esc(
              tool.category || tool.platform || "免費工具"
            )}</span>
            <span class="line-row-title">${esc(tool.title)}</span>
            <span class="line-row-desc">${esc(tool.shortDesc)}</span>
          </span>
          <span class="line-row-meta">
            <span class="line-row-date">${esc(tool.date || "")}</span>
            ${ICONS.arrowUpRight}
          </span>
        </a>
      `
    );

    bindInlineFilterBar("home-tools-filters", (cat) => {
      if (!toolsList) return;
      const filtered =
        cat === "全部"
          ? cfg.toolsSection.items
          : cfg.toolsSection.items.filter(
              (t) => (t.category || t.platform || "免費工具") === cat
            );
      toolsList.setItems(filtered);
    });

    // 掛載首頁「專案、模型與軟體探索」條列（最多 6 列 + 智慧頁碼 + 小分類篩選，點擊直達原連結）
    const githubList = mountPaginatedList(
      "home-github-list",
      cfg.githubExplore.items,
      cfg.githubExplore.homePageSize || 6,
      (repo) => `
        <a class="line-row" ${linkAttrs(repo.href)}>
          <span class="line-row-main">
            <span class="line-row-tag">${esc(
              githubShortMap[repo.categoryId] || repo.category
            )}</span>
            <span class="line-row-title line-row-title-mono">${esc(
              repo.name
            )}</span>
            <span class="line-row-desc">${esc(repo.summary)}</span>
          </span>
          <span class="line-row-meta">
            <span class="line-row-date">${esc(repo.language)}</span>
            ${ICONS.arrowUpRight}
          </span>
        </a>
      `
    );

    bindInlineFilterBar("home-github-filters", (catId) => {
      if (!githubList) return;
      const filtered =
        catId === "all"
          ? cfg.githubExplore.items
          : cfg.githubExplore.items.filter((r) => r.categoryId === catId);
      githubList.setItems(filtered);
    });
  }

  /* ========================================================================
     Page 2: AI 觀察專欄（分類列表頁） & 文章閱讀頁
     ======================================================================== */
  function renderColumnPage(cfg, root) {
    let activeCategory = "全部";

    root.innerHTML = `
      ${pageHeroHtml(cfg.column.eyebrow, cfg.column.title, cfg.column.lead)}
      <section class="reveal reveal-delay-1">
        <div class="controls-row">
          <div class="filter-bar" id="column-filters" role="tablist" aria-label="專欄分類">
            ${cfg.column.categories
              .map(
                (cat) =>
                  `<button type="button" class="filter-pill${
                    cat === activeCategory ? " is-active" : ""
                  }" data-cat="${esc(cat)}">${esc(cat)}</button>`
              )
              .join("")}
          </div>
          <a class="section-more" ${linkAttrs(cfg.column.vocusUrl)}>
            <span>方格子專欄存檔</span>${ICONS.arrowUpRight}
          </a>
        </div>
        <div class="bento-grid" id="column-grid"></div>
        <div id="column-pagination"></div>
      </section>
    `;

    const grid = document.getElementById("column-grid");
    const filterBar = document.getElementById("column-filters");
    const paginationHost = document.getElementById("column-pagination");
    let currentPage = 1;
    const pageSize = window.__PRERENDER__ ? 999 : 6;

    function update() {
      const filtered =
        activeCategory === "全部"
          ? cfg.column.items
          : cfg.column.items.filter((i) => i.category === activeCategory);

      const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
      if (currentPage > totalPages) currentPage = totalPages;

      const start = (currentPage - 1) * pageSize;
      const slice = filtered.slice(start, start + pageSize);

      grid.innerHTML = slice.length
        ? slice
            .map((item) => columnCardHtml(item, "span-6", cfg.column.author))
            .join("")
        : `<div class="empty-state">此分類目前尚無專欄文章。</div>`;

      paginationHost.innerHTML = filtered.length
        ? buildPaginationHtml(
            currentPage,
            totalPages,
            filtered.length,
            "pagination-standalone"
          )
        : "";
    }

    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      currentPage = 1;
      filterBar
        .querySelectorAll(".filter-pill")
        .forEach((b) =>
          b.classList.toggle("is-active", b.dataset.cat === activeCategory)
        );
      update();
    });

    paginationHost.addEventListener("click", (e) => {
      const btn = e.target.closest(".page-btn");
      if (!btn || btn.disabled) return;
      const filteredCount =
        activeCategory === "全部"
          ? cfg.column.items.length
          : cfg.column.items.filter((i) => i.category === activeCategory).length;
      const totalPages = Math.max(1, Math.ceil(filteredCount / pageSize));

      if (btn.dataset.nav === "prev" && currentPage > 1) {
        currentPage -= 1;
      } else if (btn.dataset.nav === "next" && currentPage < totalPages) {
        currentPage += 1;
      } else if (btn.dataset.page) {
        currentPage = Number(btn.dataset.page);
      }
      update();
    });

    update();
  }

  function renderArticlePage(cfg, root) {
    const id =
      (document.body && document.body.dataset && document.body.dataset.articleId) ||
      getQueryParam("id");
    const items = cfg.column.items;
    const idx = items.findIndex((a) => a.id === id);
    const article = idx >= 0 ? items[idx] : items[0];

    if (article) {
      document.title = `${article.title}｜AI 觀察專欄｜${cfg.site.name}`;
    }

    const renderSectionBlocks = (sec) => {
      const statRowHtml =
        sec.statRow && sec.statRow.length
          ? `
            <div class="article-stat-row ${
              sec.statRow.length === 2
                ? "cols-2"
                : sec.statRow.length === 4
                ? "cols-4"
                : "cols-3"
            }">
              ${sec.statRow
                .map(
                  (st) => `
                <div class="article-stat-box${
                  st.tone ? ` is-${esc(st.tone)}` : ""
                }">
                  <span class="article-stat-val">${esc(st.value)}</span>
                  <strong class="article-stat-label">${esc(st.label)}</strong>
                  ${
                    st.note
                      ? `<span class="article-stat-note">${esc(st.note)}</span>`
                      : ""
                  }
                </div>
              `
                )
                .join("")}
            </div>
          `
          : "";

      const barChartHtml =
        sec.barChart && sec.barChart.bars && sec.barChart.bars.length
          ? (() => {
              const maxVal = Number(sec.barChart.max) || 100;
              return `
                <figure class="article-chart" role="group" aria-label="${esc(
                  sec.barChart.title || "數據圖表"
                )}">
                  <div class="article-chart-head">
                    ${
                      sec.barChart.eyebrow
                        ? `<span class="article-chart-eyebrow">${esc(
                            sec.barChart.eyebrow
                          )}</span>`
                        : ""
                    }
                    <figcaption class="article-chart-title">${esc(
                      sec.barChart.title || ""
                    )}</figcaption>
                    ${
                      sec.barChart.subtitle
                        ? `<p class="article-chart-sub">${esc(
                            sec.barChart.subtitle
                          )}</p>`
                        : ""
                    }
                  </div>
                  <div class="article-bars">
                    ${sec.barChart.bars
                      .map((b) => {
                        const pct = Math.max(
                          2,
                          Math.min(100, (Number(b.value) / maxVal) * 100)
                        );
                        const tone = b.tone || "accent";
                        const disp =
                          b.display || `${b.value}${sec.barChart.unit || "%"}`;
                        return `
                          <div class="article-bar-item">
                            <div class="article-bar-meta">
                              <span class="article-bar-label">${esc(
                                b.label
                              )}</span>
                              <span class="article-bar-val is-${esc(
                                tone
                              )}">${esc(disp)}</span>
                            </div>
                            <div class="article-bar-track" aria-hidden="true">
                              <div class="article-bar-fill is-${esc(
                                tone
                              )}" style="width: ${pct.toFixed(1)}%;"></div>
                            </div>
                            ${
                              b.note
                                ? `<span class="article-bar-note">${esc(
                                    b.note
                                  )}</span>`
                                : ""
                            }
                          </div>
                        `;
                      })
                      .join("")}
                  </div>
                  ${
                    sec.barChart.source
                      ? `<div class="article-chart-source">資料來源：${esc(
                          sec.barChart.source
                        )}</div>`
                      : ""
                  }
                </figure>
              `;
            })()
          : "";

      const flowChartHtml =
        sec.flowChart && sec.flowChart.steps && sec.flowChart.steps.length
          ? `
            <figure class="article-flow" role="group" aria-label="${esc(
              sec.flowChart.title || "結構示意圖"
            )}">
              <div class="article-chart-head">
                ${
                  sec.flowChart.eyebrow
                    ? `<span class="article-chart-eyebrow">${esc(
                        sec.flowChart.eyebrow
                      )}</span>`
                    : ""
                }
                <figcaption class="article-chart-title">${esc(
                  sec.flowChart.title || ""
                )}</figcaption>
                ${
                  sec.flowChart.subtitle
                    ? `<p class="article-chart-sub">${esc(
                        sec.flowChart.subtitle
                      )}</p>`
                    : ""
                }
              </div>
              <div class="article-flow-track${
                sec.flowChart.steps.length >= 4 ? " is-vertical" : ""
              }">
                ${sec.flowChart.steps
                  .map((st, idx) => {
                    const isLast = idx === sec.flowChart.steps.length - 1;
                    const arrowHtml = isLast
                      ? ""
                      : `<div class="article-flow-conn${
                          st.gap ? " is-gap" : ""
                        }" aria-hidden="true"><span>${esc(
                          st.connLabel || (st.gap ? "斷鏈" : "→")
                        )}</span></div>`;
                    return `
                      <div class="article-flow-node${
                        st.highlight ? ` is-${esc(st.highlight)}` : ""
                      }">
                        ${
                          st.tag
                            ? `<span class="article-flow-tag">${esc(
                                st.tag
                              )}</span>`
                            : ""
                        }
                        <strong class="article-flow-title">${esc(
                          st.title
                        )}</strong>
                        <p class="article-flow-desc">${esc(st.desc)}</p>
                      </div>
                      ${arrowHtml}
                    `;
                  })
                  .join("")}
              </div>
              ${
                sec.flowChart.source
                  ? `<div class="article-chart-source">說明：${esc(
                      sec.flowChart.source
                    )}</div>`
                  : ""
              }
            </figure>
          `
          : "";

      const cardsHtml =
        sec.cards && sec.cards.length
          ? `
            <div class="article-cards ${
              sec.cards.length === 2 ? "cols-2" : sec.cards.length === 4 ? "cols-2" : "cols-3"
            }">
              ${sec.cards
                .map(
                  (c) => `
                <div class="article-mini-card">
                  ${c.tag ? `<span class="article-mini-tag">${esc(c.tag)}</span>` : ""}
                  <strong class="article-mini-title">${esc(c.title)}</strong>
                  <p class="article-mini-desc">${esc(c.desc)}</p>
                </div>
              `
                )
                .join("")}
            </div>
          `
          : "";

      const bulletsHtml =
        sec.bullets && sec.bullets.length
          ? `
            <ul class="article-bullets">
              ${sec.bullets
                .map(
                  (b) => `
                <li>
                  ${b.term ? `<strong class="article-bullet-term">${esc(b.term)}</strong>` : ""}
                  <span>${esc(b.text)}</span>
                </li>
              `
                )
                .join("")}
            </ul>
          `
          : "";

      const tableHtml =
        sec.table && sec.table.headers && sec.table.rows
          ? `
            <div class="article-table-wrap">
              <table class="article-table">
                ${
                  sec.table.caption
                    ? `<caption>${esc(sec.table.caption)}</caption>`
                    : ""
                }
                <thead>
                  <tr>
                    ${sec.table.headers.map((h) => `<th>${esc(h)}</th>`).join("")}
                  </tr>
                </thead>
                <tbody>
                  ${sec.table.rows
                    .map(
                      (row) => `
                    <tr>
                      ${row
                        .map((cell, ci) =>
                          ci === 0
                            ? `<td class="is-lead">${esc(cell)}</td>`
                            : `<td>${esc(cell)}</td>`
                        )
                        .join("")}
                    </tr>
                  `
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          `
          : "";

      const codeBlocksHtml =
        sec.codeBlocks && sec.codeBlocks.length
          ? `
            <div class="article-code-stack">
              ${sec.codeBlocks
                .map(
                  (cb) => `
                <div class="article-code-block">
                  <div class="article-code-head">
                    <div class="article-code-meta">
                      ${
                        cb.lang
                          ? `<span class="article-code-lang">${esc(
                              cb.lang
                            )}</span>`
                          : ""
                      }
                      ${
                        cb.title
                          ? `<strong class="article-code-title">${esc(
                              cb.title
                            )}</strong>`
                          : ""
                      }
                    </div>
                    <button type="button" class="article-code-copy" data-copy-code="1">複製指令</button>
                  </div>
                  <pre class="article-callout-code article-code-pre"><code>${esc(
                    cb.code
                  )}</code></pre>
                  ${
                    cb.note
                      ? `<p class="article-code-note">${esc(cb.note)}</p>`
                      : ""
                  }
                </div>
              `
                )
                .join("")}
            </div>
          `
          : "";

      const calloutHtml = sec.callout
        ? `
          <div class="article-callout">
            ${
              sec.callout.label
                ? `<span class="article-callout-label">${esc(sec.callout.label)}</span>`
                : ""
            }
            ${
              sec.callout.title
                ? `<strong class="article-callout-title">${esc(sec.callout.title)}</strong>`
                : ""
            }
            ${
              sec.callout.text
                ? `<p class="article-callout-text">${esc(sec.callout.text)}</p>`
                : ""
            }
            ${
              sec.callout.code
                ? `<pre class="article-callout-code"><code>${esc(sec.callout.code)}</code></pre>`
                : ""
            }
          </div>
        `
        : "";

      return `${statRowHtml}${barChartHtml}${flowChartHtml}${cardsHtml}${bulletsHtml}${tableHtml}${codeBlocksHtml}${calloutHtml}`;
    };

    const sectionsHtml = (article.sections || [])
      .map(
        (sec) => `
          <section class="article-section">
            <h2>${esc(sec.heading)}</h2>
            ${(sec.paragraphs || [])
              .map((p) => `<p>${esc(p)}</p>`)
              .join("")}
            ${renderSectionBlocks(sec)}
            ${(sec.afterParagraphs || [])
              .map((p) => `<p>${esc(p)}</p>`)
              .join("")}
            ${
              sec.quote
                ? `<blockquote class="article-quote">${esc(
                    sec.quote
                  )}</blockquote>`
                : ""
            }
          </section>
        `
      )
      .join("");

    const relatedItems = (article.relatedArticles || [])
      .map((rel) => {
        const target = items.find((it) => it.id === rel.id);
        if (!target) return null;
        return {
          id: target.id,
          category: target.category,
          title: target.title,
          badge: rel.label || target.category,
          note: rel.note || "",
        };
      })
      .filter(Boolean);

    const relatedHtml = relatedItems.length
      ? `
        <section class="article-section article-related-section" aria-label="系列導覽與延伸閱讀">
          <h2>系列導覽與延伸閱讀</h2>
          <div class="article-related-grid">
            ${relatedItems
              .map(
                (rel) => `
              <a class="article-related-card" href="${esc(articleHref(rel.id))}">
                <div class="article-related-top">
                  <span class="article-mini-tag">${esc(rel.badge)}</span>
                  ${ICONS.arrowUpRight}
                </div>
                <strong class="article-related-title">${esc(rel.title)}</strong>
                ${
                  rel.note
                    ? `<span class="article-related-note">${esc(rel.note)}</span>`
                    : ""
                }
              </a>
            `
              )
              .join("")}
          </div>
        </section>
      `
      : "";

    const referencesHtml =
      article.references && article.references.length
        ? `
        <section class="article-section article-refs-section" aria-label="參考來源與第一手查證">
          <h2>參考來源與第一手查證</h2>
          <ul class="article-refs-list">
            ${article.references
              .map(
                (ref) => `
              <li class="article-ref-item">
                ${
                  ref.category
                    ? `<span class="article-ref-tag">${esc(ref.category)}</span>`
                    : ""
                }
                <a class="article-ref-link" ${linkAttrs(ref.url)}>
                  <span>${esc(ref.title)}</span>
                  ${ICONS.arrowUpRight}
                </a>
              </li>
            `
              )
              .join("")}
          </ul>
        </section>
      `
        : "";

    const extLinkHtml = article.externalLink
      ? `
        <div style="margin-top: 8px; padding-top: 20px; border-top: 1px solid var(--border);">
          <a class="btn btn-secondary btn-sm" ${linkAttrs(
            article.externalLink.href
          )}>${esc(article.externalLink.label)}${ICONS.arrowUpRight}</a>
        </div>
      `
      : "";

    const prevArticle = idx > 0 ? items[idx - 1] : null;
    const nextArticle = idx >= 0 && idx < items.length - 1 ? items[idx + 1] : null;
    const author = article.author || cfg.column.author;

    const authorBylineHtml = author
      ? `
        <div class="article-author">
          <img class="author-avatar" src="${esc(url(author.avatar))}" alt="${esc(
            author.name
          )}" width="42" height="42" decoding="async" />
          <div class="author-info">
            <div class="author-name-row">
              <span class="author-name">${esc(author.name)}</span>
              ${
                author.nickname
                  ? `<span class="author-sep" aria-hidden="true"></span><span class="author-nick">${esc(
                      author.nickname
                    )}</span>`
                  : ""
              }
            </div>
            ${
              author.role
                ? `<span class="author-role">${esc(author.role)}</span>`
                : ""
            }
          </div>
        </div>
      `
      : "";

    root.innerHTML = `
      <div class="article-shell reveal">
        <a class="breadcrumb-link" href="${esc(url("./column.html"))}">${ICONS.arrowLeft}<span>返回 AI 觀察專欄</span></a>

        <article class="card">
          <div class="article-meta">
            <span class="tag">${esc(article.category)}</span>
            <span class="news-date">${esc(article.date)}</span>
            ${
              article.readTime
                ? `<span class="news-date">・${esc(article.readTime)}</span>`
                : ""
            }
          </div>
          <h1 class="page-title" style="margin-bottom: 16px;">${esc(
            article.title
          )}</h1>
          ${authorBylineHtml}
          <p class="page-lead" style="margin-bottom: 28px; padding-bottom: 22px; border-bottom: 1px solid var(--border);">
            ${esc(article.summary)}
          </p>

          <div class="article-body">
            ${sectionsHtml}
            ${relatedHtml}
            ${referencesHtml}
            ${extLinkHtml}
          </div>
        </article>

        <div class="bento-grid" style="margin-top: 20px;">
          ${
            prevArticle
              ? `<a class="card card-interactive span-6" href="${esc(
                  articleHref(prevArticle.id)
                )}"><span class="eyebrow">上一篇</span><span class="card-title" style="margin: 6px 0 0; font-size: 16px;">${esc(
                  prevArticle.title
                )}</span></a>`
              : `<div class="span-6"></div>`
          }
          ${
            nextArticle
              ? `<a class="card card-interactive span-6" href="${esc(
                  articleHref(nextArticle.id)
                )}"><span class="eyebrow">下一篇</span><span class="card-title" style="margin: 6px 0 0; font-size: 16px;">${esc(
                  nextArticle.title
                )}</span></a>`
              : ""
          }
        </div>
      </div>
    `;

    if (!window.__PRERENDER__ && root.querySelectorAll) {
      root.querySelectorAll("[data-copy-code]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const block = btn.closest(".article-code-block");
          const codeEl = block && block.querySelector("code");
          if (!codeEl || !navigator.clipboard) return;
          navigator.clipboard.writeText(codeEl.textContent || "").then(() => {
            const orig = btn.textContent;
            btn.textContent = "已複製";
            btn.classList.add("is-copied");
            setTimeout(() => {
              btn.textContent = orig;
              btn.classList.remove("is-copied");
            }, 1800);
          });
        });
      });
    }
  }

  /* ========================================================================
     Page 3: 免費程式工具箱（小卡簡述） & 使用說明頁
     ======================================================================== */
  function renderToolsPage(cfg, root) {
    const section = cfg.toolsSection;
    const hasComingSoon = section.comingSoon && section.comingSoon.enabled;
    const pageSize = window.__PRERENDER__ ? 999 : section.homePageSize || 6;
    let currentPage = 1;

    const comingSoonHtml = hasComingSoon
      ? `
        <div class="card tool-card-placeholder span-6">
          <span class="eyebrow">${esc(section.comingSoon.eyebrow)}</span>
          <h2 class="card-title">${esc(section.comingSoon.title)}</h2>
          <p class="card-desc">${esc(section.comingSoon.description)}</p>
        </div>
      `
      : "";

    root.innerHTML = `
      ${pageHeroHtml(section.eyebrow, section.title, section.lead)}
      <section class="reveal reveal-delay-1">
        <div class="bento-grid" id="tools-grid"></div>
        <div id="tools-pagination"></div>
      </section>
    `;

    const grid = document.getElementById("tools-grid");
    const paginationHost = document.getElementById("tools-pagination");
    const totalPages = Math.max(1, Math.ceil(section.items.length / pageSize));

    function draw() {
      const start = (currentPage - 1) * pageSize;
      const slice = section.items.slice(start, start + pageSize);

      const cardsHtml = slice
        .map((tool) => {
          const tagsHtml = (tool.tags || [])
            .map((t, idx) =>
              idx === 0
                ? `<span class="tag">${esc(t)}</span>`
                : `<span class="tag tag-bronze">${esc(t)}</span>`
            )
            .join("");

          return `
            <a class="card card-interactive tool-card-featured span-6" href="${esc(
              toolHref(tool.id)
            )}">
              <div>
                <div class="tool-card-top">
                  <div class="tag-row">${tagsHtml}</div>
                  ${ICONS.arrowUpRight}
                </div>
                <h2 class="card-title" style="margin-top: 16px;">${esc(
                  tool.title
                )}</h2>
                <p class="card-desc">${esc(tool.shortDesc)}</p>
              </div>
              <div class="card-footer-link">
                <span>查看使用說明與下載</span>
              </div>
            </a>
          `;
        })
        .join("");

      grid.innerHTML = `${cardsHtml}${
        currentPage === totalPages ? comingSoonHtml : ""
      }`;

      paginationHost.innerHTML = buildPaginationHtml(
        currentPage,
        totalPages,
        section.items.length,
        "pagination-standalone"
      );
    }

    paginationHost.addEventListener("click", (e) => {
      const btn = e.target.closest(".page-btn");
      if (!btn || btn.disabled) return;
      if (btn.dataset.nav === "prev" && currentPage > 1) {
        currentPage -= 1;
      } else if (btn.dataset.nav === "next" && currentPage < totalPages) {
        currentPage += 1;
      } else if (btn.dataset.page) {
        currentPage = Number(btn.dataset.page);
      }
      draw();
    });

    draw();
  }

  function renderToolDetailPage(cfg, root) {
    const id =
      (document.body && document.body.dataset && document.body.dataset.toolId) ||
      getQueryParam("id");
    const items = cfg.toolsSection.items;
    const tool = items.find((t) => t.id === id) || items[0];

    if (tool) {
      document.title = `${tool.title} — 使用說明｜${cfg.site.name}`;
    }

    const tagsHtml = (tool.tags || [])
      .map((t, idx) =>
        idx === 0
          ? `<span class="tag">${esc(t)}</span>`
          : `<span class="tag tag-bronze">${esc(t)}</span>`
      )
      .join("");

    root.innerHTML = `
      <div class="article-shell reveal">
        <a class="breadcrumb-link" href="${esc(url("./tools.html"))}">${ICONS.arrowLeft}<span>返回免費程式工具箱</span></a>

        <article class="card">
          <div class="article-meta">
            ${tagsHtml}
            ${
              tool.version
                ? `<span class="news-date">${esc(tool.version)}</span>`
                : ""
            }
          </div>
          <h1 class="page-title" style="margin-bottom: 12px;">${esc(
            tool.title
          )}</h1>
          <p class="page-lead" style="margin-bottom: 24px;">${esc(
            tool.overview || tool.shortDesc
          )}</p>

          <div class="card-actions-row" style="padding-bottom: 24px; border-bottom: 1px solid var(--border); margin-bottom: 24px;">
            <a class="btn btn-primary" ${linkAttrs(tool.downloadUrl)}>${esc(
      tool.downloadLabel || "前往下載"
    )}${ICONS.arrowUpRight}</a>
          </div>

          <div class="article-body">
            ${
              tool.highlights && tool.highlights.length
                ? `
                  <section class="article-section">
                    <h2>主要特色</h2>
                    <ul class="feature-list">
                      ${tool.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
                    </ul>
                  </section>
                `
                : ""
            }

            ${
              tool.requirements && tool.requirements.length
                ? `
                  <section class="article-section">
                    <h2>系統需求</h2>
                    <ul class="feature-list">
                      ${tool.requirements
                        .map((r) => `<li>${esc(r)}</li>`)
                        .join("")}
                    </ul>
                  </section>
                `
                : ""
            }

            ${
              tool.steps && tool.steps.length
                ? `
                  <section class="article-section">
                    <h2>安裝與使用步驟</h2>
                    <ol class="steps-list">
                      ${tool.steps.map((s) => `<li>${esc(s)}</li>`).join("")}
                    </ol>
                  </section>
                `
                : ""
            }
          </div>
        </article>
      </div>
    `;
  }

  /* ========================================================================
     Page 4: 專案、模型與軟體探索（細分分類小卡 → 點擊直達原連結）
     ======================================================================== */
  function renderGithubPage(cfg, root) {
    let activeCatId = "all";
    let keyword = "";

    const filterButtons = [
      { id: "all", name: "全部分類" },
      ...cfg.githubExplore.categories,
    ];

    root.innerHTML = `
      ${pageHeroHtml(
        cfg.githubExplore.eyebrow,
        cfg.githubExplore.title,
        cfg.githubExplore.lead
      )}
      <section class="reveal reveal-delay-1">
        <div class="controls-row">
          <div class="filter-bar" id="repo-filters" role="tablist" aria-label="專案與軟體細分分類">
            ${filterButtons
              .map(
                (cat) =>
                  `<button type="button" class="filter-pill${
                    cat.id === activeCatId ? " is-active" : ""
                  }" data-cat="${esc(cat.id)}">${esc(cat.name)}</button>`
              )
              .join("")}
          </div>
          <div class="search-wrap">
            ${ICONS.search}
            <input
              type="search"
              id="repo-search"
              class="search-input"
              placeholder="搜尋專案、模型或軟體關鍵字..."
              aria-label="搜尋專案、模型或軟體"
            />
          </div>
        </div>
        <div class="subcat-stack" id="repo-sections"></div>
      </section>
    `;

    const container = document.getElementById("repo-sections");
    const filterBar = document.getElementById("repo-filters");
    const searchInput = document.getElementById("repo-search");

    function update() {
      const q = keyword.trim().toLowerCase();
      const targetCats =
        activeCatId === "all"
          ? cfg.githubExplore.categories
          : cfg.githubExplore.categories.filter((c) => c.id === activeCatId);

      const blocks = targetCats
        .map((cat) => {
          const matching = cfg.githubExplore.items.filter((repo) => {
            if (repo.categoryId !== cat.id) return false;
            if (!q) return true;
            const hay = [
              repo.name,
              repo.summary,
              repo.category,
              repo.language,
              ...(repo.tags || []),
            ]
              .join(" ")
              .toLowerCase();
            return hay.includes(q);
          });

          if (!matching.length) return "";

          return `
            <div class="subcat-block">
              <div class="subcat-header">
                <h2 class="subcat-title">${esc(cat.name)}</h2>
                <p class="subcat-desc">${esc(cat.desc)}</p>
              </div>
              <div class="bento-grid">
                ${matching
                  .map((repo) => repoCardHtml(repo, "span-6"))
                  .join("")}
              </div>
            </div>
          `;
        })
        .filter(Boolean);

      container.innerHTML = blocks.length
        ? blocks.join("")
        : `<div class="empty-state">找不到符合「${esc(
            keyword
          )}」的專案、模型或軟體。</div>`;
    }

    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      activeCatId = btn.dataset.cat;
      filterBar
        .querySelectorAll(".filter-pill")
        .forEach((b) =>
          b.classList.toggle("is-active", b.dataset.cat === activeCatId)
        );
      update();
    });

    searchInput.addEventListener("input", (e) => {
      keyword = e.target.value;
      update();
    });

    update();
  }

  /* ========================================================================
     Page 5: 核心服務（獨立詳細頁）
     ======================================================================== */
  function renderServicesPage(cfg, root) {
    const sec = cfg.servicesSection;

    const servicesHtml = sec.items
      .map((item) => {
        const iconSvg = ICONS[item.icon] || ICONS.globe;
        return `
          <article class="card bento-card span-6">
            <div>
              <div class="bento-meta">
                <span class="icon-badge">${iconSvg}</span>
                <span class="category-label">${esc(item.category)}</span>
              </div>
              <h2 class="card-title" style="margin-top: 16px; font-size: 20px;">${esc(
                item.title
              )}</h2>
              <p class="card-desc">${esc(item.summary)}</p>
              <ul class="feature-list">
                ${(item.details || []).map((d) => `<li>${esc(d)}</li>`).join("")}
              </ul>
            </div>
            <div class="card-actions-row">
              <a class="btn btn-secondary btn-sm" ${linkAttrs(
                item.ctaHref
              )}>${esc(item.ctaLabel)}</a>
            </div>
          </article>
        `;
      })
      .join("");

    const casesHtml = (sec.caseStudies || [])
      .map(
        (c) => `
          <div class="case-item">
            <h3 class="case-client">${esc(c.client)}</h3>
            <p class="case-scope">${esc(c.scope)}</p>
          </div>
        `
      )
      .join("");

    root.innerHTML = `
      ${pageHeroHtml(sec.eyebrow, sec.title, sec.lead)}

      <section class="reveal reveal-delay-1">
        <div class="bento-grid">${servicesHtml}</div>
      </section>

      <section class="reveal reveal-delay-2">
        ${sectionHeaderHtml("TRACK RECORD", "代表企業合作與專案實績")}
        <div class="case-grid">${casesHtml}</div>
      </section>

      <section class="reveal reveal-delay-3">
        <div class="card callout-card">
          <div>
            <span class="eyebrow">CUSTOM PROJECT</span>
            <h2 class="card-title" style="margin-top: 6px;">有企業內訓、影音在地化或數位化專案需求？</h2>
            <p class="card-desc">歡迎直接來信簡述目標與時程，將依貴司情境規劃最適合的執行方案。</p>
          </div>
          <a class="btn btn-primary" href="./contact.html">前往與我聯繫</a>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     Page 6: 課程（獨立詳細頁）
     ======================================================================== */
  function renderCoursesPage(cfg, root) {
    const sec = cfg.coursesSection;
    const salon = sec.salonCard;

    const coursesHtml = sec.items
      .map(
        (c) => `
          <article class="card bento-card span-12">
            <div>
              <div class="news-meta-row" style="flex-wrap: wrap;">
                <div class="tag-row">
                  <span class="tag">${esc(c.partner)}</span>
                  <span class="tag tag-bronze">${esc(c.code)}</span>
                </div>
                <span class="news-date">${esc(c.format)}</span>
              </div>
              <h2 class="card-title" style="margin-top: 16px; font-size: 21px;">${esc(
                c.title
              )}</h2>
              <p class="book-authors" style="margin-bottom: 10px;">${esc(
                c.subtitle
              )}｜授課講師：${esc(c.instructors)}</p>
              <p class="card-desc">${esc(c.summary)}</p>
              <ul class="feature-list">
                ${(c.highlights || []).map((h) => `<li>${esc(h)}</li>`).join("")}
              </ul>
            </div>
            <div class="card-actions-row">
              <a class="btn btn-primary btn-sm" ${linkAttrs(c.href)}>${esc(
          c.ctaLabel
        )}${ICONS.arrowUpRight}</a>
            </div>
          </article>
        `
      )
      .join("");

    const feedbackItems = sec.studentFeedback || [];
    const feedbackSpan = feedbackItems.length === 1 ? "span-12" : "span-6";
    const feedbackSectionHtml = feedbackItems.length
      ? `
      <section class="reveal reveal-delay-2" aria-label="學員真實回饋">
        ${sectionHeaderHtml(
          "STUDENT FEEDBACK",
          "文化大學推廣教育部・學員課後回饋"
        )}
        <div class="bento-grid">
          ${feedbackItems
            .map(
              (fb) => `
              <article class="card feedback-card ${feedbackSpan}">
                <p class="feedback-quote">「${esc(fb.quote)}」</p>
                <div class="feedback-meta">
                  <span class="feedback-course">${esc(fb.course || "")}</span>
                  ${
                    fb.student
                      ? `<span class="feedback-student">${esc(fb.student)}</span>`
                      : ""
                  }
                </div>
              </article>
            `
            )
            .join("")}
        </div>
      </section>
      `
      : "";

    root.innerHTML = `
      ${pageHeroHtml(sec.eyebrow, sec.title, sec.lead)}

      <section class="reveal reveal-delay-1">
        <div class="bento-grid">${coursesHtml}</div>
      </section>

      ${feedbackSectionHtml}

      <section class="reveal reveal-delay-3">
        <div class="bento-grid">
          <a class="card card-interactive span-7" ${linkAttrs(salon.href)}>
            <span class="eyebrow">${esc(salon.eyebrow)}</span>
            <h2 class="card-title" style="margin-top: 8px;">${esc(
              salon.title
            )}</h2>
            <p class="card-desc">${esc(salon.description)}</p>
            <div class="card-footer-link">
              <span>${esc(salon.ctaLabel)}</span>${ICONS.arrowUpRight}
            </div>
          </a>

          <div class="card span-5">
            <span class="eyebrow">CORPORATE WORKSHOP</span>
            <h2 class="card-title" style="margin-top: 8px;">企業包班與內訓邀約</h2>
            <p class="card-desc">可依企業部門（行銷、業務、企劃、影音）客製化實戰工作坊，歡迎直接聯繫討論課綱。</p>
            <div class="card-actions-row">
              <a class="btn btn-secondary btn-sm" href="./contact.html">前往聯繫洽詢內訓</a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ========================================================================
     Page 7: 與我聯繫（維持）
     ======================================================================== */
  function renderContactPage(cfg, root) {
    const mailtoSubject = encodeURIComponent("企業合作／內訓邀約洽詢");
    const mailtoBody = encodeURIComponent(
      "Zack 您好，\n\n想與您洽詢合作事宜，基本資訊如下：\n・單位／公司名稱：\n・洽詢項目：\n・預計時程／人數：\n・聯絡方式：\n"
    );
    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      `${cfg.site.name} <${cfg.site.email}>`
    )}&su=${mailtoSubject}&body=${mailtoBody}`;

    const topicsHtml = cfg.contactSection.topics
      .map((t) => `<li>${esc(t)}</li>`)
      .join("");

    root.innerHTML = `
      ${pageHeroHtml(
        cfg.contactSection.eyebrow,
        cfg.contactSection.title,
        cfg.contactSection.lead
      )}
      <section class="reveal reveal-delay-1">
        <div class="bento-grid">
          <div class="card span-7">
            <span class="eyebrow">DIRECT CONTACT</span>
            <h2 class="card-title" style="margin-top: 8px;">企業合作與專案洽詢</h2>
            <p class="card-desc">歡迎直接透過電子郵件聯繫，信件中可簡述貴司需求、預計時程與參與人數。</p>
            <div class="contact-email-box">
              <span class="contact-email-text">${esc(cfg.site.email)}</span>
              <button type="button" class="btn btn-secondary btn-sm" id="copy-email-btn">複製信箱</button>
            </div>
            <div class="card-actions-row">
              <a class="btn btn-primary" ${linkAttrs(
                gmailHref
              )}>用 Gmail 網頁寄信${ICONS.arrowUpRight}</a>
            </div>
          </div>

          <div class="card span-5">
            <span class="eyebrow">INQUIRY TOPICS</span>
            <h2 class="card-title" style="margin-top: 8px;">可洽詢合作項目</h2>
            <ul class="feature-list">${topicsHtml}</ul>
          </div>
        </div>
      </section>

      <section class="reveal reveal-delay-2">
        ${sectionHeaderHtml(
          cfg.socialSection.eyebrow,
          cfg.socialSection.title
        )}
        ${socialGridHtml(cfg.socialSection)}
      </section>
    `;

    const copyBtn = document.getElementById("copy-email-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(cfg.site.email);
          copyBtn.textContent = "已複製";
          setTimeout(() => {
            copyBtn.textContent = "複製信箱";
          }, 1800);
        } catch {
          window.location.href = `mailto:${cfg.site.email}`;
        }
      });
    }
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  function init() {
    const cfg = window.SITE_CONFIG;
    if (!cfg) return;

    const page = document.body.dataset.page || "home";
    const root = document.getElementById("page-root");

    // Hold paint briefly until web fonts settle so Top Nav & Hero never jump
    const needsFontWait =
      document.fonts && document.fonts.status !== "loaded";

    if (needsFontWait) {
      document.body.classList.add("fonts-pending");
    }

    renderHeader(cfg, page);
    renderFooter(cfg);

    if (root) {
      switch (page) {
        case "column":
          renderColumnPage(cfg, root);
          break;
        case "article":
          renderArticlePage(cfg, root);
          break;
        case "tools":
          renderToolsPage(cfg, root);
          break;
        case "tool":
          renderToolDetailPage(cfg, root);
          break;
        case "github":
          renderGithubPage(cfg, root);
          break;
        case "services":
          renderServicesPage(cfg, root);
          break;
        case "courses":
          renderCoursesPage(cfg, root);
          break;
        case "contact":
          renderContactPage(cfg, root);
          break;
        case "home":
        default:
          renderHomePage(cfg, root);
          break;
      }
    }

    if (needsFontWait) {
      const revealNow = () => document.body.classList.remove("fonts-pending");
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]).then(revealNow, revealNow);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
