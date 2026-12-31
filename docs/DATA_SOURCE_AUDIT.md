# 数据源实测与字段映射

取样日为 2026-12-27。`scripts/inputs.py` 列出下载地址、版本、主要输入的 SHA-256 及仅用于审查的源。`python scripts/audit.py` 独立扫描两份 ZIP 及其他样本，产出 [原始测量](measurements.json)。`python scripts/validate_release.py` 复查[实际发行图层](release-check.json)。不能将两次结果相减直接解释为历史疆界变化。

本版按整年收至一战前的 1913 年。下表中的全库年代和记录总数描述上游原始材料。发行数据只包含与公元前 3000 年至 1913 年相交的记录，跨期原始年份仅用于溯源。

## 1. 原版与 Aligned v1.2

|指标|[Seshat 原始文件](https://github.com/Seshat-Global-History-Databank/cliopatria/tree/04b4e06bb4cce4f4834a057efbd23d4453619256)|[UC Merced v1.2-dev 发布包](https://github.com/ucmerced-giscenter/cliopatria/releases/tag/v1.2-dev)|
|---|---|---|
|归档|cliopatria.geojson.zip，47,151,553 字节|Aligned_Cliopatria_v1.2_WGS84.zip，83,422,286 字节，与 manifest 和 release 摘要相符|
|时间|FromYear、ToYear 两端包含，-3400…2024。937 种端点，不等于快照数|Year，508 个离散面板，-3400…2024，无 0。尾三期为 2006、2014、2024|
|行数和几何|13,246 行。Polygon 5,972，MultiPolygon 7,274|159,681 行。Polygon 157,395，MultiPolygon 2,286|
|有效性|无效 15，空 0，倒置区间 0|无效 0，空 0|
|类型|POLITY 12,869，RELATION 377|POLITY 151,738、GROUP 4,388、LEADER 2,712、EVENT 170、ARMY 95、空类型 578|
|空间|显式 OGC CRS84，经度在前。约 170.34°W…180°E、55.85°S…83.71°N|文件头无 crs，发布说明 WGS 84。约 180°W…180°E、55.79°S…83.57°N|
|重复|规范化形状重复 1,789 次。同名称、年代、类型重复 0 次|形状重复 138,649 次。相同名称、年份、类型额外行 116,427 次，加入规范几何后仍有 4 个额外行|
|准入|作为历史主源，保留原始行定位和区间|只作对照，独立存储，不合并|

重复按总行数减唯一键数统计。几何键取 GEOS normalize 后的 WKB 摘要，检测相同顶点表示。相同面积、拓扑等价或近似边线不会自动去重。4 个候选还需核对 OBJECTID、空值及外部链接，不等于 4 个可直接删除的对象。

**时间约定**　[原始说明](https://github.com/Seshat-Global-History-Databank/cliopatria/blob/04b4e06bb4cce4f4834a057efbd23d4453619256/README.md)以负数表示 BCE。输入负值加 1，正值不变。源 3400 BCE 对应 -3399，研究窗口从 -2999 开始。实测原版没有 FromYear=0，却有 5 个 ToYear=0。结合 Roman Empire 原始 [-14,0] 紧接 [1,5] 的相邻行，将这类末端解释为公元前 1 年末，映射至天文年 0。保留 original_years，这是本项目的端点解释，仍需上游确认。UI 的公元前 1 年和公元 1 年相差一年。没有 0 BCE 或 0 CE 的输入选项。

**标识与关系**　原版同一 Name 可对应多个时期、不同外部号及多个面。示例 Sumerian City-States 在原始首行 Wikidata 为 Q35355，Aligned 首行是 Q2345840，不能用名字回填。`(Alliance between Elam and Babylonia)` 的 Type=RELATION，Components 为 Elam 和 Babylonia，SeshatID 也含分号。另有带括号的 POLITY 集合，800 年 `(Carolingian Empire)` 和其成员同时存在。保留关系原文，聚合轮廓默认隐藏。几何重叠不会自动生成宗主、争议、占领或影响关系。

**地理差异**　UC Merced 的[处理说明](https://github.com/ucmerced-giscenter/cliopatria/releases/tag/v1.2-dev)记载共用海岸、修缝、部分人工概化和约 3 km 简化，部分小岛曾合并或删除。它的 Year 是观测时点，查无记录不能取相邻面板补真。原始数据的年度可查询性来自区间语义，亦不表示逐年实测。

## 2. 同期重叠比较

下面的计数均来自源数据，未使用浏览器的括号过滤。对命中年份、具名 POLITY 修复后裁至同一遮罩，按原名临时合并同年部件。STRtree 找不同名候选对，交面积按球面等积近似，阈值 1 km²。不同类型口径和集合嵌套都会影响统计。

|民用年|原版名称数|Aligned 名称数|原版重叠对|Aligned 重叠对|
|---|---:|---:|---:|---:|
|3000 BCE|3|3|0|0|
|2000 BCE|3|3|0|0|
|1200 BCE|6|6|0|0|
|500 BCE|12|10|1|1|
|27 BCE|25|25|0|2|
|117 CE|11|10|0|6|
|395 CE|15|17|0|7|
|800 CE|43|35|14|14|
|1000 CE|80|73|24|28|
|1453 CE|83|81|29|3|
|1700 CE|50|46|17|0|
|1789 CE|57|无面板|11|无面板|
|1815 CE|66|61|11|0|
|1848 CE|72|68|11|0|
|1871 CE|42|35|13|0|
|1908 CE|41|31|12|0|
|1912 CE|41|31|11|0|
|1913 CE|42|32|11|0|

Aligned 在后期样本减少了重叠，但 395 年仍有 7 对，最大约 118 km²。不能以合法几何或零重叠判定历史正确性。图集只展示至 1913 年。1789 年无对应面板，未借用相邻年份。

## 3. 其他样本

|来源和路径|实测结构、坐标及质量|适用范围和许可|
|---|---|---|
|[Natural Earth 1:50m](https://github.com/nvkelso/natural-earth-vector/tree/ca96624a56bd078437bca8184e78163e5039ad19/geojson) land、lakes、rivers_lake_centerlines|全球 CRS84，1,420 个陆地面、412 个湖、462 行河流。无无效几何，湖有 6 次相同形状，河有 1 个空对象。featurecla、scalerank、min_zoom，水系另有 name，无历史年份|公有领域。湖路径显示去重，跳过空线。现代海岸水系仅作底图。[Shaded Relief 3.2.0](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/) 为 10800×5400 栅格，另作投影配准|
|[Pleiades Roma](https://pleiades.stoa.org/places/423025/json)、[Athenae](https://pleiades.stoa.org/places/579885/json)|两个不同 ID，reprPoint 分别约 [12.492,41.890]、[23.724,37.972]。经纬顺序及位置核验通过，样本未单列 CRS，features 和 locations 均空。首个名称各有 5 个 attestations，给出 timePeriodURI 和 confidence。无可测多边形或政权重叠|rights 明示贡献者 CC BY 3.0。[引用说明](https://pleiades.stoa.org/help/using-pleiades-data)。将来映射至 place，不能将代表点视为每个时代的首都或将时期词转成年份事实|
|[AWMC Geodata](https://github.com/AWMC/geodata/tree/7ecf8bccea2efe1e1e9df2daf6001942de73fb87/Cultural-Data/political_shading) 下 roman_empire_ce_117_extent、roman_empire_ce_200_provinces 同名文件|CRS84。117 年样本 112 个 Polygon，其中 1 个无效，约 -9.49…43.75°E、22.90…55.17°N。200 年样本实际为 81 条 LineString，含 1 空线。两者各自无规范几何重复。字段包括 OBJECTID、Shape_Leng，行省线有 FNODE_、TNODE_。年代来自文件名，各单一主题无跨政权比较基础|GeoJSON 为 ODbL 1.0，涉及 Barrington Atlas 与 OSM。只审查，不编入站点或主库|
## 4. 字段映射

|源字段|逻辑字段|转换与限制|
|---|---|---|
|原始 Name|polity.name_en、polity_id|按来源和原名生成可复算 ID，保留原名，碰撞检查。相同显示名在后续需人工消歧|
|FromYear / ToYear|territory.valid_from / valid_to|按上述规则转天文年，左端截到 -2999，右端截到 1913。保留原始闭区间。不用最小至最大跨度补空档|
|Type、Components、MemberOf|polity_relation 或 territory 的原始关联字段|RELATION 无疆域填色，member_of、components 原样保留。解析分号时保留歧义|
|Wikipedia、Wikidata、SeshatID|原始参考、wikidata、seshat|当前输出后两者，含多值和空串。Wikipedia 可用归档行号回查，不作主键|
|Area、geometry|原始面积参考、geometry、area_km2、anchor|原始面积由源按 EPSG:6933 算得。新面积按裁剪后几何重算。内点仅用于排字|
|原始行号、数据版本|territory.id、source_id|clio-N 为固定 ZIP 中从 1 开始的行序。来源注册见 [sources.json](../data/sources.json)|
|Aligned OBJECTID、Name、Year、Type、AreaSqKM、Color|候选源行、名称、面板年、类别、原面积、显示色|只审查。颜色不能识别实体，单一快照不给出持续期|
|NE scalerank、featurecla|base.layer、线级别筛选|无政权或有效年含义|
|Pleiades id、reprPoint、names|候选 place 和名称证据|不进入领土。首都关系另需文献|
|AWMC OBJECTID、图层名|候选 source_row、主题时期|线不能作为面，无权混发前不导入|
|上游无控制性质、置信度|control_status、boundary_type、confidence|历史为 unknown / approximate / unassessed|

区域产品有 7,685 条历史面，其中 1,188 条用括号启发式标识集合，默认不填色。另有 302 条与本区相交的关系。772 个原名中 186 个存在至少一次区域断档，可能由缺图、离开掩膜或实际时间间隔造成。疆域缺失不推导政权灭亡。

## 5. 发布层复核

首轮逐面独立简化使 27 BCE 人为出现 9 对至少 1 km² 的相交。历史共享边界改为只去共线点、量化和修复，27 BCE 的上述重叠降至 0。1913 年共有 42 条记录，默认关闭 5 个集合轮廓后，37 项之间未发现达阈值的重叠。

下表为实际默认显示的 20 个检查年中达到阈值的 6 对。保持原始证据，不按面积或颜色抢占。这里的数值为区域内近似交叠面积，并非已确认的争议领土。

|年份|记录甲|记录乙|km²|
|---|---|---|---:|
|800|clio-2771 Rustamid Dynasty|clio-2839 Idrisids|15.30|
|1700|clio-8854 Comtat Venaissin|clio-9023 Kingdom of France|2,268.62|
|1700|clio-9017 Duchy of Lorraine|clio-9023 Kingdom of France|13,386.74|
|1700|clio-9023 Kingdom of France|clio-9048 Dutch Republic|163.66|
|1815|clio-10649 German Confederation|clio-10650 Electorate of Hesse|303.51|
|1815|clio-10649 German Confederation|clio-10654 Principality of Lippe|868.99|
