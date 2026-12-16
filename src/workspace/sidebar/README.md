# 侧栏与会话树

返回 CategoryNode[]。未分组项另取 deriveTopLevel，默认工作区用 deriveDefaultWorkspace。groups-client 注册侧栏，GroupsBrowser 协调拖放与请求，rows 负责行，SessionFlower 标记当前会话。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { deriveGroups } from './src/workspace/sidebar/tree.ts'
deriveGroups(list, workspaces, archivedIds, config, view, manual, statuses, folders)
```

[完整函数签名和类型](../../../wiki/api/workspace-sidebar.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/tree.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。

## 自定义快捷键

DSH 桌面端按 `Ctrl+/`，或进入设置 → 通用设置 → 交互与快捷键 → 编辑快捷键。快速切换默认 `Alt+Shift+Q`，备用键默认留空。工作区搜索默认 `Alt+Shift+F`。修改或清除绑定后按钮提示随系统更新。`Ctrl+R` 保留给宿主刷新。
