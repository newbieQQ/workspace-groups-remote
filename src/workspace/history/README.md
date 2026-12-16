# 会话历史

输入 SessionNode[] 和毫秒时间。保留最近三天，不足五条时从旧记录补足。当前、运行中、子任务运行中、等待交互或时间异常的记录也保留。返回顺序沿用侧栏，过滤不会删除会话。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { recentSessions } from './src/workspace/history/history.ts'
recentSessions(rows, currentId, Date.now())
```

[完整函数签名和类型](../../../wiki/api/workspace-history.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/history.test.tsx
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
