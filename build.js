#!/usr/bin/env node
/**
 * ZANDCLASS | AI LAB — Static Pre-Renderer & AI Search (GEO/SEO) Generator
 * -------------------------------------------------------------------------
 * Zero-dependency Node.js build script.
 * Reads ./config.js and ./app.js, then outputs:
 *   1. Pre-rendered static HTML for all main pages (index, column, tools,
 *      github, services, courses, contact) + legacy compatibility shells
 *      (article.html, tool.html)
 *   2. Standalone canonical static pages:
 *        ./articles/<id>.html
 *        ./tool-guides/<id>.html
 *   3. Rich Schema.org JSON-LD per page (Person, Organization, WebSite,
 *      Article, SoftwareApplication, Service, Course, BreadcrumbList, Book)
 *   4. AI Search, Syndication & Crawler discovery files:
 *        ./robots.txt
 *        ./sitemap.xml
 *        ./rss.xml
 *        ./llms.txt
 *        ./llms-full.txt
 *
 * Usage:
 *   node build.js
 */

"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = __dirname;
const ASSET_VERSION = "20261228b";

const configSource = fs.readFileSync(path.join(ROOT, "config.js"), "utf8");
const appSource = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");

// Load SITE_CONFIG cleanly
const cfgSandbox = { window: {} };
vm.runInNewContext(configSource, cfgSandbox);
const CFG = cfgSandbox.window.SITE_CONFIG;

if (!CFG) {
  throw new Error("Failed to load window.SITE_CONFIG from config.js");
}

const SITE_ORIGIN = `https://${CFG.site.domain}`;
const TODAY_ISO = new Date().toISOString().slice(0, 10);

function escHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escXml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIsoDate(dotDate) {
  if (!dotDate) return TODAY_ISO;
  const m = String(dotDate).match(/^(\d{4})[.\-/](\d{1,2})(?:[.\-/](\d{1,2}))?$/);
  if (!m) return TODAY_ISO;
  const y = m[1];
  const mo = m[2].padStart(2, "0");
  const d = (m[3] || "01").padStart(2, "0");
  return `${y}-${mo}-${d}`;
}

