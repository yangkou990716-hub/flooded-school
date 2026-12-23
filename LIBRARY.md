# 圖書館（分支 `library`，從 tag `v2` 開）

**狀態：進行中**

## 下一個動作（照這行接著做）

第一條走道已經蓋出來、試烤過（`node tools/bake.mjs library 24 10`），畫面能看。下一步：挑出這條走道最醜的一點，修掉，再從同一個鏡頭比較（鏡頭：`11.45,1.14,16.2` 朝北；`11.5,1.14,9.6` 朝東北）。目前最刺眼的是斜射陽光在柱子上的鋸齒邊。

## 規矩

- 只加新檔案，不改任何舊檔案。需要舊檔案配合的地方寫在下面「怎麼接上」。
- 不碰 `main`、`round3`、`stairwell`。不發佈到線上遊戲，只用另一個私人 artifact 測試。
- 每 20～30 分鐘、以及每次烤光之前都 commit + push。

## 已完成

- [x] 印刷品：`tools/art/library.py` 畫出 `web/data/library.jpg` 和 `web/js/library-print.js`（書背、借書卡、到期單、書頁、分類牌、封面，書名和人名全是虛構）

- [x] `web/js/library.js`：`plan()`（目前只有大廳外殼和東側走道）、`live()`（頁面端：貼上印刷品、漂書）
- [x] `web/library.html`：測試頁，等於原本的遊戲加上「怎麼接上」那一行，開場直接站在圖書館裡

試烤的光 `web/data/library.js` 沒有放進 repo，自己跑：`node tools/unpack.mjs && node tools/bake.mjs library 24 10 && node tools/pack.mjs library`（約一分鐘）。

## 怎麼接上

（做完會寫在這裡）
