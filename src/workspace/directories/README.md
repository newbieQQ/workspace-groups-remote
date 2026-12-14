# 目录选择与创建

返回 path、parent、entries、truncated。根目录的 parent 为 null，宿主最多返回 500 条。创建用 createWorkspaceDirectory(parent, name, remoteBase, createLocal)，只接受单段名称，已识别的镜像禁止退回本地写入。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { listLocalDirectory } from './src/workspace/directories/folder-directory.ts'
await listLocalDirectory(absolutePath)
```

[完整函数签名和类型](../../../wiki/api/workspace-directories.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/host-dirs.test.ts tests/folder-picker.test.ts tests/folder-picker-ui.test.tsx
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
