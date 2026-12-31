# 从源码包运行和验收

## 使用已有压缩包

1. 下载同一版本的 `mare-nostrum-atlas-0.1.0.zip` 和 `.zip.sha256` 两个文件。先核对实际 SHA-256 和校验文件的第一列。摘要用于检查文件一致性，不能证明发布者身份。
2. 解压到独立目录，进入其中的 `mare-nostrum-atlas-0.1.0`。Windows 安装 Python 后可双击 **启动地图.cmd**。也可运行 `python serve.py --open`。端口被占用时加上 `--port 0`，窗口会打印实际地址。
3. 默认打开传统地图。图集已含年度历史面、地形、纪事和百科索引。浏览本地图集无需安装开发依赖。外部文献和维基百科打开时才需要相应网站。安装了游戏的用户可按 [CK3 构建说明](CK3.md#本机构建与复核)自行生成本机缓存。下次用启动脚本会打开 1066 年。

在 PowerShell 中核对下载文件可使用以下命令。

```powershell
$zip = 'mare-nostrum-atlas-0.1.0.zip'
$expected = ((Get-Content -LiteralPath "$zip.sha256" -Raw) -split '\s+')[0]
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash -ne $expected) { throw '校验失败，请重新取得文件' }
```

## 维护者构建

在项目根目录运行。打包只使用 Python 标准库，不会下载上游数据、访问游戏安装目录、修改 Git 索引或上传文件。

```powershell
python scripts/release.py
python scripts/release.py --check
python scripts/check_release.py
```

也可依次使用 `npm run release`、`npm run verify:release`。输出在 `dist/`，同一版本再次执行会更新本机候选包和摘要。保留整个顶层目录可以一并交付前端、数据、对应源码、重建脚本、测试与[署名](../ATTRIBUTION.md)。

- [文件清单](../scripts/release-files.json) 逐项列出准入路径。新增文件需要审查后手动加入。普通打包可以纳入清单中尚未提交的文件，不会把工作目录中的其他文件带入包。
- `pinned` 保存基线文件的 SHA-256。历史面、底图、范围掩膜、字典和上游代码如有变化，先对照[许可记录](LICENSE_AUDIT.md)与来源复核，再单独更新对应摘要。静态层统计检查仍由 [validate_release.py](../scripts/validate_release.py) 负责。
- 打包时统一文本换行，Windows 入口保持 CRLF。条目排序、日期和权限固定。ZIP 使用存储模式，历史面与地形已有压缩。校验时会从当前源码独立生成字节流，核对整个归档和摘要文件。
- 正式检查用 `python scripts/release.py --tracked`。它要求 Git 跟踪的文件和清单完全匹配，且跟踪文件没有未提交的改动。任何额外跟踪的缓存也会导致检查失败。清单约束文件路径，人工复核仍需检查文件的实际内容。
- 禁止分发游戏文件、存档、`.local-ck3/`、`.audit/`、开发依赖、交接备份和私人工作记录。不要把整个工作目录或交接目录直接压缩上传。应用 GPL、Cliopatria CC BY 4.0 和 Natural Earth 来源分别记录在[许可审查](LICENSE_AUDIT.md)中。

## 首次公开前的 Git 快照

维护仓库可能保留已从当前版本删除的图层。只检查最新工作目录不足以审查分支历史。首次公开时可从已经验收的源码包另建一份独立的 Git 仓库，原仓库的分支、索引和远端保持不变。

```sh
python scripts/release.py --check
python scripts/snapshot.py
python scripts/snapshot.py --check
```

脚本先核对清单与 Git 可见路径，报告已从当前清单中移除的历史路径数。如果发现额外的跟踪文件、未忽略的工作文件或缺失项，请先核对 `git status` 和清单。脚本只把通过校验的 ZIP 解压到临时目录，建立单一根提交，再从生成的 `.bundle` 独立克隆，检查引用、提交数、文件内容和重建的 ZIP。整个过程不联系远端。

Git 快照位于 `dist/`，另附 `.bundle.sha256`。其提交采用标明自动快照的占位身份 `Mare Nostrum Atlas snapshot <snapshot@example.invalid>`，不包含开发者的 Git 邮箱或本机路径。每次重新生成的提交时间可能不同。比较两份发行内容时请核对重建 ZIP 的摘要。

在项目根目录执行以下命令，将审查副本克隆到同级的新目录。克隆的 `origin` 指向本地快照文件。建立公开仓库后，请在其已有历史上继续提交，保留协作者记录。

```sh
git clone -b main dist/mare-nostrum-atlas-0.1.0.bundle ../atlas-review
cd ../atlas-review
python scripts/release.py --tracked
python scripts/check_release.py
```

## 独立安装验证

验证推荐 Python 3.12、Node.js 24 或 26、npm 和 Chrome。首次安装测试依赖需要网络。验证程序先比对归档，在临时目录解压，创建虚拟环境，按锁定版本安装 Python 和 Node 依赖，检查索引并运行单元测试。随后它启动独立的回环地址服务，确认本机游戏数据接口返回 404，并依次测试传统地图、[切年与缺失缓存回退](PERFORMANCE.md)、阅读布局、历史检索、开局专题、事件对比、地点沿革与百科索引。结束时从解压目录重建并比对完整 ZIP。临时服务和环境随验证结束清理。

未附本机数据时，依赖真实游戏缓存的测试标记为跳过。需要验证本机逐日重建和三个开局的实际归属时，回到已有缓存的开发目录，按 [CK3 说明](CK3.md) 单独执行本机检查。不要把游戏数据写入持续集成环境。

[GitHub Actions 工作流](../.github/workflows/verify.yml) 对推送、拉取请求和手工触发执行严格清单检查与独立安装验证。工作流采用 [Windows 2025 运行环境中的 Chrome](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-Readme.md)，仅申请代码读取权限。发布、推送和创建版本标签均由维护者另行决定。
