# 展开状态

返回供宿主使用的 store handle。store-core 维护分组和工作区展开状态，retainKeys 清理失效键。store-hook 连接订阅，业务配置另走宿主存储。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { createGroupsViewStore } from './src/workspace/state/stores.ts'
createGroupsViewStore()
```

[完整函数签名和类型](../../../wiki/api/workspace-state.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/store.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
