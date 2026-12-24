# lucky-top 專案知識庫

> 最後壓縮日期：2026-12-25（初次建立）
> 本檔只記錄 `lucky-top` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- **產品名稱同名初查**：Google Play 已有 GoldVoyage 的 `LuckyTop`（見 `docs/RIGHTS.md`），目前以副標 *3D Fortune-Telling Spinning Top* 及獨立視覺區隔，公開風險仍需留意。

## 🏛️ 第一層：憲法原則（不可動底線）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。

- 陀螺必須是**單一封閉 3D 網格**（綠玉、中柱、刻字面、底錐共用同一剛體旋轉矩陣與固定正投影鏡頭），WebGL 與軟體深度緩衝兩條路徑模型一致。
- 即使系統開啟「**減少動態效果**」，仍必須完整播放起轉、減速、搖晃、倒下與停穩過程及中途手勢；僅文字淡入淡出與碰撞震動可依設定停用。
- **極簡主畫面（偏行動裝置單手把玩）**：僅保留胡桃木桌、八面黃銅陀螺、低調版本列（含 R042 `by TaiOne`）、音效與問號；語言放問號內，不加常駐品牌、結果履歷或重設按鈕。
- **閒置方案 D**：初見近直立待撥、停穩保持側躺、再撥直接起身；由最高面編號選取刻字與祝福，18 語順序一致，切語言不得重抽。
- 保留既有英文副標 *3D Fortune-Telling Spinning Top* 及舊儲存鍵 `LuckyTop.language`、`LuckyTop.sound`（`v002` 遷至 `/lucky-top/` 後不遷移使用者偏好）。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-20`｜3D 幾何與物理｜`studio.js` 產生 12,544 三角形單一網格，`motion.js` 共用 `TopMotion.shape` 以 1/180 秒固定步長模擬摩擦、進動、翻倒與搖晃；捨棄分開部件投影（傾倒會顯得分離）。
- `2026-12-20`｜離線與更新｜瀏覽器分頁開啟自動查版，主畫面安裝版採 `manual` 獨立快取僅於「？」手動更新；單檔 `offline.html` 固定版本、不載入統計；統計僅限正式站 `/lucky-top/` 送出 GoatCounter。
- `2026-12-21`｜路徑與目錄｜`v002` 由 `/LuckyTop/` 遷至 `/lucky-top/`（保留 Git 歷史與儲存鍵），`v003` 補齊 README 公開目錄連結。
- `2026-12-25`｜R042 補齊與發版（`v004`）｜頁首以獨立 `.version-line` 並排 `#version` 與 `.author-mark`（`by TaiOne`），「？」頁尾最底加入 18 語 `#moreApps` 連至公開目錄並加 `aria-label` 說明另開分頁；`tools/history.mjs` 與 `tools/verify.mjs` 只精準放行此單一連結（對齊提案 `R045`），其餘 `href`/`src` 維持嚴格封鎖；並已向共通規範登記提案 **`R077`**（`id: 2749`）補充畫布型 App 的 R042 選字／防穿透防呆。
- `2026-12-25`｜R053 分享鍵、R034 說明粗體與專家收斂（`v005`）｜採方案 A 將 `#share` 置於「？」頂端守住主畫面極簡（停穩態分享當次祝福＋由 `#moreApps` 相對解析的正式網址，避免在 `app.js` 寫死 `peterkuo.github.io` 觸發離線檢查失敗）；18 語 `instructions`/`audioNote` 以安全 DOM `renderText()`（零 `innerHTML`）轉 `<strong>`；補 `#language` 防截字 `min-width`/`white-space: nowrap`；拍板維持 `#caption { pointer-events: none }` 與 18 語自然標點（`LOG-0001` 結案）。

### 踩坑與解法（防重踩）
- `2026-12-20`｜開啟「減少動態效果」後直接跳到停穩｜原 `app.js` 有直接跑完物理步數的分支；已移除並於 `browser-test.mjs` 驗證旋轉中與倒下過程皆有多幀差異。
- `2026-12-20`｜傾倒時外圈與中柱看似分離／底錐穿桌｜改為單一封閉網格並讓 `motion.js` 共用 `TopMotion.shape` 計算最低支撐點，3,200+ 組範圍測試防直向裁切。
- `2026-12-25`｜R042 頂部署名受 `main { user-select: none }` 與 `header { pointer-events: none }` 影響無法選取複製｜在 `.version-line` 明確設定 `pointer-events: auto; user-select: text; -webkit-user-select: text; -webkit-touch-callout: default`，既可選字又不觸發 `#play` 起轉。
- `2026-12-25`｜補上 R042 `#moreApps` 後，原 `tools/verify.mjs` 與 `tools/history.mjs` 會因 `/(?:href|src)\s*=/i` 與 `peterkuo\.github\.io` 擋下離線檔與歷史封存｜以嚴格正則只放行唯一一筆 exact `#moreApps` 連結，重複、變造參數或其他外連仍一律拒絕。

## 📥 第三層：近期討論收件區（待壓縮）

> 日常討論拍板、解坑、換題或點名記錄時自動追加於此；滿 10 則、超過 180 行、滿 30 天或里程碑完成時壓縮上移並清空。

（已於 2026-12-25 `v005` 里程碑收斂清空；`LOG-0001`、R053、R034 與 `#caption` 選字均已拍板上移至第二層。）
