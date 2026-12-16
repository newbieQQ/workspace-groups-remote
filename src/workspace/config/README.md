# 工作区配置页

ConfigPageProps 的 view 支持 category、workspace、settings。切页调用 onViewChange，改名、删除、置顶通过父级回调执行。SSH 面板由 settings-bridge 提供，避免重复注册设置页。

悬停在工作区行，点击文件夹图标即可管理目录。添加第二个文件夹后可看到「新增总目录工作区」。

## 创建文件夹组

在「添加工作区」中填写组名，选择分组。点「添加文件夹」，输入单个名称或 Git 地址，在单列浏览器中选择本地或 SSH 父目录。加入列表时仅记录计划。可移除计划或指定默认根目录。

点击「创建文件夹组」才依次创建或克隆，首项作为主工作区，另外最多 16 项各自注册为成员。SSH 只注册子目录。会话在默认根目录对应的工作区启动。失败时保留已完成的目录，在当前表单中重试会复用已确认完成的步骤。

目录关系保存在 `$DSH_HOME/workspace-groups.folders.json`。另行点击「新增总目录工作区」才在 `$DSH_HOME/workspace-groups/farms/` 下创建链接集合。Windows 使用目录联接，其他平台使用目录符号链接。远程成员链接指向本地镜像。

## 调用入口


以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { ConfigPage } from './src/workspace/config/ConfigPage.tsx'
<ConfigPage {...props} />
```

[完整函数签名和类型](../../../wiki/api/workspace-config.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/group-icons.test.ts tests/tree.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