function jsonLdTag(data) {
  const safeJson = JSON.stringify(data, null, 2).replace(/<\//g, "<\\/");
  return `    <script type="application/ld+json">\n${safeJson
    .split("\n")
    .map((line) => `    ${line}`)
    .join("\n")}\n    </script>`;
}

/**
 * Execute app.js in a minimal DOM sandbox to capture exact static HTML
 * for #site-header, #page-root (including sub-containers), and #site-footer.
 */
function prerenderPage({ page, base = ".", articleId = "", toolId = "", search = "" }) {
  const topNodes = {
    "site-header": { id: "site-header", innerHTML: "", addEventListener() {}, querySelectorAll() { return []; } },
    "page-root": { id: "page-root", innerHTML: "", addEventListener() {}, querySelectorAll() { return []; } },
    "site-footer": { id: "site-footer", innerHTML: "", addEventListener() {}, querySelectorAll() { return []; } },
  };
  const subNodes = Object.create(null);

  function getEl(id) {
    if (topNodes[id]) return topNodes[id];
    if (!subNodes[id]) {
      subNodes[id] = {
        id,
        innerHTML: "",
        addEventListener() {},
        querySelectorAll() { return []; },
        setAttribute() {},
        classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      };
    }
    return subNodes[id];
  }

  const dataset = { page, base };
  if (articleId) dataset.articleId = articleId;
  if (toolId) dataset.toolId = toolId;

  const documentMock = {
    readyState: "complete",
    title: "",
    fonts: { status: "loaded", ready: Promise.resolve() },
    body: {
      dataset,
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    },
    getElementById: getEl,
    querySelector() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
  };

  const sandbox = {
    window: {
      SITE_CONFIG: CFG,
      __PRERENDER__: true,
      location: { search: search || "", href: SITE_ORIGIN },
    },
    document: documentMock,
    URLSearchParams,
    encodeURIComponent,
    decodeURIComponent,
    setTimeout,
    clearTimeout,
    Promise,
    navigator: {},
    console,
  };

  vm.runInNewContext(appSource, sandbox);

  let rootHtml = topNodes["page-root"].innerHTML;
  for (const [id, node] of Object.entries(subNodes)) {
    if (!node.innerHTML) continue;
    const re = new RegExp(`(<div[^>]*\\bid="${id}"[^>]*>)(\\s*</div>)`);
    if (re.test(rootHtml)) {
      rootHtml = rootHtml.replace(re, `$1${node.innerHTML}$2`);
    }
  }

  return {
    title: documentMock.title,
    headerHtml: topNodes["site-header"].innerHTML.trim(),
    rootHtml: rootHtml.trim(),
    footerHtml: topNodes["site-footer"].innerHTML.trim(),
  };
}

const INTRO_HEAD_SCRIPT = `    <script>
      (function () {
        var p = new URLSearchParams(location.search);
        var reduced =
          window.matchMedia &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var nav =
          window.performance &&
          performance.getEntriesByType &&
          performance.getEntriesByType("navigation")[0];
        var isReload = nav
          ? nav.type === "reload"
          : !!(window.performance && performance.navigation && performance.navigation.type === 1);
        var sameOrigin = false;
        try {
          if (document.referrer) {
            sameOrigin = new URL(document.referrer).origin === location.origin;
          }
        } catch (e) {}
        if (
          p.get("intro") !== "0" &&
          !reduced &&
          (p.get("intro") === "1" ||
            isReload ||
            (!sameOrigin && !sessionStorage.getItem("zandclass_intro_seen")))
        ) {
          document.documentElement.classList.add("intro-active");
        }
      })();
    </script>`;

function buildHtmlDocument({
  title,
  description,
  canonicalUrl,
  ogType = "website",
  ogImage = `${SITE_ORIGIN}/avatar.jpg`,
  robotsMeta = "index, follow, max-image-preview:large, max-snippet:-1",
  page,
  base = ".",
  articleId = "",
  toolId = "",
  includeIntro = false,
  jsonLd = null,
  headerHtml,
  rootHtml,
  footerHtml,
}) {
  const asset = (p) => `${base}/${p}`;
  const dataAttrs = [
    `data-page="${escHtml(page)}"`,
    base !== "." ? `data-base="${escHtml(base)}"` : "",
    articleId ? `data-article-id="${escHtml(articleId)}"` : "",
    toolId ? `data-tool-id="${escHtml(toolId)}"` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const extraScripts = includeIntro
    ? `    <script src="${asset(`intro-fourier.js?v=${ASSET_VERSION}`)}"></script>\n`
    : "";

  return `<!DOCTYPE html>
<html lang="zh-Hant">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escHtml(title)}</title>
    <meta name="description" content="${escHtml(description)}" />
    <meta name="robots" content="${escHtml(robotsMeta)}" />
    <meta name="theme-color" content="#1b1f21" />
    <link rel="canonical" href="${escHtml(canonicalUrl)}" />
    <link rel="alternate" type="application/rss+xml" href="${SITE_ORIGIN}/rss.xml" title="${escHtml(CFG.profile.title)} — ${escHtml(CFG.column.title)} RSS" />
    <link rel="alternate" type="text/plain" href="${SITE_ORIGIN}/llms.txt" title="LLMs.txt — AI 網站導覽" />

    <!-- Open Graph / Social Sharing -->
    <meta property="og:type" content="${escHtml(ogType)}" />
    <meta property="og:url" content="${escHtml(canonicalUrl)}" />
    <meta property="og:site_name" content="${escHtml(CFG.profile.title)}" />
    <meta property="og:locale" content="zh_TW" />
    <meta property="og:title" content="${escHtml(title)}" />
    <meta property="og:description" content="${escHtml(description)}" />
    <meta property="og:image" content="${escHtml(ogImage)}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escHtml(title)}" />
    <meta name="twitter:description" content="${escHtml(description)}" />
    <meta name="twitter:image" content="${escHtml(ogImage)}" />

    <link rel="icon" type="image/png" href="${asset("logo-bw.png")}" />
    <link rel="apple-touch-icon" href="${asset("logo-bw.png")}" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Noto+Sans+TC:wght@300;400;500;600&family=Noto+Serif+TC:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=block"
      rel="stylesheet"
    />
    <link rel="stylesheet" href="${asset(`styles.css?v=${ASSET_VERSION}`)}" />
${jsonLd ? `${jsonLdTag(jsonLd)}\n` : ""}${includeIntro ? `${INTRO_HEAD_SCRIPT}\n` : ""}  </head>
  <body ${dataAttrs}>
    <header class="site-header" id="site-header">
${headerHtml}
    </header>

    <main class="page-shell">
      <div class="page-stack" id="page-root">
${rootHtml}
      </div>
    </main>

    <div class="site-footer-wrap" id="site-footer">
${footerHtml}
    </div>

${extraScripts}    <script src="${asset(`config.js?v=${ASSET_VERSION}`)}"></script>
    <script src="${asset(`app.js?v=${ASSET_VERSION}`)}"></script>
  </body>
</html>
`;
}

/* ==========================================================================
   Structured Data (JSON-LD) Builders
   ========================================================================== */
const sameAsLinks = [];
if (CFG.site.legacyWebsite) sameAsLinks.push(CFG.site.legacyWebsite);
if (CFG.column.vocusUrl) sameAsLinks.push(CFG.column.vocusUrl);
for (const group of CFG.socialSection.groups || []) {
  for (const item of group.links || group.items || []) {
    if (item.href && /^https?:\/\//i.test(item.href)) {
      sameAsLinks.push(item.href);
    }
  }
}

const PERSON_ENTITY = {
  "@type": "Person",
  "@id": `${SITE_ORIGIN}/#zack`,
  name: "吳嘉偉",
  alternateName: ["Zachary Wu", "Zack", "Zack 吳嘉偉"],
  jobTitle: "AI 商業應用整合與培訓顧問、影音製作人",
  description: CFG.profile.tagline,
  image: `${SITE_ORIGIN}/author-zack.jpg`,
  email: `mailto:${CFG.site.email}`,
  url: `${SITE_ORIGIN}/`,
  worksFor: { "@id": `${SITE_ORIGIN}/#organization` },
  sameAs: Array.from(new Set(sameAsLinks)),
};

const ORG_ENTITY = {
  "@type": "Organization",
  "@id": `${SITE_ORIGIN}/#organization`,
  name: "ZANDCLASS 永續雅創",
  alternateName: ["ZANDCLASS", "ZANDCLASS | AI LAB"],
  url: `${SITE_ORIGIN}/`,
  logo: `${SITE_ORIGIN}/logo-bw.png`,
  email: CFG.site.email,
  founder: { "@id": `${SITE_ORIGIN}/#zack` },
  description:
    "沙漏時計‧永續雅創 — 專注於 AI 商業應用整合、企業內訓、多語系商業影音製作與實務工作流研究的實驗室與知識平台。",
  sameAs: Array.from(new Set(sameAsLinks)),
};

const WEBSITE_ENTITY = {
  "@type": "WebSite",
  "@id": `${SITE_ORIGIN}/#website`,
  url: `${SITE_ORIGIN}/`,
  name: "ZANDCLASS | AI LAB",
  alternateName: "ZANDCLASS 永續雅創 AI 實驗室",
  inLanguage: "zh-Hant",
  description: CFG.profile.tagline,
  publisher: { "@id": `${SITE_ORIGIN}/#organization` },
};

const BOOK_ENTITY = {
  "@type": "Book",
  "@id": `${SITE_ORIGIN}/#book`,
  name: "智能轉型：AI 在商業世界的實踐指南",
  inLanguage: "zh-Hant",
  author: [
    { "@type": "Person", name: "徐竹先 Steve" },
    { "@id": `${SITE_ORIGIN}/#zack` },
    { "@type": "Person", name: "宇智愛 Uchi Ai" },
  ],
  publisher: { "@type": "Organization", name: "一品文化出版社" },
  description: CFG.bookSection.description,
  url: (CFG.bookSection.actions && CFG.bookSection.actions[0] && CFG.bookSection.actions[0].href) || SITE_ORIGIN,
};

function breadcrumbLd(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      WEBSITE_ENTITY,
      ORG_ENTITY,
      PERSON_ENTITY,
      BOOK_ENTITY,
      {
        "@type": "ItemList",
        name: "AI 觀察專欄最新文章",
        itemListElement: CFG.column.items.map((a, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `${SITE_ORIGIN}/articles/${encodeURIComponent(a.id)}.html`,
          name: a.title,
        })),
      },
    ],
  };
}

function columnJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url: `${SITE_ORIGIN}/column.html`,
        name: `${CFG.column.title}｜${CFG.site.name}`,
        description: CFG.column.lead,
        inLanguage: "zh-Hant",
        isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: CFG.column.items.length,
          itemListElement: CFG.column.items.map((a, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: `${SITE_ORIGIN}/articles/${encodeURIComponent(a.id)}.html`,
            name: a.title,
          })),
        },
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.column.title, url: `${SITE_ORIGIN}/column.html` },
      ]),
    ],
  };
}

function articleJsonLd(article) {
  const url = `${SITE_ORIGIN}/articles/${encodeURIComponent(article.id)}.html`;
  const isoDate = toIsoDate(article.date);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        url,
        headline: article.title,
        description: article.summary,
        articleSection: article.category,
        inLanguage: "zh-Hant",
        datePublished: isoDate,
        dateModified: isoDate,
        image: `${SITE_ORIGIN}/avatar.jpg`,
        author: {
          "@type": "Person",
          name: "Zachary Wu (Zack 吳嘉偉)",
          url: `${SITE_ORIGIN}/`,
        },
        publisher: {
          "@type": "Organization",
          name: "ZANDCLASS 永續雅創",
          logo: {
            "@type": "ImageObject",
            url: `${SITE_ORIGIN}/logo-bw.png`,
          },
        },
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.column.title, url: `${SITE_ORIGIN}/column.html` },
        { name: article.title, url },
      ]),
    ],
  };
}

function toolsJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url: `${SITE_ORIGIN}/tools.html`,
        name: `${CFG.toolsSection.title}｜${CFG.site.name}`,
        description: CFG.toolsSection.lead,
        inLanguage: "zh-Hant",
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: CFG.toolsSection.items.length,
          itemListElement: CFG.toolsSection.items.map((t, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            url: `${SITE_ORIGIN}/tool-guides/${encodeURIComponent(t.id)}.html`,
            name: t.title,
          })),
        },
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.toolsSection.title, url: `${SITE_ORIGIN}/tools.html` },
      ]),
    ],
  };
}

function toolDetailJsonLd(tool) {
  const url = `${SITE_ORIGIN}/tool-guides/${encodeURIComponent(tool.id)}.html`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: tool.title,
        url,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: tool.platform || "Windows",
        softwareVersion: tool.version || undefined,
        description: tool.overview || tool.shortDesc,
        downloadUrl: tool.downloadUrl,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "TWD",
        },
        author: {
          "@type": "Person",
          name: "Zachary Wu (Zack 吳嘉偉)",
          url: `${SITE_ORIGIN}/`,
        },
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.toolsSection.title, url: `${SITE_ORIGIN}/tools.html` },
        { name: tool.title, url },
      ]),
    ],
  };
}

function githubJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        url: `${SITE_ORIGIN}/github.html`,
        name: `${CFG.githubExplore.title}｜${CFG.site.name}`,
        description: CFG.githubExplore.lead,
        inLanguage: "zh-Hant",
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.githubExplore.title, url: `${SITE_ORIGIN}/github.html` },
      ]),
    ],
  };
}

function servicesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        url: `${SITE_ORIGIN}/services.html`,
        name: `${CFG.servicesSection.title}｜${CFG.site.name}`,
        description: CFG.servicesSection.lead,
        inLanguage: "zh-Hant",
      },
      {
        "@type": "OfferCatalog",
        name: "ZANDCLASS 核心專業服務",
        itemListElement: (CFG.servicesSection.items || []).map((s) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: s.title,
            description: s.summary,
            provider: { "@id": `${SITE_ORIGIN}/#organization` },
            areaServed: "TW",
          },
        })),
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.servicesSection.title, url: `${SITE_ORIGIN}/services.html` },
      ]),
    ],
  };
}

function coursesJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ItemList",
        name: CFG.coursesSection.title,
        description: CFG.coursesSection.lead,
        itemListElement: (CFG.coursesSection.items || []).map((c, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          item: {
            "@type": "Course",
            name: c.title,
            description: c.summary,
            url: c.href,
            provider: {
              "@type": "Organization",
              name: c.partner || "ZANDCLASS 永續雅創",
            },
            inLanguage: "zh-Hant",
          },
        })),
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.coursesSection.title, url: `${SITE_ORIGIN}/courses.html` },
      ]),
    ],
  };
}

function contactJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ContactPage",
        url: `${SITE_ORIGIN}/contact.html`,
        name: `${CFG.contactSection.title}｜${CFG.site.name}`,
        description: CFG.contactSection.lead,
        inLanguage: "zh-Hant",
        mainEntity: ORG_ENTITY,
      },
      breadcrumbLd([
        { name: "首頁", url: `${SITE_ORIGIN}/` },
        { name: CFG.contactSection.title, url: `${SITE_ORIGIN}/contact.html` },
      ]),
    ],
  };
}

/* ==========================================================================
   Generate All Static HTML Pages
   ========================================================================== */
function writePage(relPath, html) {
  const fullPath = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, "utf8");
}

function buildAllPages() {
  const sitemapEntries = [];

  // 1. Main 7 pages
  const mainPages = [
    {
      file: "index.html",
      page: "home",
      canonical: `${SITE_ORIGIN}/`,
      title: "ZANDCLASS | AI LAB — 沙漏時計・永續雅創",
      description:
        `ZANDCLASS | AI LAB（Zack 吳嘉偉）— AI 商業應用整合與培訓、影音製作人。整合 AI 觀察專欄、免費程式工具箱、${CFG.githubExplore.title}、核心服務與實戰課程。`,
      includeIntro: true,
      jsonLd: homeJsonLd(),
      priority: "1.0",
      changefreq: "weekly",
    },
    {
      file: "column.html",
      page: "column",
      canonical: `${SITE_ORIGIN}/column.html`,
      title: `${CFG.column.title}｜${CFG.site.name}`,
      description: CFG.column.lead,
      jsonLd: columnJsonLd(),
      priority: "0.9",
      changefreq: "weekly",
    },
    {
      file: "tools.html",
      page: "tools",
      canonical: `${SITE_ORIGIN}/tools.html`,
      title: `${CFG.toolsSection.title}｜${CFG.site.name}`,
      description: CFG.toolsSection.lead,
      jsonLd: toolsJsonLd(),
      priority: "0.9",
      changefreq: "weekly",
    },
    {
      file: "github.html",
      page: "github",
      canonical: `${SITE_ORIGIN}/github.html`,
      title: `${CFG.githubExplore.title}｜${CFG.site.name}`,
      description: CFG.githubExplore.lead,
      jsonLd: githubJsonLd(),
      priority: "0.85",
      changefreq: "weekly",
    },
    {
      file: "services.html",
      page: "services",
      canonical: `${SITE_ORIGIN}/services.html`,
      title: `${CFG.servicesSection.title}｜${CFG.site.name}`,
      description: CFG.servicesSection.lead,
      jsonLd: servicesJsonLd(),
      priority: "0.85",
      changefreq: "monthly",
    },
    {
      file: "courses.html",
      page: "courses",
      canonical: `${SITE_ORIGIN}/courses.html`,
      title: `${CFG.coursesSection.title}｜${CFG.site.name}`,
      description: CFG.coursesSection.lead,
      jsonLd: coursesJsonLd(),
      priority: "0.85",
      changefreq: "monthly",
    },
    {
      file: "contact.html",
      page: "contact",
      canonical: `${SITE_ORIGIN}/contact.html`,
      title: `${CFG.contactSection.title}｜${CFG.site.name}`,
      description: CFG.contactSection.lead,
      jsonLd: contactJsonLd(),
      priority: "0.7",
      changefreq: "monthly",
    },
  ];

  for (const p of mainPages) {
    const rendered = prerenderPage({ page: p.page, base: "." });
    const html = buildHtmlDocument({
      title: p.title,
      description: p.description,
      canonicalUrl: p.canonical,
      page: p.page,
      base: ".",
      includeIntro: Boolean(p.includeIntro),
      jsonLd: p.jsonLd,
      headerHtml: rendered.headerHtml,
      rootHtml: rendered.rootHtml,
      footerHtml: rendered.footerHtml,
    });
    writePage(p.file, html);
    sitemapEntries.push({
      loc: p.canonical,
      lastmod: TODAY_ISO,
      changefreq: p.changefreq,
      priority: p.priority,
    });
  }

  // 2. Standalone Static Article Pages: ./articles/<id>.html
  const articlesDir = path.join(ROOT, "articles");
  fs.mkdirSync(articlesDir, { recursive: true });
  const expectedArticleFiles = new Set();

  for (const article of CFG.column.items) {
    const fileName = `${article.id}.html`;
    expectedArticleFiles.add(fileName);
    const canonical = `${SITE_ORIGIN}/articles/${encodeURIComponent(article.id)}.html`;
    const rendered = prerenderPage({
      page: "article",
      base: "..",
      articleId: article.id,
    });
    const html = buildHtmlDocument({
      title: `${article.title}｜${CFG.column.title}｜${CFG.site.name}`,
      description: article.summary,
      canonicalUrl: canonical,
      ogType: "article",
      page: "article",
      base: "..",
      articleId: article.id,
      jsonLd: articleJsonLd(article),
      headerHtml: rendered.headerHtml,
      rootHtml: rendered.rootHtml,
      footerHtml: rendered.footerHtml,
    });
    writePage(path.join("articles", fileName), html);
    sitemapEntries.push({
      loc: canonical,
      lastmod: toIsoDate(article.date),
      changefreq: "monthly",
      priority: "0.85",
    });
  }

  // Remove stale generated article files if any
  for (const existing of fs.readdirSync(articlesDir)) {
    if (existing.endsWith(".html") && !expectedArticleFiles.has(existing)) {
      fs.unlinkSync(path.join(articlesDir, existing));
    }
  }

  // 3. Standalone Static Tool Guide Pages: ./tool-guides/<id>.html
  const toolsDir = path.join(ROOT, "tool-guides");
  fs.mkdirSync(toolsDir, { recursive: true });
  const expectedToolFiles = new Set();

  for (const tool of CFG.toolsSection.items) {
    const fileName = `${tool.id}.html`;
    expectedToolFiles.add(fileName);
    const canonical = `${SITE_ORIGIN}/tool-guides/${encodeURIComponent(tool.id)}.html`;
    const rendered = prerenderPage({
      page: "tool",
      base: "..",
      toolId: tool.id,
    });
    const html = buildHtmlDocument({
      title: `${tool.title} — 使用說明｜${CFG.site.name}`,
      description: tool.overview || tool.shortDesc,
      canonicalUrl: canonical,
      page: "tool",
      base: "..",
      toolId: tool.id,
      jsonLd: toolDetailJsonLd(tool),
      headerHtml: rendered.headerHtml,
      rootHtml: rendered.rootHtml,
      footerHtml: rendered.footerHtml,
    });
    writePage(path.join("tool-guides", fileName), html);
    sitemapEntries.push({
      loc: canonical,
      lastmod: toIsoDate(tool.date),
      changefreq: "monthly",
      priority: "0.8",
    });
  }

  for (const existing of fs.readdirSync(toolsDir)) {
    if (existing.endsWith(".html") && !expectedToolFiles.has(existing)) {
      fs.unlinkSync(path.join(toolsDir, existing));
    }
  }

  // 4. Legacy query-param compatibility shells (article.html & tool.html)
  // Keep working for any old ?id= links, marked noindex so canonical pages rank cleanly.
  const firstArticle = CFG.column.items[0];
  if (firstArticle) {
    const rendered = prerenderPage({
      page: "article",
      base: ".",
      articleId: firstArticle.id,
    });
    writePage(
      "article.html",
      buildHtmlDocument({
        title: `${firstArticle.title}｜${CFG.column.title}｜${CFG.site.name}`,
        description: firstArticle.summary,
        canonicalUrl: `${SITE_ORIGIN}/articles/${encodeURIComponent(firstArticle.id)}.html`,
        ogType: "article",
        robotsMeta: "noindex, follow",
        page: "article",
        base: ".",
        headerHtml: rendered.headerHtml,
        rootHtml: rendered.rootHtml,
        footerHtml: rendered.footerHtml,
      })
    );
  }

  const firstTool = CFG.toolsSection.items[0];
  if (firstTool) {
    const rendered = prerenderPage({
      page: "tool",
      base: ".",
      toolId: firstTool.id,
    });
    writePage(
      "tool.html",
      buildHtmlDocument({
        title: `${firstTool.title} — 使用說明｜${CFG.site.name}`,
        description: firstTool.overview || firstTool.shortDesc,
        canonicalUrl: `${SITE_ORIGIN}/tool-guides/${encodeURIComponent(firstTool.id)}.html`,
        robotsMeta: "noindex, follow",
        page: "tool",
        base: ".",
        headerHtml: rendered.headerHtml,
        rootHtml: rendered.rootHtml,
        footerHtml: rendered.footerHtml,
      })
    );
  }

  return sitemapEntries;
}

