# lucky-top 專案知識庫

> 最後壓縮日期：2026-12-25（R2 `v006` 升級為四層結構）
> 本檔為 `lucky-top` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- **產品名稱同名初查**：Google Play 已有 GoldVoyage 的 `LuckyTop`（見 `docs/RIGHTS.md`），目前以副標 *3D Fortune-Telling Spinning Top* 及獨立視覺區隔，公開風險仍需留意。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 定案索引 keep-lucky-top

**陀螺轉動與停下**　單一封閉立體陀螺，整體轉動、搖晃、自然停下。減少動態仍保留必要的旋轉過程。

回測方式　直向撥動到停止，核對面與字一起轉、結果方向與標點。另開減少動態驗一次。

依據為本層原有決議與交接。歷史對照 v003（ec07e0bb0d819bc17b9ff8a03f98b2e276df57e1），僅作相關行為參考。v008 核對。回測方式是驗證建議，不能推定真人核准整版。

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 在手機、平板與電腦上重現一顆質感溫潤的胡桃木桌八面黃銅占卜陀螺，輕撥或輕點即享短暫放鬆與一句日常祝福；極簡零干擾、離線可用、無帳號無追蹤負擔。

### 🏛️ 不可動憲法原則
- 陀螺必須是**單一封閉 3D 網格**（綠玉、中柱、刻字面、底錐共用同一剛體旋轉矩陣與固定正投影鏡頭），WebGL 與軟體深度緩衝兩條路徑模型一致。
- 即使系統開啟「**減少動態效果**」，仍必須完整播放起轉、減速、搖晃、倒下與停穩過程及中途手勢；僅文字淡入淡出、彈窗／Toast 過渡與碰撞震動依設定停用。
- **極簡主畫面（偏行動裝置單手把玩）**：僅保留胡桃木桌、八面黃銅陀螺、低調版本列（含 R042 `by TaiOne`）、音效與問號；語言與分享放問號內，不加常駐品牌、結果履歷或重設按鈕。
- **閒置方案 D**：初見近直立待撥、停穩保持側躺、再撥直接起身；由最高面編號選取刻字與祝福，18 語順序一致，切語言不得重抽。
- 保留既有英文副標 *3D Fortune-Telling Spinning Top* 及舊儲存鍵 `LuckyTop.language`、`LuckyTop.sound`（`v002` 遷至 `/lucky-top/` 後不遷移使用者偏好）。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-20`：反映傾倒時外圈與中柱看似分離 → 拍板改用真實 3D 單一剛體網格與固定鏡頭。
- `2026-12-20`：反映開啟「減少動態效果」時看不到旋轉 → 拍板即使系統開啟減少動態效果仍保留完整自轉、減速、搖晃、倒下與停穩過程。
- `2026-12-25`：授權以專家角度定案 R053 分享鍵位置（守住主畫面極簡置於「？」頂端）、R034 說明重點粗體及維持 `#caption { pointer-events: none }`。
- `2026-12-25`：授權全面升級 R2 最新規範（`webapp-kit` `d6540e5`）、UI 打磨、自動封存舊版、補 CI 與發布 `v006`。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-20`｜單一 3D 網格＋雙渲染路徑｜`studio.js` 自製 12,544 三角形封閉表面與貼圖，無外部 3D 引擎（零 CDN）；WebGL 失敗時自動退回相同網格的軟體深度緩衝｜代價：啟動需建立網格與木紋貼圖，但換取零依賴與極高離線壽命。
- `2026-12-20`｜1/180 秒近似剛體物理｜`motion.js` 共用 `TopMotion.shape` 近似摩擦、進動、翻倒與搖晃，未以真實材質參數校準｜影響：屬放鬆小玩具，不保證完全等機率或占卜效力（固定種子 8,000 次抽樣分佈落於 962～1028）。
- `2026-12-20`｜雙快取隔離與歷史封存｜瀏覽器分頁開啟自動查版，主畫面安裝版採 `manual` 快取僅於「？」手動更新；`offline.html` 固定版本不更新，`history/vXXX.html` 加掛 CSP `default-src 'none'` 並將 `localStorage` 前綴隔離為 `archive:LuckyTop:vXXX:`｜代價：不可在 `offline.html` 引入外部資源或非 `getItem/setItem/removeItem` 的儲存 API。
- `2026-12-20`｜統計與隱私邊界｜僅正式站 `https://peterkuo.github.io/lucky-top/` 線上瀏覽送出固定路徑 `/lucky-top/` 至 GoatCounter，排除網址參數、片段與操作紀錄；本機預覽與離線單檔完全略過。
- `2026-12-25`｜儲存 schema 與逃生出口｜`v006` 新增 `LuckyTop.prefs`（`schemaVersion: 1` JSON）並保留舊鍵 `LuckyTop.language`／`LuckyTop.sound`；全部讀寫包 `try/catch`，JSON 損毀自動降級回預設／舊鍵不白屏。未預期例外觸發底部低調 `#fatal` 逃生提示，以 `history.go(0)` 重載或清除本 App 儲存鍵（不用 `localStorage.clear()` 或 `location.reload()`，以相容 `history.mjs` 隔離與 `verify.mjs` 禁止自動重載檢查）。
- `2026-12-25`｜自動化驗證與 CI｜`.github/workflows/verify.yml` 在每次 push/PR 跑 `tools/verify.mjs`、`tools/top.test.mjs` 與 Playwright `tools/smoke.mjs`（桌機 `1280x800`＋手機 `390x844`、損毀 prefs 降級、`?`/`Esc`）。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-20`｜3D 幾何與物理｜`studio.js`＋`motion.js` 共用 `TopMotion.shape`；捨棄分開部件投影（傾倒會顯得分離）。
- `2026-12-20`｜離線與更新｜瀏覽器自動查版 vs 安裝版手動更新；固定單檔 `offline.html` 零外部 CDN 與統計。
- `2026-12-21`｜路徑與目錄｜`v002` 遷至 `/lucky-top/`（保留 Git 歷史與儲存鍵），`v003` 補 README 公開目錄連結。
- `2026-12-25`｜R042 補齊（`v004`）｜頁首獨立 `.version-line` 並排 `#version` 與 `by TaiOne`；「？」頁尾 `#moreApps` 連公開目錄；`verify.mjs`/`history.mjs` 精準放行唯一一筆 `#moreApps`（對齊提案 `R045`），已登記提案 `R077`（`id: 2749`）。
- `2026-12-25`｜R053 分享、R034 粗體與 `#language` 防截字（`v005`）｜`#share` 置於「？」頂端（由 `#moreApps` 相對解析正式網址，避免硬編網域）；`renderText()`（零 `innerHTML`）轉粗體；`#language` 桌機 `min-width: 112px`。
- `2026-12-25`｜R2 規範升級、UI 打磨與 CI（`v006`）｜補齊共用 CSS Design Tokens、`og:type/title/description/url/image`（置於 `<!-- web:head -->` 不汙染 `offline.html`）、玉綠色 `#share` 按鈕與零版面擠動 1.8 秒淡出 Toast、快捷鍵 `?` 開說明／`Esc` 關彈窗、防禦性 `LuckyTop.prefs` `schemaVersion: 1`、`#fatal` 自救逃生出口（18 語）、毛玻璃固定標題列、`tools/smoke.mjs` 與 GitHub Actions CI。

