# 目录链接集合

返回 { path, links }，把多个实际文件夹以链接组织到一个入口。已存在的集合拒绝复用。撤销调用 removeFarm(result.path)，仅移除集合链接，不递归删除目标目录。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { buildFarm } from './src/workspace/farm/folders-farm.ts'
await buildFarm(name, folders)
```

[完整函数签名和类型](../../../wiki/api/workspace-farm.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/farm.test.ts
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
