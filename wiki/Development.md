# 构建和扩展

[模块目录](Home.md) · [接口与存储](Host.md)

## 从仓库根目录开始

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run verify
pnpm run docs:api
```

构建先准备远程客户端，再生成声明并组装宿主与客户端。verify 检查两套 TypeScript 配置、打包结果、SSH 补丁和 Vitest。只测单个模块时，使用该模块 README 的命令。docs:api 读取 Home 表格的目录列，基于构建声明更新 wiki/api。移动文件或删除导出后先完整构建，清理旧声明。

## 依赖方向

- [宿主入口](../src/index.ts) 注册 HTTP 路由。工作区的规则、持久化和本地文件操作在各模块中维护。
- [客户端入口](../src/client/index.ts) 按 prepareSsh、工作区 apply、mountSsh 的顺序装配。SSH 设置通过 settings-bridge 发布，配置页消费组件。
- workspace 的目录、克隆和配置等功能可以调用 ssh/adapter。SSH 不导入 workspace。两者共用 shared 的路径与数据校验。
- vendor/dsh-remote-ssh 保留上游编译产物。需要调整集成时检查 scripts 和 bundle，避免直接修改 lib、生成的 factory 或 wiki/api。

## 新增模块

1. 在 src/workspace 或 src/ssh 下创建功能目录，写明入口、输入输出、副作用和最小测试。
2. 在 tests 增加用例，补上 Home 表格，按现有格式写目录与 API 链接。
3. 执行上面的构建、验证和文档生成命令，检查 README 示例与类型声明。

## 宿主交互检查

使用加载当前构建的 DSH 实例，检查侧栏分组和展开、配置页的 SSH 设置、目录选择、标签恢复。远程操作需使用有权限的测试连接。仅在此仓库构建不会自动切换桌面端已安装的插件。