/* ==========================================================================
   Generate robots.txt, sitemap.xml, llms.txt, llms-full.txt
   ========================================================================== */
function buildRobotsTxt() {
  const content = `# ZANDCLASS | AI LAB (${SITE_ORIGIN})
# Explicitly welcoming search engines and AI search/retrieval crawlers

User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Applebot
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
  fs.writeFileSync(path.join(ROOT, "robots.txt"), content, "utf8");
}

function buildSitemapXml(entries) {
  const urlsXml = entries
    .map(
      (e) => `  <url>
    <loc>${escXml(e.loc)}</loc>
    <lastmod>${escXml(e.lastmod)}</lastmod>
    <changefreq>${escXml(e.changefreq)}</changefreq>
    <priority>${escXml(e.priority)}</priority>
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml, "utf8");
}

function buildLlmsTxt() {
  const lines = [];
  lines.push(`# ${CFG.profile.title} — ${CFG.profile.eyebrow}`);
  lines.push("");
  lines.push(`> ${CFG.profile.tagline}`);
  lines.push("");
  lines.push(`- 創辦人與作者：吳嘉偉（Zachary Wu / Zack）— ${CFG.profile.subtitle}`);
  lines.push(`- 網站網址：${SITE_ORIGIN}/`);
  lines.push(`- RSS 訂閱源（支援閱讀器與 Email 自動推播）：${SITE_ORIGIN}/rss.xml`);
  lines.push(`- 完整純文字知識庫：${SITE_ORIGIN}/llms-full.txt`);
  lines.push(`- 官方聯絡信箱：${CFG.site.email}`);
  if (CFG.site.legacyWebsite) {
    lines.push(`- 品牌主站：${CFG.site.legacyWebsite}`);
  }
  lines.push("");

  lines.push("## 核心頁面");
  lines.push("");
  lines.push(`- [首頁總覽](${SITE_ORIGIN}/): 整合最新 AI 觀察專欄、免費工具箱、${CFG.githubExplore.title}、核心服務、課程與專書著作。`);
  lines.push(`- [AI 觀察專欄](${SITE_ORIGIN}/column.html): ${CFG.column.lead}（共 ${CFG.column.items.length} 篇）`);
  lines.push(`- [免費程式工具箱](${SITE_ORIGIN}/tools.html): ${CFG.toolsSection.lead}`);
  lines.push(`- [${CFG.githubExplore.title}](${SITE_ORIGIN}/github.html): 精選 ${CFG.githubExplore.items.length} 項開源專案、開放模型、Agent 技能與 AI 軟體，涵蓋 ${CFG.githubExplore.categories.length} 大分類。`);
  lines.push(`- [核心服務與合作實績](${SITE_ORIGIN}/services.html): ${CFG.servicesSection.lead}`);
  lines.push(`- [實戰課程與講座](${SITE_ORIGIN}/courses.html): ${CFG.coursesSection.lead}`);
  lines.push(`- [與我聯繫](${SITE_ORIGIN}/contact.html): 企業內訓邀約、專案合作洽詢與官方社群頻道。`);
  lines.push("");

  lines.push("## AI 觀察專欄文章");
  lines.push("");
  for (const a of CFG.column.items) {
    lines.push(
      `- [${a.title}](${SITE_ORIGIN}/articles/${encodeURIComponent(a.id)}.html) (${a.category}｜${a.date}): ${a.summary}`
    );
  }
  lines.push("");

  lines.push("## 免費程式工具箱");
  lines.push("");
  for (const t of CFG.toolsSection.items) {
    lines.push(
      `- [${t.title}](${SITE_ORIGIN}/tool-guides/${encodeURIComponent(t.id)}.html): ${t.shortDesc}`
    );
  }
  lines.push("");

  lines.push("## 核心服務項目");
  lines.push("");
  for (const s of CFG.servicesSection.items || []) {
    lines.push(`- **${s.title}**：${s.summary}`);
  }
  lines.push("");

  lines.push("## 實戰課程與著作");
  lines.push("");
  for (const c of CFG.coursesSection.items || []) {
    lines.push(`- [${c.title}](${c.href})（${c.partner}）：${c.summary}`);
  }
  lines.push(`- **${CFG.bookSection.title}**（${CFG.bookSection.authors}）：${CFG.bookSection.description}`);
  lines.push("");

  fs.writeFileSync(path.join(ROOT, "llms.txt"), lines.join("\n"), "utf8");
}

