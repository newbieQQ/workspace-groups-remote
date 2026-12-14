# SSH 设置

返回 FormIssue[]。校验通过后用 toSaveProfilePayload 转换。createSettingsSection({ api }) 返回设置组件，RemoteSshApi 契约列出连接测试、配置导入、同步、工作区保护和偏好设置。调整界面时同步 i18n 与 settings.css。

## 调用入口

以下片段以仓库根目录为基准，业务参数由调用方提供。跨目录导入时调整相对路径。

```tsx
import { validateConnectionForm } from './src/ssh/settings/model.ts'
validateConnectionForm(form)
```

[完整函数签名和类型](../../../wiki/api/ssh-settings.md) · [开发 Wiki](../../../wiki/Home.md)

## 验证

```sh
pnpm exec vitest run tests/rssh-settings-model.test.ts tests/rssh-settings-ui.test.tsx
```

相关用例覆盖所列功能或依赖。界面改动还需在宿主中检查交互。
