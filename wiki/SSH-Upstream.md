# SSH 上游对比 · 2.4.45 → 2.4.57

2026-12-16。对照本仓库 `75e68aa`（1.5.5）的 `vendor/dsh-remote-ssh/` 与 [上游固定提交](https://github.com/ZhangFengshun/dsh-remote-ssh/tree/78b908d6ccf1fdac183fc6770458489779587411)。参考[版本记录](https://github.com/ZhangFengshun/dsh-remote-ssh/blob/78b908d6ccf1fdac183fc6770458489779587411/CHANGELOG.md)和[原生接入方案](NativeSSH.md)。

## 结论

建议在旧镜像兼容模块中选择性移植。原生模式由 DSH 管理连接和会话执行位置。2.4.57 的 `lib/index.js` 仍定义 `listProfiles`、`createRemoteWorkspace`、`remoteExec`（5281、5516、5646 行）。前后端发布文件未检出 `execHostOption`、`toolExecHosts`、`ctx.execHosts` 或 `exec-host`。

## 首批移植结果

`vendor/dsh-remote-ssh` 保持 2.4.45。构建时 `scripts/patch-remote-ssh.mjs` 先按原始行号和上下文应用 `scripts/remote-ssh-backport.patch`，再应用本项目的安全补丁。重新生成 `lib/remote-ssh/index.js` 只需运行 `node scripts/patch-remote-ssh.mjs`。后续升级 vendor 时要重新核对补丁。

| 来源 | 已接入现有镜像工作区的行为 | 限制 |
|---|---|---|
| 2.4.47 | 文件树在 Windows 宿主上保留 POSIX 分隔符。预览、上传、保存映射工作区内的远端绝对路径时只拼一次根目录 | 共享映射函数保留原有的 `..` 越界检查，拒绝指向其他远端根的绝对路径 |
| 2.4.48 | 媒体预览和下载合并 stat 与内容读取。支持 ETag 和 304，按内容计算哈希 | 最多 48 项、单项 8 MiB、总计 64 MiB。插件写入触发失效，外部修改可能延迟 30 秒可见。未启用自动预热 |
| 2.4.49、2.4.57 | 非仓库根下发现子仓库，支持 `repoRoot`、远端初始化和提交详情。额外修正提交图与历史按选中仓库读取 | Bash 扫描最多四层，每层最多 200 个目录，跳过隐藏目录、符号链接和 node_modules。发现结果缓存 60 秒。界面需由兼容的 better-sidebar 展示 |

本项目另修复了写回指纹的 GNU stat 格式，改用 `%s %.9Y`，兼容旧秒级记录。未接入上游设置页、连接管理、终端认证、Windows 远端执行或数据根迁移。现有连接、镜像和 DSH 配置保持原状。

验证覆盖 60 项宿主补丁测试（含本机 Bash 目录扫描）、458 项 Vitest、两个 TypeScript 配置及整包检查。Windows 可通过 `SSH_TEST_BASH` 指定 Bash。SSH 传输使用测试桩，仍需在真实 Linux 环境验证 GNU stat 和传输，并在 DSH 中联调侧栏。

下一阶段按[原生接入方案](NativeSSH.md)接入官方主机选择、目录浏览和会话绑定。当前改动只增强旧镜像模式，原生会话暂不复用旧连接池。

## 各版本取舍

| 版本 | 上游改动 | 对本项目的建议 |
|---|---|---|
| 2.4.46 | 集成终端支持交互式密码，每个新终端都需要输入 | 仅旧终端按需保留，两个认证分支都要复查 |
| 2.4.47 | 修复远端绝对路径重复拼接 | 优先移植，区分已确认的远端路径和镜像相对路径 |
| 2.4.48 | 合并媒体读取请求、缓存和预热 | 可移植读取优化。预热默认开启，会主动连接已有项目主机，原生模式禁止启动旧服务，兼容试验设置 `DSH_REMOTE_SSH_WARM=0` |
| 2.4.49 | 发现父目录下的多个 Git 仓库 | 优先移植，与 2.4.57 一起验证 |
| 2.4.50 | 镜像和终端脚本跟随 DSH 数据根 | 优先统一目录解析，保留旧根只读识别和迁移提示 |
| 2.4.51 | 按原 ID 编辑连接，关闭旧连接并清缓存 | 借鉴失效逻辑。项目替换了上游设置组件，编辑入口不会自动出现在自有表单 |
| 2.4.52 | 初步支持 Windows 远端 | 按需另测。默认 cmd.exe、每条命令单独连接，Git 和 sync/push 有限制 |
| 2.4.53 | 修复 Windows 远端 @ 文件引用路径 | 同 2.4.52 评估 |
| 2.4.54 | 修复 Windows 远端保存与大文件上传，重做设置页 | 仅按需移植文件修复。跳过重复设置 UI |
| 2.4.55 | 放宽 DSH 0.3 peer 范围 | 合并包已声明 `^0.3.0-rc.1`，无需照搬 |
| 2.4.56 | 环境面板展示远端连接和路径 | `lib/client.js:2563–2568` 用 `id: project` 替换内置行。建议保留本地项目行，独立标明旧镜像，执行位置以官方状态为准 |
| 2.4.57 | 接管 better-sidebar 0.34 的 git.init 和 git.commit-info | 优先验证操作指向远端仓库，避免本地镜像误初始化或展示旧提交 |

## 隔离构建结果

在临时目录复制本仓库的三个脚本，分别放入两版原始 `lib/index.js` 和 `lib/client.js`。按顺序用 Node 运行 `scripts/patch-remote-ssh.mjs`、`scripts/build-remote-ssh-client.mjs`、`scripts/test-remote-ssh-patch.mjs`。未装入 DSH，未连接远端。

| 项目 | 2.4.45 | 2.4.57 |
|---|---|---|
| 宿主补丁 | 成功 | 首次失败于 3c，未生成宿主产物 |
| 客户端工厂 | 成功 | 成功，仅验证生成 |
| 本地补丁测试 | 44 通过，0 失败 | 缺少产物，未能执行断言 |

忽略 CRLF 的源码树差异为 44 个文件，新增 6649 行，删除 465 行，含测试与文档。另用诊断副本跳过未匹配项继续计数，两个前置匹配通过，20 项 TRANSFORMS 中 17 项文本匹配，3 项失配。匹配不保证行为正确。

| 补丁 | 2.4.57 宿主位置 | 处理要点 |
|---|---|---|
| 3c | `lib/index.js:6270–6281` | 终端分成密钥、密码两条路径，两处都应保留 SSH 参数分隔符 |
| 4 | `lib/index.js:6386–6414` | 缩进变化使文本失配。新增绝对路径提前返回，不能仅修缩进。测试镜像路径边界、同前缀目录、点段及合法远端绝对路径 |
| 8a | `lib/index.js:2597–2619` | Windows 单独解析状态帧。POSIX 需要同时调整命令、解析器和旧时间戳兼容逻辑 |

## 额外风险

- 基线 `75e68aa` 的 `scripts/patch-remote-ssh.mjs` 的 8a 要求 `%s %Y %N`，8b 期待第三列数字。按 [GNU stat 手册](https://www.gnu.org/software/coreutils/manual/html_node/stat-invocation.html)，`%N` 输出带引号的文件名。`scripts/test-remote-ssh-patch.mjs:331–350` 使用模拟值，无法覆盖真实格式。首批移植已修复，仍需用真实 GNU stat 验证 `%.9Y` 和解析器，覆盖同秒同大小修改、旧记录和采集失败。当前未实测 Linux 写回。
- `src/workspace/folders/host-folders.ts:67`、`scripts/patch-remote-ssh.mjs:223`、`scripts/patch-remote-ssh.mjs:324` 和 `cordis.patch.yml` 仍依赖默认目录。上游 `lib/index.js:1845–1857` 优先读取宿主数据根。需要同步处理镜像识别、终端脚本和信任边界，不能只升级 vendor。
- 整体更新时检查 `scripts/vendor-manifest.json`、署名和版本声明。先修补丁再更新清单，运行完整构建、补丁测试和宿主回归。本次未修改依赖或发布新版本。