### 踩坑與解法（防重踩）
- `2026-12-20`｜開啟「減少動態效果」後跳到停穩｜已移除直接算完物理步數的分支；`browser-test.mjs` 與煙霧驗證均檢查旋轉多幀差異。
- `2026-12-20`｜傾倒時部件分離／底錐穿桌｜改單一封閉網格並共用 `TopMotion.shape` 計算最低支撐點。
- `2026-12-25`｜R042 頂部署名無法選字｜`.version-line` 須顯式覆寫 `pointer-events: auto; user-select: text; -webkit-user-select: text; -webkit-touch-callout: default`。
- `2026-12-25`｜`verify.mjs`／`history.mjs` 嚴格檢查｜`offline.html` 不可含 `location.reload`、外部網址（除唯一 `#moreApps`）或非 `getItem/setItem/removeItem` 的 `localStorage` 呼叫；`style.css` 不可含 `url(` 或 `@import`；`app.js` 不可含 `innerHTML`；OG tag 須放在 `<!-- web:head -->` 內。
- `2026-12-25`｜原 `#shareStatus` 顯示時會下推 `<label>` 且停留 4 秒｜改為 `dialog` 頂層 `position: fixed` 浮動膠囊 Toast，零擠動且 1.8 秒自動淡出。

## 📥 第四層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題、收尾或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

（已於 2026-12-25 `v006` 里程碑收斂清空；R2 升級、四層結構改造、UI 打磨與 CI 皆已上移至第二、三層。）


## 領域與參考關係

```knowledge-links
{"app":"lucky-top","domain":"擬真陀螺","families":[],"links":[]}
```
