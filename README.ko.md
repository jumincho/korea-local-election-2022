🇺🇸 [English](README.md) | 🇰🇷 **한국어** | 🇨🇳 [简体中文](README.zh-CN.md) | 🇭🇰 [繁體中文](README.zh-HK.md) | 🇯🇵 [日本語](README.ja.md)

# korea-local-election-2022

2018년과 2022년 지방선거 사이에 대한민국의 지도 색이 어떻게 뒤집혔는지 시도 단위로
살펴봅니다. R로 재현할 수 있는 분석과, 브라우저에서 보는 인터랙티브 픽셀 지도로
이루어져 있습니다.

[![CI](https://github.com/jumincho/korea-local-election-2022/actions/workflows/ci.yml/badge.svg)](https://github.com/jumincho/korea-local-election-2022/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/demo-%EC%A7%80%EB%8F%84%20%EC%97%B4%EA%B8%B0-2a78d6)](https://jumincho.github.io/korea-local-election-2022/?lang=ko)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![R 4.1+](https://img.shields.io/badge/R-4.1%2B-276DC3?logo=r&logoColor=white)](https://www.r-project.org/)
[![Node.js 20+](https://img.shields.io/badge/Node.js-20%2B-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

<a href="https://jumincho.github.io/korea-local-election-2022/?lang=ko"><img src="docs/pixel-map.svg" width="545" alt="2018년 지방선거, 2022년 3월 대통령선거, 2022년 6월 지방선거 결과를 차례로 보여 주는 17개 시도의 픽셀 지도"></a>

지도는 2018년 지방선거, 2022년 3월 대통령선거, 2022년 6월 지방선거를 차례로
보여 줍니다. 파란색은 더불어민주당, 빨간색은 주요 보수 정당입니다. 접전일수록 두
색이 고르게 섞입니다.
**[인터랙티브 페이지 열기](https://jumincho.github.io/korea-local-election-2022/?lang=ko)**에서
세 선거를 넘겨 보고, 시도별 결과와 차트를 한국어나 영어로 볼 수 있습니다.

## 개요

2022년 6월 1일, 대한민국은 제20대 대통령선거를 치른 지 석 달이 채 지나지 않아
제8회 전국동시지방선거를 실시했습니다. 이 프로젝트는 17개 광역자치단체(이하 ‘시도’:
서울특별시, 6개 광역시, 세종특별자치시, 9개 도)의 결과로 다섯 가지 질문에 답합니다.

- 각 광역자치단체장 선거에서 누가 얼마만큼의 차이로 이겼을까요?
- 주요 정당의 득표율은 2018년 제7회 전국동시지방선거와 비교해 어떻게 바뀌었을까요?
- 광역자치단체장 선거의 득표는 대통령선거의 득표를 얼마나 가깝게 따라갔을까요?
- 출구조사에 따르면 성별과 연령대에 따라 표심은 어떻게 갈렸을까요?
- 기초자치단체장과 지방의회 의석은 어느 정당에 돌아갔을까요?

데이터는 문서화된 tidy 형식의 표이며, 2022년 원본 파일과 일치하는지 확인하는
테스트가 함께 있습니다. R 코드는 이 README의 모든 그림과 모든 수치를 다시 생성하고,
인터랙티브 페이지도 같은 표로 차트를 그립니다.

## 주요 결과

여기에 나오는 모든 수치는 `make figures`가 계산해
[`results/key_statistics.csv`](results/key_statistics.csv)에 저장하며, CI가 푸시할 때마다
이 파일을 확인합니다. 시도는 인구와 관계없이 모두 같은 비중으로 셉니다.

- **광역자치단체장 선거**: 2018년에는 17개 광역자치단체장 선거 가운데
  더불어민주당(DPK)이 14곳, 자유한국당(LKP)이 2곳, 무소속 후보가 1곳(제주특별자치도)에서
  이겼습니다. 2022년에는 국민의힘(PPP)이 12곳, 민주당이 5곳에서 이겼습니다.
  ([그림 1](#1-시도별-당선-정당))
- **2022년 득표율 격차**: 5%p 미만의 차이로 승부가 갈린 선거는 두 곳이었습니다.
  경기도에서는 민주당이 0.15%p, 대전광역시에서는 국민의힘이 2.39%p 앞섰습니다.
  격차가 가장 컸던 곳은 민주당이 64.23%p 앞선 전라북도와 국민의힘이 60.78%p 앞선
  대구광역시였습니다. ([그림 2](#2-2022년-득표율-격차))
- **2018년 대비 변화**: 민주당의 광역자치단체장 선거 득표율은 17개 시도 중 15곳에서
  떨어졌고, 하락 폭은 세종특별자치시가 24.14%p로 가장 컸습니다. 오른 곳은 전라북도와
  제주특별자치도였으며, 17개 시도 전체의 변화를 중앙값으로 보면 13.11%p 하락했습니다.
  주요 보수 정당(2018년 자유한국당, 2022년 국민의힘)의 득표율은 두 선거에 모두 후보를
  낸 15개 시도 전부에서 올랐습니다. 상승 폭은 경기도가 13.40%p로 가장 작았고, 2018년에
  무소속 후보가 이겼던 제주특별자치도가 36.22%p로 가장 컸습니다.
  ([그림 3](#3-2018년-대비-변화))
- **대통령선거와 광역자치단체장 선거 득표율**: 시도별로 보면 각 정당의 2022년 6월
  광역자치단체장 선거 득표율은 2022년 3월 대통령선거 득표율을 밀접하게 따라갔습니다.
  17개 시도에 대한 피어슨 상관계수는 민주당 r = 0.97(95% 신뢰구간 0.93\~0.99),
  국민의힘 0.98(0.96\~0.99)입니다. 가중치를 두지 않은 평균으로 보면 민주당
  광역자치단체장 후보의 득표율은 같은 당의 대통령선거 득표율보다 3.0%p 낮았고,
  국민의힘 후보는 4.6%p 높았습니다. ([그림 4](#4-대통령선거와-광역자치단체장-선거-득표율))
- **2018년과 2022년 광역자치단체장 선거 득표율**: 두 지방선거 사이에서는 득표율의
  일관성이 이보다 낮았습니다. 민주당은 r = 0.77(0.46\~0.91, 17개 시도),
  자유한국당/국민의힘은 0.87(0.64\~0.96, 15개 시도)입니다.
  ([그림 5](#5-2018년과-2022년-광역자치단체장-선거-득표율))
- **출구조사**: 남녀 차이는 20대 유권자에서 가장 컸습니다. 20대 남성은 65.1%가
  국민의힘에, 32.9%가 민주당에 투표했고, 여성은 66.8%가 민주당에, 30.0%가 국민의힘에
  투표했습니다. 성별과 연령대로 나눈 12개 집단 가운데 민주당이 앞선 집단은 5개로,
  40대와 50대 남성, 20대와 30대와 40대 여성입니다. 투표율은 29.7%(20대 남성)에서
  73.9%(60대와 70대 남성, 원자료에서 두 집단이 같은 값을 공유함)까지였습니다.
  ([그림 6](#6-성별과-연령대별-출구조사))
- **지방 선출직**: 기초자치단체장 가운데 민주당 소속 비율은 2018년 66.81%에서 2022년
  27.88%로, 자유한국당/국민의힘 소속 비율은 23.45%에서 64.16%로 바뀌었습니다.
  광역의회에서는 민주당의 비율이 78.65%에서 36.72%로, 자유한국당/국민의힘의 비율이
  16.53%에서 61.57%로 바뀌었습니다. ([그림 7](#7-지방-선출직-당선-결과))

## 인터랙티브 페이지

[jumincho.github.io/korea-local-election-2022](https://jumincho.github.io/korea-local-election-2022/?lang=ko)는
같은 결과를 한 변이 약 6 km인 네모 픽셀 3,100여 개로 이루어진 지도에 담았습니다.

- **세 번의 선거**: 지도가 2018년 지방선거에서 2022년 3월 대통령선거, 2022년 6월
  지방선거로 픽셀 단위로 바뀝니다. 선거마다 정당별로 이긴 시도의 수를 함께 셉니다.
- **시도별 결과**: 시도를 가리키거나 목록에서 고르면 세 선거의 1위, 2위 정당과 격차를
  볼 수 있습니다.
- **득표 차와 승자 보기**: 득표 차 보기에서는 박빙일수록 두 정당의 색이 바둑판처럼
  섞이고, 48%p 이상 앞서면 한 가지 색으로 채웁니다. 승자 보기에서는 모든 픽셀을 이긴
  정당의 색으로 칠합니다.
- **차트**: 2022년 격차, 2018년 대비 변화, 대통령선거와 광역자치단체장 선거의 비교,
  출구조사, 지방 선출직 결과를 화면 너비에 맞춰 다시 그립니다.
- **누구나 볼 수 있게**: 한국어와 영어, 밝은 테마와 어두운 테마, 키보드 조작을
  지원하며, 시스템에서 동작 줄이기를 켠 사람에게는 애니메이션을 보여 주지 않습니다.

페이지는 프레임워크 없이 HTML, CSS, JavaScript로만 만들었고 설치할 것이 없습니다.
[`site/build.mjs`](site/build.mjs)가 [`data/`](data)의 표를 읽어 경계를 픽셀로 바꾸고,
페이지를 `_site/`에 쓰고, 위의 움직이는 지도를 다시 그립니다. `main`에 푸시할 때마다
[Pages 워크플로](.github/workflows/pages.yml)가 페이지를 빌드해 GitHub Pages에
게시합니다. [`site/test/`](site/test)의 테스트는
[`results/key_statistics.csv`](results/key_statistics.csv)의 모든 수치를 JavaScript로 다시
계산하므로, 페이지와 R 분석의 결과가 어긋날 수 없습니다.

## 그림

그림마다 [`R/figures.R`](R/figures.R)에 전용 함수가 하나씩 있으며,
[`scripts/make_figures.R`](scripts/make_figures.R)이 모든 그림을
[`figures/`](figures)에 저장합니다.

### 1. 시도별 당선 정당

2018년과 2022년 각 광역자치단체장 선거에서 이긴 정당입니다.

![2018년과 2022년 각 광역자치단체장 선거의 당선 정당](figures/01_winner_maps.png)

### 2. 2022년 득표율 격차

2022년 각 광역자치단체장 선거의 국민의힘 득표율에서 민주당 득표율을 뺀 값을 지도와
순위 막대그래프로 보여 줍니다.

![2022년 각 광역자치단체장 선거에서 국민의힘이 민주당보다 앞선 격차](figures/02_margin_2022.png)

### 3. 2018년 대비 변화

주요 정당별 2018년과 2022년 득표율을 시도마다 한 줄씩 보여 줍니다.

![2018년과 2022년 시도별 광역자치단체장 선거 득표율](figures/03_swing_2018_2022.png)

### 4. 대통령선거와 광역자치단체장 선거 득표율

각 시도의 2022년 3월 대통령선거 득표율에 대한 2022년 6월 광역자치단체장 선거 득표율을
y = x 직선, 최소제곱 회귀선, 피어슨 r과 함께 나타냅니다.

![2022년 시도별 대통령선거 득표율 대비 광역자치단체장 선거 득표율](figures/04_presidential_vs_local_2022.png)

### 5. 2018년과 2022년 광역자치단체장 선거 득표율

같은 비교를 2018년과 2022년 광역자치단체장 선거 사이에서 합니다. 보수 정당 패널은
2018년의 자유한국당과 2022년의 국민의힘을 짝지었습니다.

![시도별 광역자치단체장 선거 득표율, 2018년 대비 2022년](figures/05_local_2018_vs_2022.png)

### 6. 성별과 연령대별 출구조사

2022년 출구조사에서 나타난 성별과 연령대별 양대 정당 득표율과 투표율입니다.

![성별과 연령대별 출구조사 득표율과 투표율](figures/06_exit_poll_2022.png)

### 7. 지방 선출직 당선 결과

2018년과 2022년 당선인의 정당 구성입니다. 기초자치단체장, 광역의회의원,
기초의회의원을 다룹니다.

![2018년과 2022년 정당별 지방 선출직 당선 비율](figures/07_elected_officials.png)

## 데이터

| 표 | 내용 | 출처 |
|---|---|---|
| [`vote_share.csv`](data/vote_share.csv) | 시도별 각 정당 후보의 득표율: 2018년과 2022년 광역자치단체장 선거, 2022년 대통령선거 | 중앙선거관리위원회([info.nec.go.kr](http://info.nec.go.kr)) |
| [`elected_officials_share.csv`](data/elected_officials_share.csv) | 세 종류의 지방 선출직 당선인 중 정당별 비율, 2018년과 2022년 | 중앙선거관리위원회 |
| [`exit_poll_2022.csv`](data/exit_poll_2022.csv) | 성별과 연령대별 양대 정당 득표율과 투표율 | 지상파 방송사 공동 출구조사, 2022년에 기록한 그대로(재검증하지 않음) |
| [`geo/provinces.geojson`](data/geo/provinces.geojson) | 단순화한 시도 경계 | 2022년의 시도 셰이프파일을 이 저장소에서 정리하고 단순화함 |
| [`provinces.csv`](data/provinces.csv), [`parties.csv`](data/parties.csv), [`elections.csv`](data/elections.csv), [`offices.csv`](data/offices.csv) | 룩업 테이블: 코드, 영문과 국문 명칭, 라벨, 색상 | |

2022년 원본 파일은 이를 tidy 표로 만드는 스크립트와 함께 [`data-raw/`](data-raw)에
변경 없이 보관되어 있으며, 모든 값이 바뀌지 않고 옮겨졌는지 테스트로 확인합니다.
데이터를 쓰기 전에 알아 둘 점은 네 가지입니다.

- 일부 군소 후보가 빠져 있어 몇몇 선거는 득표율 합계가 100이 되지 않습니다.
  충청남도의 2022년 선거는 합계가 100.04로, 값 하나가 잘못 입력된 것으로 보이지만
  기록된 그대로 두었습니다.
- 원자료에서 출구조사 투표율은 60대와 70대 집단이 같습니다.
- 2018년에 자유한국당은 광주광역시와 전라남도에 후보를 내지 않았고,
  제주특별자치도의 2018년 선거에서는 무소속 후보가 이겼습니다.
- 당선인 수치는 득표가 아니라 의석의 비율입니다.

전체 데이터 사전, 출처, [주의 사항](data/README.md#caveats)은
[`data/README.md`](data/README.md)에 있습니다.

## 분석 방법

- **조인에는 공식 시도 코드를 사용합니다.** 모든 표와 경계 데이터는 두 자리 시도
  코드(`CTPRVN_CD`)를 공유하며, [`R/data.R`](R/data.R)의 읽기 함수는 알 수 없는 코드,
  정당, 선거를 거부합니다. 행 순서로 짝을 맞추는 부분은 없습니다.
- **정의**: 당선자는 득표율이 가장 높은 후보입니다. *격차*는 국민의힘 득표율에서
  민주당 득표율을 뺀 값이며, 단위는 퍼센트포인트(%p)입니다. *변화*는 한 정당의 2022년
  득표율에서 2018년 득표율을 뺀 값으로, 자유한국당(2018년)과 국민의힘(2022년)을 하나의
  보수 정당으로 봅니다. 후보를 내지 않은 정당은 득표율이 없으므로 변화도 없으며, 0으로
  치지 않습니다.
- **상관계수**는 시도 단위로 계산한 피어슨 r이며, 95% 신뢰구간은 `cor.test()`로,
  최소제곱 회귀선은 `lm()`으로 구합니다. 각 시도는 인구와 관계없이 한 번씩만 셉니다.
  점이 17개(보수 정당의 2018년과 2022년 비교에서는 15개)뿐이라 신뢰구간이 넓습니다.
  상관계수는 득표의 지리적 분포를 설명할 뿐, 개인이 어떻게 투표했는지를 보여 주지는
  않습니다.
- **경계**: 원자료에서는 이웃한 시도의 경계선이 서로 맞지 않습니다. 이를 올바른
  커버리지로 정리하고, 공유 경계를 하나씩 200 m 허용 오차로 단순화하므로 이웃한 시도는
  여전히 정확히 맞닿습니다. 이 과정에서 파일은 13 MB에서 564 KiB로 줄고, 어느 시도의
  면적도 0.4%를 넘게 바뀌지 않습니다. [`data/README.md`](data/README.md#boundaries)를
  참고하세요.
- **픽셀 지도**: 페이지와 움직이는 지도에서는 경도에 북위 36도의 코사인을 곱해 경계를
  투영하고, 위도 0.055도(약 6.1 km) 크기의 네모 칸으로 나눕니다. 각 칸은 가장 넓게
  덮는 시도에 속하며, 칸 하나를 차지하기에는 작은 섬도 최소한 한 칸은 받습니다. 득표 차
  보기에서는 4 × 4 베이어 행렬이 시도의 어느 픽셀에 승자의 색을 칠할지 정합니다. 그
  비율이 동률일 때 절반에서 48%p 차이일 때 전부까지 늘어나므로, 무늬만 보아도 얼마나
  접전이었는지 알 수 있습니다.
- **그림**은 ggplot2로 그리며 라벨이 영어이므로 CJK 글꼴이 필요하지 않습니다. 민주당의
  파란색과 자유한국당/국민의힘의 빨간색은 적색맹과 녹색맹 시뮬레이션에서도 구별됩니다.
  그 밖의 정당은 중립적인 회색으로 표시하며, 색에는 항상 범례나 직접 라벨이 함께
  붙습니다.

## 프로젝트 구조

```
.
├── R/                         함수(스크립트와 테스트가 source로 불러옴)
│   ├── data.R                 tidy 데이터 읽기와 검증
│   ├── analysis.R             당선자, 격차, 변화, 상관계수
│   ├── key_statistics.R       이 README에 인용한 수치
│   ├── figures.R              그림마다 함수 하나
│   ├── plots.R                그림에 쓰는 차트 생성 함수
│   └── theme.R                색상, 숫자 형식, ggplot2 테마, PNG 출력
├── data/                      tidy 데이터(data/README.md 참고)
│   └── geo/provinces.geojson  단순화한 경계
├── data-raw/                  원본 입력 자료와 data/를 만드는 스크립트
│   ├── original/              2022년 CSV 파일(변경 없음)
│   └── shapefile/             시도 경계 파일(변경 없음)
├── scripts/make_figures.R     figures/와 results/를 생성
├── figures/                   위의 그림(PNG, 200 dpi)
├── results/key_statistics.csv 위에서 인용한 수치
├── tests/                     testthat 테스트 스위트(tests/testthat.R로 실행)
├── site/                      인터랙티브 페이지(Node.js, 의존 패키지 없음)
│   ├── src/                   HTML, CSS, 브라우저에서 실행되는 코드
│   ├── lib/                   데이터 읽기, 분석, 픽셀 격자, SVG와 PNG 출력
│   ├── test/                  node:test 테스트 스위트(results/와 대조)
│   ├── build.mjs              _site/와 docs/pixel-map.svg를 생성
│   └── serve.mjs              _site/를 로컬에서 서비스
├── docs/
│   ├── pixel-map.svg          이 페이지 맨 위의 움직이는 지도
│   └── presentation.pptx      발표 슬라이드
├── DESCRIPTION                R 의존 패키지
├── Makefile                   make help로 작업 목록 확인
└── .github/workflows/         ci.yml은 푸시마다 검사, pages.yml은 페이지 게시
```

## 재현 방법

### 분석

R 4.1 이상과 [`DESCRIPTION`](DESCRIPTION)에 나열된 패키지가 필요합니다. CI에서 사용하는
Ubuntu 24.04에서는 모든 패키지를 Ubuntu 아카이브에서 설치할 수 있습니다.

```sh
sudo apt-get install -y --no-install-recommends \
  r-base-core r-cran-sf r-cran-ggplot2 r-cran-dplyr r-cran-tidyr r-cran-readr \
  r-cran-patchwork r-cran-ggrepel r-cran-ragg r-cran-here r-cran-testthat \
  r-cran-lintr
```

다른 환경에서는 CRAN에서 설치합니다. sf 패키지에는 GDAL, GEOS, PROJ가 필요하며,
CRAN의 macOS와 Windows 빌드에는 이들이 포함되어 있습니다.

```sh
Rscript -e 'install.packages("remotes")' -e 'remotes::install_deps(dependencies = TRUE)'
```

그런 다음 저장소 루트에서 다음을 실행합니다.

```sh
make figures   # figures/*.png와 results/key_statistics.csv
make test      # R 테스트 스위트
make lint      # lintr(.lintr의 설정 사용)
make data      # data-raw/의 원본 파일로 data/를 다시 생성
```

CI는 푸시할 때마다 이 네 가지를 모두 실행하며, `make data`나 `make figures`가
`data/` 또는 `results/`의 내용을 조금이라도 바꾸면 실패합니다. 다른 시스템에서 그린
그림은 설치된 글꼴에 따라 커밋된 PNG 파일과 조금 다르게 보일 수 있습니다. `make`를
쓰지 않을 때는 `Rscript scripts/make_figures.R`과 `Rscript tests/testthat.R`을
실행합니다.

### 페이지

페이지에는 Node.js 20 이상만 있으면 됩니다.

```sh
make site-test   # 주요 수치를 JavaScript로 다시 계산하고 문구를 확인
make site        # _site/를 빌드하고 docs/pixel-map.svg를 다시 그림
make preview     # 빌드한 뒤 http://localhost:8000 에서 페이지를 띄움
```

`make check`는 린터와 두 테스트 스위트를 모두 실행합니다.

## 라이선스

[MIT](LICENSE), © 2022 jumincho. 페이지에는
[Galmuri](https://github.com/quiple/galmuri)와
[Pretendard](https://github.com/orioncactus/pretendard) 글꼴을 쓰며, 둘 다 SIL Open
Font License를 따릅니다.

## 크레딧

이 프로젝트의 2026년 12월 리메이크는 데모 페이지와 README까지 포함해 Claude가 Claude Duet에서
작업했으며, [Claude Duet promotional credit (December offer)](https://support.claude.com/en/articles/18709048-claude-duet-promotional-credit-december-offer)를 사용했습니다.
