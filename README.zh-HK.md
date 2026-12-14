🇺🇸 [English](README.md) | 🇰🇷 [한국어](README.ko.md) | 🇨🇳 [简体中文](README.zh-CN.md) | 🇭🇰 **繁體中文** | 🇯🇵 [日本語](README.ja.md)

# korea-local-election-2022

由 2018 年到 2022 年的地方選舉，南韓的政治版圖如何逐個省級地區翻轉。項目包括一套可用 R 重現的分析，以及一幅可在瀏覽器中互動瀏覽的像素地圖。

[![CI](https://github.com/jumincho/korea-local-election-2022/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/korea-local-election-2022/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/demo-open%20the%20map-2a78d6)](https://jumincho.github.io/korea-local-election-2022/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![R 4.1+](https://img.shields.io/badge/R-4.1%2B-276DC3?logo=r&logoColor=white)](https://www.r-project.org/)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

<a href="https://jumincho.github.io/korea-local-election-2022/"><img src="docs/pixel-map.svg" width="545" alt="南韓 17 個省級地區的像素地圖，依次顯示 2018 年地方選舉、2022 年 3 月總統選舉及 2022 年 6 月地方選舉的結果"></a>

這幅地圖依次播放三次選舉：2018 年地方選舉、2022 年 3 月總統選舉及 2022 年 6 月地方選舉。藍色代表共同民主黨，紅色代表主要保守政黨。選情越膠着，一個地區內兩種顏色就混合得越平均。**[開啟互動頁面](https://jumincho.github.io/korea-local-election-2022/)**，便可逐一切換三次選舉，查看任何一個省級地區的結果，並以英文或韓文瀏覽各幅圖表。

## 概覽

2022 年 6 月 1 日，南韓舉行第 8 屆全國同步地方選舉，距離第 20 屆總統選舉不足三個月。本項目以 17 個廣域自治團體（下文統稱「省級地區」：首爾、6 個廣域市、世宗及 9 個道）的選舉結果回答五個問題。

- 各廣域市長及道知事選舉由誰勝出，勝出幅度有多大？
- 各主要政黨的得票率與 2018 年第 7 屆地方選舉相比有何變化？
- 廣域市長及道知事選舉的得票與總統選舉的得票有多接近？
- 按票站調查，不同性別及年齡組別的選民如何投票？
- 基礎自治團體長及地方議會的議席由哪些政黨取得？

數據是附有說明文件的整潔（tidy）表格，並有測試確保它們與 2022 年的原始檔案相符。R 程式碼可重新產生本 README 中的每一幅圖及每一個數字，互動頁面亦以同一批表格繪製圖表。

## 主要發現

本節的每個數字均由 `make figures` 計算，並儲存於 [`results/key_statistics.csv`](results/key_statistics.csv)，CI 每次推送時都會檢查此檔案。無論人口多少，每個省級地區的權重都相同。

- **廣域市長及道知事選舉**：2018 年，在全部 17 場廣域市長及道知事選舉中，共同民主黨（DPK）贏得 14 場，自由韓國黨（LKP）贏得 2 場，獨立候選人贏得 1 場（濟州）。2022 年，國民力量（PPP）贏得 12 場，共同民主黨贏得 5 場。（[圖 1](#1-各省級地區的勝出政黨)）
- **2022 年的得票差距**：有兩場選舉的勝負差距少於 5 個百分點，分別是京畿道（共同民主黨領先 0.15 個百分點）及大田（國民力量領先 2.39 個百分點）。領先幅度最大的是共同民主黨在全羅北道的 64.23 個百分點，以及國民力量在大邱的 60.78 個百分點。（[圖 2](#2-2022-年的得票差距)）
- **2018 年以來的變化**：共同民主黨在廣域市長及道知事選舉的得票率，於 17 個省級地區中有 15 個下跌，跌幅最大的是世宗（24.14 個百分點），只在全羅北道及濟州上升。17 個省級地區變化幅度的中位數為下跌 13.11 個百分點。主要保守政黨（2018 年為自由韓國黨，2022 年為國民力量）的得票率，在兩次選舉均有派出候選人的 15 個省級地區全部上升，其中升幅最小的是京畿道（13.40 個百分點），最大的是 2018 年由獨立候選人勝出的濟州（36.22 個百分點）。（[圖 3](#3-2018-年以來的變化)）
- **總統選舉與廣域市長及道知事選舉的得票率**：按省級地區比較，各黨在 2022 年 6 月廣域市長及道知事選舉的得票率，與其在 2022 年 3 月總統選舉的得票率非常接近。以 17 個省級地區計算，共同民主黨的皮爾遜相關係數 r = 0.97（95% 置信區間 0.93 至 0.99），國民力量則為 0.98（0.96 至 0.99）。以不加權平均計，共同民主黨的廣域市長及道知事候選人得票率比該黨的總統選舉得票率低 3.0 個百分點，國民力量的候選人則高 4.6 個百分點。（[圖 4](#4-總統選舉與廣域市長及道知事選舉的得票率)）
- **2018 年與 2022 年的廣域市長及道知事選舉得票率**：兩次地方選舉之間的得票率較不一致，共同民主黨為 r = 0.77（0.46 至 0.91，17 個省級地區），自由韓國黨/國民力量為 0.87（0.64 至 0.96，15 個省級地區）。（[圖 5](#5-2018-年與-2022-年的廣域市長及道知事選舉得票率)）
- **票站調查**：男女差異在 20 多歲的選民中最大，男性有 65.1% 投給國民力量、32.9% 投給共同民主黨，女性則有 66.8% 投給共同民主黨、30.0% 投給國民力量。在 12 個性別及年齡組別中，共同民主黨在 5 個組別領先，即 40 多歲及 50 多歲的男性，以及 20 多歲、30 多歲及 40 多歲的女性。投票率由 29.7%（20 多歲男性）至 73.9%（60 多歲及 70 多歲男性，兩者在原始數據中共用同一數字）不等。（[圖 6](#6-按性別及年齡劃分的票站調查)）
- **地方公職**：在基礎自治團體長之中，共同民主黨所佔比例由 2018 年的 66.81% 跌至 2022 年的 27.88%，自由韓國黨/國民力量則由 23.45% 升至 64.16%。在廣域議會中，共同民主黨所佔比例由 78.65% 跌至 36.72%，自由韓國黨/國民力量則由 16.53% 升至 61.57%。（[圖 7](#7-地方公職當選情況)）

## 互動頁面

[jumincho.github.io/korea-local-election-2022](https://jumincho.github.io/korea-local-election-2022/) 把同樣的結果畫在一幅由約 3,100 個方形像素組成的地圖上，每個像素邊長約 6 公里。

- **三次選舉**：地圖由 2018 年地方選舉逐個像素變成 2022 年 3 月總統選舉及 2022 年 6 月地方選舉，每次選舉下方都會統計各黨贏得的省級地區數目。
- **任何一個省級地區**：指向某個地區或在列表中選取，即可查看它在三次選舉中的第一名、第二名及領先幅度。
- **差距檢視與勝方檢視**：在差距檢視中，勢均力敵的地區會呈現兩黨顏色交錯的棋盤格，領先 48 個百分點或以上則為單一顏色。勝方檢視把每個像素都塗上勝出政黨的顏色。
- **圖表**：2022 年的得票差距、2018 年以來的變化、總統選舉與廣域市長及道知事選舉的比較、票站調查及地方公職當選情況，並按螢幕闊度重新繪製。
- **人人適用**：支援英文及韓文、淺色及深色主題、鍵盤操作。對於在系統中開啟了「減少動態效果」的用戶，頁面不會播放動畫。

頁面只以 HTML、CSS 及 JavaScript 編寫，不依賴任何框架，亦無需安裝任何東西。[`site/build.mjs`](site/build.mjs) 讀取 [`data/`](data) 中的表格，把邊界轉換成像素，將頁面寫入 `_site/`，並重新繪製上方的動畫地圖。每次推送到 `main` 時，[Pages 工作流程](.github/workflows/pages.yml)都會建置頁面並發佈到 GitHub Pages。[`site/test/`](site/test) 中的測試以 JavaScript 重新計算 [`results/key_statistics.csv`](results/key_statistics.csv) 的每一個數字，因此頁面與 R 分析的結果不會出現偏差。

## 圖表

每幅圖均由 [`R/figures.R`](R/figures.R) 中一個專屬函數繪製，再由 [`scripts/make_figures.R`](scripts/make_figures.R) 全部輸出至 [`figures/`](figures)。

### 1. 各省級地區的勝出政黨

2018 年和 2022 年各廣域市長及道知事選舉的勝出政黨。

![2018 年和 2022 年各廣域市長及道知事選舉的勝出政黨](figures/01_winner_maps.png)

### 2. 2022 年的得票差距

在 2022 年各場廣域市長及道知事選舉中，國民力量得票率減去共同民主黨得票率之差，以地圖及排序棒形圖呈現。

![國民力量在 2022 年各廣域市長及道知事選舉中對共同民主黨的領先幅度](figures/02_margin_2022.png)

### 3. 2018 年以來的變化

各主要政黨在 2018 年和 2022 年的得票率，每個省級地區佔一行。

![2018 年和 2022 年各省級地區的廣域市長及道知事選舉得票率](figures/03_swing_2018_2022.png)

### 4. 總統選舉與廣域市長及道知事選舉的得票率

比較各省級地區在 2022 年 3 月總統選舉的得票率與在 2022 年 6 月廣域市長及道知事選舉的得票率，並附 y = x 直線、最小二乘法擬合線及皮爾遜 r。

![2022 年各省級地區總統選舉得票率與廣域市長及道知事選舉得票率的比較](figures/04_presidential_vs_local_2022.png)

### 5. 2018 年與 2022 年的廣域市長及道知事選舉得票率

以同樣方式比較 2018 年與 2022 年的廣域市長及道知事選舉。保守政黨的分圖把 2018 年的自由韓國黨與 2022 年的國民力量配對。

![各省級地區的廣域市長及道知事選舉得票率：2018 年對比 2022 年](figures/05_local_2018_vs_2022.png)

### 6. 按性別及年齡劃分的票站調查

2022 年票站調查中按性別及年齡組別劃分的兩大政黨得票率及投票率。

![按性別及年齡組別劃分的票站調查得票率及投票率](figures/06_exit_poll_2022.png)

### 7. 地方公職當選情況

2018 年和 2022 年當選人的政黨組成：基礎自治團體長、廣域議會議員及基礎議會議員。

![2018 年和 2022 年各政黨贏得的地方公職比例](figures/07_elected_officials.png)

## 數據

| 數據表 | 內容 | 來源 |
|---|---|---|
| [`vote_share.csv`](data/vote_share.csv) | 各省級地區每名候選人所屬政黨的得票率：2018 年及 2022 年廣域市長及道知事選舉、2022 年總統選舉 | 中央選舉管理委員會（[info.nec.go.kr](http://info.nec.go.kr)） |
| [`elected_officials_share.csv`](data/elected_officials_share.csv) | 2018 年及 2022 年三類地方公職的當選人中各政黨所佔比例 | 中央選舉管理委員會 |
| [`exit_poll_2022.csv`](data/exit_poll_2022.csv) | 按性別及年齡組別劃分的兩大政黨得票率及投票率 | 各地面電視台的聯合票站調查，依 2022 年的紀錄（未經重新核實） |
| [`geo/provinces.geojson`](data/geo/provinces.geojson) | 經簡化的省級地區邊界 | 2022 年的省級地區 shapefile，在本項目中清理及簡化 |
| [`provinces.csv`](data/provinces.csv)、[`parties.csv`](data/parties.csv)、[`elections.csv`](data/elections.csv)、[`offices.csv`](data/offices.csv) | 對照表：代碼、英文及韓文名稱、標籤、顏色 | |

2022 年的原始檔案原封不動地保存在 [`data-raw/`](data-raw)，與把它們轉換成整潔數據表的腳本放在一起，另有測試檢查每個數值在轉換後均沒有改變。使用數據前須留意以下四點：

- 部分次要候選人的數據缺失，因此少數選舉的得票率加起來不足 100。忠清南道 2022 年選舉的總和為 100.04，顯示可能有一個數值輸入錯誤，該數值按原始紀錄保留。
- 原始數據中，60 多歲及 70 多歲組別的票站調查投票率相同。
- 2018 年自由韓國黨在光州及全羅南道沒有派出候選人，而濟州 2018 年的選舉由獨立候選人勝出。
- 當選人數據是議席的比例，而非得票的比例。

[`data/README.md`](data/README.md) 載有完整的數據字典、來源說明及[注意事項](data/README.md#caveats)。

## 方法

- **表格之間以官方省級地區代碼連接**。所有數據表及邊界數據都使用兩位數的省級地區代碼（`CTPRVN_CD`），而 [`R/data.R`](R/data.R) 中的讀取函數會拒絕不明的代碼、政黨或選舉。沒有任何數據按行的次序配對。
- **定義**：勝出者是得票率最高的候選人。*得票差距*是國民力量得票率減去共同民主黨得票率，以百分點計。*變化*是某政黨 2022 年的得票率減去其 2018 年的得票率，並把自由韓國黨（2018 年）與國民力量（2022 年）視為同一保守政黨。某政黨沒有派出候選人時便沒有得票率，因此也沒有變化，不會當作零計算。
- **相關係數**是以省級地區為單位計算的皮爾遜 r，95% 置信區間由 `cor.test()` 求得，最小二乘法擬合線則由 `lm()` 求得。無論人口多少，每個省級地區只計一次。由於只有 17 個點（保守政黨 2018 年與 2022 年的比較只有 15 個），置信區間較寬。相關係數反映的是選票的地理分佈，而非個人如何投票。
- **邊界**：原始數據中相鄰省級地區的邊界並不吻合。這些邊界先清理成規範的覆蓋（coverage），再以 200 m 的容差逐條簡化共用邊界，因此相鄰地區仍然準確接合。經此處理，檔案由 13 MB 縮小至 564 KiB，而任何省級地區的面積變化都不超過 0.4%。詳見 [`data/README.md`](data/README.md#boundaries)。
- **像素地圖**：在頁面及動畫地圖中，先把經度乘以北緯 36 度的餘弦來投影邊界，再切成緯度 0.055 度（約 6.1 公里）見方的格子。每個格子歸屬覆蓋其面積最多的省級地區，細小得佔不滿一格的島嶼亦至少保留一格。在差距檢視中，由 4 × 4 的拜耳矩陣決定一個地區的哪些像素塗上勝方的顏色。這個比例由平手時的一半，增加到領先 48 個百分點時的全部，因此單看圖案已能看出選情有多膠着。
- **圖表**以 ggplot2 繪製並採用英文標籤，因此無需 CJK 字型。共同民主黨的藍色與自由韓國黨/國民力量的紅色在模擬紅色盲及綠色盲的情況下仍可區分。其他政黨以中性灰色顯示，而且顏色一定配有圖例或直接標籤。

## 項目結構

```
.
├── R/                         函數，由腳本及測試以 source 載入
│   ├── data.R                 讀取及驗證整潔數據
│   ├── analysis.R             勝出者、得票差距、變化、相關係數
│   ├── key_statistics.R       本 README 引用的數字
│   ├── figures.R              每幅圖一個函數
│   ├── plots.R                各圖所用的繪圖函數
│   └── theme.R                顏色、數字格式、ggplot2 主題、PNG 輸出
├── data/                      整潔數據，見 data/README.md
│   └── geo/provinces.geojson  經簡化的邊界
├── data-raw/                  原始輸入及建立 data/ 的腳本
│   ├── original/              2022 年的 CSV 檔案，未經改動
│   └── shapefile/             省級地區邊界檔案，未經改動
├── scripts/make_figures.R     產生 figures/ 及 results/
├── figures/                   上述圖表（PNG，200 dpi）
├── results/key_statistics.csv 上文引用的數字
├── tests/                     testthat 測試套件，由 tests/testthat.R 執行
├── site/                      互動頁面（Node.js，無依賴套件）
│   ├── src/                   HTML、CSS 及在瀏覽器中執行的程式碼
│   ├── lib/                   數據讀取、分析、像素網格、SVG 及 PNG 輸出
│   ├── test/                  node:test 測試套件，與 results/ 對照
│   ├── build.mjs              產生 _site/ 及 docs/pixel-map.svg
│   └── serve.mjs              在本機提供 _site/
├── docs/
│   ├── pixel-map.svg          本頁頂部的動畫地圖
│   └── presentation.pptx      簡報投影片
├── DESCRIPTION                R 依賴套件
├── Makefile                   以 make help 查看所有工作
└── .github/workflows/         ci.yml 在每次推送時檢查，pages.yml 發佈頁面
```

## 重現方法

### 分析

你需要 R 4.1 或以上版本，以及 [`DESCRIPTION`](DESCRIPTION) 所列的套件。在 CI 所用的 Ubuntu 24.04 上，這些套件全部可從 Ubuntu 軟件庫安裝：

```sh
sudo apt-get install -y --no-install-recommends \
  r-base-core r-cran-sf r-cran-ggplot2 r-cran-dplyr r-cran-tidyr r-cran-readr \
  r-cran-patchwork r-cran-ggrepel r-cran-ragg r-cran-here r-cran-testthat \
  r-cran-lintr
```

在其他系統上，請從 CRAN 安裝。sf 需要 GDAL、GEOS 及 PROJ，CRAN 的 macOS 及 Windows 二進制版本已包含這些程式庫。

```sh
Rscript -e 'install.packages("remotes")' -e 'remotes::install_deps(dependencies = TRUE)'
```

然後在儲存庫的根目錄執行：

```sh
make figures   # figures/*.png 及 results/key_statistics.csv
make test      # R 測試套件
make lint      # lintr，採用 .lintr 的設定
make data      # 由 data-raw/ 的原始檔案重建 data/
```

CI 每次推送時都會執行以上四項。若 `make data` 或 `make figures` 改動了 `data/` 或 `results/` 內的任何內容，CI 便會失敗。在其他系統上產生的圖表，可能因安裝的字型不同而與已提交的 PNG 檔案略有差異。如不使用 `make`，可執行 `Rscript scripts/make_figures.R` 及 `Rscript tests/testthat.R`。

### 頁面

頁面只需要 Node.js 20 或以上版本。

```sh
make site-test   # 以 JavaScript 重新計算主要數字並檢查文字
make site        # 建置 _site/ 並重新繪製 docs/pixel-map.svg
make preview     # 建置後在 http://localhost:8000 提供頁面
```

`make check` 會執行 lint 及兩套測試。

## 授權條款

[MIT](LICENSE)，© 2022 jumincho。頁面使用 [Galmuri](https://github.com/quiple/galmuri) 及 [Pretendard](https://github.com/orioncactus/pretendard) 字型，兩者均採用 SIL Open Font License。

## 鳴謝

本項目 2026 年 12 月的重製（包括示範頁面和這些 README）由 Claude 在 Claude Duet 中完成，使用了 [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)。
