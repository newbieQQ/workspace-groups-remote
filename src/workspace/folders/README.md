# 多目录与成员

返回去重后的目录列表，首项是主目录。rootOf 取默认根，folderOfCwd 判断会话归属。附加目录最多 32 个，成员最多 16 个。保存冲突用 FoldersConflictError.current 与 attempted 重新合并。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { effectiveFolders, entryFor } from './src/workspace/folders/folders.ts'
effectiveFolders(workspacePath, entryFor(document, workspaceId))
```

[完整函数签名和类型](../../../wiki/api/workspace-folders.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/folders.test.ts tests/folders-persist.test.ts tests/folders-dialog.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
