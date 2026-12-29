# LuckyTop 交接

## v008 · 陀螺轉動與停下（定案追溯）

只補定案依據與驗收索引，未變更產品。見 [知識庫第一層](KNOWLEDGE.md) 的 `keep-lucky-top` 與 [驗收範圍](../tools/test-profile.json)。相關修改先對照原例、邊界和恢復步驟。裝置能力另驗，索引不代表實機通過。


## v001 首次發布交接

使用者已明確同意 v001 本機存檔、推送、Pages 發布及同步清單。使用 [peterkuo/LuckyTop](https://github.com/peterkuo/LuckyTop) 公開儲存庫、main 根目錄及 [正式入口](https://peterkuo.github.io/LuckyTop/)。品牌 LuckyTop，副標 *3D Fortune-Telling Spinning Top*。首次發行的歷史清單為空。發布和驗收結果依 [Pages 部署紀錄](https://github.com/peterkuo/LuckyTop/deployments)、[main 提交紀錄](https://github.com/peterkuo/LuckyTop/commits/main/) 和本機稽核紀錄核對。

下列各節依歷次開發階段保留。預覽階段尚未取得的 Git 和發布授權已由本次明確指示更新。後續發行仍須當次授權，先核對實際部署和版號。實機、統計後台及搜尋收錄須另行驗收。

## 2026-12-20 同輪 v001　整顆 3D 與品牌

- 使用者看過原影片，指出傾倒時外圈和中柱看似分離，已同意改用真實 3D 幾何、固定鏡頭和單一剛體。沿用外觀、操作、完整旋轉和 v001。選定品牌 LuckyTop 搭配 *3D Fortune-Telling Spinning Top*。英文副標放問號、靜態網頁標題與描述、README。執行時的分頁標題與安裝、目錄名稱仍隨 18 種語言切換。公開前仍要處理同名風險，見 RIGHTS。
- studio.js 產生從軸尖到玉頂的單一封閉表面，共 12,544 個三角形。每幀使用同一正交旋轉矩陣、固定正投影相機和深度緩衝。WebGL 以單次索引繪製，無法啟用或遺失繪圖環境時改以相同網格的軟體渲染。Canvas 2D 負責木紋、貼圖、陰影和合成。無新外部套件或載入。取代下文早期以部件分開投影的做法。
- motion.js 共用模型外形尺寸，每秒 180 步，依最低點在軸尖、下緣倒角和刻面之間轉移支撐。近似滑動、進動、翻倒、回彈與搖晃。單幀最多補算 50 毫秒，遇嚴重掉幀優先保留連續動作。已修正特定角度底錐穿桌和握柄超出直向螢幕。物理模型未做真實材料參數校準。
- 下方歷次紀錄保留作對照。本輪 Node 23/23，含邊界閉合、連通性、法線繞向、旋轉矩陣正交、模型最低點、側邊界與讀面。固定種子 8,000 次讀值為 1028、1024、998、962、1024、977、1014、973。另抽查 3,200 組起速及煞停的尺寸範圍，最大水平距中心 137.38 模型單位，直向限值約 146.2。
- 本輪 Edge 無頭瀏覽器測過下列 12 種觸控及 3 種桌面尺寸、多語和離線。WebGL 與強制停用 WebGL 均成功。減少動態開啟時實測側面著地前有 25 個不同的傾倒畫面。另從區網入口以 390×844 受控時鐘每 32 毫秒取樣，錄下完整無聲示範，8.80 至 10.30 秒傾倒到停穩，47 幀均不同，另做三倍慢動作。這是動作驗證，無法推論手機實機幀率。
- 重新整理本機分頁，舊單檔需重新下載。未建立 Git、未提交、未發布。共用庫仍回覆 App not enrolled，待首次 Git 授權及建立 HEAD 後辦理。待測項目包括 Safari 與 Android 實機的順暢度、音效、握持、安裝和正式站更新。

- 共用清單刷新遭自動審核拒絕，原因為跨專案寫入未獲當次授權。唯讀核對現有清單仍有正確的 LuckyTop 本機路徑、v001 和空白正式網址。已從該區網路徑載入新 3D 模型錄影。未改動共用清單，待獲准後再刷新核對時間。

## 2026-12-20 新產品 v001

- 來源為 LuckyTop 專屬對話，使用者已確認手機平板優先、電腦完整可玩、版面與手勢、每面一句短祝福、閒置方案 D，並明確同意實作。首次預覽 v001，尚無 Git 或 GH 授權，未初始化 Git、未暫存、未提交、未發布。下一步請使用者試玩並詢問「要不要 git & gh？」。
- 參考使用者提供的構想與參考圖、[The Strong 的多面陀螺](https://www.museumofplay.org/toys/top/)與[上方面讀值玩法](https://baneslibraries.co.uk/teetotum-game/)。實物用手指捻短柄，停下後讀朝上的面。數位版保留木桌、黃銅八面、綠色頂飾和陰影。首次以近直立姿態等候，側躺後留在原處，下一次起轉自動扶正。
- 高頻操作允許左右手在大片桌面滑動，速度與方向影響自轉。順撥加速、反撥減速或反轉、點一下啟動或煞停，免捏握柄。低頻音效和說明在上方，語言在說明內，無轉運紀錄、重設或獎懲。結果重排在陀螺下方方便讀取。滑鼠拖曳、方向鍵、空白鍵或 Enter 可玩。切到背景或開啟說明暫停。所有動態偏好都完整播放主動觸發的旋轉。
- 檔案分工與產品取捨。motion.js 固定每秒 180 步，近似摩擦、軸傾斜與進動、側邊接觸和阻尼回穩，釋放角及起速略有隨機變化。以姿態求朝上刻面，無預設結果。studio.js 用 Canvas 2D 作立體正投影、自製紋理和文字表面，非完整剛體接觸求解。app.js 管手勢、狀態機串接、在地文字及 Web Audio，系統支援才短震。僅 LuckyTop.language 和 LuckyTop.sound 保存於本機。字型依裝置而異。
- 以 webapp-kit 的 common.mjs 產生未提交工作檔。.webapp-kit、規則快照及專案文件已準備。同步共用規範 6c860f22c0c1。無新通用偏好。首次開工及交接查詢 inbox 和 audit report 都回 App not enrolled。登記必須有獨立 Git HEAD，首次獲准 Git 後需依 docs/AUDIT.md、docs/DISPATCH.md 登記本 App、指定收件對話、收件及基準驗收。本輪無稽核編號，沒有既往週期可補。
- 本機準備、測試、預覽、圖示、安裝資訊、發布指令見 README。每次改動重跑 node tools/prepare-preview.mjs，同輪維持 v001。網站瀏覽器開啟自動查版，安裝模式在問號手動更新。sw.js 分開兩份快取，site.js 避免進行中及已停下的結果遭更新打斷。下載的 offline.html 固定版本，不含外部載入或統計。歷史版本只在展開時讀索引，首發清單空白。封存與排除流程見 README 與 docs/RIGHTS.md。
- 本機共用 webApps.html 已列 LuckyTop v001，實測本機及同一電腦區網入口。HTTP 區網預覽沒有 Service Worker，請用下載單檔離線。未同步公開目錄，正式站尚未建立，預定目的地核對進度見下方。Git 獲准才建立 main，GH 另確認。正式發布前複核名稱、網址、About、README 站點與目錄、SEO、網站地圖、統計路徑。Google 驗證待提供。taione 統計只驗證模擬攔截，正式送達及後台未驗收。

## 同輪修正 v001　完整旋轉

- 使用者反映看不到旋轉，確認即使系統開啟「減少動態效果」，LuckyTop 也保留完整自轉、減速、搖晃、倒下及停穩過程。這是產品專屬決定。移除 app.js 直接算完所有物理步驟的分支。控制模式、物理參數、文字淡入淡出與震動的既有設定都保留，未改系統設定。
- 修正前用 Edge 區網頁開啟減少動態，起轉後 10 幀皆為同一停穩畫面。修改後以 tools/prepare-preview.mjs 重建同版單檔。新增 tools/browser-test.mjs 取樣 Canvas 中央像素、確認旋轉中祝福尚未出現並驗收倒下與停穩。兩種動態偏好在本機網頁、區網網頁和斷網單檔各取 10 幀，均有 10 張相異畫面。完整瀏覽器測試及 20 項 Node 測試通過。已由區網入口錄下 Edge 模擬 390×844、減少動態開啟時的一次完整輕點旋轉。實機待測。舊的固定離線檔須重新下載，已開啟的預覽分頁須重載。仍未授權 Git 或 GH。

## 同輪補齊共通規範 v001

- 使用者明確要求保留版號、外觀和操作。保留木桌、陀螺、姿勢 D、手勢、完整旋轉及原有控制位置。補齊 18 語言的鎖屏、切換 App、靜音與更新說明。音效啟動失敗可切換重試。註冊或初次快取失敗時顯示下載備案。提示不攔截手勢，可再從問號查看。無 Service Worker 的 HTTP 預覽僅在問號說明限制。
- 主畫面版只有明確按更新才查新版。完成時要在前景、說明仍開著且尚未轉過才立即重載，其他情況延後到下次啟動。分開顯示套用中、已下載、已是最新版與失敗。統計告知放在正式站問號頁尾。
- GitHub CLI 唯讀確認登入帳號 peterkuo 及[公開目錄](https://peterkuo.github.io/webApps/)。查詢 peterkuo/LuckyTop 回 404。沿用原統計設定，以 https://peterkuo.github.io/LuckyTop/ 為預定入口。README 標明預定，index.html、site.js 與 sitemap.xml 含自動入口和 18 個語言網址。canonical 只採用支援的語言代碼，排除其他參數和片段。正式站上線才可核對公開可達性、Search Console、統計請求及後台。
- [名稱初查](RIGHTS.md)發現同名、用途相近的行動 App。保留本機名，公開前請確認名稱及目的地。如變更，連同 README、SEO、統計、測試、識別名稱及網址一起核對。Git 及 GH 尚未授權。正式稽核登記仍待獨立 Git HEAD，8 項適用的共用靜態探測均通過，未提交稽核回條。

### 實物操作對照

對照上列 The Strong 及多面陀螺玩法。實物沒有按鍵，捻柄起轉，待停穩讀朝上面，再捻即可重玩。手機單手、平板桌面和電腦使用情境沿用已確認配置。共用功能仍在問號內。

| 操作 | 實物做法 | 保留理由與誤觸復原 |
| --- | --- | --- |
| 桌面撥動、點按與鍵盤 | 捻柄，碰觸可減速 | 一次撥動可選方向。點一下免精準捏握，鍵盤可替代觸控。誤煞可再撥，停穩可直接重轉。免另設啟動或重設鍵。 |
| 音效 | 無靜音鍵 | 一次點按可安靜把玩，移入說明需多開關一次且會暫停。再按可恢復，狀態可由輔助技術讀取。 |
| 問號與關閉 | 無對應操作 | 點一次查看說明並暫停，再點關閉可回到原結果或轉動。保留明顯出口，免依賴鍵盤或特殊手勢。 |

## 本機驗證

- Node 24，node --test tools/verify.mjs tools/top.test.mjs，21/21 通過。固定種子 8000 次輕點分布依序為 1025、1006、962、1008、995、1000、993、1011。全部停穩，姿態與讀值吻合，非相等機率保證。其他覆蓋加減速反轉、起身、18 語系、下載、版本封存隔離、兩種快取及更新失敗保留、統計參數等。
- Edge 無頭瀏覽器，tools/browser-test.mjs 通過。觸控與尺寸模擬涵蓋 390×844、320×568、844×390、568×320、820×1180、1180×820、375×1024、360×800、800×360、800×1280、1280×800、600×960。桌面 1440×900、710×900、340×680。走過撥動、點按、說明暫停、重轉、鍵盤與縮放。抽看繁中、英文、阿拉伯文畫面。18 語言切換、結果保留、安裝資訊、RTL、語言直達、手動及自動、靜音記憶、空歷史清單皆通過。
- Ctrl+S 和問號下載與建置內容一致，複製到空暫存資料夾，以全新斷網環境 file 開啟，測過切語言、重載、減少動態和轉動，無 HTTP 請求。瀏覽器離線快取重開成功。另用 Edge 模擬 standalone 確認手動更新同版、斷網失敗保留、離線重開可轉。
- 本輪用 Edge 模擬不支援快取、註冊失敗、初次快取失敗與重試成功、Web Audio 建立或恢復失敗。提示可切換語言、仍能起轉。驗證區網 19 個入口的語言、canonical 和 v001，離線檔與本機一致。一般及減少動態的網頁和單檔各取 10 幀均不同。
- 另以臨時本機伺服器在記憶體中模擬不同版號，Edge 共用同一設定檔的分頁及模擬主畫面版，使用實際 Service Worker。瀏覽器先升級，主畫面仍留舊版，故意中斷資源下載保留結果，重試後下次開啟才升級。待機時立即套用通過，斷網時兩種模式各自重開到正確版本。磁碟與預覽均維持 v001。
- 仍待實機依序測 iPhone Safari、iPad Safari、Android 手機及平板 Chrome，含主畫面新增與名稱、頂端安全區與工具列、分割畫面、握持舒適、反覆操作、聲音音量、震動和流暢度。無文字輸入框。多語譯意待母語者複核。實際跨版本升級和歷史下載待有已發布前版。

## v002 · 直接更名

- LuckyTop 移至 [lucky-top](https://peterkuo.github.io/lucky-top/)，保留 Git 歷史、舊版封存與原有偏好儲存鍵。舊圖示可能需要從新網址重新加入主畫面。後續使用新專案名稱，較早的紀錄沿用當時路徑。

## v003 · 公開目錄連結

- 已發布提交 `ec07e0b`，於 README 補上既有 `/webApps/` 公開目錄連結並封存 `history/v002.html`。

## v004 · R042 補齊與知識庫建立

- **查核日期與基準**：2026-12-25，對照 `webapp-kit` 規範 `b580bef6604c`；使用者已授權本輪 `git` 存檔與 `gh` 發布並同步兩份清單。
- **目前進度與變動**：
  - 補齊 **R042**：頁首新增獨立可選取純文字 `.version-line` 並排 `#version` 與 `.author-mark`（`by TaiOne`，`dir="ltr"`，顯式覆寫 `pointer-events: auto; user-select: text; -webkit-user-select: text; -webkit-touch-callout: default`，Tab 跳過且點擊不觸發起轉）；「？」頁尾最底新增 18 語系 `#moreApps` 連結（`https://peterkuo.github.io/webApps/`，`target="_blank"`，`rel="noopener noreferrer"`，觸控高 ≥ 44px，含 `moreAppsLabel` 無障礙「另開分頁」說明）。
  - 更新 `tools/history.mjs` 與 `tools/verify.mjs`：精準只放行唯一一筆 exact `#moreApps` 連結（對齊提案 `R045`），其餘 `href`/`src` 與外連維持嚴格封鎖；補上 R042 與外連拒絕測試。
  - 建立 `docs/KNOWLEDGE.md`（三層結構精簡版）並更新本交接檔；以 `node tools/prepare-preview.mjs` 編為 `v004` 並重建 `offline.html`。
  - 已向共通規範登記提案 **`R077`**（事件 `id: 2749`，request `lucky-top-5b5db598-r042-canvas-select-override`）：全螢幕畫布型 App 補上 R042 時須覆寫 `user-select` 與 `pointer-events` 防呆並納入自動化驗收。
- **測試方式與結果（本機）**：
  - 執行 `node --test tools/verify.mjs tools/top.test.mjs`：**24/24 PASS**（本機預覽請跑 `node tools/preview.mjs`，選用 Playwright 整合測試為 `node tools/browser-test.mjs http://127.0.0.1:4173/`）。
  - 靜態掃描：9 支 JS 語法全過、27 個 HTML `id` 無重複、`preview.mjs` 放行清單覆蓋 `sw.js` 全 33 檔、18 份 manifest 與 18 語系完整、`offline.html` 僅保留單一 `https://peterkuo.github.io/webApps/` 連結。
  - Edge 無頭瀏覽器（CDP，暫存驗證腳本測完已刪）：0 筆 `console.error` / `pageerror` / 失敗請求；桌面 `1280x800`、手機 `390x844`（含 `prefers-reduced-motion: reduce` 完整 8/8 幀旋轉）與 `320x568` RTL（`.version-line` 右界 `121`、`#sound` 左界 `211` 無重疊）均無溢位、`#help`/`#sound`/`#play` 可見且 ≥ 44px、`#language` 實寬 `167px` 無截字；旋轉→煞停→讀面→切語言不重抽→`localStorage`（`ja` + 靜音）重整還原、`history/index.json` 載入舊版、R042 選字／不可點／無焦點全過；`offline.html` 以 `file://` 開啟 0 筆 HTTP 請求並正常旋轉。
- **已知限制與待實機**：
  - 實機待測：iPhone Safari、iPad Safari、Android Chrome（安全區留白、工具列伸縮、單手握持、音效音量、震動、幀率、主畫面安裝與跨版手動更新）。
  - 18 語系新增 `moreApps` / `moreAppsLabel` 文案待母語者複核；Google Play 同名初查（`LuckyTop`）與 `LOG-0001` 祝福標點維持追蹤。
- **下一步（下次重啟對話再討論）**：
  - 追蹤共通規範提案 `R045`、`R077` 及正式站 R009／R042／GoatCounter 後台驗收。

## v005 · R053 分享鍵、R034 說明重點粗體與語系選單防截字

- **拍板與授權**：2026-12-25，使用者授權以專家角度定案、實作、提交並發布 `v005`。
- **實作內容**：
  - **R053 分享按鈕（方案 A，置於「？」說明頁頂端）**：守住 `AGENTS.md` 極簡主畫面不新增任何常駐按鈕；於 `<dialog>` 頂端新增 `#share`（高 ≥ 46px，18 語系 `share`／`shareCopied`／`shareFailed`）。停穩結果態時帶出當次面名、祝福與乾淨正式網址（由 `#moreApps` 相對解析 `../lucky-top/`，零寫死外網字串且離線單檔同享）；支援 `navigator.share` 與剪貼簿（含 dialog 內 `textarea` 備援）複製回饋。
  - **R034 使用說明重點粗體**：於 18 語系 `instructions` 與 `audioNote` 標記關鍵動作，以 `app.js` 安全 DOM 節點 `renderText()`（零 `innerHTML`）轉為 `<strong>` 粗體。
  - **`#language` 防截字**：`style.css` 新增桌機 `min-width: 112px; white-space: nowrap`、手機 `min-width: 7.4rem`。
  - **專家定案留存**：維持 `#caption { pointer-events: none }` 保住整片木桌撥動手感（分享文字交給 `#share`）、維持 18 語自然祝福標點（結案 `LOG-0001`）。
- **測試結果**：`node --test tools/verify.mjs tools/top.test.mjs` **25/25 PASS**；Edge 無頭瀏覽器驗證桌面 `1280x800`、手機 `390x844` RTL 與 `file://` `offline.html`（含 `#share` 原生分享與剪貼簿備援、R034 粗體與 `#language` 寬度）0 錯誤、無溢位。
- **已知限制與下一步**：待實機驗證 iOS/iPad Safari 與 Android Chrome（含系統分享面板、音效、震動、安裝更新）；若 `peterkuo.github.io:443` 連線受阻致清單同步未完，待恢復後於 `webapp-kit` 補跑 `node tools/publish-app.mjs lucky-top --sync`。

## v006 · R2 最新規範升級、UI 打磨、封存 `v005` 與 GitHub Actions CI

- **查核與授權**：2026-12-25，使用者全權委任依 `webapp-kit` 最新規範（`d6540e5`）升級、UI 打磨、封存舊版、`git commit`/`push` 發布（不更動 `webApps` 公開清單，由協調者統一批次同步）。
- **實作內容**：
  - **四層 `docs/KNOWLEDGE.md`**：重整為 `🎯 願景／憲法／真人原話` → `💡 給人看的技術真相與決策依據` → `⭐ 核心決策與踩坑解法` → `📥 近期收件區`（保留全部既有原則與決策，≤ 150 行）。
  - **穩健性底線（防禦性前端）**：`app.js` 新增安全 `readStore`/`writeStore`/`removeStore`（全包 `try/catch` 且維持 `getItem`/`setItem`/`removeItem` 以相容 `history.mjs` 隔離）與 `LuckyTop.prefs`（`schemaVersion: 1` JSON，讀到損毀自動降級回預設／舊鍵 `LuckyTop.language`、`LuckyTop.sound`）；新增全域 `error`／`unhandledrejection` 逃生出口 `#fatal`（18 語系 `errorFallback`、`reloadPage`、`resetSettings`，採 `history.go(0)` 重載以維持 `offline.html` 零 `location.reload` 規範，點擊重設僅清本 App 三個鍵）。
  - **系列一致性與 UI 專業打磨**：
    - `style.css` 導入共用 Design Tokens（`--bg`、`--surface`、`--ink`、`--accent`、`--line`、`--radius`、`--tap-min: 44px`）、`:focus-visible`、WCAG AA 對比度與 `@media (prefers-reduced-motion: reduce)`（僅停用非必要 UI 過渡，陀螺 3D 完整物理旋轉維持不變）。
    - `#share`（R053，`help-top`）改採呼應陀螺綠玉頂蓋的深玉綠 `--accent` 主視覺按鈕；原會下推版面的 4 秒文字 `#shareStatus` 改為 `dialog` 頂層 `position: fixed` **零版面擠動浮動膠囊 Toast，1.8 秒自動淡出**。
    - 補齊快捷鍵 `?` 開啟說明（搭配既有的 `Esc` 關彈窗與 `Ctrl/⌘+S` 下載離線單檔）；`dialog` 加柔和層次陰影、毛玻璃固定標題列、精緻 `#language`/`#offline`/`#update` 邊框與懸停回饋。
    - `index.html` 於 `<!-- web:head -->` 內補齊 Open Graph（`og:type`、`og:title`、`og:description`、`og:url`、`og:image`），零汙染 `offline.html`。
  - **CI 與煙霧腳本**：`tools/preview.mjs` 匯出 `isAllowedPreviewFile` 供 `tools/smoke.mjs`（Silent-on-Pass）共用，新增 `.github/workflows/verify.yml`（自動執行 `tools/verify.mjs`、`tools/top.test.mjs`、Playwright 桌機/手機無頭煙霧與部署後線上 Pages 巡檢）。
  - **版號與封存**：以 `tools/prepare-preview.mjs` 編至 `v006` 並重建 `offline.html`；以 `tools/history.mjs` 封存 `v005`（`c507cce5e504726d0efbe81fdb29868a513e73e0`）至 `history/v005.html` 與 `history/index.json`。
- **測試與驗收結果**：
  - 語法檢查：21 支 `.js`/`.mjs` 全過；`index.html`/`offline.html` 零重複 `id`、零外部執行期 CDN。
  - 單元與靜態測試：`node --test tools/verify.mjs tools/top.test.mjs` **26/26 PASS**（新增 R2 Tokens/OG/防禦性處理/快捷鍵/CI 回歸測試）。
  - 無頭瀏覽器（Edge CDP，暫存驗證腳本測完已刪）：
    - 桌機 `1280x800`：Tokens、OG、`v006`、R042 選字、`?`/`Esc`、旋轉與煞停、切語言不重抽、`#share` 浮動 Toast 零版面擠動且 1.8s 淡出、`history/index.json` 載入 `v005`、偏好重整還原、損毀 JSON 降級、`#fatal` 顯示與重設清除全過，0 預期外錯誤／HTTP 失敗／溢位。
    - 手機 `390x844`（RTL＋`prefers-reduced-motion: reduce`）：0 溢位、旋轉 **10/10 幀相異**、0 錯誤。
    - 離線單檔 `offline.html`（`file://`）：`v006`、0 筆 HTTP 請求、旋轉 **6/6 幀相異**、`#share` 網址相對解析正常。
- **已知限制與下一步**：
  - `webApps` 公開清單待協調者統一批次同步至 `v006`。
  - 實機待測：iOS/iPad Safari 與 Android Chrome（安全區留白、工具列伸縮、系統分享面板、音效、震動、安裝與跨版手動更新）；18 語新增 `errorFallback`/`reloadPage`/`resetSettings` 待母語者複核；Google Play 同名初查維持追蹤。

## v007 · 依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug 修繕

- **查核與授權**：2026-12-26，依 `docs/REVIEW.md`（原評分 77）與使用者授權進行全量自動化校準、測試驗證、`git commit` 與 `git push`（公開清單留待總控統一同步）。
- **實作內容**：
  - **Top 1（結果態條件式「分享此籤」＋祝願圖卡 PNG）**：主畫面待機與旋轉時維持零按鈕純淨木桌；唯獨停穩結果態（`rotor.mode === 'rest'`）於 `#caption` 內淡出 `#shareResult` 膠囊鈕（`pointer-events: auto`、≥ 44px 熱區、18 語 `shareResult`），點擊時以現有 `#walnut`＋`#top` 畫布本地合成 1080×1350 PNG 祝願明信片（`renderShareCard()`，支援 `navigator.share({ files })`，不支援時自動降級複製文字＋含語系參數網址至剪貼簿）；新增 `popover="manual"` 的 `#toast` 落實 R098 Top Layer Toast；「？」內 `#share` 於未抽籤時降為次要樣式，有結果態時才強調為玉綠色。
  - **Top 2（全方向撥動、煞停視覺提示與 `ResizeObserver` 防抖）**：`app.js` 放寬 `pointerup` 斜向／垂直手勢死區改用總位移 `Math.hypot(dx, dy) >= 10`；旋轉中輕點煞停補上輕量不攔截手勢的 `#brakeHint` 提示；`ResizeObserver` 改為 120ms 防抖避免拖曳視窗時連續重算 `walnut()` 卡頓。
  - **Top 3（瘦身 `<dialog>` 與修正頂距疊加）**：將 `<!-- web:install -->` 內的更新、離線下載、`#versions` 與雙平台安裝指南收進單一 `<details id="offlineTools">`（18 語 `offlineTools`，安裝模式自動展開以便手動更新），`offline.html` 維持乾淨替換為 `fixedVersion`；`style.css` `--top-gap` 調為 `clamp(16px, 3svh, 36px)` 避免與 `safe-area-inset-top` 雙重下推過多。
  - **版號與離線重建**：以 `node tools/prepare-preview.mjs` 編為 `v007` 並重建 `offline.html`；補齊 `tools/verify.mjs` 回歸測試。
- **測試與驗收結果**：
  - `node --test tools/verify.mjs tools/top.test.mjs`：**27/27 PASS**。
  - `stability-lint.mjs lucky-top`：**PASS（0 error, 0 warn）**。
  - `stability-smoke.mjs lucky-top`：**PASS（5/5 gates）**。
- **後續事項**：`webApps` 公開目錄同步已排隊（或待總控統一同步至 `v007`）。

- 2026-12-27 (v008): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
