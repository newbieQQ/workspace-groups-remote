# 工作区配置页

ConfigPageProps 的 view 支持 category、workspace、settings。切页调用 onViewChange，改名、删除、置顶通过父级回调执行。SSH 面板由 settings-bridge 提供，避免重复注册设置页。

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
