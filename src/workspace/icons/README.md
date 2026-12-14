# 图标库与选择器

IconPickerProps 驱动选择器。新增图标要同步 groups/types.ts 的合法 ID、标签、图形和 rows.tsx 渲染。线条与科学图标分别放在对应的 group-icons 文件。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { IconPicker } from './src/workspace/icons/IconPicker.tsx'
<IconPicker {...props} />
```

[完整函数签名和类型](../../../wiki/api/workspace-icons.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/group-icons.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
