# 圖書館（分支 `library`，從 tag `v2` 開）

**狀態：進行中**

## 下一個動作（照這行接著做）

爬藤、姑婆芋、真的地圖做的地球儀、卡片盒、書車、固定的椅子都做好了，幾何過了 lint / fit / reach / ways。**現在的 `web/js/library.js` 和 `web/data/library.js` 的光不一致，正在重烤**：`node tools/library-bake.mjs 96 32`（約 20 分鐘，要先 `node tools/unpack.mjs`）→ 重跑五項檢查 → commit → 放到另一個私人 artifact → 問使用者能不能在筆電上量幀數。

如果幾何改到一半被切斷：`git checkout f554b11 -- web/js/library.js web/data/library.js web/data/library.jpg web/js/library-print.js` 就回到上一個完整、可以直接用的版本。

## 規矩

- 只加新檔案，不改任何舊檔案。需要舊檔案配合的地方寫在下面「怎麼接上」。
- 不碰 `main`、`round3`、`stairwell`。不發佈到線上遊戲，只用另一個私人 artifact 測試。
- 每 20～30 分鐘、以及每次烤光之前都 commit + push。

## 已完成

- [x] 印刷品：`tools/art/library.py` 畫出 `web/data/library.jpg` 和 `web/js/library-print.js`（書背、借書卡、到期單、書頁、分類牌、封面，書名和人名全是虛構）

- [x] `web/js/library.js`：`plan()`（整間：四排高架、兩側牆架、中庭深水、過水橋、樓梯、夾層、八個出口）、`live()`（頁面端：貼上印刷品、漂書）
- [x] 第一條走道：最醜的一點是斜射陽光的鋸齒邊，已修（陽光圖只蓋窗戶照得到的範圍，頁面端再加細），近處全黑也修了；同一個鏡頭比過
- [x] `web/library.html`：測試頁，等於原本的遊戲加上「怎麼接上」那一行，開場直接站在圖書館裡

圖書館的光要用 `tools/library-bake.mjs`（三輪相加：日光、天花板一點點補光、桌燈），不要只跑 `bake.mjs`，那樣桌燈不會亮。

## 怎麼接上

（做完會寫在這裡）
