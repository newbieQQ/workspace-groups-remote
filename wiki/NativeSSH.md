# 分组插件接入 DSH 原生 SSH

本方案基于 workspace-groups-remote 1.5.5（75e68aa）和本机 DSH Desktop 0.3.0-rc.2。尚未切换运行配置。升级后先复核宿主能力。

## 所有权与界面

DSH 管主机、信任、连接、目录浏览和会话执行位置。工作区插件管分类、项目成员、会话树和可选的默认执行位置。一个本地项目可有多个执行位置不同的会话。项目行显示默认值，会话行显示实际值。原生模式明确提示“工具在远端运行，文件树、终端和 diff 在本地”。

| 功能 | 处理 | 代码入口 |
|---|---|---|
| 分组、排序、图标、标签页、会话搜索和本地目录 | 保留现有工作区 ID、成员和会话。搜索中的 remoteSearch 与 SSH 连接无关 | `src/workspace/sidebar/GroupsBrowser.tsx`、`src/workspace/groups/` |
| 连接管理、认证、主机密钥、跳板机 | 交给 OpenSSH 和 DSH。原生模式从设置页移除连接表单，仅提示原生入口和可用状态 | `src/workspace/config/ConfigPage.tsx`、`src/ssh/settings/`、`src/ssh/adapter/settings-bridge.ts` |
| 选择主机与目录 | 优先使用原生新会话选项。需要项目默认值时复用目录选择外壳，使用主机返回的路径和面包屑 | `src/workspace/directories/FolderPicker.tsx`、`src/ssh/adapter/directories.ts` |
| 新建会话、移除成员 | 新会话创建成功后再应用默认值。移除原生关联只解除分组关系，不删主机、目录或会话 | `src/workspace/sidebar/GroupsBrowser.tsx` 的 `createSessionIn` 调用和 `removeFolderFrom` |
| 旧镜像、文件同步、写回、远程终端、远端 mkdir 和 Git clone | 隔离成旧版兼容功能。原生选项没有这些等价操作，原生模式隐藏相应按钮。保留本地 clone 与镜像拒绝检查 | `src/ssh/adapter/directories.ts`、`src/workspace/clone/host-clone.ts`、`src/index.ts` |
| 打包和终端覆盖 | 原生构建不加载旧 Host 和客户端，不覆盖 `better-sidebar`、`terminal-controller`。兼容构建单独发布，不能只隐藏设置页 | `bundle/index.js`、`src/client/index.ts`、`cordis.patch.yml`、`scripts/build-bundle.mjs`、`scripts/build-remote-ssh-client.mjs` |

## 接口和数据

宿主依据为 `@deepseek-ai/dsh-client-ui-exec-host` 的 `README.zh.md`、`src/client/controller.ts` 和 `src/types.ts`。安装包包含实验性 bundle，默认关闭。本机检查的 desktop 和 web profile 未见显式启用。按宿主文档在目标 profile 的 `dsh.profile.bundles` 中加入该 bundle，先在隔离 profile 验证依赖解析和插件可见性。无需由分组插件重复注册服务。

1. 先通过原生会话选项试用。自定义入口另做可选适配器，验证插件能访问 `ctx.remote.execHostOption`。宿主或命名空间缺失时保持本地分组可用，明确标记远程不可用。
2. `state(sessionId)` 获取主机和实际选择。区分无会话、服务不可用、主机列表为空和当前选择为本机。无会话时进入原生新会话流程。
3. `listDirectories(handle, undefined, signal)` 从远端家目录开始，沿返回路径选择。保存规范绝对路径，禁止本地路径拼接或猜测 `~`。
4. `setSelection(sessionId, handle, cwd)` 成功后重新读取状态。检查 `answer.ok` 和返回值。失败时禁止自动发送首条指令或回退本机执行。仅显式选择本机时调用 `clearSelection(sessionId)`。
5. 在 `src/workspace/folders/folders.ts` 和 `folders-persist.ts` 增加可选默认值 `executionTarget = { handle, cwd }`，按工作区或成员 ID 关联。保留旧 `profileId`、`recordId`、`remotePath` 供兼容读取。原生目标不伪造镜像，不保存密钥，不覆盖历史会话的选择。

## 迁移顺序与验收

1. 备份 profile、分组 YAML、成员数据、旧连接记录和镜像，确认未写回文件。旧标记只用于提示，绝不作为连接凭据。按主机、用户、端口、跳板和身份配置核对候选别名，拒绝歧义或失效记录。
2. 用独立测试项目验证一台主机。先核对主机指纹和远端首次启动守护进程的影响。对比原生选择、远端实际目录和本地终端位置。验证重启后选择保留，另一会话仍可独立选择本地。
3. 旧项目逐个关联，保留原 workspaceId。避免同一会话同时走旧工具拦截和原生执行。旧镜像在停用旧插件前处理完同步冲突，不能当作最新的远端文件。
4. 验证断线、别名移除、目录失效、切换会话时迟到响应、成员解绑、旧数据往返、无 SSH 的本地新建和克隆。检查安装后的实际 shell 配置，清理仅属于旧插件的残留覆盖，保留用户自定义配置。
5. 确认不再依赖写回和远程终端后再移除 `vendor/dsh-remote-ssh`、生成的 factory、旧补丁和构建测试，替换为原生构建检查。若验证失败，恢复原包、profile 和成员数据，核对两端修改后再恢复同步。
