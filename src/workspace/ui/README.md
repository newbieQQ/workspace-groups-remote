# 界面契约与语言

key 使用 WorkspaceGroupsKey。普通文案同步修改 zh 和 en，SSH 设置使用独立命名空间。contract.ts 描述插槽属性，styles.css 提供工作区样式。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { zh } from './src/workspace/ui/locales.ts'
zh[key]
```

[完整函数签名和类型](../../../wiki/api/workspace-ui.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/history.test.tsx tests/folder-picker-ui.test.tsx
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
