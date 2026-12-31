# 逻辑实体与交换格式

[SQLite DDL](../data/schema.sql) 定义八张表。用于校验和下一阶段编辑库设计。静态 MVP 直接读取裁剪后的文件，无需数据库服务。`tests/test_schema.py` 在内存建表，验证引用完整性、时间间隔、重复键和几何类型。SQLite 只检查 JSON 外形，几何有效性另由 Shapely 逐条验证。

|实体|标识及必要关系|时间与证据|本阶段|
|---|---|---|---|
|source|id、title、url、credit、license，选填 version、updated_at、retrieved_at|来源更新、采集与历史有效时间分别记录|`data/sources.json` 以 ID 作键|
|polity|id、name_en、可选 name_zh、source_id|不定义唯一建国和灭亡区间|`polities.json` 只存原名，clio 前缀给出来源。中文从应用字典合成|
|territory|id、polity_id、geometry、source_id、source_row|valid_from、valid_to、control_status、boundary_type、confidence|`history.geojson.gz`|
|event|id、title_en、title_zh、可选 place_id 与 polity_id|有效期与 source_id，单年两端相同|静态前端用 [独立纪事表](../src/chronicle.js)，暂未导入 SQLite|
|place|id、name_en、name_zh、longitude、latitude|source_id，代表点要记录出处|静态前端用 [地点索引](GUIDE.md)，暂未导入 SQLite。标签位置不算地名证据|
|capital|id、place_id、polity_id|有效期与 source_id。允许多个首都并存|空表。裁剪不查询本表|
|ruler|id、person_key、name_en、name_zh、polity_id|一段任职对应一行，可复辟或共治，每段独立引用|空表|
|polity_relation|id、subject_id、object_id、relation_type、raw_members|有效期与 source_id。未消歧时保存原文|`relations.json` 先存可追溯的集合、成员与关系名称。未自动推断有向边|

## 多时段与多面

- 逻辑时间为整数天文年，区间为闭区间。例子中 1 BCE 为 0，1 CE 为 1。前端只接受正整数和民用纪元。深链接 `?y=-26` 表示 27 BCE。有效范围 -2999 至 1913。源记录超出上限时保留 original_years，valid_to 截至 1913。这个技术截点不能作为灭亡日期。
- 地理交换格式为 GeoJSON FeatureCollection，WGS84 经度、纬度顺序。外环逆时针，内环顺时针。`Feature.id` 是记录键，`Feature.geometry` 是 Polygon 或 MultiPolygon，其他字段在 properties。多部件、飞地、孔洞不拆成多政权。多条独立证据可同年并存。
- 历史 `source_row` 由 `clio-N` 的 N 还原，按 ZIP 中 Feature 顺序从 1 编号，与版本联合使用。`polity_id` 由 clio 前缀加原名 UTF-8 的 SHA-256 前 16 位十六进制生成，构建时检测冲突。它是本版本的分组键，同名异政权或异名延续须由后续人工权威表处理。Wikidata、SeshatID 不保证一对一。
- 关系记录当前保留原始 name、components、member_of、original_years、wikidata、seshat，不作为领土。未来导入逻辑表时，将原文合为 raw_members，先记 relation_type=unresolved，人工拆分附属、联盟、共主、占领等边。识别后各边保留来源行。

## 语义约束

|字段|可选值及解释|
|---|---|
|control_status|actual 实控、nominal 名义、vassal 附属、disputed 争议、uncertain 证据不确定、influence 影响、unknown 未判断|
|boundary_type|approximate 概略、administrative 行政、claimed 主张、disputed 争议、uncertain 未定、influence 影响、surveyed 实测|
|confidence|high、medium、low、unassessed。缺少质量评估统一用 unassessed|

本次历史面显示来源所绘概略范围，一律标 unknown。后续 influence、nominal、vassal 和 disputed 应设独立图层与符号，不能将所有层相加计算控制面积。主从关系还需有方向和时间的 polity_relation。

`anchor` 是裁剪后最大面的排字点，`area_km2` 是本区内近似面积。二者都是显示辅助字段。重建时不得以 anchor、首都、原始全球面积或视口中心筛选政权。
