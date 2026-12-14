# SSH 接入与远程目录

先用 listRemoteProfiles 区分不可用和空列表。remoteFolderWorkspace 按注册表识别镜像。createRemoteFolder 注册镜像，deleteRemoteWorkspaceRecord 删除记录。client.ts 安装客户端，settings-bridge 将设置组件发布给工作区。生成的 factory 由构建脚本覆盖。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { listRemoteDirectory } from './src/ssh/adapter/directories.ts'
await listRemoteDirectory(profileId, '~')
```

[完整函数签名和类型](../../../wiki/api/ssh-adapter.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/remote-paths.test.ts tests/clone-client.test.ts tests/folder-picker.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
