# 圖書館（分支 `library`，從 tag `v2` 開）

**狀態：進行中**

## 下一個動作（照這行接著做）

整間的幾何已經蓋好，`lint`、`fit`、`reach`、`ways` 都過。下一步：試烤（`node tools/bake.mjs library 24 10 && node tools/pack.mjs library`，約 3 分鐘），開 `web/library.html` 從夾層、過水橋、中庭水下、暗端看一遍，修最醜的地方；然後做借還書台、漂書、書卡。

## 規矩

- 只加新檔案，不改任何舊檔案。需要舊檔案配合的地方寫在下面「怎麼接上」。
- 不碰 `main`、`round3`、`stairwell`。不發佈到線上遊戲，只用另一個私人 artifact 測試。
- 每 20～30 分鐘、以及每次烤光之前都 commit + push。

## 已完成

- [x] 印刷品：`tools/art/library.py` 畫出 `web/data/library.jpg` 和 `web/js/library-print.js`（書背、借書卡、到期單、書頁、分類牌、封面，書名和人名全是虛構）

- [x] `web/js/library.js`：`plan()`（整間：四排高架、兩側牆架、中庭深水、過水橋、樓梯、夾層、八個出口）、`live()`（頁面端：貼上印刷品、漂書）
- [x] 第一條走道：最醜的一點是斜射陽光的鋸齒邊，已修（陽光圖只蓋窗戶照得到的範圍，頁面端再加細），近處全黑也修了；同一個鏡頭比過
- [x] `web/library.html`：測試頁，等於原本的遊戲加上「怎麼接上」那一行，開場直接站在圖書館裡

試烤的光 `web/data/library.js` 沒有放進 repo，自己跑：`node tools/unpack.mjs && node tools/bake.mjs library 24 10 && node tools/pack.mjs library`（約一分鐘）。

## 怎麼接上

（做完會寫在這裡）
