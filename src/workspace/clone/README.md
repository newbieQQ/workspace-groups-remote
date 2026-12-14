# Git 克隆

返回 { path, remote }。本地交由 host-clone 校验绝对父目录、目标重名和镜像标记，Git 限时十分钟。远程由 SSH 适配器执行并注册镜像，不能将返回的镜像路径当作远程绝对路径。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { cloneWorkspaceRepository } from './src/workspace/clone/client.ts'
await cloneWorkspaceRepository(parent, url, remoteBase)
```

[完整函数签名和类型](../../../wiki/api/workspace-clone.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/clone.test.ts tests/clone-client.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
