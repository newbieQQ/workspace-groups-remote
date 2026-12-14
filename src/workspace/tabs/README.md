# 会话标签页

返回新的标签列表。normalizeTabs 整理顺序，togglePinTab 切换固定，shouldOpenTab 判定自动打开。tab-store 管动作，tab-seat 挂载，tab-persist 整体保存，失败时不阻断界面。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { appendTab } from './src/workspace/tabs/tabs.ts'
appendTab(tabs, sessionId, nextOrder)
```

[完整函数签名和类型](../../../wiki/api/workspace-tabs.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/tabs.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
