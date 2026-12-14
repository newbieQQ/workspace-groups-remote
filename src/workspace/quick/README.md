# 快捷面板与搜索

传入会话和工作区标题查询函数，返回匹配的 SessionSummary[]。runningSessions 取运行会话，filterWorkspaces 筛选工作区，QuickPanel 负责展示与切换。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { filterSessions } from './src/workspace/quick/quick.ts'
filterSessions(sessions, query, workspaceTitleOf, limit)
```

[完整函数签名和类型](../../../wiki/api/workspace-quick.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/tree.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
