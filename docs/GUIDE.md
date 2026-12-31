# 历史检索与政区沿革

## 从地点、事件或年份开始

「历史检索」标题旁有独立的 [百科索引](WIKI.md)。纪事卡的原始出处和百科链接分行显示。今地索引分别列出今名和已核对的相关旧城或地标，CK3 的人物姓名和家谱也可直接跳转。

点击左栏标题折叠或展开检索，右栏可独立折叠。窄屏一次展开一侧。双击 [启动地图.cmd](../启动地图.cmd) 时会自动选择空闲端口。本页示例使用 `python serve.py` 的默认端口 8080。

- 按 `/` 聚焦搜索框。按上下键选择，回车跳转。试试「君士坦丁堡」、Londinium、「公元前27年」、27 BCE、1066、Saladin。中英文可混合使用界面和查询语言。拉丁字母检索忽略大小写、组合重音和常见分隔符。人物和家族检索需要进入 CK3 模式，范围为所选日期的伯爵领、相关持有人、家谱候选及其领主。右栏的筛选框仍只查当前图例。
- 政权检索覆盖 740 个非集合原名。优先选当前年可见的记录，否则定位最近一个有记录的年份。结果列出将跳转的年份和另一语言名称。从 CK3 选择历史政权会切回传统地图。
- 「重大事件」列出本年条目及相邻纪事。年份旁的「年表」可以按 6 个时期、8 个地理分区和 7 个[主题](../src/topics.js)组合筛选。主题旁显示当前时期和地区内的条目数。同一事件可以属于多个主题。比如「1066 至 1178 年」与「西亚」下的「战争与围城」有 7 条，首条为[曼齐刻尔特会战](http://127.0.0.1:8080/?mode=ck3&event=manzikert)。选择事件后重新打开年表会保留筛选。左右年份按钮跳到相邻收录年份的第一条纪事，CK3 模式下只在 867—1178 年内跳转。同年的多条纪事可分别点选。点选条目会暂停播放并定位。点来源名称可查原文。
- 日期带「约」代表估计年代。6 条记录按来源保留年份区间，其中每年都能检索到同一条记录。区间不代表事件持续了整个时段。从区间之外选择时进入起始年，在区间内选择时保留当前年。传统地图播放时会在条目起始年和区间结束后一年停留。
- 「政区沿革」可从地名索引选择地点，也可点击地图内任意位置。点选图例时采用该图形的排字点，不能将其当作首都或治所。绿色摘要可跳到当前覆盖区间。点其他区间跳到其首年。位置不变时，切换年份会更新该点的对照结果。
- [1066 年开局](http://127.0.0.1:8080/?mode=ck3&date=1066-09-15) 的左栏能查看年内稍后的 [斯坦福桥之战](http://127.0.0.1:8080/?mode=ck3&event=stamford)、[黑斯廷斯战役](http://127.0.0.1:8080/?mode=ck3&event=hastings) 与 [威廉加冕](http://127.0.0.1:8080/?mode=ck3&event=coronation)。有月日的事件按来源日期输入，不做现代历法换算。只记年份的条目在同年保留当前月日，跨年进入目标年元旦。事件年份超出 867 至 1178 年时，自动返回传统地图。传统地图只展示年度范围，年内的先后变化请看事件说明。
- 地址栏 `event` 选择一条纪事，`place` 选择具名地点。两者同时出现时先读有效事件。地图上的自由选点仅保留在本次浏览中。CK3 头衔和人物只读取本地缓存，静态版本可独立使用历史检索。无缓存时打开 CK3 事件链接会给出提示，传统地图仍可显示相应事件。

## 地图与阅读区

- 桌面可以分别收起两栏。按 `F` 或点工具栏的斜箭头，暂时把两侧空间让给地图。再按一次恢复原来的开合状态。按 `Esc` 依次关闭图层菜单、退出专注地图或收起展开的阅读区。在搜索框中可以正常输入字母。按 `/` 可从地图直接进入历史检索。
- 手机竖屏时，检索或图例在地图下方。点标题旁的双箭头可展开长文，再点一次回到分屏。平板和常见横屏手机一次在地图旁显示一栏。图钉标出选定地点，地名会避开工具栏和其他标注。放大可以查看更小的地区。
- 同年有多条纪事时先显示日期、今地和标题。点选后展开说明、来源和关联入口。在 [1066 年 9 月 15 日](http://127.0.0.1:8080/?mode=ck3&date=1066-09-15) 可看到「此前」和「年内稍后」，点击黑斯廷斯战役跳到 10 月 14 日。只有确知月日的条目会在 CK3 模式显示这些相对日期。
- 右栏筛选时，数字依次表示匹配条目数和当期总数。传统地图按政权图形计数，CK3 按伯爵领计数。清空检索并取消分类筛选可返回原图例。

## 开局专题

「年表」上方的「开局专题」可以进入三条时间线。也可在 867、1066、1178 年的「重大事件」中直接打开。点击专题年份会回到对应的开局日和参照城市，点条目展开说明、原始出处和百科链接。地址中的 `series` 可与 `event`、`compare=event` 一起保存。点「返回本年」退出专题，保留当年选中的纪事。

- [法兰克的分治](http://127.0.0.1:8080/?series=867)有 5 条，开局参照地点为梅斯。先看 843 年和 855 年的分治，再从 [869 年梅斯加冕](http://127.0.0.1:8080/?mode=ck3&series=867&event=metz-869) 进入次年的《梅尔森条约》。
- [英格兰王位之争](http://127.0.0.1:8080/?mode=ck3&series=1066)有 8 条，开局参照地点为伦敦。1 月 6 日的加冕依据英国王室年表，威斯敏斯特教堂对仪式地点另有保留。富尔福德一役采用约克市区作为位置参照。伦敦的「地方建制」中可查 1067 年特许状。
- [皇帝与意大利城市](http://127.0.0.1:8080/?mode=ck3&series=1178)有 9 条，开局参照地点为米兰。比较 1117 年执政官裁决、1158 年帝国议会与 1183 年和约。隆卡利亚用附近的皮亚琴察标记。威尼斯的「地方建制」还收录了 1297 年的大议会改革。

专题正文可以离线阅读。瓦隆大区网站部分网络下可能连接失败，分治经过还可参看[法国国家图书馆的加洛林王朝资料](https://classes.bnf.fr/pdf/carolingiens1.pdf#page=4)、[普吕姆条约词条](https://en.wikipedia.org/wiki/Treaty_of_Pr%C3%BCm)及[拉鲁斯的洛林历史](https://www.larousse.fr/encyclopedie/region-france/wd/126544)。英格兰两家遗产机构可能要求浏览器验证，也可通过条目下方的百科入口查看背景。

专题跨越游戏年代时会自动转到传统地图。回到开局年份后，可点右上角的 CK3 重新进入本机图层。专题标题、参照城市和事件顺序由编辑选定，地图仍按原始资料计算。检查此流程用 `npm run smoke:openings`。

## 事件前后对照

在 867 至 1178 年的纪事卡上点「前后对照」。点「返回纪事」回到原事件。从传统地图切到 CK3 会保留事件的确切日期。网址中的 `compare=event` 可恢复对照页，`changes=1` 可恢复 CK3 变化标记。

- [黑斯廷斯战役](http://127.0.0.1:8080/?mode=ck3&event=hastings&compare=event&changes=1) 可比较 1066 年 10 月 13 日和 14 日。萨塞克斯追溯到的都是英格兰头衔，顶层持有人从哈罗德变为威廉。鲁昂的顶层头衔则随共主关系改变。游戏显示的政权变化和历史疆界变化可能不同。
- [曼齐刻尔特会战](http://127.0.0.1:8080/?mode=ck3&event=manzikert&compare=event&changes=1) 可比较会战前一天和当天。传统地图在今地坐标的年度轮廓到 1072 年才显示塞尔柱帝国。CK3 按游戏内的头衔键及持有人显示，名称与历史政权可能不同。
- [斯坦福桥](http://127.0.0.1:8080/?mode=ck3&event=stamford&compare=event) 和 [努瓦永](http://127.0.0.1:8080/?mode=ck3&event=capet&compare=event) 的坐标落入另一伯爵领。可以在「地名关联」与「坐标落点」两处切换，标记始终保留今地经纬度。返回纪事恢复原关联。
- [马拉喀什建城](http://127.0.0.1:8080/?mode=ck3&event=marrakesh-founded&compare=event) 保留 1070 至 1072 年的时间范围。传统地图展示区间各年及相邻年份，CK3 全图比较 1069 年末与 1072 年末。没有指定建城日。

### 读图方法

1. **传统地图**按今地坐标检查年度轮廓。每个年份都可点选，重叠和空白都保留。为方便两种地图切换，对照页限于 867 至 1178 年。更早或更晚的结果见「政区沿革」。
2. **CK3 本地变动**只看关联伯爵领。程序检查整个事件年份或区间内可能影响持有与上级关系的日期，包括其他头衔的变化和人物的生卒日。原始上级与追溯终点分别列出。日期列表同时提供相邻年末、年初和事件日等参照。没有完整路径时保留未知。点击「前一日」「事件日」「后一日」或具体日期可切换地图。
3. **CK3 全图标记**比较两端均可追溯的伯爵领。有日期的事件比较前一日与事件日。只标年份或区间的条目比较开始前一年的年末与最后一年的年末。期间曾变动后又恢复的情况不会计入。标记开启时可点两个日期来回看，离开这两天便自动关闭。悬停在有标记的伯爵领上可查看两端名称。手机上可先收起「历史检索」查看地图。

|线型|两端比较，按表中顺序每地只计一次|
|---|---|
|蓝色实线|顶层头衔不同，可能受共主或显示规则影响|
|红色虚线|顶层头衔相同，顶层领主不同|
|紫色点线|顶层头衔和领主都相同，伯爵领持有人不同|

任一端无法追溯到顶层的伯爵领均不画变化标记。只有直属上级变动时可在本地日期列表看到记录。家谱推测、史料补图、海岸补边都不参与比较。全图统计涵盖研究区所有同时变动，无法推断因果。

### 位置核对

打开 [鲁昂](http://127.0.0.1:8080/?mode=ck3&date=0945-01-01&place=rouen)，或在纪事的「前后对照」中点击「位置核对」。小图红点为今地，绿色为地名所关联伯爵领的基本轮廓，绿点为领地内参照。选择两点会改变地图标记和按点查询的年度轮廓。右栏始终沿用地名原有关联。链接中的 `compare=county` 可恢复领地内参照，离开本机 CK3 模式后恢复今地。

如果同年两点读数不同，两枚按钮会并列显示各自的传统地图读数，例如 [1066 年斯坦福桥](http://127.0.0.1:8080/?mode=ck3&date=1066-09-25&place=stamford)。这能提示局部轮廓对取点的敏感程度，不能据此定位战场或确定实际隶属。

本机 1.21.2 下，全部 72 个今地中有 62 个落入关联伯爵领。其余 10 个均有通过复核的领地内参照。下表距离按今地纬度作局部近似，量至基本轮廓最近边界。海岸补边不参与计算，数字精度只用于复查图形。

|情况|今地及约距|
|---|---|
|底图陆地外|伊斯坦布尔 0.80 公里，里斯本 1.71 公里，马赫迪耶 5.02 公里，贝鲁特 0.03 公里，威尼斯 8.25 公里|
|底图陆地上的配准空白|鲁昂 2.11 公里|
|仅落在可选海岸补边|瓦伦西亚 0.28 公里|
|落入其他伯爵领|斯坦福桥 12.23 公里，努瓦永 0.72 公里，凡尔登 4.00 公里|

[参照算法](../src/registration.js) 从最近边界向 32 个方向试取 500、250、100 米处的点。遇到威尼斯一类尖窄轮廓，前三轮均无结果时另试 1、2 公里，要求候选点距轮廓边缘至少 200 米。仅保留距今地不超过 15 公里、避开边缘，且只命中关联领地的点。范围和步长为本项目的显示选择，未改动原坐标和边界。

传统地图另有两个手选的西北对照点。伊斯坦布尔的对照点约距 12 公里，[985 年巴塞罗那](http://127.0.0.1:8080/?event=barcelona&compare=event) 的对照点位于 2.15°E、41.40°N，距今地约 3.1 公里。对照点的覆盖读数与今地空白同时保留。吕贝克没有设置近邻读数。

### 本机复核结果

按本机 CK3 1.21.2 统计，113 条纪事涉及 63 个地点。54 个今地坐标落在地名关联的伯爵领内，2 个落入别处。伊斯坦布尔、鲁昂、瓦伦西亚、贝鲁特、里斯本、马赫迪耶、威尼斯 7 个点没有落入配准后的基本图形。传统地图另有 15 条纪事在事件年份缺少今地轮廓，涉及伊斯坦布尔、巴塞罗那、吕贝克和威尼斯。两类缺口分开计算。

33 条纪事有明确月日，其中 28 条在事件日能从关联伯爵领追溯到顶层。8 条在当日出现持有人、原始上级或顶层归属变化。按整个事件年份或区间检查，48 条至少有一次变化，包括记录有效性改变。全区复核覆盖 113 × 1,496 组领地对照。核查结果只表示对照页与本机地图计算一致。详细复核步骤见 [CK3 本地审查](CK3.md#事件时间与地图核对)。

## 证据如何区分

1. **地方建制**只收录有出处的行政建制、扩界、市政制度和首都变更。没有逐年复原城市内部边界。古名、今名与附近地标用于检索，不自动推断连续建制或名称使用的起止日。
2. **历年地图推算**读取图集已有的 [Cliopatria 区域层](../ATTRIBUTION.md)。先按经纬度检验点是否落在面内，保留多部件及孔洞的语义，排除集合轮廓。用每条命中记录的开始年与结束后一年切分区间，只有相邻区间政权 ID 集合完全相同才合并。重叠时并列所有政权，空档标为无记录。绿色行给出当前年命中的原始记录键。政权范围无法证明实际控制或行政隶属，年份上限 1913 也不表示政权灭亡。
3. **CK3 关系**依据本机头衔和家谱，证据等级与局限见 [CK3 对照审查](CK3.md)。72 个地点按地名或邻近位置关联伯爵领，不从地图推算补写领主，不用游戏记录覆盖独立史料。地点与游戏中该领地的几何位置可能错开。
4. **位置与缺口**。45 个今地坐标取自已有 Natural Earth 控制点表。另有 25 个参考点使用英文维基百科相应地点页面列出的经纬度，逐项列在下方「古今地名对照」的「定位坐标」链接内。战事常以附近今地为参照，例如[埃丁顿](http://127.0.0.1:8080/?place=edington&y=878)和[马拉兹吉尔特](http://127.0.0.1:8080/?place=malazgirt&y=1071)。阿尔勒使用 [圣特罗菲姆教堂坐标](https://whc.unesco.org/document/164131#page=1)。巴特尔按 [Historic England 战场名录](https://historicengland.org.uk/listing/the-list/list-entry/1000013) 和 [战场近似定位](https://thewheeleratlas.com/battles/battle-of-hastings) 取点。[伊斯坦布尔今地坐标](http://127.0.0.1:8080/?y=1453&place=istanbul) 在现有历史层的所有年份均无命中。可手动选择 [西北约 12 公里的对照点](http://127.0.0.1:8080/?y=1453&place=istanbul&compare=nw)，经纬度为 28.85°E、41.07°N。此点是人工选择的邻近样本，读数仅适用于该处。两处都保留原始结果。

## 复核与维护

[纪事和地点](../src/chronicle.js) 汇合原有条目、[补充纪事](../src/annals.js)、[地名与引文](../src/gazetteer.js)、[中世纪专题](../src/medieval.js)和[开局专题](../src/openings.js)。共 157 条重大历史事件、25 条地方建制、72 个定位点、37 条地名注释，引用 160 个来源链接。

867 至 1178 年按起始年统计有 107 条事件和 6 条建制记录，分布于 101 个年份。33 条有具体月日，相邻收录年份的最大间隔为 7 年。这些纪事按史料独立编写。战役或条约的日期不能用于自动补画疆界，也不改变 CK3 的领主记录。

日期沿用天文年。内置记录可附月日、约年或闭区间末年。维护后运行 `node scripts/guide-index.mjs` 重建本页末尾的来源表，`node scripts/guide-index.mjs --check` 可检查它与前端记录的一致性。

`npm test` 包含全时段的逐年点位比对、重叠与缺口、古名、纪元、开局与来源字段检查。`npm run smoke:guide` 在桌面 Chrome 逐条打开 182 项纪事，检查定位和来源入口，并模拟 390×820、320×640、844×390、768×920 四种小屏尺寸。本机 CK3 可用时还会按中文标题核对 113 项跳转、关联伯爵领和月日，另模拟缓存不可用。测试没有在真机上运行，也无法证明外部网站永久可访问。

## 条目与来源

<!-- Generated with node scripts/guide-index.mjs -->
标题链接进入传统地图。CK3 与逐日对照需要本机缓存。缺少缓存时仍可查看年度轮廓。日期中的月日按 MM/DD 标出。

### 前 3000 至 599 年

|年份及月日|今地参照|类型|条目|本机对照|来源|
|---|---|---|---|---|---|
|前 508 至 前 507|雅典|事件|[克利斯提尼改革](http://127.0.0.1:8080/?event=cleisthenes)||[大都会博物馆](https://www.metmuseum.org/toah/ht/04/eusb.html)|
|前 480|雅典|事件|[波斯军破坏雅典卫城](http://127.0.0.1:8080/?event=acropolis)||[雅典卫城博物馆](https://www.theacropolismuseum.gr/en/exhibit-halls/parthenon-gallery)|
|前 447|雅典|事件|[帕特农神庙开工](http://127.0.0.1:8080/?event=parthenon)||[雅典卫城博物馆](https://www.theacropolismuseum.gr/en/exhibit-halls/parthenon-gallery)|
|前 331|亚历山大港|事件|[亚历山大在埃及建城](http://127.0.0.1:8080/?event=alexander-city)||[埃及旅游和文物部](https://egymonuments.gov.eg/archaeological-sites/alexandria/)|
|约 前 300|安塔基亚|事件|[塞琉古建立安条克](http://127.0.0.1:8080/?event=seleucus-antioch)||[大都会博物馆](https://www.metmuseum.org/essays/the-seleucid-empire-323-64-b-c)|
|前 138|瓦伦西亚|事件|[罗马老兵建立瓦伦西亚](http://127.0.0.1:8080/?event=valencia-founded)||[瓦伦西亚旅游局](https://fundacion.visitvalencia.com/sites/default/files/media/downloadable-file/files/Guia_Cruceros_2022_pliegos.pdf#page=19)|
|前 44 · 03/15|罗马|事件|[凯撒遇刺](http://127.0.0.1:8080/?event=caesar)||[大都会博物馆](https://www.metmuseum.org/art/collection/search/259194)|
|前 27|罗马|事件|[奥古斯都与元首制](http://127.0.0.1:8080/?event=augustus)||[大都会博物馆](https://www.metmuseum.org/essays/augustan-rule-27-b-c-14-a-d)|
|前 14|贝鲁特|事件|[贝鲁特安置罗马老兵](http://127.0.0.1:8080/?event=berytus)||[剑桥大学出版社](https://www.cambridge.org/core/books/empire-and-ideology-in-the-graecoroman-world/latin-in-cities-of-the-roman-near-east/9998AA58C6F8D84E6BB9C770E8FD380E)|
|50|科隆|建制|[科隆取得罗马殖民市地位](http://127.0.0.1:8080/?event=colonia)||[科隆市政府](https://www.stadt-koeln.de/leben-in-koeln/stadtbezirke/innenstadt/altstadtnord)|
|70|耶路撒冷|事件|[罗马军攻入耶路撒冷](http://127.0.0.1:8080/?event=temple)||[大都会博物馆](https://www.metmuseum.org/zh/toah/ht/05/wae.html)|
|306|约克|事件|[君士坦丁在约克获拥立](http://127.0.0.1:8080/?event=constantine-york)||[约克郡博物馆](https://www.yorkshiremuseum.org.uk/wp-content/uploads/sites/4/2025/08/Roman-York-Meet-the-People-of-the-Empire-Teachers-Exhibition-Pack-.pdf#page=14)|
|330|伊斯坦布尔|事件|[定都君士坦丁堡](http://127.0.0.1:8080/?event=new-rome)||[大都会博物馆](https://www.metmuseum.org/essays/byzantium-ca-330-1453)|
|395|伊斯坦布尔|事件|[罗马帝国东西分治](http://127.0.0.1:8080/?event=succession)||[罗马皇帝传记数据库](https://roman-emperors.sites.luc.edu/honorius.htm)|
|402|拉韦纳|建制|[西部皇廷迁往拉韦纳](http://127.0.0.1:8080/?event=ravenna-capital)||[拉韦纳市旅游局](https://www.turismo.ra.it/en/follow-your-way/archaeology/)|
|493|拉韦纳|事件|[狄奥多里克以拉韦纳为都](http://127.0.0.1:8080/?event=theodoric-ravenna)||[拉韦纳市旅游局](https://www.turismo.ra.it/en/follow-your-way/archaeology/)|
|551|贝鲁特|事件|[贝鲁特大地震](http://127.0.0.1:8080/?event=beirut-quake)||[贝鲁特美国大学](https://www.aub.edu.lb/maingate/Documents/v5_2006-2007_pt3.pdf#page=10)|
|589|托莱多|事件|[第三次托莱多会议](http://127.0.0.1:8080/?event=toledo-council)||[托莱多旅游局](https://turismo.toledo.es/downloads/descargas/24/la-juderia-de-toledo.pdf#page=4)|

### 600 至 866 年

|年份及月日|今地参照|类型|条目|本机对照|来源|
|---|---|---|---|---|---|
|626|伊斯坦布尔|事件|[阿瓦尔人与波斯军围攻君士坦丁堡](http://127.0.0.1:8080/?event=siege-626)||[大都会博物馆](https://www.metmuseum.org/toah/ht/06/eusb.html)|
|661|大马士革|事件|[倭马亚王朝定都大马士革](http://127.0.0.1:8080/?event=umayyad-damascus)||[联合国教科文组织](https://whc.unesco.org/document/160487#page=168)|
|756|科尔多瓦|事件|[科尔多瓦成为独立埃米尔国首都](http://127.0.0.1:8080/?event=cordoba-emirate)||[科尔多瓦旅游局](https://www.turismodecordoba.org/seccion/cordoba-musulmana/)|
|762|巴格达|事件|[巴格达圆城奠基](http://127.0.0.1:8080/?event=round-city)||[大都会博物馆](https://www.metmuseum.org/toah/ht/06/wam.html)|
|789 至 808|非斯|事件|[伊德里斯王朝营建非斯](http://127.0.0.1:8080/?event=idrisid-fez)||[联合国教科文组织](https://whc.unesco.org/en/list/170)|
|800 · 12/25|罗马|事件|[查理曼在罗马加冕](http://127.0.0.1:8080/?event=charlemagne)||[大都会博物馆](https://www.metmuseum.org/toah/ht/06/euwf)|
|831|巴勒莫|事件|[巴勒莫转入阿拉伯人统治](http://127.0.0.1:8080/?event=palermo-831)||[意大利百科全书](https://www.treccani.it/enciclopedia/palermo_%28Enciclopedia-Italiana%29/)|
|836|萨迈拉|建制|[阿拔斯朝廷迁往萨迈拉](http://127.0.0.1:8080/?event=samarra-capital)||[大都会博物馆](https://www.metmuseum.org/toah/ht/06/wam.html)|
|841|都柏林|事件|[维京人在都柏林设据点](http://127.0.0.1:8080/?event=dublin-base)||[爱尔兰国家博物馆](https://source.museum.ie/en-IE/Collections-Research/Irish-Antiquities-Division-Collections/Collections-List-%281%29/Viking/The-Viking-Age-in-Ireland)|
|843|凡尔登|事件|[《凡尔登条约》分割法兰克帝国](http://127.0.0.1:8080/?event=verdun-843)||[瓦隆大区历史图集](https://connaitrelawallonie.wallonie.be/histoire-et-symboles/histoire/atlas-historique/le-partage-decisif-de-lempire-le-traite-de-verdun)|
|847|巴里|事件|[巴里埃米尔国建立](http://127.0.0.1:8080/?event=bari-emirate)||[意大利百科全书](https://www.treccani.it/enciclopedia/emirato-di-bari_%28Dizionario-di-Storia%29/)|
|855|普吕姆|事件|[《普吕姆条约》分割中法兰克](http://127.0.0.1:8080/?event=prum-855)||[瓦隆大区历史图集](https://connaitrelawallonie.wallonie.be/histoire-et-symboles/histoire/atlas-historique/le-partage-de-lempire-de-lothaire-855)|
|866|约克|事件|[约克进入维京统治时期](http://127.0.0.1:8080/?event=jorvik)||[约克考古中心](https://learning.yorkarchaeology.co.uk/wp-content/uploads/2024/09/JORVIK-Fact-Sheet-Jorvik-a-Viking-City.pdf#page=1)|

### 867 至 1065 年

|年份及月日|今地参照|类型|条目|本机对照|来源|
|---|---|---|---|---|---|
|867 · 09/24|伊斯坦布尔|事件|[巴西尔一世掌权](http://127.0.0.1:8080/?event=basil)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=basil) · [对照](http://127.0.0.1:8080/?mode=ck3&event=basil&compare=event)|[罗马皇帝传记数据库](https://roman-emperors.sites.luc.edu/EudInger.htm)|
|869 · 09/09|梅斯|事件|[秃头查理在梅斯加冕](http://127.0.0.1:8080/?event=metz-869)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=metz-869) · [对照](http://127.0.0.1:8080/?mode=ck3&event=metz-869&compare=event)|[法国国家图书馆](https://classes.bnf.fr/pdf/carolingiens1.pdf)|
|870 · 08/08|梅尔森|事件|[《梅尔森条约》分割洛塔林吉亚](http://127.0.0.1:8080/?event=meerssen-870)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=meerssen-870) · [对照](http://127.0.0.1:8080/?mode=ck3&event=meerssen-870&compare=event)|[瓦隆大区历史年表](https://connaitrelawallonie.wallonie.be/histoire/timeline/8-aout-870-le-traite-de-meerssen)|
|871|巴里|事件|[路易二世攻下巴里](http://127.0.0.1:8080/?event=bari-871)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=bari-871) · [对照](http://127.0.0.1:8080/?mode=ck3&event=bari-871&compare=event)|[意大利百科全书](https://www.treccani.it/enciclopedia/emirato-di-bari_%28Dizionario-di-Storia%29/)|
|878|埃丁顿|事件|[埃丁顿之战](http://127.0.0.1:8080/?event=edington)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=edington) · [对照](http://127.0.0.1:8080/?mode=ck3&event=edington&compare=event)|[威尔特郡议会](https://apps.wiltshire.gov.uk/communityhistory/Question/Details/25)|
|880|里布蒙|事件|[《里布蒙条约》重划法兰克诸国边界](http://127.0.0.1:8080/?event=ribemont-880)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=ribemont-880) · [对照](http://127.0.0.1:8080/?mode=ck3&event=ribemont-880&compare=event)|[瓦隆大区历史图集](https://connaitrelawallonie.wallonie.be/histoire-et-symboles/histoire/atlas-historique/entre-francie-et-germanie-le-traite-de-ribemont-880)|
|882|基辅|事件|[编年史中的奥列格入基辅](http://127.0.0.1:8080/?event=oleh-kyiv)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=oleh-kyiv) · [对照](http://127.0.0.1:8080/?mode=ck3&event=oleh-kyiv&compare=event)|[乌克兰百科全书](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CO%5CL%5COlehPrince.htm)|
|885 至 886|巴黎|事件|[维京人围攻巴黎](http://127.0.0.1:8080/?event=paris)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=paris) · [对照](http://127.0.0.1:8080/?mode=ck3&event=paris&compare=event)|[世界历史百科全书 · 厄德](https://www.worldhistory.org/Odo_of_West_Francia/)|
|892|萨迈拉|建制|[萨迈拉结束首都时期](http://127.0.0.1:8080/?event=samarra-892)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=samarra-892) · [对照](http://127.0.0.1:8080/?mode=ck3&event=samarra-892&compare=event)|[联合国教科文组织](https://whc.unesco.org/en/list/276)|
|897|罗马|事件|[罗马的遗尸审判](http://127.0.0.1:8080/?event=cadaver)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=cadaver) · [对照](http://127.0.0.1:8080/?mode=ck3&event=cadaver&compare=event)|[JSTOR Daily · 遗尸审判](https://daily.jstor.org/the-cadaver-synod-putting-a-dead-pope-on-trial/)|
|902|都柏林|事件|[都柏林早期维京据点遭袭](http://127.0.0.1:8080/?event=dublin-902)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=dublin-902) · [对照](http://127.0.0.1:8080/?mode=ck3&event=dublin-902&compare=event)|[都柏林大学学院](https://www.ucd.ie/t4cms/emap_report_january_2008.pdf#page=132)|
|904|塞萨洛尼基|事件|[塞萨洛尼基遭劫掠](http://127.0.0.1:8080/?event=thessalonica-904)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=thessalonica-904) · [对照](http://127.0.0.1:8080/?mode=ck3&event=thessalonica-904&compare=event)|[剑桥大学出版社](https://www.cambridge.org/core/books/leo-vi-and-the-transformation-of-byzantine-christian-identity/reign-of-leo-vi/9E1C0856516CB6AA23AB6ACF27C2456E)|
|909|凯鲁万|事件|[法蒂玛王朝取代阿格拉布王朝](http://127.0.0.1:8080/?event=fatimid-rise)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=fatimid-rise) · [对照](http://127.0.0.1:8080/?mode=ck3&event=fatimid-rise&compare=event)|[国际古迹遗址理事会 · 凯鲁万](https://whc.unesco.org/archive/advisory_body_evaluation/499.pdf#page=2)|
|911|伊斯坦布尔|事件|[罗斯与拜占庭的通商约定](http://127.0.0.1:8080/?event=rus-trade)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=rus-trade) · [对照](http://127.0.0.1:8080/?mode=ck3&event=rus-trade&compare=event)|[剑桥大学出版社](https://assets.cambridge.org/97811076/41860/excerpt/9781107641860_excerpt.pdf#page=10)|
|911|鲁昂|事件|[罗洛获授鲁昂一带](http://127.0.0.1:8080/?event=rollo)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=rollo) · [对照](http://127.0.0.1:8080/?mode=ck3&event=rollo&compare=event)|[诺曼底大区 · 中世纪诺曼底](https://www.normandie.fr/sites/default/files/2020-10/Nomandie-medievale.pdf#page=16)|
|917|都柏林|事件|[北欧人重返都柏林](http://127.0.0.1:8080/?event=dyflin)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=dyflin) · [对照](http://127.0.0.1:8080/?mode=ck3&event=dyflin&compare=event)|[都柏林大学学院](https://www.ucd.ie/t4cms/emap_report_january_2008.pdf#page=132)|
|922 · 06/29|兰斯|事件|[罗贝尔一世在兰斯加冕](http://127.0.0.1:8080/?event=robert)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=robert) · [对照](http://127.0.0.1:8080/?mode=ck3&event=robert&compare=event)|[《大英百科全书》1911 年版 · 罗贝尔一世](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Robert_I.%2C_king_of_France)|
|927 至 928|约克|事件|[埃塞尔斯坦取得约克](http://127.0.0.1:8080/?event=york-athelstan)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=york-athelstan) · [对照](http://127.0.0.1:8080/?mode=ck3&event=york-athelstan&compare=event)|[英国王室](https://www.royal.uk/athelstan-r924-939)|
|929|科尔多瓦|事件|[科尔多瓦哈里发国兴起](http://127.0.0.1:8080/?event=cordoba-caliph)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=cordoba-caliph) · [对照](http://127.0.0.1:8080/?mode=ck3&event=cordoba-caliph&compare=event)|[联合国教科文组织](https://whc.unesco.org/document/128793#page=128)|
|932|托莱多|事件|[科尔多瓦收复托莱多](http://127.0.0.1:8080/?event=toledo)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=toledo) · [对照](http://127.0.0.1:8080/?mode=ck3&event=toledo&compare=event)|[世界历史百科全书 · 阿卜杜勒·拉赫曼三世](https://www.worldhistory.org/Abd_al-Rahman_III/0/)|
|936|亚琛|事件|[奥托一世在亚琛加冕为王](http://127.0.0.1:8080/?event=otto-aachen)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=otto-aachen) · [对照](http://127.0.0.1:8080/?mode=ck3&event=otto-aachen&compare=event)|[福特汉姆大学 · 维杜金德记奥托加冕](https://sourcebooks.fordham.edu/source/963Widukind-coronationOtto1.asp)|
|937|马格德堡|事件|[奥托建立圣毛里求斯修道院](http://127.0.0.1:8080/?event=magdeburg-abbey)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=magdeburg-abbey) · [对照](http://127.0.0.1:8080/?mode=ck3&event=magdeburg-abbey&compare=event)|[马格德堡市政府](https://www.magdeburg.de/B%C3%BCrger-Stadt/System/Adressen/Dom-St-Mauritius-und-Katharina.php?0rt=Magdeburg&FID=557.302.1&ModID=9&k_sub=1&kat=698.306&kuo=1)|
|941|伊斯坦布尔|事件|[伊戈尔率罗斯舰队进攻君士坦丁堡](http://127.0.0.1:8080/?event=rus-941)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=rus-941) · [对照](http://127.0.0.1:8080/?mode=ck3&event=rus-941&compare=event)|[世界历史百科全书 · 罗曼努斯一世年表](https://www.worldhistory.org/timeline/Romanos_I/)|
|945|巴格达|事件|[白益王朝进入巴格达](http://127.0.0.1:8080/?event=buyid-baghdad)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=buyid-baghdad) · [对照](http://127.0.0.1:8080/?mode=ck3&event=buyid-baghdad&compare=event)|[大都会博物馆](https://www.metmuseum.org/toah/ht/06/wam.html)|
|945 · 01/27|伊斯坦布尔|事件|[君士坦丁七世亲政](http://127.0.0.1:8080/?event=constantine-vii)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=constantine-vii) · [对照](http://127.0.0.1:8080/?mode=ck3&event=constantine-vii&compare=event)|[世界历史百科全书](https://www.worldhistory.org/Constantine_VII/)|
|951|帕维亚|事件|[奥托与阿德莱德在帕维亚成婚](http://127.0.0.1:8080/?event=pavia)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=pavia) · [对照](http://127.0.0.1:8080/?mode=ck3&event=pavia&compare=event)|[德国中部广播电台 · 勃艮第的阿德莱德](https://www.mdr.de/geschichte/weitere-epochen/mittelalter/adelheid-von-burgund-kaiserin-100.html)|
|954|约克|事件|[约克的维京王权结束](http://127.0.0.1:8080/?event=york-eric)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=york-eric) · [对照](http://127.0.0.1:8080/?mode=ck3&event=york-eric&compare=event)|[约克考古中心](https://learning.yorkarchaeology.co.uk/wp-content/uploads/2024/09/JORVIK-Fact-Sheet-Jorvik-a-Viking-City.pdf#page=1)|
|955|奥格斯堡|事件|[莱希菲尔德之战与奥格斯堡防御](http://127.0.0.1:8080/?event=lechfeld)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=lechfeld) · [对照](http://127.0.0.1:8080/?mode=ck3&event=lechfeld&compare=event)|[奥格斯堡市政府](https://www.augsburg.de/fileadmin/user_upload/buergerservice_rathaus/rathaus/statisiken_und_geodaten/statistiken/jahrbuch/2023Jahrbuch_Flyer.pdf#page=2)|
|961|伊拉克利翁|事件|[拜占庭攻取克里特岛的汉达克斯](http://127.0.0.1:8080/?event=crete)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=crete) · [对照](http://127.0.0.1:8080/?mode=ck3&event=crete&compare=event)|[伊拉克利翁市政府 · 历史遗迹](https://www.heraklion.gr/ac/ourplace/sights/naoi-kai-mnhmeia.html)|
|962|罗马|事件|[奥托一世在罗马加冕](http://127.0.0.1:8080/?event=otto-rome)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=otto-rome) · [对照](http://127.0.0.1:8080/?mode=ck3&event=otto-rome&compare=event)|[大都会博物馆](https://www.metmuseum.org/toah/ht/06/euwc.html)|
|968|马格德堡|建制|[马格德堡升为总主教驻地](http://127.0.0.1:8080/?event=magdeburg-see)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=magdeburg-see) · [对照](http://127.0.0.1:8080/?mode=ck3&event=magdeburg-see&compare=event)|[马格德堡市政府](https://www.magdeburg.de/B%C3%BCrger-Stadt/System/Adressen/Dom-St-Mauritius-und-Katharina.php?0rt=Magdeburg&FID=557.302.1&ModID=9&k_sub=1&kat=698.306&kuo=1)|
|969|开罗|事件|[法蒂玛王朝营建开罗](http://127.0.0.1:8080/?event=cairo)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=cairo) · [对照](http://127.0.0.1:8080/?mode=ck3&event=cairo&compare=event)|[埃及旅游和文物部](https://egymonuments.gov.eg/historical-periods/fatimids-dynasty/)|
|969 · 10/28|安塔基亚|事件|[拜占庭军队收复安条克](http://127.0.0.1:8080/?event=antioch-969)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=antioch-969) · [对照](http://127.0.0.1:8080/?mode=ck3&event=antioch-969&compare=event)|[剑桥大学出版社](https://www.cambridge.org/core/journals/byzantine-and-modern-greek-studies/article/abs/aleppo-question-a-byzantinefatimid-conflict-of-interests-in-northern-syria-in-the-later-tenth-century-ad/8C24B51F0A2EA72C5D68B555F15D9D8E)|
|973 · 06/10|开罗|事件|[法蒂玛哈里发迁入开罗](http://127.0.0.1:8080/?event=almuizz)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=almuizz) · [对照](http://127.0.0.1:8080/?mode=ck3&event=almuizz&compare=event)|[伊斯玛仪研究所 · 穆伊兹](https://www.iis.ac.uk/wp-content/uploads/2024/12/rg_tsme_2011_-_final_for_website_with_edits.pdf#page=9)|
|976|伊斯坦布尔|事件|[巴西尔二世开始主政](http://127.0.0.1:8080/?event=basil-ii)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=basil-ii) · [对照](http://127.0.0.1:8080/?mode=ck3&event=basil-ii&compare=event)|[世界历史百科全书](https://www.worldhistory.org/timeline/Basil_II/)|
|978|巴黎|事件|[奥托二世围攻巴黎](http://127.0.0.1:8080/?event=paris-978)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=paris-978) · [对照](http://127.0.0.1:8080/?mode=ck3&event=paris-978&compare=event)|[法语维基百科 · 978 年巴黎之围](https://fr.wikipedia.org/wiki/Si%C3%A8ge_de_Paris_%28978%29)|
|985 · 07/06|巴塞罗那|事件|[曼苏尔军洗劫巴塞罗那](http://127.0.0.1:8080/?event=barcelona)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=barcelona) · [对照](http://127.0.0.1:8080/?mode=ck3&event=barcelona&compare=event)|[剑桥大学出版社 · 中世纪加泰罗尼亚](https://www.cambridge.org/core/books/abs/making-agreements-in-medieval-catalonia/introduction/6AE437D5DB8AC4A6A13603A0E8AFDEE7)|
|987 · 07/03|努瓦永|事件|[于格·卡佩在努瓦永加冕](http://127.0.0.1:8080/?event=capet)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=capet) · [对照](http://127.0.0.1:8080/?mode=ck3&event=capet&compare=event)|[拉鲁斯百科 · 于格·卡佩](https://www.larousse.fr/encyclopedie/personnage/wd/124401)|
|988 至 989|基辅|事件|[基辅罗斯推行基督教洗礼](http://127.0.0.1:8080/?event=kyiv-baptism)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=kyiv-baptism) · [对照](http://127.0.0.1:8080/?mode=ck3&event=kyiv-baptism&compare=event)|[乌克兰百科全书](https://www.encyclopediaofukraine.com/pages%5CC%5CH%5CChristianizationofUkraine.htm)|
|989|伊斯坦布尔|事件|[地震损坏圣索菲亚大教堂](http://127.0.0.1:8080/?event=sophia-quake)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=sophia-quake) · [对照](http://127.0.0.1:8080/?mode=ck3&event=sophia-quake&compare=event)|[联合国教科文组织](https://whc.unesco.org/uploads/nominations/1518.pdf#page=54)|
|996|基辅|事件|[基辅什一教堂落成](http://127.0.0.1:8080/?event=tithes)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=tithes) · [对照](http://127.0.0.1:8080/?mode=ck3&event=tithes&compare=event)|[乌克兰百科全书](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CC%5CH%5CChurchoftheTithes.htm)|
|1000|格涅兹诺|事件|[格涅兹诺会晤](http://127.0.0.1:8080/?event=gniezno)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=gniezno) · [对照](http://127.0.0.1:8080/?mode=ck3&event=gniezno&compare=event)|[格涅兹诺王家之路 · 博莱斯瓦夫](https://trakt.gniezno.eu/en/03/)|
|1004|帕维亚|事件|[亨利二世在帕维亚加冕](http://127.0.0.1:8080/?event=pavia-1004)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=pavia-1004) · [对照](http://127.0.0.1:8080/?mode=ck3&event=pavia-1004&compare=event)|[巴伐利亚历史馆 · 历史地图](https://hdbg.eu/karten/karten/detail/id/12)|
|1009|耶路撒冷|事件|[圣墓教堂遭拆毁](http://127.0.0.1:8080/?event=sepulchre-1009)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=sepulchre-1009) · [对照](http://127.0.0.1:8080/?mode=ck3&event=sepulchre-1009&compare=event)|[剑桥大学出版社](https://www.cambridge.org/core/books/abs/tomb-and-temple/crusader-church-of-the-holy-sepulchre/8CCA59A5A0B55748628DE75EE5241ABB)|
|1014 · 04/23|都柏林|事件|[克朗塔夫之战](http://127.0.0.1:8080/?event=clontarf)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=clontarf) · [对照](http://127.0.0.1:8080/?mode=ck3&event=clontarf&compare=event)|[爱尔兰国家博物馆 · 克朗塔夫之战](https://source.museum.ie/en-IE/Museums/Archaeology/Exhibitions/Clontarf-1014-Brian-Boru-and-the-Battle-for-Dublin)|
|1016|伦敦|事件|[克努特围攻伦敦](http://127.0.0.1:8080/?event=cnut-london)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=cnut-london) · [对照](http://127.0.0.1:8080/?mode=ck3&event=cnut-london&compare=event)|[剑桥大学出版社](https://www.cambridge.org/core/books/abs/gaimars-estoire-des-engleis/divine-will-cnut-godwine-and-hastings/49DC8956E27C67CBB00C8014FE0D46CE)|
|1018|奥赫里德|事件|[巴西尔二世进入奥赫里德](http://127.0.0.1:8080/?event=ohrid)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=ohrid) · [对照](http://127.0.0.1:8080/?mode=ck3&event=ohrid&compare=event)|[塞尔维亚拜占庭研究所学报 · 第 60 卷](https://doiserbia.nb.rs/img/doi/0584-9888/2023/0584-98882302843K.pdf#page=6)|
|1025|伊斯坦布尔|事件|[巴西尔二世统治结束](http://127.0.0.1:8080/?event=basil-ii-end)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=basil-ii-end) · [对照](http://127.0.0.1:8080/?mode=ck3&event=basil-ii-end&compare=event)|[世界历史百科全书](https://www.worldhistory.org/timeline/Basil_II/)|
|1027 · 03/26|罗马|事件|[康拉德二世加冕为帝](http://127.0.0.1:8080/?event=conrad)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=conrad) · [对照](http://127.0.0.1:8080/?mode=ck3&event=conrad&compare=event)|[《大英百科全书》1911 年版 · 康拉德二世](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Conrad_II.)|
|1031|科尔多瓦|事件|[科尔多瓦哈里发国解体](http://127.0.0.1:8080/?event=taifas)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=taifas) · [对照](http://127.0.0.1:8080/?mode=ck3&event=taifas&compare=event)|[大都会博物馆](https://www.metmuseum.org/toah/ht/07/eusi.html)|
|1036|基辅|事件|[雅罗斯拉夫巩固统治](http://127.0.0.1:8080/?event=kyiv-yaroslav)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=kyiv-yaroslav) · [对照](http://127.0.0.1:8080/?mode=ck3&event=kyiv-yaroslav&compare=event)|[乌克兰百科全书](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CH%5CI%5CHistoryofUkraine.htm)|
|1042|伊斯坦布尔|事件|[佐伊和狄奥多拉共同执政](http://127.0.0.1:8080/?event=zoe-theodora)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=zoe-theodora) · [对照](http://127.0.0.1:8080/?mode=ck3&event=zoe-theodora&compare=event)|[世界历史百科全书](https://www.worldhistory.org/Empress_Zoe/)|
|1043|伊斯坦布尔|事件|[罗斯舰队进攻君士坦丁堡](http://127.0.0.1:8080/?event=rus-fleet)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=rus-fleet) · [对照](http://127.0.0.1:8080/?mode=ck3&event=rus-fleet&compare=event)|[剑桥大学出版社](https://assets.cambridge.org/97805211/35337/excerpt/9780521135337_excerpt.pdf#page=6)|
|1047|卡昂|事件|[威廉在沙丘谷平定叛乱](http://127.0.0.1:8080/?event=caen)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=caen) · [对照](http://127.0.0.1:8080/?mode=ck3&event=caen&compare=event)|[沙丘谷旅游局 · 1047 年战役](https://www.valesdunes.fr/wp-content/uploads/2022/02/GUIDE-TOURISTIQUE-2021-2022_compressed.pdf#page=7)|
|1051|基辅|事件|[基辅洞窟修道院建立](http://127.0.0.1:8080/?event=kyiv-caves)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=kyiv-caves) · [对照](http://127.0.0.1:8080/?mode=ck3&event=kyiv-caves&compare=event)|[乌克兰百科全书](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CH%5CI%5CHistoryofUkraine.htm)|
|1054 · 07/16|伊斯坦布尔|事件|[教宗使节在圣索菲亚大教堂留下绝罚文书](http://127.0.0.1:8080/?event=humbert)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=humbert) · [对照](http://127.0.0.1:8080/?mode=ck3&event=humbert&compare=event)|[剑桥大学出版社](https://www.cambridge.org/core/journals/traditio/article/abs/rethinking-the-schism-of-1054-authority-heresy-and-the-latin-rite/5DD029378209D589C69471CBCFFE8F1C)|
|1055|巴格达|事件|[塞尔柱军队接管巴格达](http://127.0.0.1:8080/?event=seljuk-baghdad)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=seljuk-baghdad) · [对照](http://127.0.0.1:8080/?mode=ck3&event=seljuk-baghdad&compare=event)|[大都会博物馆](https://www.metmuseum.org/toah/ht/07/wam.html)|
|1057|凯鲁万|事件|[希拉尔部族劫掠凯鲁万](http://127.0.0.1:8080/?event=hilal)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=hilal) · [对照](http://127.0.0.1:8080/?mode=ck3&event=hilal&compare=event)|[国际古迹遗址理事会 · 凯鲁万](https://whc.unesco.org/archive/advisory_body_evaluation/499.pdf#page=2)|
|1059|伊斯坦布尔|事件|[伊萨克一世退位](http://127.0.0.1:8080/?event=isaac)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=isaac) · [对照](http://127.0.0.1:8080/?mode=ck3&event=isaac&compare=event)|[福特汉姆大学 · 斯库塔里奥特斯记伊萨克一世](https://sourcebooks.fordham.edu/source/skoutariotes1.asp)|
|1065 · 12/28|伦敦|事件|[威斯敏斯特教堂祝圣](http://127.0.0.1:8080/?event=abbey-dedication)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=abbey-dedication) · [对照](http://127.0.0.1:8080/?mode=ck3&event=abbey-dedication&compare=event)|[威斯敏斯特教堂](https://www.westminster-abbey.org/abbey-commemorations/royals/edward-the-confessor-and-edith)|

### 1066 至 1178 年

|年份及月日|今地参照|类型|条目|本机对照|来源|
|---|---|---|---|---|---|
|1066 · 01/06|伦敦|事件|[哈罗德二世加冕为英王](http://127.0.0.1:8080/?event=harold-crowned)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=harold-crowned) · [对照](http://127.0.0.1:8080/?mode=ck3&event=harold-crowned&compare=event)|[英国王室](https://www.royal.uk/harold-ii-r-jan-oct-1066) · [威斯敏斯特教堂](https://www.westminster-abbey.org/history/coronations-at-the-abbey/a-history-of-coronations/)|
|1066 · 09/20|约克|事件|[富尔福德之战](http://127.0.0.1:8080/?event=fulford)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=fulford) · [对照](http://127.0.0.1:8080/?mode=ck3&event=fulford&compare=event)|[英格兰历史遗产署](https://historicengland.org.uk/listing/heritage-gateway/results/record/8962707c-eed5-4e59-beb1-dce060dc26ba/MYO4465)|
|1066 · 09/25|斯坦福桥|事件|[斯坦福桥之战](http://127.0.0.1:8080/?event=stamford)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=stamford) · [对照](http://127.0.0.1:8080/?mode=ck3&event=stamford&compare=event)|[英格兰历史遗产保护局 · 斯坦福桥战场](https://historicengland.org.uk/listing/the-list/list-entry/1000035/?section=overview)|
|1066 · 09/28|佩文西|事件|[威廉在佩文西登陆](http://127.0.0.1:8080/?event=pevensey-landing)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=pevensey-landing) · [对照](http://127.0.0.1:8080/?mode=ck3&event=pevensey-landing&compare=event)|[英格兰遗产委员会](https://www.english-heritage.org.uk/visit/places/pevensey-castle/history/)|
|1066 · 10/14|巴特尔|事件|[黑斯廷斯战役](http://127.0.0.1:8080/?event=hastings)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=hastings) · [对照](http://127.0.0.1:8080/?mode=ck3&event=hastings&compare=event)|[英格兰历史遗产委员会](https://historicengland.org.uk/listing/the-list/list-entry/1000013?section=official-list-entry)|
|1066 · 12/25|伦敦|事件|[威廉一世加冕](http://127.0.0.1:8080/?event=coronation)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=coronation) · [对照](http://127.0.0.1:8080/?mode=ck3&event=coronation&compare=event)|[威斯敏斯特教堂](https://www.westminster-abbey.org/abbey-commemorations/royals/william-i-the-conqueror)|
|1067|伦敦|建制|[威廉一世确认伦敦市民旧权](http://127.0.0.1:8080/?event=london-charter)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=london-charter) · [对照](http://127.0.0.1:8080/?mode=ck3&event=london-charter&compare=event)|[伦敦金融城市政厅](https://news.cityoflondon.gov.uk/william-the-conquerors-1067-charter-on-rare-display-in-city-of-london/)|
|1070 至 1072|马拉喀什|事件|[穆拉比特王朝建立马拉喀什](http://127.0.0.1:8080/?event=marrakesh-founded)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=marrakesh-founded) · [对照](http://127.0.0.1:8080/?mode=ck3&event=marrakesh-founded&compare=event)|[联合国教科文组织](https://whc.unesco.org/en/list/331/)|
|1071|巴里|事件|[诺曼人攻占巴里](http://127.0.0.1:8080/?event=bari-1071)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=bari-1071) · [对照](http://127.0.0.1:8080/?mode=ck3&event=bari-1071&compare=event)|[大都会博物馆](https://www.metmuseum.org/toah/ht/07/eust.html)|
|1071 · 08/26|马拉兹吉尔特|事件|[曼齐刻尔特会战](http://127.0.0.1:8080/?event=manzikert)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=manzikert) · [对照](http://127.0.0.1:8080/?mode=ck3&event=manzikert&compare=event)|[牛津大学出版社](https://academic.oup.com/reference/62399/reference-article-abstract/561732157)|
|1072|巴勒莫|事件|[巴勒莫归入诺曼人统治](http://127.0.0.1:8080/?event=palermo-1072)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=palermo-1072) · [对照](http://127.0.0.1:8080/?mode=ck3&event=palermo-1072&compare=event)|[意大利百科全书](https://www.treccani.it/enciclopedia/palermo_%28Enciclopedia-Italiana%29/)|
|1076|罗马|事件|[格列高利七世绝罚亨利四世](http://127.0.0.1:8080/?event=henry-ban)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=henry-ban) · [对照](http://127.0.0.1:8080/?mode=ck3&event=henry-ban&compare=event)|[福特汉姆大学 · 格列高利七世文书](https://sourcebooks.fordham.edu/source/1075GregoryVIIlettersandconflict1.asp)|
|1077|卡诺莎|事件|[亨利四世赴卡诺莎](http://127.0.0.1:8080/?event=canossa-road)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=canossa-road) · [对照](http://127.0.0.1:8080/?mode=ck3&event=canossa-road&compare=event)|[《Storicamente》· 卡诺莎的女性](https://storicamente.org/sites/default/images/articles/media/2001/creber-women-canossa.pdf#page=3)|
|1081|伊斯坦布尔|事件|[阿莱克修斯一世即位](http://127.0.0.1:8080/?event=alexios)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=alexios) · [对照](http://127.0.0.1:8080/?mode=ck3&event=alexios&compare=event)|[世界历史百科全书](https://www.worldhistory.org/article/1189/battle-of-manzikert/)|
|1085|托莱多|事件|[托莱多转入基督教王权统治](http://127.0.0.1:8080/?event=toledo-1085)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=toledo-1085) · [对照](http://127.0.0.1:8080/?mode=ck3&event=toledo-1085&compare=event)|[联合国教科文组织](https://whc.unesco.org/en/list/379/)|
|1086 · 10/23|巴达霍斯|事件|[萨拉卡之战](http://127.0.0.1:8080/?event=sagrajas)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=sagrajas) · [对照](http://127.0.0.1:8080/?mode=ck3&event=sagrajas&compare=event)|[《埃斯特雷马杜拉研究杂志》· 萨拉卡之战](https://www.dip-badajoz.es/cultura/ceex/reex_digital/reex_LXXV/2019/T.%20LXXV%20n.%203%202019%20sept.-dic/00106547.pdf#page=641)|
|1090|格拉纳达|事件|[穆拉比特王朝兼并格拉纳达](http://127.0.0.1:8080/?event=granada-1090)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=granada-1090) · [对照](http://127.0.0.1:8080/?mode=ck3&event=granada-1090&compare=event)|[格拉纳达总教区 · 教区指南](https://archidiocesisgranada.es/wp-content/uploads/forall/Guia-Diocesana-para-web.pdf#page=13)|
|1094|瓦伦西亚|事件|[熙德统治瓦伦西亚](http://127.0.0.1:8080/?event=el-cid)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=el-cid) · [对照](http://127.0.0.1:8080/?mode=ck3&event=el-cid&compare=event)|[大都会博物馆](https://www.metmuseum.org/toah/ht/07/eusi.html)|
|1095 · 11/27|克莱蒙费朗|事件|[克莱蒙会议号召东征](http://127.0.0.1:8080/?event=clermont)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=clermont) · [对照](http://127.0.0.1:8080/?mode=ck3&event=clermont&compare=event)|[世界历史百科全书 · 克莱蒙会议](https://www.worldhistory.org/Council_of_Clermont/)|
|1098 · 06/03|安塔基亚|事件|[第一次十字军攻入安条克](http://127.0.0.1:8080/?event=antioch-1098)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=antioch-1098) · [对照](http://127.0.0.1:8080/?mode=ck3&event=antioch-1098&compare=event)|[剑桥大学出版社](https://www.cambridge.org/core/books/abs/crusading-and-pilgrimage-in-the-norman-world/antioch-and-the-normans/F5CFB44D8488E12FA70F40A7D4213D57)|
|1099 · 07/15|耶路撒冷|事件|[第一次十字军攻占耶路撒冷](http://127.0.0.1:8080/?event=first-crusade)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=first-crusade) · [对照](http://127.0.0.1:8080/?mode=ck3&event=first-crusade&compare=event)|[大都会博物馆](https://www.metmuseum.org/essays/the-crusades-1095-1291)|
|1104|阿卡|事件|[耶路撒冷王国夺取阿卡](http://127.0.0.1:8080/?event=acre)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=acre) · [对照](http://127.0.0.1:8080/?mode=ck3&event=acre&compare=event)|[剑桥大学出版社 · 阿卡港](https://assets.cambridge.org/97811071/87184/excerpt/9781107187184_excerpt.pdf#page=2)|
|1106 · 09/28|坦什布赖|事件|[坦什布赖之战](http://127.0.0.1:8080/?event=tinchebray)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=tinchebray) · [对照](http://127.0.0.1:8080/?mode=ck3&event=tinchebray&compare=event)|[Encyclopedia.com · 坦什布赖之战](https://www.encyclopedia.com/history/encyclopedias-almanacs-transcripts-and-maps/tinchebrai-battle)|
|1110|贝鲁特|事件|[鲍德温一世夺取贝鲁特](http://127.0.0.1:8080/?event=beirut-1110)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=beirut-1110) · [对照](http://127.0.0.1:8080/?mode=ck3&event=beirut-1110&compare=event)|[剑桥大学出版社](https://www.cambridge.org/core/books/abs/armsbearing-and-the-clergy-in-the-history-and-canon-law-of-western-christianity/canon-law-of-the-roman-catholic-church-ii-revolution-in-law-ca-11201317/D43E923D378FE61D18CB205C1E34D0DE)|
|1113 · 02/15|耶路撒冷|事件|[耶路撒冷医院团体获教宗承认](http://127.0.0.1:8080/?event=hospital)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=hospital) · [对照](http://127.0.0.1:8080/?mode=ck3&event=hospital&compare=event)|[马耳他骑士团](https://www.orderofmalta.int/history/the-grand-masters/)|
|1117 · 07/04|米兰|建制|[米兰执政官裁决地产争议](http://127.0.0.1:8080/?event=milan-consuls)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=milan-consuls) · [对照](http://127.0.0.1:8080/?mode=ck3&event=milan-consuls&compare=event)|[伦巴第中世纪文书集](https://www.lombardiabeniculturali.it/cdlm/edizioni/lo/lodi-vescovo/carte/vescovile1117-07-04B)|
|1118 · 12/18|萨拉戈萨|事件|[阿拉贡军进入萨拉戈萨](http://127.0.0.1:8080/?event=zaragoza)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=zaragoza) · [对照](http://127.0.0.1:8080/?mode=ck3&event=zaragoza&compare=event)|[萨拉戈萨市政府 · 1118 年入城](https://www.zaragoza.es/sede/portal/usic/servicio/noticia/221377)|
|1122|沃尔姆斯|事件|[沃尔姆斯宗教协定](http://127.0.0.1:8080/?event=worms)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=worms) · [对照](http://127.0.0.1:8080/?mode=ck3&event=worms&compare=event)|[福特汉姆大学 · 沃尔姆斯协定文本](https://sourcebooks.web.fordham.edu/source/worms1.asp)|
|1123|罗马|事件|[第一次拉特朗会议](http://127.0.0.1:8080/?event=lateran)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=lateran) · [对照](http://127.0.0.1:8080/?mode=ck3&event=lateran&compare=event)|[大公会议文献](https://www.papalencyclicals.net/councils/ecum09.htm)|
|1127|摩苏尔|事件|[赞吉受命治理摩苏尔](http://127.0.0.1:8080/?event=mosul)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=mosul) · [对照](http://127.0.0.1:8080/?mode=ck3&event=mosul&compare=event)|[《乌古斯与土库曼研究杂志》· 赞吉](https://dergipark.org.tr/tr/download/article-file/1214279#page=3)|
|1130 · 12/25|巴勒莫|事件|[罗杰二世在巴勒莫加冕](http://127.0.0.1:8080/?event=roger-ii)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=roger-ii) · [对照](http://127.0.0.1:8080/?mode=ck3&event=roger-ii&compare=event)|[意大利百科全书](https://www.treccani.it/enciclopedia/palermo_%28Enciclopedia-Italiana%29/)|
|1137 · 07/25|波尔多|事件|[阿基坦的埃莉诺与路易成婚](http://127.0.0.1:8080/?event=bordeaux)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=bordeaux) · [对照](http://127.0.0.1:8080/?mode=ck3&event=bordeaux&compare=event)|[波尔多蒙田大学 · 埃莉诺在波尔多](https://lesvoiesdalienor.u-bordeaux-montaigne.fr/lesvoiesdalienor.org/wp-content/uploads/2018/12/Bordeaux.pdf#page=1)|
|1143|吕贝克|事件|[吕贝克在波罗的海沿岸建城](http://127.0.0.1:8080/?event=lubeck-founded)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=lubeck-founded) · [对照](http://127.0.0.1:8080/?mode=ck3&event=lubeck-founded&compare=event)|[联合国教科文组织](https://whc.unesco.org/en/list/272)|
|1144 · 12/24|尚勒乌尔法|事件|[赞吉攻陷埃德萨](http://127.0.0.1:8080/?event=edessa)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=edessa) · [对照](http://127.0.0.1:8080/?mode=ck3&event=edessa&compare=event)|[《教会史杂志》· 埃德萨陷落](https://www.cambridge.org/core/journals/journal-of-ecclesiastical-history/volume/C6D3E95351643A23DE8FCAB331A9A1A1)|
|1147|马拉喀什|事件|[穆瓦希德王朝夺取马拉喀什](http://127.0.0.1:8080/?event=almohad-marrakesh)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=almohad-marrakesh) · [对照](http://127.0.0.1:8080/?mode=ck3&event=almohad-marrakesh&compare=event)|[塞维利亚旅游局](https://legacy.visitasevilla.es/sites/default/files/2018-06/almohade_0.pdf#page=2)|
|1147|塞维利亚|建制|[塞维利亚成为安达卢斯的统治中心](http://127.0.0.1:8080/?event=seville-capital)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=seville-capital) · [对照](http://127.0.0.1:8080/?mode=ck3&event=seville-capital&compare=event)|[塞维利亚旅游局](https://legacy.visitasevilla.es/sites/default/files/2018-06/almohade_0.pdf#page=2)|
|1147|里斯本|事件|[葡萄牙攻取里斯本](http://127.0.0.1:8080/?event=lisbon)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=lisbon) · [对照](http://127.0.0.1:8080/?mode=ck3&event=lisbon&compare=event)|[里斯本市政府 · 里斯本历史](https://www.lisboa.pt/fileadmin/informacao/publicacoes/olisipografia/Historia_de_Lisboa-Tempos_Fortes.pdf#page=6)|
|1148|大马士革|事件|[第二次十字军围攻大马士革](http://127.0.0.1:8080/?event=damascus-1148)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=damascus-1148) · [对照](http://127.0.0.1:8080/?mode=ck3&event=damascus-1148&compare=event)|[世界历史百科全书](https://www.worldhistory.org/article/1260/the-siege-of-damascus-1148-ce/)|
|1152|亚琛|事件|[腓特烈一世在亚琛加冕为王](http://127.0.0.1:8080/?event=barbarossa)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=barbarossa) · [对照](http://127.0.0.1:8080/?mode=ck3&event=barbarossa&compare=event)|[雷丁大学 · 亚琛的加冕传统](https://www.reading.ac.uk/gcms/-/media/project/functions/research/graduate-centre-for-medieval-studies/documents/rms201201-d-rollason-from-tintagel-to-aachen.pdf#page=12)|
|1154|大马士革|事件|[努尔丁控制大马士革](http://127.0.0.1:8080/?event=nur-al-din)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=nur-al-din) · [对照](http://127.0.0.1:8080/?mode=ck3&event=nur-al-din&compare=event)|[世界历史百科全书](https://www.worldhistory.org/article/1260/the-siege-of-damascus-1148-ce/)|
|1155 · 06/18|罗马|事件|[腓特烈一世在罗马加冕为帝](http://127.0.0.1:8080/?event=frederick-rome)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=frederick-rome) · [对照](http://127.0.0.1:8080/?mode=ck3&event=frederick-rome&compare=event)|[意大利百科全书](https://www.treccani.it/enciclopedia/federico-i-di-svevia-detto-il-barbarossa_%28Dizionario-di-Storia%29/)|
|1156|奥格斯堡|建制|[奥格斯堡首部城市法](http://127.0.0.1:8080/?event=augsburg-law)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=augsburg-law) · [对照](http://127.0.0.1:8080/?mode=ck3&event=augsburg-law&compare=event)|[奥格斯堡市政府](https://www.augsburg.de/fileadmin/user_upload/buergerservice_rathaus/rathaus/statisiken_und_geodaten/statistiken/kompakt/daten_fakten_zahlen_2012.pdf#page=5)|
|1158|皮亚琴察|事件|[隆卡利亚帝国议会重申君权](http://127.0.0.1:8080/?event=roncaglia)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=roncaglia) · [对照](http://127.0.0.1:8080/?mode=ck3&event=roncaglia&compare=event)|[意大利百科全书](https://www.treccani.it/enciclopedia/diete-di-roncaglia_%28Dizionario-di-Storia%29/)|
|1160|马赫迪耶|事件|[穆瓦希德王朝攻占马赫迪耶](http://127.0.0.1:8080/?event=mahdia-1160)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=mahdia-1160) · [对照](http://127.0.0.1:8080/?mode=ck3&event=mahdia-1160&compare=event)|[明尼苏达大学 · 诺曼人的非洲王国](https://conservancy.umn.edu/server/api/core/bitstreams/b1ec7931-1a7e-4f53-a2e8-3141805fb018/content#page=157)|
|1162|米兰|事件|[米兰向腓特烈一世投降](http://127.0.0.1:8080/?event=milan)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=milan) · [对照](http://127.0.0.1:8080/?mode=ck3&event=milan&compare=event)|[米兰城市生态博物馆 · 红胡子与维真蒂诺](https://www.mumi-ecomuseo.it/files/mg_mos/WT1BE2Z7DF/WT1BE2Z7DF.pdf#page=1)|
|1164|科隆|事件|[三王圣髑迁至科隆](http://127.0.0.1:8080/?event=cologne-relics)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=cologne-relics) · [对照](http://127.0.0.1:8080/?mode=ck3&event=cologne-relics&compare=event)|[科隆市政府](https://www.stadt-koeln.de/mediaasset/content/pdf15/statistik-einwohner-und-haushalte/millionenstadt.pdf#page=5)|
|1169|基辅|事件|[基辅遭洗劫](http://127.0.0.1:8080/?event=kyiv-1169)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=kyiv-1169) · [对照](http://127.0.0.1:8080/?mode=ck3&event=kyiv-1169&compare=event)|[乌克兰百科全书](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CK%5CY%5CKYIV.htm)|
|1171|开罗|事件|[埃及阿尤布政权兴起](http://127.0.0.1:8080/?event=ayyubids)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=ayyubids) · [对照](http://127.0.0.1:8080/?mode=ck3&event=ayyubids&compare=event)|[大都会博物馆](https://www.metmuseum.org/essays/the-art-of-the-ayyubid-period-ca-1171-1260)|
|1174|大马士革|事件|[萨拉丁进入大马士革](http://127.0.0.1:8080/?event=damascus-1174)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=damascus-1174) · [对照](http://127.0.0.1:8080/?mode=ck3&event=damascus-1174&compare=event)|[世界历史百科全书 · 萨拉丁](https://www.worldhistory.org/Saladin/)|
|1176|开罗|事件|[萨拉丁始建开罗城堡](http://127.0.0.1:8080/?event=citadel)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=citadel) · [对照](http://127.0.0.1:8080/?mode=ck3&event=citadel&compare=event)|[埃及旅游和文物部](https://egymonuments.gov.eg/en/monuments/the-towers-citadel-of-salah-al-din-ayyubi/)|
|1176 · 05/29|莱尼亚诺|事件|[莱尼亚诺之战](http://127.0.0.1:8080/?event=legnano)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=legnano) · [对照](http://127.0.0.1:8080/?mode=ck3&event=legnano&compare=event)|[耶鲁大学出版社 · 腓特烈一世](https://yalebooks.yale.edu/2016/07/28/frederick-barbarossas-bittersweet-ending/)|
|1177|威尼斯|事件|[皇帝与教宗在威尼斯议和](http://127.0.0.1:8080/?event=venice-1177)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=venice-1177) · [对照](http://127.0.0.1:8080/?mode=ck3&event=venice-1177&compare=event)|[意大利百科全书](https://www.treccani.it/enciclopedia/federico-i-di-svevia-detto-il-barbarossa_%28Dizionario-di-Storia%29/)|
|1178|阿尔勒|事件|[腓特烈一世在阿尔勒加冕](http://127.0.0.1:8080/?event=arles)|[CK3](http://127.0.0.1:8080/?mode=ck3&event=arles) · [对照](http://127.0.0.1:8080/?mode=ck3&event=arles&compare=event)|[阿尔勒市遗产名录](https://patrimoine.ville-arles.fr/index.php?idx=11&obj=edifice&quartier=15&site=0)|

### 1179 至 1499 年

|年份及月日|今地参照|类型|条目|本机对照|来源|
|---|---|---|---|---|---|
|1183 · 06/25|康斯坦茨|事件|[《康斯坦茨和约》确认城市自治权](http://127.0.0.1:8080/?event=constance-1183)||[意大利百科全书](https://www.treccani.it/enciclopedia/costanza_%28Enciclopedia-Italiana%29/)|
|1185|塞萨洛尼基|事件|[西西里诺曼人洗劫塞萨洛尼基](http://127.0.0.1:8080/?event=thessaloniki-1185)||[剑桥大学出版社](https://www.cambridge.org/core/books/abs/guide-to-byzantine-historical-writing/eustathios-of-thessaloniki/CE9E73C8290ADB7ABD56064F7B80736A)|
|1187|耶路撒冷|事件|[萨拉丁夺回耶路撒冷](http://127.0.0.1:8080/?event=saladin)||[大都会博物馆](https://www.metmuseum.org/essays/the-crusades-1095-1291)|
|1204|伊斯坦布尔|事件|[君士坦丁堡陷落于十字军](http://127.0.0.1:8080/?event=latin-empire)||[大都会博物馆](https://www.metmuseum.org/essays/the-crusades-1095-1291)|
|1238 · 10/09|瓦伦西亚|事件|[海梅一世进入瓦伦西亚](http://127.0.0.1:8080/?event=valencia-1238)||[瓦伦西亚旅游局](https://gastronomia.visitvalencia.com/en/do-you-already-have-your-mocadora-ready-for-sant-donis)|
|1240|基辅|事件|[蒙古军队攻破基辅](http://127.0.0.1:8080/?event=kyiv-1240)||[乌克兰百科全书](https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CK%5CY%5CKYIV.htm)|
|1248|塞维利亚|事件|[塞维利亚并入卡斯蒂利亚](http://127.0.0.1:8080/?event=seville-1248)||[塞维利亚旅游局](https://legacy.visitasevilla.es/sites/default/files/inline-files/SEVILLA_SoFamous_SoUnknown.pdf#page=9)|
|1258|巴格达|事件|[蒙古军队攻陷巴格达](http://127.0.0.1:8080/?event=baghdad-1258)||[伊朗百科全书](https://www.iranicaonline.org/articles/baghdad/baghdad-iranian-connection-i-pr-mongol/)|
|1261|伊斯坦布尔|事件|[拜占庭收复君士坦丁堡](http://127.0.0.1:8080/?event=restoration)||[大都会博物馆](https://www.metmuseum.org/essays/byzantium-ca-330-1453)|
|1268|安塔基亚|事件|[安条克公国终结](http://127.0.0.1:8080/?event=antioch-1268)||[剑桥大学出版社](https://www.cambridge.org/core/books/abs/crusading-and-pilgrimage-in-the-norman-world/antioch-and-the-normans/F5CFB44D8488E12FA70F40A7D4213D57)|
|1276|非斯|建制|[马林王朝在非斯西侧营建新城](http://127.0.0.1:8080/?event=fez-jedid)||[联合国教科文组织](https://whc.unesco.org/en/list/0170/)|
|1276|奥格斯堡|建制|[奥格斯堡将城市法写入市政簿](http://127.0.0.1:8080/?event=augsburg-1276)||[奥格斯堡市政府](https://www.augsburg.de/fileadmin/user_upload/buergerservice_rathaus/rathaus/statisiken_und_geodaten/statistiken/kompakt/daten_fakten_zahlen_2012.pdf#page=5)|
|1297|威尼斯|建制|[威尼斯收紧大议会准入资格](http://127.0.0.1:8080/?event=venice-council)||[意大利百科全书](https://www.treccani.it/enciclopedia/maggior-consiglio_%28Dizionario-di-Storia%29/)|
|1429 · 05/08|奥尔良|事件|[奥尔良解围](http://127.0.0.1:8080/?event=orleans-relief)||[奥尔良市政府](https://www.orleans-metropole.fr/fileadmin/orleans/MEDIA/document/culture/musees/offre_pedagogique/2022/mja/dossier/vdh_jeannedarc.pdf#page=6)|
|1429 · 07/17|兰斯|事件|[查理七世在兰斯加冕](http://127.0.0.1:8080/?event=reims-charles)||[图像中的历史](https://histoire-image.org/etudes/jeanne-arc)|
|1431 · 05/30|鲁昂|事件|[圣女贞德在鲁昂受刑](http://127.0.0.1:8080/?event=rouen-joan)||[图像中的历史](https://histoire-image.org/etudes/jeanne-arc)|
|1453|伊斯坦布尔|事件|[奥斯曼攻占君士坦丁堡](http://127.0.0.1:8080/?event=constantinople)||[大都会博物馆](https://www.metmuseum.org/essays/byzantium-ca-330-1453)|
|1475 · 09/19|科隆|建制|[科隆获帝国自由城市地位](http://127.0.0.1:8080/?event=cologne-1475)||[科隆市政府](https://www.stadt-koeln.de/mediaasset/content/pdf44/150-jahre-historisches-archiv.pdf#page=11)|
|1492 · 01/02|格拉纳达|事件|[格拉纳达交城](http://127.0.0.1:8080/?event=granada)||[阿尔罕布拉宫管理局](https://www.alhambra-patronato.es/wp-content/uploads/2021/06/Guerra-de-Granada_cap1_Principio-del-fin_2.pdf#page=1)|

### 1500 至 1913 年

|年份及月日|今地参照|类型|条目|本机对照|来源|
|---|---|---|---|---|---|
|1521|奥格斯堡|事件|[富格尔社会住宅区创立](http://127.0.0.1:8080/?event=fuggerei)||[奥格斯堡市政府](https://www.augsburg.de/fileadmin/user_upload/buergerservice_rathaus/rathaus/statisiken_und_geodaten/statistiken/jahrbuch/2023Jahrbuch_Flyer.pdf#page=2)|
|1555|奥格斯堡|事件|[奥格斯堡宗教和约](http://127.0.0.1:8080/?event=peace-augsburg)||[奥格斯堡市政府](https://www.augsburg.de/fileadmin/user_upload/buergerservice_rathaus/rathaus/statisiken_und_geodaten/statistiken/jahrbuch/2023Jahrbuch_Flyer.pdf#page=2)|
|1755 · 11/01|里斯本|事件|[里斯本大地震](http://127.0.0.1:8080/?event=quake)||[里斯本城市研究室](https://geo.lisboa.pt/atividades-e-difusao/investigacao/detalhe/o-terramoto-de-1-de-novembro-de-1755)|
|1789 · 07/14|巴黎|事件|[攻占巴士底狱](http://127.0.0.1:8080/?event=bastille)||[法国总统府](https://www.elysee.fr/en/french-presidency/bastille-day-14-july)|
|1815|维也纳|事件|[维也纳会议落幕](http://127.0.0.1:8080/?event=congress)||[哈布斯堡世界](https://www.habsburger.net/en/events/congress-vienna-181415)|
|1850|维也纳|建制|[维也纳首次扩界](http://127.0.0.1:8080/?event=vienna-1850)||[维也纳市政府](https://www.wien.gv.at/en/education/history-ringstrasse-period)|
|1855|伊斯坦布尔|建制|[伊斯坦布尔设置市政机构](http://127.0.0.1:8080/?event=istanbul-1855)||[伊斯坦布尔城市史](https://istanbultarihi.ist/451-districts-and-neighborhoods-of-istanbul-)|
|1860 · 01/01|巴黎|建制|[巴黎从十二区扩为二十区](http://127.0.0.1:8080/?event=paris-1860)||[巴黎档案馆](https://archives.paris.fr/archives-numerisees/documents-iconographiques/plans-parcellaires)|
|1868|伊斯坦布尔|建制|[伊斯坦布尔划为十四区](http://127.0.0.1:8080/?event=istanbul-1868)||[伊斯坦布尔城市史](https://istanbultarihi.ist/451-districts-and-neighborhoods-of-istanbul-)|
|1870 · 09/20|罗马|事件|[教宗国在罗马的统治结束](http://127.0.0.1:8080/?event=rome-1870)||[罗马市政府](https://www.comune.roma.it/web-resources/cms/documents/Struttura_sociale_popolazione_di_Roma_1861-1961.pdf#page=30)|
|1871|罗马|建制|[罗马成为意大利王国首都](http://127.0.0.1:8080/?event=rome-1871)||[罗马市政府](https://www.comune.roma.it/web-resources/cms/documents/Struttura_sociale_popolazione_di_Roma_1861-1961.pdf#page=30)|
|1872|耶路撒冷|建制|[耶路撒冷成为直辖行政区](http://127.0.0.1:8080/?event=jerusalem-1872)||[耶路撒冷城市史词典](https://www.jerusalemstory.com/en/lexicon/mutasarrifate-jerusalem)|
|1877|伊斯坦布尔|建制|[伊斯坦布尔增设市政区](http://127.0.0.1:8080/?event=istanbul-1877)||[伊斯坦布尔城市史](https://istanbultarihi.ist/451-districts-and-neighborhoods-of-istanbul-)|
|1885|里斯本|建制|[里斯本市政改革](http://127.0.0.1:8080/?event=lisbon-1885)||[里斯本市档案馆](https://arquivomunicipal.lisboa.pt/fileadmin/arquivo_municipal/difusao/publicacoes/IDD/AML_guia_de_fundos_01.pdf#page=46)|
|1889|伦敦|建制|[伦敦郡议会成立](http://127.0.0.1:8080/?event=london-1889)||[英国议会下院图书馆](https://researchbriefings.files.parliament.uk/documents/RP06-60/RP06-60.pdf#page=65)|
|1890|维也纳|建制|[维也纳再次扩界](http://127.0.0.1:8080/?event=vienna-1890)||[维也纳市政府](https://www.wien.gv.at/en/education/history-growth)|
|1900|伦敦|建制|[威斯敏斯特建市](http://127.0.0.1:8080/?event=westminster-1900)||[威斯敏斯特市议会](https://www.westminster.gov.uk/leisure-libraries-and-community/archives/history-westminster-city-council/westminster-city-council)|
|1904|维也纳|建制|[弗洛里茨多夫并入维也纳](http://127.0.0.1:8080/?event=vienna-1904)||[维也纳市政府](https://www.wien.gv.at/en/education/history-growth)|
|1913 · 05/30|伦敦|事件|[巴尔干诸国与奥斯曼签订伦敦条约](http://127.0.0.1:8080/?event=treaty-london)||[一战国际百科全书](https://encyclopedia.1914-1918-online.net/article/balkan-wars-1912-1913/?format=pdf#page=3)|

### 古今地名对照

历史名称、相关地标和译名都可以检索。它们各自的使用范围与行政界线可能不同。

|地区|今地|英文|其他检索词|说明与资料|
|---|---|---|---|---|
|不列颠与爱尔兰|[巴特尔](http://127.0.0.1:8080/?place=battle)|Battle|黑斯廷斯战场 · Hastings battlefield||
|不列颠与爱尔兰|[都柏林](http://127.0.0.1:8080/?place=dublin)|Dublin|Dyflin · Baile Átha Cliath|考古报告使用 Dyflin 指代 10 世纪北欧人在都柏林发展的城镇。 [都柏林大学学院](https://www.ucd.ie/t4cms/emap_report_january_2008.pdf#page=132)|
|不列颠与爱尔兰|[伦敦](http://127.0.0.1:8080/?place=london)|London|威斯敏斯特 · Westminster · 西敏寺|罗马时期的伦蒂尼恩（Londinium）位于今天的伦敦金融城一带。 [伦敦博物馆](https://www.londonmuseum.org.uk/collections/london-stories/timeline-roman-london-londinium/)|
|不列颠与爱尔兰|[约克](http://127.0.0.1:8080/?place=york)|York|Eboracum · Jórvík · Jorvik · 埃博拉库姆 · 约维克|罗马时期的约克名为埃博拉库姆（Eboracum）。 [约克郡博物馆](https://www.yorkshiremuseum.org.uk/wp-content/uploads/sites/4/2025/08/Roman-York-Meet-the-People-of-the-Empire-Teachers-Exhibition-Pack-.pdf#page=14)|
|不列颠与爱尔兰|[埃丁顿](http://127.0.0.1:8080/?place=edington)|Edington|Ethandun · Wiltshire|地图采用威尔特郡的埃丁顿村作为战场参照，具体战场仍有争议。 [威尔特郡议会](https://apps.wiltshire.gov.uk/communityhistory/Question/Details/25) [定位坐标](https://en.wikipedia.org/wiki/Edington,_Wiltshire)|
|不列颠与爱尔兰|[斯坦福桥](http://127.0.0.1:8080/?place=stamford)|Stamford Bridge|East Riding of Yorkshire|这里是约克以东的斯坦福桥村，1066 年的战事发生在附近。 [英格兰历史遗产保护局 · 斯坦福桥战场](https://historicengland.org.uk/listing/the-list/list-entry/1000035/?section=overview) [定位坐标](https://en.wikipedia.org/wiki/Stamford_Bridge,_East_Riding_of_Yorkshire)|
|不列颠与爱尔兰|[佩文西](http://127.0.0.1:8080/?place=pevensey)|Pevensey|佩文西湾 · Pevensey Bay|今天的城堡遗址曾位于伸入海湾的半岛上。标记取今镇坐标，海岸线已经改变。 [英格兰遗产委员会](https://www.english-heritage.org.uk/visit/places/pevensey-castle/history/) [定位坐标](https://en.wikipedia.org/wiki/Pevensey)|
|法兰西地区|[阿尔勒](http://127.0.0.1:8080/?place=arles)|Arles|圣特罗菲姆教堂 · Saint-Trophime|古名阿雷拉特（Arelate）在罗马殖民城建立前就已使用。 [阿尔勒市遗产名录](https://www.patrimoine.ville-arles.fr/index.php?action=site&id=12)|
|法兰西地区|[奥尔良](http://127.0.0.1:8080/?place=orleans)|Orléans|Orleans||
|法兰西地区|[巴黎](http://127.0.0.1:8080/?place=paris)|Paris|巴士底狱 · Bastille|卢泰西亚（Lutetia）是巴黎地区的古地名，高卢时期聚落的位置仍有争议。 [法国文化部](https://archeologie.culture.gouv.fr/paris/en/gallic-lutetia)|
|法兰西地区|[兰斯](http://127.0.0.1:8080/?place=reims)|Reims|Rheims||
|法兰西地区|[鲁昂](http://127.0.0.1:8080/?place=rouen)|Rouen|||
|法兰西地区|[卡昂](http://127.0.0.1:8080/?place=caen)|Caen|沙丘谷 · Val-ès-Dunes||
|法兰西地区|[努瓦永](http://127.0.0.1:8080/?place=noyon)|Noyon|努瓦荣|[定位坐标](https://en.wikipedia.org/wiki/Noyon)|
|法兰西地区|[克莱蒙费朗](http://127.0.0.1:8080/?place=clermont)|Clermont-Ferrand|克莱蒙 · Clermont|[定位坐标](https://en.wikipedia.org/wiki/Clermont-Ferrand)|
|法兰西地区|[坦什布赖](http://127.0.0.1:8080/?place=tinchebray)|Tinchebray|Tinchebrai|[定位坐标](https://en.wikipedia.org/wiki/Tinchebray)|
|法兰西地区|[波尔多](http://127.0.0.1:8080/?place=bordeaux)|Bordeaux|圣安德烈主教座堂 · Saint-André||
|法兰西地区|[凡尔登](http://127.0.0.1:8080/?place=verdun)|Verdun|凡爾登 · Verdun-sur-Meuse|[定位坐标](https://en.wikipedia.org/wiki/Verdun)|
|法兰西地区|[梅斯](http://127.0.0.1:8080/?place=metz)|Metz|梅兹|秃头查理在这里接受洛塔林吉亚王冠。次年他与日耳曼人路易另作分地安排。 [法国国家图书馆](https://classes.bnf.fr/pdf/carolingiens1.pdf)|
|法兰西地区|[里布蒙](http://127.0.0.1:8080/?place=ribemont)|Ribemont|里贝蒙 · Ribemont, Aisne|[定位坐标](https://en.wikipedia.org/wiki/Ribemont)|
|伊比利亚|[科尔多瓦](http://127.0.0.1:8080/?place=cordoba)|Córdoba|Cordoba · Corduba · 科尔多巴 · 科尔多瓦哈里发国|古称 Corduba 的聚落与后来的罗马城市同处瓜达尔基维尔河沿岸。 [联合国教科文组织](https://whc.unesco.org/document/128793#page=128)|
|伊比利亚|[格拉纳达](http://127.0.0.1:8080/?place=granada)|Granada|غرناطة||
|伊比利亚|[里斯本](http://127.0.0.1:8080/?place=lisbon)|Lisbon|Lisboa|罗马时期的城市称为奥利西波（Olisipo）。 [里斯本博物馆](https://museudelisboa.pt/exposicoes.html/events/10413-escolas-teatro-2000-anos/)|
|伊比利亚|[塞维利亚](http://127.0.0.1:8080/?place=seville)|Seville|Sevilla · Hispalis · Ishbiliya · Isbiliya|塞维利亚在罗马时期称 Hispalis，伊斯兰时期称 Ishbiliya。 [塞维利亚旅游局](https://legacy.visitasevilla.es/sites/default/files/inline-files/SEVILLA_SoFamous_SoUnknown.pdf#page=9)|
|伊比利亚|[托莱多](http://127.0.0.1:8080/?place=toledo)|Toledo|||
|伊比利亚|[瓦伦西亚](http://127.0.0.1:8080/?place=valencia)|Valencia|València · 巴伦西亚|瓦伦西亚的建城传统可追溯至公元前 138 年在此定居的罗马老兵。 [瓦伦西亚旅游局](https://fundacion.visitvalencia.com/sites/default/files/media/downloadable-file/files/Guia_Cruceros_2022_pliegos.pdf#page=19)|
|伊比利亚|[巴塞罗那](http://127.0.0.1:8080/?place=barcelona)|Barcelona|巴塞隆纳||
|伊比利亚|[巴达霍斯](http://127.0.0.1:8080/?place=badajoz)|Badajoz|萨拉卡 · Sagrajas · al-Zallaqa||
|伊比利亚|[萨拉戈萨](http://127.0.0.1:8080/?place=zaragoza)|Zaragoza|Saragossa · Saraqusta||
|中欧、低地与东欧|[奥格斯堡](http://127.0.0.1:8080/?place=augsburg)|Augsburg|||
|中欧、低地与东欧|[科隆](http://127.0.0.1:8080/?place=cologne)|Cologne|Köln · Koeln · Colonia Claudia Ara Agrippinensium|科隆的罗马殖民市全名为 Colonia Claudia Ara Agrippinensium。 [科隆市政府](https://www.stadt-koeln.de/leben-in-koeln/stadtbezirke/innenstadt/altstadtnord)|
|中欧、低地与东欧|[基辅](http://127.0.0.1:8080/?place=kyiv)|Kyiv|Kiev · Київ · Киев · 基辅罗斯||
|中欧、低地与东欧|[吕贝克](http://127.0.0.1:8080/?place=lubeck)|Lübeck|Lubeck||
|中欧、低地与东欧|[马格德堡](http://127.0.0.1:8080/?place=magdeburg)|Magdeburg||奥托一世所建的圣毛里求斯修道院与后来马格德堡总主教座堂的历史相连。 [马格德堡市政府](https://www.magdeburg.de/B%C3%BCrger-Stadt/System/Adressen/Dom-St-Mauritius-und-Katharina.php?0rt=Magdeburg&FID=557.302.1&ModID=9&k_sub=1&kat=698.306&kuo=1)|
|中欧、低地与东欧|[维也纳](http://127.0.0.1:8080/?place=vienna)|Vienna|Wien|罗马时期的文多博纳（Vindobona）军营位于今维也纳。 [维也纳市政府](https://www.wien.gv.at/en/education/history-romans)|
|中欧、低地与东欧|[格涅兹诺](http://127.0.0.1:8080/?place=gniezno)|Gniezno|Gnesen|[定位坐标](https://en.wikipedia.org/wiki/Gniezno)|
|中欧、低地与东欧|[亚琛](http://127.0.0.1:8080/?place=aachen)|Aachen|Aix-la-Chapelle|[定位坐标](https://en.wikipedia.org/wiki/Aachen)|
|中欧、低地与东欧|[沃尔姆斯](http://127.0.0.1:8080/?place=worms)|Worms|沃姆斯|[定位坐标](https://en.wikipedia.org/wiki/Worms,_Germany)|
|中欧、低地与东欧|[梅尔森](http://127.0.0.1:8080/?place=meerssen)|Meerssen|墨尔森 · Mersen|[定位坐标](https://en.wikipedia.org/wiki/Meerssen)|
|中欧、低地与东欧|[普吕姆](http://127.0.0.1:8080/?place=prum)|Prüm|普鲁姆 · Pruem|855 年的分治以普吕姆为名。三个儿子分别继承了洛泰尔一世统治区的一部分。 [瓦隆大区历史图集](https://connaitrelawallonie.wallonie.be/histoire-et-symboles/histoire/atlas-historique/le-partage-de-lempire-de-lothaire-855) [定位坐标](https://en.wikipedia.org/wiki/Pr%C3%BCm)|
|中欧、低地与东欧|[康斯坦茨](http://127.0.0.1:8080/?place=konstanz)|Konstanz|康斯坦兹 · Constance · Costanza|1183 年的和约在此缔结。条约中的自治权涉及伦巴第同盟诸城。 [意大利百科全书](https://www.treccani.it/enciclopedia/costanza_%28Enciclopedia-Italiana%29/) [定位坐标](https://en.wikipedia.org/wiki/Konstanz)|
|意大利与西西里|[巴里](http://127.0.0.1:8080/?place=bari)|Bari||847 年建立的巴里埃米尔国以今巴里一带为中心，至 871 年结束。 [意大利百科全书](https://www.treccani.it/enciclopedia/emirato-di-bari_%28Dizionario-di-Storia%29/)|
|意大利与西西里|[巴勒莫](http://127.0.0.1:8080/?place=palermo)|Palermo|Panormus · Balarm · 帕诺尔穆斯|巴勒莫在拉丁文献中称 Panormus。阿拉伯统治时期可见 Balarm 一名。 [意大利百科全书](https://www.treccani.it/enciclopedia/palermo_%28Enciclopedia-Italiana%29/)|
|意大利与西西里|[拉韦纳](http://127.0.0.1:8080/?place=ravenna)|Ravenna|拉文纳|西罗马皇廷、哥特王国和拜占庭在意大利的行政机构曾先后以拉韦纳为中心。 [拉韦纳市旅游局](https://www.turismo.ra.it/en/follow-your-way/archaeology/)|
|意大利与西西里|[罗马](http://127.0.0.1:8080/?place=rome)|Rome|Roma||
|意大利与西西里|[帕维亚](http://127.0.0.1:8080/?place=pavia)|Pavia|Ticinum|[定位坐标](https://en.wikipedia.org/wiki/Pavia)|
|意大利与西西里|[米兰](http://127.0.0.1:8080/?place=milan)|Milan|Milano · Mediolanum|1117 年的文书记载了米兰执政官处理地产争议的裁决，可据此了解城市公社的运作。 [伦巴第中世纪文书集](https://www.lombardiabeniculturali.it/cdlm/edizioni/lo/lodi-vescovo/carte/vescovile1117-07-04B) [定位坐标](https://en.wikipedia.org/wiki/Milan)|
|意大利与西西里|[莱尼亚诺](http://127.0.0.1:8080/?place=legnano)|Legnano||[定位坐标](https://en.wikipedia.org/wiki/Legnano)|
|意大利与西西里|[卡诺莎](http://127.0.0.1:8080/?place=canossa)|Canossa|卡诺萨 · 卡诺莎城堡|[定位坐标](https://en.wikipedia.org/wiki/Canossa)|
|意大利与西西里|[皮亚琴察](http://127.0.0.1:8080/?place=piacenza)|Piacenza|隆卡利亚 · 龙卡利亚 · Roncaglia|帝国议会在皮亚琴察以东的隆卡利亚举行，图钉标在今市区。 [意大利百科全书](https://www.treccani.it/enciclopedia/roncaglia_%28Enciclopedia-Italiana%29/) [定位坐标](https://en.wikipedia.org/wiki/Piacenza)|
|意大利与西西里|[威尼斯](http://127.0.0.1:8080/?place=venice)|Venice|Venezia · Venetia|威尼斯共和国的大议会参与立法和施政，也承担选举总督的职责。 [意大利百科全书](https://www.treccani.it/enciclopedia/maggior-consiglio_%28Dizionario-di-Storia%29/)|
|爱琴海与海峡|[雅典](http://127.0.0.1:8080/?place=athens)|Athens|Αθήνα · Athinai||
|爱琴海与海峡|[伊斯坦布尔](http://127.0.0.1:8080/?place=istanbul)|Istanbul|君士坦丁堡 · Constantinople · 拜占庭 · Byzantion · Byzantium · İstanbul|古代拜占庭城在 4 世纪得名君士坦丁堡。今称伊斯坦布尔。 [联合国教科文组织](https://whc.unesco.org/en/documents/9454)|
|爱琴海与海峡|[塞萨洛尼基](http://127.0.0.1:8080/?place=thessaloniki)|Thessaloniki|Thessalonica · Salonica · 帖撒罗尼迦 · 萨洛尼卡||
|爱琴海与海峡|[伊拉克利翁](http://127.0.0.1:8080/?place=heraklion)|Heraklion|汉达克斯 · 坎迪亚 · Chandax · Candia · Iraklio|中世纪的汉达克斯位于今天的伊拉克利翁，港城后来又称坎迪亚。 [伊拉克利翁市政府 · 历史遗迹](https://www.heraklion.gr/ac/ourplace/sights/naoi-kai-mnhmeia.html)|
|爱琴海与海峡|[奥赫里德](http://127.0.0.1:8080/?place=ohrid)|Ohrid|Ochrid|[定位坐标](https://en.wikipedia.org/wiki/Ohrid)|
|西亚|[安塔基亚](http://127.0.0.1:8080/?place=antioch)|Antakya|Antioch · Antiocheia · 安条克 · 安提阿|古代安条克位于今土耳其南部的安塔基亚一带。 [剑桥大学出版社](https://assets.cambridge.org/97811089/40375/excerpt/9781108940375_excerpt.pdf#page=2)|
|西亚|[巴格达](http://127.0.0.1:8080/?place=baghdad)|Baghdad|Madinat al-Salam · 和平之城 · 巴格达圆城 · بغداد|阿拔斯王朝营建的圆城称“和平之城”（Madinat al-Salam），今地坐标用于定位巴格达市区。 [大都会博物馆](https://www.metmuseum.org/toah/ht/06/wam.html)|
|西亚|[贝鲁特](http://127.0.0.1:8080/?place=beirut)|Beirut|Berytus · بيروت|罗马文献中的 Berytus 指今天的贝鲁特。 [剑桥大学出版社](https://www.cambridge.org/core/books/empire-and-ideology-in-the-graecoroman-world/latin-in-cities-of-the-roman-near-east/9998AA58C6F8D84E6BB9C770E8FD380E)|
|西亚|[大马士革](http://127.0.0.1:8080/?place=damascus)|Damascus|دمشق · Dimashq||
|西亚|[耶路撒冷](http://127.0.0.1:8080/?place=jerusalem)|Jerusalem|Al-Quds · Yerushalayim|罗马时期曾改称埃利亚·卡皮托利纳（Aelia Capitolina）。 [大都会博物馆](https://www.metmuseum.org/zh/toah/ht/05/wae.html)|
|西亚|[萨迈拉](http://127.0.0.1:8080/?place=samarra)|Samarra|萨马拉 · سامراء|萨迈拉的阿拔斯都城遗址与今天的城市范围并不完全重合。 [联合国教科文组织](https://whc.unesco.org/en/list/276)|
|西亚|[马拉兹吉尔特](http://127.0.0.1:8080/?place=malazgirt)|Malazgirt|曼齐刻尔特 · 曼治刻尔特 · Manzikert · Manazkert|史书中的曼齐刻尔特即今马拉兹吉尔特。标记落在镇上，战场在附近。 [牛津大学出版社](https://academic.oup.com/reference/62399/reference-article-abstract/561732157) [定位坐标](https://en.wikipedia.org/wiki/Malazgirt)|
|西亚|[阿卡](http://127.0.0.1:8080/?place=acre)|Acre|Akko · Akka · Saint-Jean-d’Acre|[定位坐标](https://en.wikipedia.org/wiki/Acre,_Israel)|
|西亚|[摩苏尔](http://127.0.0.1:8080/?place=mosul)|Mosul|al-Mawsil||
|西亚|[尚勒乌尔法](http://127.0.0.1:8080/?place=urfa)|Şanlıurfa|埃德萨 · 乌尔法 · Urfa · Edessa · al-Ruha|埃德萨是这座城市的历史名称，今名尚勒乌尔法。 [《教会史杂志》· 埃德萨陷落](https://www.cambridge.org/core/journals/journal-of-ecclesiastical-history/volume/C6D3E95351643A23DE8FCAB331A9A1A1) [定位坐标](https://en.wikipedia.org/wiki/Urfa)|
|北非|[亚历山大港](http://127.0.0.1:8080/?place=alexandria)|Alexandria|亚历山大城 · الإسكندرية|今亚历山大港位于尼罗河三角洲西部，古城曾是托勒密王朝的统治中心。 [埃及旅游和文物部](https://egymonuments.gov.eg/archaeological-sites/alexandria/)|
|北非|[开罗](http://127.0.0.1:8080/?place=cairo)|Cairo|al-Qāhira · القاهرة|开罗建于 969 年，在旧都福斯塔特以北。两个地点不可直接互换。 [埃及旅游和文物部](https://egymonuments.gov.eg/historical-periods/fatimids-dynasty/)|
|北非|[非斯](http://127.0.0.1:8080/?place=fez)|Fez|Fès · Fes · 菲斯|非斯老城 Fes el-Bali 与西侧的马林王朝新城 Fes Jedid 是两处不同的城区。 [联合国教科文组织](https://whc.unesco.org/en/list/0170/)|
|北非|[马拉喀什](http://127.0.0.1:8080/?place=marrakesh)|Marrakesh|Marrakech · 马拉克什||
|北非|[凯鲁万](http://127.0.0.1:8080/?place=kairouan)|Kairouan|凯鲁安 · al-Qayrawan|凯鲁万曾是易弗里基叶的政治中心，附近的拉卡达也曾是宫廷驻地。 [国际古迹遗址理事会 · 凯鲁万](https://whc.unesco.org/archive/advisory_body_evaluation/499.pdf#page=2) [定位坐标](https://en.wikipedia.org/wiki/Kairouan)|
|北非|[马赫迪耶](http://127.0.0.1:8080/?place=mahdia)|Mahdia|al-Mahdiyya|[定位坐标](https://en.wikipedia.org/wiki/Mahdia)|