function buildLlmsFullTxt() {
  const lines = [];
  lines.push(`# ${CFG.profile.title} — 完整網站內容彙編（llms-full.txt）`);
  lines.push("");
  lines.push(`> ${CFG.profile.tagline}`);
  lines.push("");
  lines.push(`- 主站：${SITE_ORIGIN}/`);
  lines.push(`- 作者與講師：吳嘉偉（Zachary Wu / Zack）｜${CFG.profile.subtitle}`);
  lines.push(`- 聯絡信箱：${CFG.site.email}`);
  lines.push(`- 最後更新：${TODAY_ISO}`);
  lines.push("");

  // Services
  lines.push("---");
  lines.push("## 核心服務與合作實績");
  lines.push("");
  lines.push(CFG.servicesSection.lead);
  lines.push("");
  for (const s of CFG.servicesSection.items || []) {
    lines.push(`### ${s.title}`);
    lines.push(s.summary);
    for (const d of s.details || []) {
      lines.push(`- ${d}`);
    }
    lines.push("");
  }
  if (CFG.servicesSection.caseStudies && CFG.servicesSection.caseStudies.length) {
    lines.push("### 合作實績");
    for (const cs of CFG.servicesSection.caseStudies) {
      lines.push(`- **${cs.client}**：${cs.scope}`);
    }
    lines.push("");
  }

  // Courses & Book
  lines.push("---");
  lines.push("## 實戰課程、學員回饋與專書著作");
  lines.push("");
  for (const c of CFG.coursesSection.items || []) {
    lines.push(`### ${c.title}`);
    lines.push(`- 合作單位：${c.partner}｜形式：${c.format}｜講師：${c.instructors}`);
    lines.push(`- 連結：${c.href}`);
    lines.push(`- 簡介：${c.summary}`);
    for (const h of c.highlights || []) {
      lines.push(`  - ${h}`);
    }
    lines.push("");
  }
  if (CFG.coursesSection.studentFeedback && CFG.coursesSection.studentFeedback.length) {
    lines.push("### 學員回饋");
    for (const fb of CFG.coursesSection.studentFeedback) {
      lines.push(`> 「${fb.quote}」 — ${fb.student}（${fb.course}）`);
    }
    lines.push("");
  }
  lines.push(`### ${CFG.bookSection.title}`);
  lines.push(`- 作者：${CFG.bookSection.authors}`);
  lines.push(`- 簡介：${CFG.bookSection.description}`);
  for (const a of CFG.bookSection.actions || []) {
    lines.push(`- ${a.label}：${a.href}`);
  }
  lines.push("");

  // Free Tools
  lines.push("---");
  lines.push("## 免費程式工具箱");
  lines.push("");
  for (const t of CFG.toolsSection.items) {
    lines.push(`### ${t.title}`);
    lines.push(`- 頁面：${SITE_ORIGIN}/tool-guides/${encodeURIComponent(t.id)}.html`);
    lines.push(`- 下載：${t.downloadUrl}`);
    lines.push(`- 說明：${t.overview || t.shortDesc}`);
    if (t.highlights && t.highlights.length) {
      lines.push("- 主要特色：");
      for (const h of t.highlights) lines.push(`  - ${h}`);
    }
    if (t.requirements && t.requirements.length) {
      lines.push("- 系統需求：");
      for (const r of t.requirements) lines.push(`  - ${r}`);
    }
    if (t.steps && t.steps.length) {
      lines.push("- 安裝與使用步驟：");
      t.steps.forEach((st, idx) => lines.push(`  ${idx + 1}. ${st}`));
    }
    lines.push("");
  }

  // Full Articles
  lines.push("---");
  lines.push(`## AI 觀察專欄全文（共 ${CFG.column.items.length} 篇）`);
  lines.push("");
  for (const a of CFG.column.items) {
    lines.push(`### ${a.title}`);
    lines.push(`- 網址：${SITE_ORIGIN}/articles/${encodeURIComponent(a.id)}.html`);
    lines.push(`- 分類：${a.category}｜日期：${a.date}｜作者：Zachary Wu (Zack)`);
    lines.push(`- 摘要：${a.summary}`);
    lines.push("");
    for (const sec of a.sections || []) {
      lines.push(`#### ${sec.heading}`);
      lines.push("");
      for (const p of sec.paragraphs || []) {
        lines.push(p);
        lines.push("");
      }
      if (sec.statRow && sec.statRow.length) {
        for (const st of sec.statRow) {
          lines.push(`- **${st.value}**｜${st.label}${st.note ? `（${st.note}）` : ""}`);
        }
        lines.push("");
      }
      if (sec.barChart && sec.barChart.bars && sec.barChart.bars.length) {
        if (sec.barChart.title) lines.push(`*${sec.barChart.title}*`);
        for (const b of sec.barChart.bars) {
          const disp = b.display || `${b.value}${sec.barChart.unit || "%"}`;
          lines.push(`- ${b.label}：**${disp}**${b.note ? `（${b.note}）` : ""}`);
        }
        if (sec.barChart.source) lines.push(`資料來源：${sec.barChart.source}`);
        lines.push("");
      }
      if (sec.flowChart && sec.flowChart.steps && sec.flowChart.steps.length) {
        if (sec.flowChart.title) lines.push(`*${sec.flowChart.title}*`);
        lines.push(
          sec.flowChart.steps
            .map((st) => `**${st.title}**（${st.desc}）`)
            .join(" → ")
        );
        lines.push("");
      }
      if (sec.cards && sec.cards.length) {
        for (const c of sec.cards) {
          lines.push(`- **${c.tag ? `[${c.tag}] ` : ""}${c.title}**：${c.desc}`);
        }
        lines.push("");
      }
      if (sec.bullets && sec.bullets.length) {
        for (const b of sec.bullets) {
          lines.push(`- **${b.term || ""}** ${b.text}`);
        }
        lines.push("");
      }
      if (sec.table && sec.table.headers && sec.table.rows) {
        if (sec.table.caption) lines.push(`*${sec.table.caption}*`);
        lines.push(`| ${sec.table.headers.join(" | ")} |`);
        lines.push(`| ${sec.table.headers.map(() => "---").join(" | ")} |`);
        for (const row of sec.table.rows) {
          lines.push(`| ${row.join(" | ")} |`);
        }
        lines.push("");
      }
      if (sec.callout) {
        if (sec.callout.title) lines.push(`> **${sec.callout.title}**`);
        if (sec.callout.text) lines.push(`> ${sec.callout.text}`);
        if (sec.callout.code) {
          lines.push("```");
          lines.push(sec.callout.code);
          lines.push("```");
        }
        lines.push("");
      }
      for (const p of sec.afterParagraphs || []) {
        lines.push(p);
        lines.push("");
      }
      if (sec.quote) {
        lines.push(`> ${sec.quote}`);
        lines.push("");
      }
    }
  }

  // Project, Model & Software Explorer categories summary
  lines.push("---");
  lines.push(`## ${CFG.githubExplore.title}（共 ${CFG.githubExplore.items.length} 項精選專案、模型與軟體）`);
  lines.push("");
  for (const cat of CFG.githubExplore.categories) {
    const repos = CFG.githubExplore.items.filter((r) => r.categoryId === cat.id);
    lines.push(`### ${cat.name}（${repos.length} 項）`);
    lines.push(cat.desc);
    for (const r of repos) {
      lines.push(`- [${r.name}](${r.href})：${r.summary}`);
    }
    lines.push("");
  }

  fs.writeFileSync(path.join(ROOT, "llms-full.txt"), lines.join("\n"), "utf8");
}

