# 工作区管理开发 Wiki

工作区管理是主功能。SSH 负责连接、远程文件操作和设置。二者按源码目录分开维护，仍由同一个 DSH 插件加载。

[SSH 上游对比](SSH-Upstream.md) · [原生 SSH 接入方案](NativeSSH.md) · [文件夹组升级与恢复](FolderGroupUpgrade.md) · [宿主接口与存储](Host.md) · [构建和扩展](Development.md) · [用户手册](../README_ZH.md)

## 按功能查找

左列提供功能说明、示例和测试命令。右列是该模块的声明全文，可直接搜索函数名、参数类型或组件属性。目录相对于 `src/`。

| 功能与调用 | 目录 | 代表入口及全部声明 |
|---|---|---|
| [分组与规则](../src/workspace/groups/README.md) | `workspace/groups` | [classify](api/workspace-groups.md) |
| [侧栏与会话树](../src/workspace/sidebar/README.md) | `workspace/sidebar` | [deriveGroups](api/workspace-sidebar.md) |
| [工作区配置页](../src/workspace/config/README.md) | `workspace/config` | [ConfigPage](api/workspace-config.md) |
| [图标库与选择器](../src/workspace/icons/README.md) | `workspace/icons` | [IconPicker](api/workspace-icons.md) |
| [多目录与成员](../src/workspace/folders/README.md) | `workspace/folders` | [effectiveFolders](api/workspace-folders.md) |
| [目录选择与创建](../src/workspace/directories/README.md) | `workspace/directories` | [listLocalDirectory](api/workspace-directories.md) |
| [Git 克隆](../src/workspace/clone/README.md) | `workspace/clone` | [cloneWorkspaceRepository](api/workspace-clone.md) |
| [目录链接集合](../src/workspace/farm/README.md) | `workspace/farm` | [buildFarm](api/workspace-farm.md) |
| [会话标签页](../src/workspace/tabs/README.md) | `workspace/tabs` | [appendTab](api/workspace-tabs.md) |
| [会话历史](../src/workspace/history/README.md) | `workspace/history` | [recentSessions](api/workspace-history.md) |
| [快捷面板与搜索](../src/workspace/quick/README.md) | `workspace/quick` | [filterSessions](api/workspace-quick.md) |
| [展开状态](../src/workspace/state/README.md) | `workspace/state` | [createGroupsViewStore](api/workspace-state.md) |
| [界面契约与语言](../src/workspace/ui/README.md) | `workspace/ui` | [zh](api/workspace-ui.md) |
| [SSH 接入与远程目录](../src/ssh/adapter/README.md) | `ssh/adapter` | [listRemoteDirectory](api/ssh-adapter.md) |
| [SSH 设置](../src/ssh/settings/README.md) | `ssh/settings` | [validateConnectionForm](api/ssh-settings.md) |
| [共享契约与路径](../src/shared/README.md) | `shared` | [isUnderBase](api/shared.md) |

## 最小示例

在开发仓库根目录使用支持 TypeScript 的运行环境执行。无需启动 DSH。

```ts
import { classify } from './src/workspace/groups/matcher.ts'
import { isUnderBase } from './src/shared/paths.ts'
const categories = [{ name: '前端', rules: [{ basenameContains: 'web' }] }]
console.log(classify(categories, '/projects/web-demo', '演示')?.name) // 前端
console.log(isUnderBase('/projects-old', '/projects')) // false
```

## 常见改动

- 增加分组规则时，从 groups 的 GroupRule 和配置解析开始，再更新 classify、示例 YAML 和 core 测试。侧栏复用匹配结果。
- 给工作区加目录时，用 directories 选择目录，再由 folders 更新文档。只想把目录映射到统一入口时用 farm。
- 增加远程操作时，在 ssh/adapter 封装远程调用，在 workspace 对应功能里判断本地或远程。共享层不导入业务模块。
- 增加连接字段时，检查 ssh/settings 下的 contract、model、界面和 i18n，再确认适配层传递的字段与上游一致。
