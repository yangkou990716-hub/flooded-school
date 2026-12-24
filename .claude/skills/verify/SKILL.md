---
name: verify
description: 驗收《淹水的學校》的改動。改了 web/、tools/ 或素材之後，說「做完了」、合併或發佈之前使用；使用者要你驗收別人的分支時也用。
---

# 驗收

沒跑過的就寫「沒驗到」。做的人說過了不算，自己跑。

## 1. 先跑程式檢查

`walk` 和拍照需要 `puppeteer-core`。先把 `NODE_MODULES` 指到裝有它的 node_modules（雲端環境常在 `/opt/npm-tools/node_modules`，沒有就在別處 `npm i puppeteer-core`）。

| 改了什麼 | 跑什麼 | 約多久（兩核心） |
|---|---|---|
| 只改說明文件 | 不用跑 | 0 |
| 某個地方的幾何、出口、擺設 | `node .claude/skills/verify/check.mjs <地方>` | 10～40 秒，樓梯井 3 分鐘 |
| 移動、換區、碰撞（`player.js`、`world.js`、`carve.js`） | `node .claude/skills/verify/check.mjs --walk 2` | 1.5 分鐘 |
| 共用零件（`kit.js`、`dress.js`、`exits.js`、`areas.js`） | `node .claude/skills/verify/check.mjs all --walk 2` | 5.5 分鐘 |
| 合併或發佈之前 | `node .claude/skills/verify/check.mjs all --walk 10` | 更久，放背景跑 |
| 燈、烤光 | 上面對應那列，再加 `node tools/black.mjs . <地方>` 和 `DIM=0.12 node tools/ways.mjs <地方>` | 看地方大小 |
| `behind.js`、`strange.js` | 再加 `node tools/behind.mjs 20` | 較久，放背景跑 |

- 改到哪就測哪，全套最後跑一次就好。
- `black.mjs` 和 `DIM=…` 要讀 `.bin`，新的複本先跑一次 `node tools/unpack.mjs`。
- `check.mjs` 只在出現**新的**問題時失敗。舊問題的數量記在旁邊的 `known.json`；修好了就把數字調低，不要為了通過而調高。
- 直接跑 `tools/fit.mjs`、`reach.mjs`、`ways.mjs` 又不寫名字時，圖書館、樓梯井和之後新加的地方**會被跳過**。用 `check.mjs all`，它會照 `areas.js` 的 `ORDER` 全部檢查。
- 分支上如果有更新的工具，以那個分支 README 的「檢查工具」表為準，一起跑。

## 2. 再用眼睛看

畫面有變才做。

1. 開改動前的複本：`git worktree add /tmp/before <改動前的 commit>`
2. 寫鏡頭檔，`areas` 只列會拍到的地方，載入比較快：

```json
{"w":800,"h":450,"areas":["main"],"shots":[
{"out":"a.png","here":"main","p":[7.2,1.14,10.4],"yaw":-0.9,"pitch":0.05}]}
```

3. 同一組鏡頭各拍一次：`node tools/shot.mjs 鏡頭.json /tmp/after`，`node tools/shot.mjs 鏡頭.json /tmp/before-pics /tmp/before`
4. 打開圖片，對照 `docs/DESIGN.md`。說出現在最醜的一處，修它，再用同一個鏡頭比。沒有變好就還原。

現成鏡頭：`tools/round2.json`、`tools/stairwell-cams.json`。

## 3. 幀數和聲音

雲端是軟體繪圖，**量不到幀數，也聽不到聲音**，不要用估的當成量過。

- 標準：使用者的筆電（Ryzen 5 3500U）玩五分鐘後仍穩定 30 fps，每一格的平均都不低於 30。
- 量法在 README「量幀數」。用筆電前先問使用者，可能有別的聊天在用。
- 沒量就寫「幀數：沒驗到」。

## 4. 回報

用繁體中文，給一張表：項目、過／沒過／沒驗到、數字。接著一句話說現在最弱的地方。

使用者不想被爆雷：夜晚的祕密、那扇不一樣的門、密室都不要描述，也不要放會洩漏的截圖。那些地方有問題時，只說「某個夜晚的地方有一處沒過」，細節寫進對應的說明檔。