function renderArticleEmailSafeHtml(article, articleUrl) {
  const parts = [];
  if (article.summary) {
    parts.push(
      `<blockquote style="margin:0 0 18px 0;padding:12px 16px;background:#f6f5f1;border-left:4px solid #1b1f21;color:#333;line-height:1.7;"><strong>核心摘要：</strong>${escHtml(article.summary)}</blockquote>`
    );
  }

  for (const sec of article.sections || []) {
    if (sec.heading) {
      parts.push(`<h2 style="margin:22px 0 10px 0;font-size:18px;color:#1b1f21;">${escHtml(sec.heading)}</h2>`);
    }
    for (const p of sec.paragraphs || []) {
      parts.push(`<p style="margin:0 0 12px 0;line-height:1.8;color:#262626;">${escHtml(p)}</p>`);
    }
    if (sec.statRow && sec.statRow.length) {
      parts.push(
        `<ul style="margin:0 0 14px 0;padding-left:20px;line-height:1.75;color:#262626;">` +
          sec.statRow
            .map((st) => `<li><strong>${escHtml(st.value)}</strong> — ${escHtml(st.label)}${st.note ? `（${escHtml(st.note)}）` : ""}</li>`)
            .join("") +
          `</ul>`
      );
    }
    if (sec.bullets && sec.bullets.length) {
      parts.push(
        `<ul style="margin:0 0 14px 0;padding-left:20px;line-height:1.75;color:#262626;">` +
          sec.bullets
            .map((b) => `<li>${b.term ? `<strong>${escHtml(b.term)}</strong> ` : ""}${escHtml(b.text)}</li>`)
            .join("") +
          `</ul>`
      );
    }
    if (sec.cards && sec.cards.length) {
      parts.push(
        `<ul style="margin:0 0 14px 0;padding-left:20px;line-height:1.75;color:#262626;">` +
          sec.cards
            .map((c) => `<li><strong>${c.tag ? `[${escHtml(c.tag)}] ` : ""}${escHtml(c.title)}</strong>：${escHtml(c.desc)}</li>`)
            .join("") +
          `</ul>`
      );
    }
    if (sec.callout && (sec.callout.title || sec.callout.text)) {
      parts.push(
        `<div style="margin:12px 0 14px 0;padding:12px 14px;background:#f8f9fa;border:1px solid #e2e5e9;border-radius:8px;line-height:1.7;">` +
          (sec.callout.title ? `<div style="font-weight:700;margin-bottom:4px;">${escHtml(sec.callout.title)}</div>` : "") +
          (sec.callout.text ? `<div>${escHtml(sec.callout.text)}</div>` : "") +
          `</div>`
      );
    }
    for (const p of sec.afterParagraphs || []) {
      parts.push(`<p style="margin:0 0 12px 0;line-height:1.8;color:#262626;">${escHtml(p)}</p>`);
    }
    if (sec.quote) {
      parts.push(
        `<blockquote style="margin:12px 0 14px 0;padding:8px 14px;border-left:3px solid #999;color:#444;font-style:italic;">${escHtml(sec.quote)}</blockquote>`
      );
    }
  }

  parts.push(
    `<p style="margin:24px 0 0 0;padding-top:14px;border-top:1px solid #e5e5e5;"><a href="${escHtml(articleUrl)}" style="color:#1d4ed8;font-weight:600;text-decoration:none;">前往 ZANDCLASS | AI LAB 閱讀完整互動圖表版本 →</a></p>`
  );

  return parts.join("\n").replace(/]]>/g, "]]]]><![CDATA[>");
}

