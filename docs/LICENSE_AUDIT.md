# 许可审查与发布边界

依据 2026-12-27 锁定的仓库文件、来源元数据和许可原文记录可复核的发布范围。[署名文件](../ATTRIBUTION.md)提供具体来源、贡献者、版本和修改声明。公开发布前应复核实际打包文件与上游变化。

## 随仓库分发

|对象|许可证据|本次处理|
|---|---|---|
|江山投影和寰宇时间轴、散列、词表|[A LICENSE](https://github.com/DeanChensj/jiangshan-map/blob/2aa24684a0ce2e2b8ae59770350ae2926ba012fe/LICENSE)、[B LICENSE](https://github.com/irisfeng/global-timeline-map/blob/eaf58a047c7a38df1f9ca2c8550db778b16c601b/LICENSE) 均为 GPL v3，逐文本比对一致|应用按 GPL-3.0-only。根目录保留 [LICENSE](../LICENSE)，源码头标原作者、改动和日期。分发应用时一并提供对应源代码、生成脚本及声明|
|本地化字典|B 的 `tools/zh_names.py` 人工表及 `tools/fetch_wikidata.py` 取回的 [CC0 结构化数据](https://www.wikidata.org/wiki/Wikidata:Licensing)|B 的汇编词表作为 GPL 应用资源，保留 Wikidata 来源。未把编辑译名一概标为 CC0。英文原名仍来自历史源|
|原始 Cliopatria 区域衍生物|[LICENSE.md](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/LICENSE.md) 指定 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)|保留数据许可原文，列作者、版本、DOI、加工说明与链接。B README 的首作者与[正式论文](https://doi.org/10.1038/s41597-025-04516-9)不符，采用 Bennett 等|
|Natural Earth 矢量和地形|[使用条款](https://www.naturalearthdata.com/about/terms-of-use/) 公有领域|列明层名、版本和投影，未声称独占|
|本项目研究掩膜|Mare Nostrum Atlas 自建|CC BY 4.0，单独列入来源表|

## 已读但不随站点分发

- A 的 [data/atlas/README.md](https://github.com/DeanChensj/jiangshan-map/blob/2aa24684a0ce2e2b8ae59770350ae2926ba012fe/data/atlas/README.md) 与总说明明确排除 CHGIS V6、Hartwell 衍生郡县层，限制再分发。省界 DataV 也另有条款。没有打包任何中国快照、地形瓦片或音频。
- [安纳托利亚时序](https://github.com/wxshenchang/anatolia-atlas/tree/faed88efe660e31597fe53631df33aa671a583ad) 使用 GPL-3.0，并列 A、historical-basemaps、Natural Earth、AWS/Mapzen 等。审查其建模方法，未导入政权档案、书目正文、事件和 DEM。
- [UC Merced 仓库](https://github.com/ucmerced-giscenter/cliopatria/tree/2717c54d2e3d299cef251871f59a5b25925a4be2) 的 Apache-2.0 针对项目代码。[v1.2](https://github.com/ucmerced-giscenter/cliopatria/releases/tag/v1.2-dev) 数据为 CC BY 4.0，若使用须保留 Seshat 及 Erin Mutch、GIS Center, UC Merced Library 加工署名。未随应用发布 PMTiles、MapLibre、ArcGIS 底图配置或密钥。
- Pleiades 贡献者在两份 JSON 的 rights 声明 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)。审查仅列代表点和记录 ID，详见[数据审查](DATA_SOURCE_AUDIT.md)。将来发布条目应逐条保留作者、贡献者、永久链接及改动记录。
- [AWMC/geodata](https://github.com/AWMC/geodata/tree/7ecf8bccea2efe1e1e9df2daf6001942de73fb87) 自述 GeoJSON 为 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，并列 Barrington Atlas 和 OpenStreetMap。若将来结合主库须先判断派生数据库、共享条件与署名，当前仅发布统计。
- `.audit/` 是本机审查缓存，保留下载文件和许可，Git 忽略且本地服务拒绝访问。公开部署必须使用发行清单。

## 本机数据与发行清单

CK3 的读取、配准与对照脚本可以按[清单](../scripts/release-files.json)随项目交付。游戏安装文件、存档、生成的本机地图、人物与头衔缓存、游戏截图和原始审查材料均不纳入本项目的发行包和许可声明。脚本中的现代配准点与百科索引来源见[署名文件](../ATTRIBUTION.md)。

文档使用三张传统地图截图，保留图内署名。截图均来自本项目的年度历史图层，不加载本机游戏缓存。发行清单固定了文件路径、尺寸与摘要，截图的底层资料与处理方式见[展示图署名](../ATTRIBUTION.md#distributed-data)。

[打包和验收流程](RELEASE.md)核对来源字段、许可文件、固定数据摘要、文档链接和 Git 跟踪范围。新增数据、代码或文档的内容和授权仍需另行审查。

## 工具和间接依赖

CK3 本机导入另用 Pillow 12.3.0 读取省份图像。普通浏览和公开包测试不安装它，发行包不携带 Pillow 或游戏图像。

纯静态前端无外部运行库。Python 标准库随解释器受 PSF 条款管理，构建调用 Shapely 2.1.2（BSD-3-Clause，底层 GEOS 为 LGPL）与 NumPy 2.3.5（BSD-3-Clause）。Node 使用 [Sharp](https://github.com/lovell/sharp) 0.35.2 和 [Playwright](https://github.com/microsoft/playwright) 1.61.1（Apache-2.0）。`package-lock.json` 逐包列有 @img 平台包及 libvips 的 Apache、LGPL 和 MIT 条款，另有 detect-libc、playwright-core、tslib、semver、fsevents、@emnapi/runtime 等各自声明。开发环境用本机 Chrome。没有将依赖二进制或浏览器随本项目分发。
