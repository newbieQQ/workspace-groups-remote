# 共享契约与路径

自身和后代路径返回 true，目录名相似的兄弟路径返回 false。Windows 路径按大小写折叠，POSIX 保留大小写。只做字符串比较，实际写入仍需宿主检查。json.ts 收窄未知对象，context-types 定义宿主上下文。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { isUnderBase } from './src/shared/paths.ts'
isUnderBase(path, base)
```

[完整函数签名和类型](../../wiki/api/shared.md) · [开发 Wiki](../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/folders.test.ts tests/manual.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
