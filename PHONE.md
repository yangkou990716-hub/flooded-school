# 手機版維護

這版以 `main` 的 `ff50bf2` 為基準，接續 `origin/phone` 的 `a332878`。在 `web/index.html`，主要指標為粗略指標的裝置會啟動 `phone.js`，滑鼠仍走 `main.js`。兩邊共用玩家、世界、聲音和繪圖程式。

## 入口和操作

- `phone-touch.js` 處理雙指。左手走，推遠一點跑，右手轉頭，輕點互動。乾地和淺水可按右下角小跳。按住只跳一次，游泳時換成下潛和上浮。
- `phone.js` 用玩家的實際高度扣掉騰空高度來保存位置。白天暗處的適應由 `render.js` 呼叫共用的 `gloom.js`，手機入口也要預載它。
- 開場先準備主校舍與附近的 `s4`。首張畫面之後，`phone-near.js` 才接手排隊載入教室等區域。在慢速連線上，注意一開始就推第一間教室的門是否需要等候。

## 更新與驗證

從專案根目錄依序執行。打包圖片需要 Python 與 Pillow，`PYTHON` 可指定執行檔。瀏覽器測試需要 Chrome 與 `puppeteer-core`，可設定 `CHROME` 與 `NODE_MODULES`。截圖請存放在工作樹外。

1. 桌面烘焙資料更新後，執行 `node tools/phone/pack.mjs`，檢查 `web/data/phone/` 的差異。只重做特定區域時可附名稱，例如 `node tools/phone/pack.mjs main k2 k3`。
2. 執行 `node tools/phone/check.mjs`。若它列出共用程式的變動，逐檔核對手機入口、預載清單和觸控行為。
3. 執行 `node tools/phone/touch.mjs <截圖目錄>`，查看兩種方向的移動、小跳、進入暗廊和適應後的畫面。測試會分段設定起點，入廊這段從門外用觸控走進去。
4. 執行 `node tools/phone/walk.mjs 5`，檢查缺載、卡住、錯誤和著色器結果。這是加速巡走，不能用來推估 iPhone 幀率。
5. 確認共用檔案已核對並測過後，才用 `node tools/phone/check.mjs seen` 更新基準，接著重跑 `node tools/phone/check.mjs`。

## iPhone

用 Safari 開本機測試版。網址加上 `#phone`，或在左上角快速點五下切換讀數。測直橫向、跳躍與游泳鍵切換、暗處停留，以及切到相機 20 秒後再回來。截圖保留第一張圖時間、幀率、圖形記憶體、晶片中斷和錯誤數。實機 iPhone 行為與幀率沒驗到。
