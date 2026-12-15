# 宿主接口与数据

[模块目录](Home.md) · [宿主注册](../src/index.ts)

以下路径均以 `/workspace-groups` 开头。在 DSH 客户端内使用同源 fetch，查询参数 path 需要 encodeURIComponent。写入使用 JSON 请求体。

| 方法与路径 | 输入 | 成功返回 |
|---|---|---|
| GET /config | 无 | 规则配置和 manual |
| PUT /manual | 完整 ManualGroups，带原 revision | `{ ok: true, manual }` |
| GET /tabs | 无 | `{ tabs }`，未保存时为空数组 |
| PUT /tabs | `{ order, tabs }`，order 为有限数值，整体替换 | `{ ok: true }` |
| GET /folders | 无 | 目录文档及 remoteBase |
| PUT /folders | 完整目录文档，带原 revision | 更新后的文档 |
| GET /list-dir?path=… | 本地路径 | `{ ok, path, parent, entries, truncated }` |
| GET /remote-hint?path=… | 镜像路径 | `{ remoteHint }`，只表示标记是否存在 |
| POST /clone | `{ url, dir }`，dir 为本地绝对父目录 | `{ ok, path }` |
| POST /farm | `{ name, folders }` | `{ path, links }` |
| DELETE /farm?path=… | 创建时返回的集合路径 | `{ ok: true }` |

## 冲突与错误

- manual 和 folders 成功保存后 revision 加一。遇到 HTTP 409，manual 从响应的 manual 字段取当前版本，folders 直接取响应文档。把本次操作重新应用到当前版本，再提交。旧版 POST /folders 返回 410。
- clone 的 409 可能表示目标已存在或父目录属于远程镜像。优先使用 [克隆客户端](../src/workspace/clone/README.md) 进行分流。
- 先检查 response.ok。错误体可能是文本，不能假设总是 JSON。

## 读取当前配置

```ts
const response = await fetch('/workspace-groups/config', { cache: 'no-store' })
if (!response.ok) throw new Error(await response.text())
const { categories, manual } = await response.json()
console.log(categories, manual.revision ?? 0)
```

## 存储位置

数据根目录取 `DSH_HOME`，默认 `~/.dsh`。规则文件为 `workspace-groups.yaml`，可参照 [配置示例](../workspace-groups.example.yaml)。手工覆盖、标签和目录分别保存在 `workspace-groups.manual.json`、`workspace-groups.tabs.json`、`workspace-groups.folders.json`。链接集合位于 `workspace-groups/farms/`。SSH 配置通过 [设置 API](api/ssh-settings.md) 访问。
