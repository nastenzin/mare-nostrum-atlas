# MNA-001 · 上游代码复用审查

审查日期为 2026-12-27。取 GitHub 递归树固定提交，逐个读取相关的 JS、Python、页面、许可和数据样本。下文路径均相对于对应的固定提交。未运行第三方仓库的安装脚本、服务或整套测试。实际集成验证见末节。

|简称与固定源码|目录与主要入口|许可边界|
|---|---|---|
|[A 江山时序](https://github.com/DeanChensj/jiangshan-map/tree/2aa24684a0ce2e2b8ae59770350ae2926ba012fe)|`index.html`、`js/`、`data/atlas/`、`data/sources/`、`assets/terrain/`、`scripts/`、`workers/`|`LICENSE` GPL-3.0。`data/atlas/README.md` 对郡县另有限制|
|[B 寰宇时序](https://github.com/irisfeng/global-timeline-map/tree/eaf58a047c7a38df1f9ca2c8550db778b16c601b)|`index.html`、`vendor/`、`js/`、`data/{world,china,cultures,curated}/`、`tools/`|`LICENSE` GPL-3.0。输入数据各有许可|
|[C 安纳托利亚时序](https://github.com/wxshenchang/anatolia-atlas/tree/faed88efe660e31597fe53631df33aa671a583ad)|`_build/` 生成，`data/atlas/`、`data/sources/` 与 `js/` 运行，保留 `scripts/` 与 `workers/`|`LICENSE` GPL-3.0，继承 A，地形及上游数据单查|
|[D Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/04b4e06bb4cce4f4834a057efbd23d4453619256)|根目录压缩 GeoJSON、`notebooks/`、`original_map_images/`|`LICENSE.md` 明示数据 CC BY 4.0，未搬运扫描图或笔记本|
|[X UC Merced](https://github.com/ucmerced-giscenter/cliopatria/tree/2717c54d2e3d299cef251871f59a5b25925a4be2)|`data/{years,polity-display}/`、`js/lib/`、`vendor/`、`scripts/`、`tests/` 和独立发布包|`LICENSE` Apache-2.0，`README.md` 单列数据 CC BY 4.0|

REUSE 表示能够原样采用，ADAPT 表示需要修改接口或语义，REFERENCE 只借鉴设计，REWRITE 表示新实现，EXCLUDE 不引入。表中注明实际采用的范围，避免把可选方案当成已集成代码。

## A · 江山时序

|判定|源码和接口|检查结果与处置|
|---|---|---|
|REUSE|`js/app.js:77–332 MercatorProjector`，`_latToMerc/toScreen/toGeo/greatCircleKm`|构造参数为宽、高、经纬范围，只依赖角度常量和两个 WeakMap。类体原样提取到 `src/projector.js`，另加模块导出。投影正反算已测|
|REUSE|同类 `shapeToSvgPath/_orientRing/pointInShape/pointInPolygonRings`|支持 Polygon、MultiPolygon 和内环。固定投影后可缓存路径。调用时关闭曲线平滑，减少边界偏移。用原函数核验标签坐标|
|ADAPT|`js/app.js:353 HistoricalAtlasController.constructor`、`_getDefaultCamera`、`_applyCamera`、`_scheduleCameraUpdate`|控制器读取 DYNASTY_DATA、CORRIDOR_DATA、PROVINCE_OUTLINES 和 ATLAS_SNAPSHOTS，更新 viewBox 时还处理字体和浮窗。保留 SVG 视口方式，在 `src/map.js` 单独管理指针、缩放、比例尺、保存和全域适配|
|REWRITE|`js/atlas_boot.js ring/feat`、`js/app.js _hydrateSnapshots/_ensureDynastySnapshots/_renderDynasty/_renderPolitiesAndPrefectures`|按朝代加载拓扑压缩包，政权与郡县联动。现用区域 GeoJSON 逐项闭区间过滤，去除朝代优先级|
|REFERENCE|`js/app.js _initTimelineBands/_yearToProgress/_progressToYear/jumpToYear/stepTimelineNode`|时间带由朝代切分，和纪年标签耦合。保留节点快捷跳转设计，时间函数取 B|
|ADAPT|`js/app.js _polityAt/_openPolity/_setPolityFocus/_zoomToPolity/_renderLegendBox`|标题命中和档案依赖快照。改以记录 ID 命中、政权 ID 跟随选区，并列时期、来源和面积|
|REFERENCE|`js/app.js _renderSettlements/_renderMilestones/_ensureLoreDetail`、`js/atlas_person.js AtlasPersonMixin.openPersonChronicle/selectPersonEvent/install`、`js/atlas_api.js AtlasApiMixin/install`|原型扩展安装到控制器，地名、人物年谱和事件依赖选朝代与全局词库。仅保留领域实体|
|EXCLUDE|`js/china_geo_data.js dec/arc/stitch`、`js/app.js _renderPrefecturesLayer`、`scripts/export_geojson.js snapshotLayer`|中国省界、郡县和现代地域输出均不加载。导出器默认跳过受限层，不能据此给源目录整体授权|
|REFERENCE|`scripts/build_atlas.js loadSources/normalizeGeometry/encodeRing/encodeBundle/buildOutputs`|Node 读源、定点增量编码和按需拆包可用于未来优化。当前保留可直接验证的标准几何|
|ADAPT|`scripts/build_terrain_tiles.py decode/hillshade/build_level/build_base`、`js/app.js _loadTerrainIndex/_terrainTilesFor/_updateTerrainTiles`|原链路依赖 NumPy、Pillow、特定 DEM 范围和层级。采用同一 Mercator 反算配准新区域，素材换为独立公有领域栅格|

## B · 寰宇时序

|判定|源码和接口|检查结果与处置|
|---|---|---|
|REUSE|`js/timeaxis.js u/inv/density`、`js/data.js hash`|分段线性正反算和稳定字符串散列无 DOM 依赖。保留函数逻辑，散列用于分配固定色盘|
|ADAPT|`js/timeaxis.js MIN/MAX/KNOTS/clampYear/ERAS`、`js/i18n.js year/yearShort/span`|原范围 -3400…2024，clampYear 把 0 改成 1。改节点、范围和零年规则，双语显示使用 `src/time.js`，不再共享 window.TimeAxis|
|REFERENCE|`js/chronicle.js Chronicle.draw/drawCursor/_bind/follow/zoomTo`、`js/main.js setYear/_queue/play/step`|D3 多泳道按 LANE_ORDER 和 meta.e 绘制。采用单滑块、节点播放、逐年步进，避免把实体最早至最晚年画成无间断存续条|
|REFERENCE|`js/map.js WorldMap.resize/drawBase/render/_overlay/view/setView`|D3 geoNaturalEarth1 适配全球球体，按分层 SVG 和 zoom transform 驱动。局部地图已由 A 满足，不同时加载两套相机|
|REWRITE|`js/data.js Data.init/chunkFor/loadChunk/stateAt/decodeRing/decodeGeom`|init 并发取中国、文化、事件等文件。chunk 超界会选首尾包，stateAt 再判断闭区间、群组和中国压制项。当前直接查询本区有效记录，图集终点截在 1913 年|
|ADAPT|`tools/build_data.py build_world/polys_of/simplify/label_point/tolerance_for`|Name 建实体，记录为 e/f/t/g 与可选 x，按预算分块。make_valid、最大面内点和时段索引思路有用。原简化删小岛、仅浅层取面，本项目递归提取并核验环数与面积|
|EXCLUDE|`tools/build_data.py build_china/build_cultures/encode_geom`、`tools/build_base.py main`|依赖 A 导出、中国 STRtree 压制和 historical-basemaps。0.01° 增量编码、外环顺时针供 D3 使用，不直接当 GeoJSON 发出|
|ADAPT|`tools/fetch_wikidata.py main`、`tools/zh_names.py ZH`、`tools/build_data.py best_qid/build_world`、`data/world/meta.json e[].n/z`|人工覆盖优先，再选 Wikidata 标签。仅取与本区英文原名精确匹配的 678 个非空名称对到 `src/zh.json`，与本地译名、史料分开。不继承 QID 猜测|
|REFERENCE|`tools/spheres.py classify/_geo`、`js/data.js _buildColours/colour/_mergeEvents`、`js/panel.js renderDetail`|原来按文明区、帝国关联或主体散列着色。`data/curated/events.json` 含 y/x/lane/c/major/en/zh/den/dzh，`people.json` 含 id/b/d/x/lane/en/zh/ren/rzh。两样本未提供逐条 source_id，暂不导入内容|
|ADAPT|`js/main.js _parseYear/_buildSearch/_url/focusEvent/focusPerson`|原索引含多实体和拼写，负号与 BC 共用负数。现筛选当年双语条目，URL 使用天文年 y 和 lang|
|REFERENCE|`index.html` 脚本顺序、`tools/stamp.py main`、`.nojekyll`|D3→i18n→时间轴→数据→地图→编年→面板→main，静态相对路径加内容散列。当前使用原生 ES modules，静态 HTTP 可启动|

## C · 安纳托利亚时序

|判定|源码和接口|检查结果与处置|
|---|---|---|
|ADAPT|`_build/fetch_ne.py bbox_of/overlaps/main`、`_build/gen_basemap.py rings_of/polys_of/lines_of/main`、`_build/vlq.py encode/decode`|Natural Earth 提取与显示分离可推广。生成文件仍沿用 `js/china_geo_data.js` 名称，不能仅凭文件名判断地理内容。新项目以命名图层取代全局变量|
|EXCLUDE|`_build/gen_atlas2.py polities_at/merge_variants/build_snapshot`、`data/atlas/actium/s_actium.geojson`|SPANS、ZONE_G 结合现代行政区，先写者占区，求并集再与 LAND 相交。标题、role、tint、anchor 可读，但冲突裁决和行政区拼古疆域不符合本项目要求|
|REFERENCE|`_build/gen_content.py CONTENT`、`_build/gen_content2.py build_dynasty/main`、`js/map_data.js DYNASTY_DATA`|ERAS 映射 phases 的 until/snap/overview、milestones、settlements 与 sourceFiles，生成静态 JS。事件按时期组织，未发现独立关系型事件库|
|REWRITE|`_build/data_polity_info.py EARLY_MESOPOTAMIA` 等、`_build/gen_lore.py _polity_info/main`、`js/app.js polityInfoOf/polityReligionInfo`|姓名需与标题相同，档案为 name/from/to/intro/source。多语同名、断代和主从关系需要稳定 ID 与多段引用。不能整套直接移植|
|ADAPT|`js/app.js _renderEraSources`、`data/sources/byzantine.json references[].citation`、`_build/check_data.js main/loadAtlasSnapshots`|保留时期书目入口及必填检查。事件原有 source/detail，档案和时期书目粒度不同，改为逐条来源外键|
|REFERENCE|`_build/gen_i18n.py parse_json_at/main`、`_build/gen_atlas2.py MERGE_ALIAS`|通过标记追加英文覆盖并合并特定省区异名。可借鉴显式别名表，不用显示文本合并实体|
|EXCLUDE|`_build/fetch_dem.py jobs/fetch`、`_build/gen_relief.py merc/project/unproject/load_mosaic/main`、`_build/check_registration.py svg/main`|Terrarium 下载硬编码本机 1080 代理和 z6–8 窗口，晕渲按 24–48°E、33.5–44.5°N 及固定画布配准。其 Python、Shapely、NumPy、Pillow、Node 校验链可借鉴，资源和参数不可照搬|

## D · 原始数据与示例代码

|判定|源码和接口|检查结果与处置|
|---|---|---|
|ADAPT|`cliopatria.geojson.zip → cliopatria.geojson features[].properties`、`notebooks/map_functions.py create_folium_map/create_carto_map`|主源为 Name、Type、闭区间、Area、几何和外部标识。原查看器以 Components 或 MemberOf 过滤不同层级。本项目保留两字段，分离 RELATION，聚合轮廓另开关|
|REFERENCE|`notebooks/convert_data.py cliopatria_gdf`|GeoPandas 加 DisplayName、DistinctiPy 颜色和按 Name 聚合的 PolityStartYear/EndYear。跨记录最值会填平断代。只参考显示字段思路|
|EXCLUDE|`notebooks/map_functions.py display_map/create_folium_map`、`notebooks/requirements.txt`、`original_map_images/README.md`|Jupyter、Folium、Cartopy 与在线底图不进入静态站。扫描图不随包分发|

## X · Aligned v1.2

|判定|源码和接口|检查结果与处置|
|---|---|---|
|REFERENCE|`js/config.js config`、`data/manifest.json yearValues/years`、`js/lib/map.js HistoryMap.install/setYear`|按年注销旧图层，以带递增版本的 PMTiles source 注册新图层，再异步补标签。快照切换防竞态有价值，当前无需引入 MapLibre 或 Range 服务|
|REFERENCE|`js/lib/api.js DataService.query/ids/extentIds`、`js/lib/core.js makeSelection/isNamedPolity`|ArcGIS OBJECTID 定位行，再按 Year、Type、Name 精确分组。仅一致时保留共同外部 ID。跨年不可用 OBJECTID 追踪实体|
|REWRITE|`js/lib/core.js formatYear/parseYearInput/nearestYear/readUrl`、`js/lib/timeline.js Timeline.coverage/renderYear`|拒绝 0，最近面板可能来自未来。不能把最近快照当逐年事实|
|REFERENCE|`scripts/build_polity_display.py largest_polity_labels/label_point`、`js/lib/polity-display.js loadPolityLabels`|ijson、pyproj.Geod、Shapely 选最大面，同面积按较小 OBJECTID。采用面内标注思想，未引入其依赖|
|EXCLUDE|发布包 `Aligned_Cliopatria_v1.2_WGS84.geojson`、`data/years/*.pmtiles`、`js/lib/map.js baseStyle`|仅核验几何和字段。本次不混入主源或引用托管底图密钥，未分发其代码或瓦片|

## A–G 决策与验证

A 可直接复用投影、路径、命中函数。B 时间轴保留映射，修正零年与端点。C 寰宇构建流程只能局部借鉴，重新实现裁剪与字段转换。D 安纳托利亚档案和事件保留引用检查思路。E 删除全局朝代、中国专用资源及压制逻辑的依赖入口。F 保留江山 SVG 渲染路线，无需更换引擎。G 初始空仓库无原有依赖冲突，新环境实测版本见 [架构](ARCHITECTURE.md)。若直接拼接，A/C 的同名全局对象、B 的球面绕向、X 的快照时间语义都会冲突，这些是接口差异，不能归结为包版本冲突。

`tests/time.test.js` 执行真实上游类、散列和修改后的时间函数。`tests/browser.cjs` 经真实页面检验年切换、视角及详情。`tests/test_pipeline.py` 检查所有产出的几何和逐段日期。没有宣称原仓库的整套回归测试已通过。
