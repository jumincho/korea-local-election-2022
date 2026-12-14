🇺🇸 [English](README.md) | 🇰🇷 [한국어](README.ko.md) | 🇨🇳 **简体中文** | 🇭🇰 [繁體中文](README.zh-HK.md) | 🇯🇵 [日本語](README.ja.md)

# korea-local-election-2022

从 2018 年到 2022 年的地方选举，韩国的政治版图如何逐个省级地区地翻转。项目包括一套可用 R 复现的分析，以及一张可在浏览器中交互浏览的像素地图。

[![CI](https://github.com/jumincho/korea-local-election-2022/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/korea-local-election-2022/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/demo-open%20the%20map-2a78d6)](https://jumincho.github.io/korea-local-election-2022/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![R 4.1+](https://img.shields.io/badge/R-4.1%2B-276DC3?logo=r&logoColor=white)](https://www.r-project.org/)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

<a href="https://jumincho.github.io/korea-local-election-2022/"><img src="docs/pixel-map.svg" width="545" alt="韩国 17 个省级地区的像素地图，依次显示 2018 年地方选举、2022 年 3 月总统选举和 2022 年 6 月地方选举的结果"></a>

这张地图依次播放三次选举：2018 年地方选举、2022 年 3 月总统选举和 2022 年 6 月地方选举。蓝色代表共同民主党，红色代表主要保守政党。选情越胶着，一个地区里两种颜色混合得越均匀。**[打开交互页面](https://jumincho.github.io/korea-local-election-2022/)**，可以逐一切换三次选举，查看任一省级地区的结果，并用英文或韩文浏览各张图表。

## 概述

2022 年 6 月 1 日，韩国举行了第 8 届全国同步地方选举，距第 20 届总统选举不到三个月。本项目以 17 个广域自治团体（下文统称“省级地区”：首尔、6 个广域市、世宗和 9 个道）的选举结果回答五个问题。

- 各广域市长及道知事选举由谁获胜，领先多少？
- 各主要政党的得票率与 2018 年第 7 届地方选举相比有何变化？
- 广域市长及道知事选举的得票与总统选举的得票有多接近？
- 按出口民调，不同性别和年龄组的选民如何投票？
- 基础自治团体长和地方议会的席位归属哪些政党？

数据是附有文档说明的整洁（tidy）表格，并有测试确保它们与 2022 年的原始文件一致。R 代码可以重新生成本 README 中的每一张图和每一个数字，交互页面也用同样的表格绘制图表。

## 主要发现

这里的每个数字都由 `make figures` 计算并保存在 [`results/key_statistics.csv`](results/key_statistics.csv) 中，CI 在每次推送时都会检查该文件。无论人口多少，各省级地区的权重都相同。

- **广域市长及道知事选举**：2018 年，在全部 17 场广域市长及道知事选举中，共同民主党（DPK）赢得 14 场，自由韩国党（LKP）赢得 2 场，无党派候选人赢得 1 场（济州）。2022 年，国民力量党（PPP）赢得 12 场，共同民主党赢得 5 场。（[图 1](#1-各省级地区的获胜政党)）
- **2022 年的得票差距**：有两场选举的胜负差距不到 5 个百分点，分别是京畿道（共同民主党领先 0.15 个百分点）和大田（国民力量党领先 2.39 个百分点）。领先幅度最大的是共同民主党在全罗北道的 64.23 个百分点，以及国民力量党在大邱的 60.78 个百分点。（[图 2](#2-2022-年的得票差距)）
- **2018 年以来的变化**：共同民主党的广域市长及道知事选举得票率在 17 个省级地区中的 15 个下降，降幅最大的是世宗（24.14 个百分点），只在全罗北道和济州上升。17 个省级地区变化量的中位数为下降 13.11 个百分点。主要保守政党（2018 年为自由韩国党，2022 年为国民力量党）的得票率在两次选举都有候选人参选的 15 个省级地区全部上升，其中升幅最小的是京畿道（13.40 个百分点），最大的是 2018 年由无党派候选人获胜的济州（36.22 个百分点）。（[图 3](#3-2018-年以来的变化)）
- **总统选举与广域市长及道知事选举的得票率**：从各省级地区来看，各党 2022 年 6 月的广域市长及道知事选举得票率与其 2022 年 3 月的总统选举得票率高度吻合。基于 17 个省级地区，共同民主党的皮尔逊相关系数 r = 0.97（95% 置信区间 0.93 至 0.99），国民力量党为 0.98（0.96 至 0.99）。按不加权平均计算，共同民主党的广域市长及道知事候选人得票率比该党的总统选举得票率低 3.0 个百分点，国民力量党的候选人则高 4.6 个百分点。（[图 4](#4-总统选举与广域市长及道知事选举的得票率)）
- **2018 年与 2022 年的广域市长及道知事选举得票率**：两次地方选举之间的得票率一致性较低，共同民主党为 r = 0.77（0.46 至 0.91，17 个省级地区），自由韩国党/国民力量党为 0.87（0.64 至 0.96，15 个省级地区）。（[图 5](#5-2018-年与-2022-年的广域市长及道知事选举得票率)）
- **出口民调**：男女差异在 20 多岁的选民中最大，男性有 65.1% 投给国民力量党、32.9% 投给共同民主党，女性则有 66.8% 投给共同民主党、30.0% 投给国民力量党。在 12 个性别和年龄组中，共同民主党在 5 个组领先，即 40 多岁和 50 多岁的男性，以及 20 多岁、30 多岁和 40 多岁的女性。投票率从 29.7%（20 多岁男性）到 73.9%（60 多岁和 70 多岁男性，二者在原始数据中共用同一个数值）不等。（[图 6](#6-按性别和年龄划分的出口民调)）
- **地方公职**：在基础自治团体长中，共同民主党所占比例从 2018 年的 66.81% 降至 2022 年的 27.88%，自由韩国党/国民力量党则从 23.45% 升至 64.16%。在广域议会中，共同民主党所占比例从 78.65% 降至 36.72%，自由韩国党/国民力量党则从 16.53% 升至 61.57%。（[图 7](#7-地方公职当选情况)）

## 交互页面

[jumincho.github.io/korea-local-election-2022](https://jumincho.github.io/korea-local-election-2022/) 把同样的结果画在一张由约 3,100 个方形像素组成的地图上，每个像素边长约 6 公里。

- **三次选举**：地图从 2018 年地方选举逐个像素地变为 2022 年 3 月总统选举和 2022 年 6 月地方选举，每次选举下方都统计各党赢得的省级地区数。
- **任一省级地区**：指向某个地区或从列表中选择，即可查看它在三次选举中的第一名、第二名和领先幅度。
- **差距视图与胜者视图**：在差距视图中，势均力敌的地区呈现两党颜色交错的棋盘格，领先 48 个百分点或以上则为纯色。胜者视图把每个像素都涂成获胜政党的颜色。
- **图表**：2022 年的得票差距、2018 年以来的变化、总统选举与广域市长及道知事选举的对比、出口民调和地方公职当选情况，并按屏幕宽度重新绘制。
- **人人可用**：支持英文和韩文、浅色和深色主题、键盘操作。对于在系统中开启了“减少动态效果”的用户，页面不播放动画。

页面只用 HTML、CSS 和 JavaScript 编写，不依赖任何框架，也无需安装任何东西。[`site/build.mjs`](site/build.mjs) 读取 [`data/`](data) 中的表格，把边界转换成像素，将页面写入 `_site/`，并重新绘制上方的动画地图。每次推送到 `main` 时，[Pages 工作流](.github/workflows/pages.yml) 都会构建页面并发布到 GitHub Pages。[`site/test/`](site/test) 中的测试用 JavaScript 重新计算 [`results/key_statistics.csv`](results/key_statistics.csv) 中的每一个数字，因此页面与 R 分析的结果不会出现偏差。

## 图表

每张图都由 [`R/figures.R`](R/figures.R) 中的一个专门函数绘制，再由 [`scripts/make_figures.R`](scripts/make_figures.R) 全部输出到 [`figures/`](figures)。

### 1. 各省级地区的获胜政党

2018 年和 2022 年各广域市长及道知事选举的获胜政党。

![2018 年和 2022 年各广域市长及道知事选举的获胜政党](figures/01_winner_maps.png)

### 2. 2022 年的得票差距

在 2022 年的各场广域市长及道知事选举中，国民力量党得票率减去共同民主党得票率的差值，以地图和排序条形图两种形式呈现。

![国民力量党在 2022 年各广域市长及道知事选举中对共同民主党的领先幅度](figures/02_margin_2022.png)

### 3. 2018 年以来的变化

各主要政党在 2018 年和 2022 年的得票率，每个省级地区一行。

![2018 年和 2022 年各省级地区的广域市长及道知事选举得票率](figures/03_swing_2018_2022.png)

### 4. 总统选举与广域市长及道知事选举的得票率

对比各省级地区在 2022 年 3 月总统选举中的得票率与在 2022 年 6 月广域市长及道知事选举中的得票率，并标出 y = x 直线、最小二乘拟合线和皮尔逊 r。

![2022 年各省级地区总统选举得票率与广域市长及道知事选举得票率的对比](figures/04_presidential_vs_local_2022.png)

### 5. 2018 年与 2022 年的广域市长及道知事选举得票率

对 2018 年和 2022 年的广域市长及道知事选举进行同样的比较。保守政党的子图将 2018 年的自由韩国党与 2022 年的国民力量党配对。

![各省级地区的广域市长及道知事选举得票率：2018 年对比 2022 年](figures/05_local_2018_vs_2022.png)

### 6. 按性别和年龄划分的出口民调

2022 年出口民调中按性别和年龄组划分的两大政党得票率及投票率。

![按性别和年龄组划分的出口民调得票率与投票率](figures/06_exit_poll_2022.png)

### 7. 地方公职当选情况

2018 年和 2022 年当选公职人员的政党构成：基础自治团体长、广域议会议员和基础议会议员。

![2018 年和 2022 年各政党赢得的地方公职比例](figures/07_elected_officials.png)

## 数据

| 数据表 | 内容 | 来源 |
|---|---|---|
| [`vote_share.csv`](data/vote_share.csv) | 各省级地区每名候选人所属政党的得票率：2018 年和 2022 年广域市长及道知事选举、2022 年总统选举 | 中央选举管理委员会（[info.nec.go.kr](http://info.nec.go.kr)） |
| [`elected_officials_share.csv`](data/elected_officials_share.csv) | 2018 年和 2022 年三类地方公职的当选人中各政党所占比例 | 中央选举管理委员会 |
| [`exit_poll_2022.csv`](data/exit_poll_2022.csv) | 按性别和年龄组划分的两大政党得票率及投票率 | 地面电视台联合出口民调，按 2022 年的记录收录（未经重新核实） |
| [`geo/provinces.geojson`](data/geo/provinces.geojson) | 简化后的省级地区边界 | 2022 年的省级地区 shapefile，在本项目中清理并简化 |
| [`provinces.csv`](data/provinces.csv)、[`parties.csv`](data/parties.csv)、[`elections.csv`](data/elections.csv)、[`offices.csv`](data/offices.csv) | 对照表：代码、英文和韩文名称、标签、颜色 | |

2022 年的原始文件原样保存在 [`data-raw/`](data-raw) 中，与用它们生成整洁数据表的脚本放在一起，另有测试检查每个值在转换后都没有改变。使用数据前需要了解以下四点：

- 部分次要候选人的数据缺失，因此少数选举的得票率合计不到 100。忠清南道 2022 年选举的合计为 100.04，说明可能有一个数值录入错误，该值按原始记录保留。
- 原始数据中，60 多岁组和 70 多岁组的出口民调投票率相同。
- 2018 年自由韩国党在光州和全罗南道没有推出候选人，而济州 2018 年的选举由无党派候选人获胜。
- 当选人数据是席位的比例，而不是得票的比例。

[`data/README.md`](data/README.md) 包含完整的数据字典、来源说明和[注意事项](data/README.md#caveats)。

## 方法

- **表连接使用官方省级地区代码**。所有数据表和边界数据都使用两位数的省级地区代码（`CTPRVN_CD`），[`R/data.R`](R/data.R) 中的读取函数会拒绝未知的代码、政党或选举。没有任何数据按行的顺序匹配。
- **定义**：获胜者是得票率最高的候选人。*得票差距*是国民力量党得票率减去共同民主党得票率，单位为百分点。*变化*是某政党 2022 年的得票率减去其 2018 年的得票率，其中自由韩国党（2018 年）与国民力量党（2022 年）视为同一个保守政党。某政党没有推出候选人时就没有得票率，因此也没有变化，不按零计算。
- **相关系数**是以省级地区为单位计算的皮尔逊 r，95% 置信区间由 `cor.test()` 给出，最小二乘拟合线由 `lm()` 给出。无论人口多少，每个省级地区只计一次。由于只有 17 个点（保守政党 2018 年与 2022 年的比较只有 15 个），置信区间较宽。相关系数描述的是选票的地理分布，而不是个人如何投票。
- **边界**：原始数据中相邻省级地区的边界并不吻合。先将其清理为规范的覆盖（coverage），再以 200 m 的容差逐条简化共享边界，因此相邻地区仍然精确衔接。这使文件从 13 MB 缩小到 564 KiB，且任何省级地区的面积变化都不超过 0.4%。详见 [`data/README.md`](data/README.md#boundaries)。
- **像素地图**：在页面和动画地图中，先把经度乘以北纬 36 度的余弦来投影边界，再切成纬度 0.055 度（约 6.1 公里）见方的格子。每个格子归属覆盖其面积最多的省级地区，小到占不满一格的岛屿也至少保留一格。在差距视图中，由 4 × 4 的拜耳矩阵决定一个地区的哪些像素涂上胜者的颜色。这一比例从平局时的一半增加到领先 48 个百分点时的全部，因此单看图案就能看出选情有多胶着。
- **图表**使用 ggplot2 绘制并采用英文标签，因此无需 CJK 字体。共同民主党的蓝色与自由韩国党/国民力量党的红色在模拟红色盲和绿色盲的情况下仍可区分。其他政党使用中性灰色，而且颜色总是配有图例或直接标注。

## 项目结构

```
.
├── R/                         函数，由脚本和测试通过 source 加载
│   ├── data.R                 读取并验证整洁数据
│   ├── analysis.R             获胜者、得票差距、变化、相关性
│   ├── key_statistics.R       本 README 引用的数字
│   ├── figures.R              每张图一个函数
│   ├── plots.R                各图使用的绘图函数
│   └── theme.R                颜色、数字格式、ggplot2 主题、PNG 输出
├── data/                      整洁数据，见 data/README.md
│   └── geo/provinces.geojson  简化后的边界
├── data-raw/                  原始输入以及生成 data/ 的脚本
│   ├── original/              2022 年的 CSV 文件，未作改动
│   └── shapefile/             省级地区边界文件，未作改动
├── scripts/make_figures.R     生成 figures/ 和 results/
├── figures/                   上文的图表（PNG，200 dpi）
├── results/key_statistics.csv 上文引用的数字
├── tests/                     testthat 测试套件，由 tests/testthat.R 运行
├── site/                      交互页面（Node.js，无依赖）
│   ├── src/                   HTML、CSS 和在浏览器中运行的代码
│   ├── lib/                   数据读取、分析、像素网格、SVG 和 PNG 输出
│   ├── test/                  node:test 测试套件，与 results/ 对照
│   ├── build.mjs              生成 _site/ 和 docs/pixel-map.svg
│   └── serve.mjs              在本地提供 _site/
├── docs/
│   ├── pixel-map.svg          本页顶部的动画地图
│   └── presentation.pptx      演示幻灯片
├── DESCRIPTION                R 依赖
├── Makefile                   用 make help 查看全部任务
└── .github/workflows/         ci.yml 在每次推送时检查，pages.yml 发布页面
```

## 复现

### 分析

需要 R 4.1 或更高版本，以及 [`DESCRIPTION`](DESCRIPTION) 中列出的包。在 CI 所用的 Ubuntu 24.04 上，这些包都可以从 Ubuntu 软件源安装：

```sh
sudo apt-get install -y --no-install-recommends \
  r-base-core r-cran-sf r-cran-ggplot2 r-cran-dplyr r-cran-tidyr r-cran-readr \
  r-cran-patchwork r-cran-ggrepel r-cran-ragg r-cran-here r-cran-testthat \
  r-cran-lintr
```

在其他系统上，请从 CRAN 安装。sf 需要 GDAL、GEOS 和 PROJ，CRAN 的 macOS 和 Windows 二进制包已包含这些库。

```sh
Rscript -e 'install.packages("remotes")' -e 'remotes::install_deps(dependencies = TRUE)'
```

然后在仓库根目录下运行：

```sh
make figures   # figures/*.png 和 results/key_statistics.csv
make test      # R 测试套件
make lint      # lintr，采用 .lintr 中的设置
make data      # 用 data-raw/ 中的原始文件重新生成 data/
```

CI 在每次推送时都会运行以上四项。如果 `make data` 或 `make figures` 改动了 `data/` 或 `results/` 中的任何内容，CI 就会失败。在其他系统上生成的图表可能因所装字体不同，与已提交的 PNG 文件略有差异。不使用 `make` 时，可运行 `Rscript scripts/make_figures.R` 和 `Rscript tests/testthat.R`。

### 页面

页面只需要 Node.js 20 或更高版本。

```sh
make site-test   # 用 JavaScript 重新计算主要数字并检查文字
make site        # 构建 _site/ 并重新绘制 docs/pixel-map.svg
make preview     # 构建后在 http://localhost:8000 上提供页面
```

`make check` 会运行 lint 和两套测试。

## 许可证

[MIT](LICENSE)，© 2022 jumincho。页面使用 [Galmuri](https://github.com/quiple/galmuri) 和 [Pretendard](https://github.com/orioncactus/pretendard) 字体，两者均采用 SIL Open Font License。

## 致谢

本项目 2026 年 12 月的重制（包括演示页面和这些 README）由 Claude 在 Claude Duet 中完成，使用了 [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)。
