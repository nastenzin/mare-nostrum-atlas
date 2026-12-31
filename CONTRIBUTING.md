# 贡献与勘误

[项目首页](README.md) · [English overview](docs/ENGLISH.md) · [发行说明](docs/RELEASE.md)

## 报告历史或地图问题

一条记录最好能让另一位读者定位到同一年、同一地点和同一条证据。可以使用下面的格式。

| 提供的信息 | 示例或说明 |
|---|---|
| 日期和模式 | 传统地图的公元或公元前年份，或 CK3 的年月日、游戏版本与图层名称 |
| 地点或条目 | 今地、历史名称、纪事标题、政权或头衔 ID。地图自由选点不会写入网址，请另附位置说明 |
| 复现步骤 | 从地址栏复制问号后的参数，说明点击了哪些按钮、看到什么结果 |
| 建议和依据 | 指出具体差异，附出版物页码、档案条目或可定位到原文的链接。若有不同说法，请一并保留 |
| 显示问题 | 浏览器、界面语言和窗口尺寸。请遮盖用户名、设备路径与私人信息 |

请勿提交游戏原文件、存档、私人截图、生成缓存和未获授权的整套数据。可以用虚构的小型记录重现算法问题。

## 修改数据或逻辑

- 修改纪事时核对日期精度、地名、来源和中英文说明。运行 `node scripts/guide-index.mjs` 更新 [条目表](docs/GUIDE.md#条目与来源)，再用 `node scripts/guide-index.mjs --check` 核对。百科索引的同名处理见 [维护和测试](docs/WIKI.md#维护和测试)。
- 年度轮廓、地方建制记录和 CK3 头衔是不同的证据。请保留来源、缺口及推测标记。更改覆盖或日期规则时，补充能检验边界情况的测试。
- 修改代码、数据或图片来源时，更新 [署名与改动](ATTRIBUTION.md)及[许可记录](docs/LICENSE_AUDIT.md)。单独审查 [发行清单](scripts/release-files.json) 中新增的路径和发生变化的摘要。

## 检验与重建

开发环境建议使用 Python 3.12、Node 24 或 26 和桌面 Chrome。下列命令适用于 PowerShell。测试和重建才需要开发依赖。

```powershell
python -m pip install -r requirements.txt
npm ci
npm test
```

保持本地服务运行，在另一终端执行 `npm run smoke`。默认使用 Chrome 和 8080 端口。其他端口可先设 `$env:ATLAS_URL='http://127.0.0.1:8126/'`。可用 `$env:BROWSER_CHANNEL='msedge'` 指定 Edge。设置 `CAPTURE` 为已有目录时，可额外保存浏览器截图。

用 `npm run smoke:render` 检查切年往返、搜索内容和缺少本机文件时的年份。`npm run benchmark` 可复测[首屏、切年、缩放和筛选耗时](docs/PERFORMANCE.md)。

另运行 `npm run smoke:guide` 验证历史检索、沿革和事件跳转。`npm run smoke:locations` 检查位置、任期和上级对照。`npm run smoke:reading` 检查桌面、手机与平板的地图标注、图钉、快捷键和图层开关。没有本机 CK3 缓存可先设 `$env:SKIP_CK3='1'`。本地 CK3 地图本身的完整检查用 `npm run smoke:ck3`，需要先生成缓存。

### 重新生成历史图层

普通界面修改无需重建。下列步骤会写回生成文件，请先保留本地改动。

```powershell
python scripts/audit.py
python scripts/build.py
npm run terrain
python scripts/validate_release.py
npm test
```

重建会从网络下载独立输入到被 Git 忽略的 `.audit/`，写回生成数据、词表与统计。仅审查步骤需要 Aligned、Pleiades 与 AWMC。审查脚本对主要归档校验 SHA-256。若上游文件变化，构建会停止，应重新核实版本、许可、时间与几何后再更新固定摘要。已附的静态图层可以独立使用。

## 更新展示截图

启动 `python serve.py`，在另一终端运行 `npm run previews`。脚本用独立的 Chrome 会话拍摄传统地图，只允许加载本机首页、代码和公开数据。输出位于 `dist/previews/`。核对年份、地名、署名和移动端图钉，确认未包含私有资料后，将选定图片复制到 `docs/images/`，更新清单中对应的 SHA-256。字体和浏览器差异可能改变图片字节，日常测试无需重新截图。

## 提交前

用 `npm run release` 和 `npm run verify:release` 核对独立安装。说明修改内容、验证过的日期与仍未解决的问题。涉及界面的改动请标明桌面与手机检查结果。新文件请逐项核对，避免把本机目录整体纳入 Git。

- [代码复用](docs/REUSE_AUDIT.md) · [数据源和字段映射](docs/DATA_SOURCE_AUDIT.md) · [来源实测](docs/measurements.json) · [发布层检查](docs/release-check.json)
- [架构](docs/ARCHITECTURE.md) · [实体和字段](docs/SCHEMA.md) · [SQLite DDL](data/schema.sql) · [计划与验收](docs/IMPLEMENTATION_PLAN.md)
- [上游署名](ATTRIBUTION.md) · [许可审查](docs/LICENSE_AUDIT.md) · [应用 GPL v3](LICENSE)
