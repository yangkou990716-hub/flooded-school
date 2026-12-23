# 圖書館（分支 `library`，從 tag `v2` 開）

**狀態：進行中**（光正在重烤）

## 下一個動作（照這行接著做）

**現在的 `web/js/library.js` 和 `web/data/library.js` 的光不一致，正在重烤**：`node tools/library-bake.mjs 96 32`（約 20 分鐘，要先 `node tools/unpack.mjs`）→ 重跑 lint / fit / reach / ways / walk → commit → 放到另一個私人 artifact → 問使用者能不能在筆電上量幀數。

如果切斷在這裡：`git checkout f554b11 -- web/js/library.js web/data/library.js web/data/library.jpg web/js/library-print.js` 就回到上一個完整、光對得上的版本。

## 規矩

- 只加新檔案，不改任何舊檔案。需要舊檔案配合的地方寫在「怎麼接上」。
- 不碰 `main`、`round3`、`stairwell`。不發佈到線上遊戲，只用另一個私人 artifact 測試。
- 每 20～30 分鐘、以及每次烤光之前都 commit + push。

## 怎麼接上

合併時要動的舊檔案只有兩個，外加一個授權說明：

1. `web/js/areas.js`：把 `'library'` 加進 `ORDER`，放在 `'s2'` 後面任何位置都可以（建議 `'s4','s2','s1','library','k4',…`）。它有一個往下的坡道 `ramp/lo`，要有 `ramp/hi` 的地方先到，而 `'s2'` 就有。八個出口都是現成的連接道，連去哪裡照原本的規則。
2. `web/js/main.js`：載入地方的那一行，`const r=await again(()=>prepare(n)); await rest();` 後面、`await R.addArea(r,rest);` 前面，加這一句：

   ```js
   if(r.m.more?.live) await (await import('./'+r.m.more.live+'.js')).live(window.__fs,r,rest);
   ```

   沒有這句，圖書館照樣進得去、走得通、光也對，只是書背是素色的、沒有字，書不會漂，也沒有光柱。別的地方不受影響（只有圖書館帶 `more.live`）。
3. `THIRD_PARTY.md`：加上書背和借書卡用的字型（都只畫成圖片，repo 裡沒有字型檔，都是 SIL Open Font License 1.1）：芫荽 Iansui、霞鶩文楷 TC（LXGW WenKai TC）、仙人掌明體（Cactus Classical Serif）、粉圓（Huninn）、Noto Serif / Sans CJK。地球儀的海岸線是 Natural Earth 1:110m（公有領域）。

光要用 `node tools/library-bake.mjs 96 32` 烤，**不要只跑 `bake.mjs`**：它把日光、暗處的一點點補光、那盞桌燈分三輪烤再加起來，只跑一輪的話桌燈是暗的。

## 檔案（全部是新的）

| 檔案 | 做什麼 |
|---|---|
| `web/js/library.js` | `plan()`：整間的形狀、書架、桌椅、植物、出口，和別的地方一樣在 worker 裡跑。`live()`：頁面端，把印刷品貼上去、讓書漂、加細陽光的影子 |
| `web/js/library-beams.js` | 空氣和水裡的光柱，三分之一解析度；畫面解析度被調到很低時自己關掉 |
| `web/js/library-print.js`、`web/data/library.jpg` | 書背、借書卡、書頁、牌子、地球儀、葉子。由 `tools/art/library.py` 產生 |
| `web/data/library.js` | 烤好的光 |
| `tools/library-bake.mjs`、`tools/art/library.py` | 烤光、畫印刷品（改了書的那幾排就要重烤，因為每本書的寬度會變） |
| `web/library.html` | 測試頁：原本的遊戲，加上「怎麼接上」第 2 點那一句，開場站在圖書館裡。合併後可以刪 |

測試頁的起點：網址後面加 `#aisle`、`#desk`、`#nave`、`#lamp`、`#deep`、`#stairs`、`#gallery`、`#last`，或在電腦上按 1～8；按 0 或加 `#fps` 顯示幀數。

## 裡面有什麼

- 大廳 12.9 × 25.3 公尺、天花板 9.2 公尺，中間是三公尺多深的水。三排高架、兩側牆架，兩條可以涉水的長走道，中間兩條只能游。
- 一座在水面下一點的橋、一道上夾層的樓梯、一道往水底的樓梯。水底六張閱覽桌。
- 出口八個：slit、wade ×2、ramp、dive、z、up、dark。
- 只有一盞桌燈亮著，在水底。陽光從北邊的高窗進來，南邊幾乎全黑。
- 不太對勁的地方（不要在遊戲裡解釋）：西牆有一櫃，每一層都在同一個位置空了一本書的寬度，從水底一直空到最上面；夾層底下最後一櫃只標「1000」，裡面每一本都是同一本書。借書卡的日期也都對不起來。

## 已完成

- [x] 印刷品（書名、作者、人名全是虛構）
- [x] 第一條走道：最醜的一點是斜射陽光的鋸齒邊，修好後用同一個鏡頭比過
- [x] 整間的幾何、漂書、光柱、測試頁
- [x] 近看的東西：爬藤、姑婆芋、真的地圖做的地球儀、卡片盒、書車、固定的椅子
- [ ] 重烤後的五項檢查
- [ ] 私人 artifact
- [ ] 在 Ryzen 5 3500U 上量幀數（**要先問使用者**）
