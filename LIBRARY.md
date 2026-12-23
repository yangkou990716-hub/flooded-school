# 圖書館（分支 `library`，從 tag `v2` 開）

**狀態：進行中**

## 下一個動作（照這行接著做）

寫 `web/js/library.js`：`plan()` 先只蓋東側那條走道（x 10.6～12.5，z 3.2～22，地板 −0.42，兩側書架，北端高窗），書背從 `library-print.js` 的 `PRINT` 取圖。再寫 `live()`（頁面端：貼圖、漂書），然後烤光、截圖。

## 規矩

- 只加新檔案，不改任何舊檔案。需要舊檔案配合的地方寫在下面「怎麼接上」。
- 不碰 `main`、`round3`、`stairwell`。不發佈到線上遊戲，只用另一個私人 artifact 測試。
- 每 20～30 分鐘、以及每次烤光之前都 commit + push。

## 已完成

- [x] 印刷品：`tools/art/library.py` 畫出 `web/data/library.jpg` 和 `web/js/library-print.js`（書背、借書卡、到期單、書頁、分類牌、封面，書名和人名全是虛構）

## 怎麼接上

（做完會寫在這裡）
