# 分组与规则

返回第一条命中的分类，未命中得到 undefined。匹配顺序来自 YAML。手工改名、隐藏、排序和置顶保存在 manual 覆盖层，校验用 validateManualGroups。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { classify } from './src/workspace/groups/matcher.ts'
classify(categories, path, title)
```

[完整函数签名和类型](../../../wiki/api/workspace-groups.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/core.test.ts tests/manual.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
