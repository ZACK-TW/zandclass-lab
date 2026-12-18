# ZANDCLASS (`lab.zandclass.org`)

北歐極簡 × 低調奢華（Quiet Luxury）風格的個人品牌入口與 AI 實戰資源站，純靜態前端（HTML5 + CSS3 + Vanilla JS），完全符合 GitHub Pages 零建置部署規範。

## 網站架構

- `index.html` — **首頁（重點整合頁）**：
  1. Hero 個人識別區
  2. **AI 觀察專欄**（第一欄精選文章，點擊進入文章閱讀頁）
  3. **免費程式工具箱**（單行文字條列，最多 6 列 + 頁碼選單）
  4. **專案、模型與軟體探索**（單行文字條列，最多 6 列 + 頁碼選單）
  5. **核心服務 × 課程**（雙欄概述，點擊進入獨立詳細頁）
  6. **專書著作**（《智能轉型：AI 在商業世界的實踐指南》附博客來／誠品購書按鈕）
  7. **影音頻道、原創作品與社群追蹤**
- `column.html` / `article.html` — **AI 觀察專欄**列表頁（含分類篩選）與文章全文閱讀頁（`article.html?id=<slug>`）
- `tools.html` / `tool.html` — **免費程式工具箱**小卡簡述頁與工具使用說明頁（`tool.html?id=<id>`）
- `github.html` — **專案、模型與軟體探索**（依細分分類分區展示小卡簡述＋即時搜尋，涵蓋 GitHub 專案、Hugging Face 模型、Agent 技能與 AI 軟體）
- `services.html` — **核心服務**獨立詳述頁（整合舊官網四大服務與企業合作實績）
- `courses.html` — **AI 實戰課程**獨立詳述頁（整合文大推廣部合開課程、方格子專欄與企業內訓）
- `contact.html` — **與我聯繫**（合作洽詢、一鍵複製 Email、可洽詢主題與完整社群列表）

## 維護與 GitHub Pages 規範檔案

- `config.js` — 全站集中式資料檔（新增專欄文章、自製工具或研究專案／模型／軟體只需編輯此檔）
- `app.js` / `styles.css` — 共享導覽列、分頁渲染、條列頁碼與篩選邏輯
- `CNAME` / `.nojekyll` / `404.html` / `robots.txt` / `sitemap.xml` — GitHub Pages 標準設定檔
- `avatar.jpg` / `logo-bw.png` / `logo-wb.png` — 個人頭像與品牌幾何 Logo
- **舊官網按鈕開關**：於 `config.js` 將 `site.legacyWebsite` 改為 `""`，即可自動隱藏舊官網按鈕。