function buildRssXml() {
  const articles = [...(CFG.column.items || [])];
  // Sort newest first by ISO date while keeping original order for same-day series
  articles.sort((a, b) => toIsoDate(b.date).localeCompare(toIsoDate(a.date)));

  const itemsXml = articles
    .map((article, idx) => {
      const url = `${SITE_ORIGIN}/articles/${encodeURIComponent(article.id)}.html`;
      const iso = toIsoDate(article.date);
      // Offset minutes slightly so same-day series articles keep distinct deterministic pubDates
      const minutes = String(Math.max(0, 59 - (idx % 60))).padStart(2, "0");
      const pubDate = new Date(`${iso}T09:${minutes}:00+08:00`).toUTCString();
      const contentHtml = renderArticleEmailSafeHtml(article, url);
      return `    <item>
      <title>${escXml(article.title)}</title>
      <link>${escXml(url)}</link>
      <guid isPermaLink="true">${escXml(url)}</guid>
      <pubDate>${escXml(pubDate)}</pubDate>
      <dc:creator>${escXml("Zachary Wu (Zack 吳嘉偉)")}</dc:creator>
      <category>${escXml(article.category || CFG.column.title)}</category>
      <description>${escXml(article.summary || "")}</description>
      <content:encoded><![CDATA[${contentHtml}]]></content:encoded>
    </item>`;
    })
    .join("\n");

  const newestDate = articles.length
    ? new Date(`${toIsoDate(articles[0].date)}T09:59:00+08:00`).toUTCString()
    : new Date().toUTCString();

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escXml(`${CFG.profile.title} — ${CFG.column.title}`)}</title>
    <link>${escXml(`${SITE_ORIGIN}/column.html`)}</link>
    <description>${escXml(CFG.column.lead)}</description>
    <language>zh-Hant-TW</language>
    <lastBuildDate>${escXml(newestDate)}</lastBuildDate>
    <atom:link href="${escXml(`${SITE_ORIGIN}/rss.xml`)}" rel="self" type="application/rss+xml" />
    <image>
      <url>${escXml(`${SITE_ORIGIN}/logo-bw.png`)}</url>
      <title>${escXml(`${CFG.profile.title} — ${CFG.column.title}`)}</title>
      <link>${escXml(`${SITE_ORIGIN}/`)}</link>
    </image>
${itemsXml}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(ROOT, "rss.xml"), xml, "utf8");
  return articles.length;
}

/* ==========================================================================
   Run Build
   ========================================================================== */
const sitemapEntries = buildAllPages();
buildRobotsTxt();
buildSitemapXml(sitemapEntries);
const rssCount = buildRssXml();
buildLlmsTxt();
buildLlmsFullTxt();

console.log(`Built ${sitemapEntries.length} canonical static HTML pages + legacy shells.`);
console.log(`Generated robots.txt, sitemap.xml (${sitemapEntries.length} URLs), rss.xml (${rssCount} items), llms.txt, and llms-full.txt.`);
