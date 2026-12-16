/**
 * Locale dictionaries for the workspace-groups browser. The namespace is
 * `workspaceGroups` (independent from ui-workspace's `workspace` namespace).
 */
import type { LocaleDictOf } from '@deepseek-ai/dsh-client-ui-slots'

/** Dictionary keys of the workspaceGroups namespace (single source of truth). */

export type WorkspaceGroupsKey =
  | 'section.workspaces'
  | 'history.more'
  | 'history.less'
  | 'section.sessions'
  | 'search'
  | 'search.placeholder'
  | 'search.clear'
  | 'search.noMatches'
  | 'search.unavailable'
  | 'search.pending'
  | 'search.hasMore'
  | 'search.results.aria'
  | 'workspace.add'
  | 'workspace.addBusy'
  | 'workspace.addError'
  | 'workspace.addErrorTitle'
  | 'workspace.rename'
  | 'workspace.delete'
  | 'workspace.deleteTitle'
  | 'workspace.deleteConfirm'
  | 'workspace.deleteCancel'
  | 'workspace.renaming'
  | 'workspace.deleting'
  | 'workspace.renameTitle'
  | 'workspace.renamePlaceholder'
  | 'workspace.renameConfirm'
  | 'workspace.renameCancel'
  | 'workspace.moveOutOfGroup'
  | 'workspace.openInFolder'
  | 'workspace.openInFolderError'
  | 'folder.title'
  | 'folder.manage'
  | 'folder.listAria'
  | 'folder.sectionList'
  | 'folder.sectionAdd'
  | 'folder.emptyHint'
  | 'folder.mergeTitle'
  | 'folder.mergeAction'
  | 'folder.mergeHint'
  | 'folder.mergeDone'
  | 'folder.mergeConfirm'
  | 'folder.mergeRegistrationFailed'
  | 'folder.removeMemberPrompt'
  | 'folder.removeMissingPrompt'
  | 'folder.mergeFailed'
  | 'folder.base'
  | 'folder.setRoot'
  | 'folder.rootBadge'
  | 'folder.remove'
  | 'folder.add'
  | 'folder.done'
  | 'folder.duplicate'
  | 'folder.conflict'
  | 'folder.removeError'
  | 'folder.removeRemotePrompt'
  | 'folder.removeRemoteDelete'
  | 'folder.removeRemoteOnly'
  | 'folder.addError'
  | 'folder.sessionError'
  | 'folder.saveError'
  | 'folder.notReady'
  | 'folder.remoteSessionUnsupported'
  | 'folder.remoteHint'
  | 'folder.remoteNeedsSubpath'
  | 'folder.subpathLabel'
  | 'folder.subpathPlaceholder'
  | 'folder.addSubpath'
  | 'folder.subpathInvalid'
  | 'folder.cloudSection'
  | 'folder.profileLabel'
  | 'folder.remotePathLabel'
  | 'folder.remotePathPlaceholder'
  | 'folder.remotePathOrName'
  | 'folder.createAndAdd'
  | 'folder.addKind'
  | 'folder.addKindSubfolder'
  | 'folder.addKindWorkspace'
  | 'folder.cloudNoteSubfolder'
  | 'folder.cloudNoteBoth'
  | 'folder.addRemote'
  | 'folder.noProfiles'
  | 'folder.profilesError'
  | 'folder.cloudTag'
  | 'folder.localTag'
  | 'folder.memberMissing'
  | 'folder.memberNested'
  | 'folder.alreadyRoot'
  | 'folder.addAria'
  | 'folder.tabLocal'
  | 'folder.tabCloud'
  | 'folder.pickLocal'
  | 'folder.localNote'
  | 'folder.localIntoRemote'
  | 'folder.cloudNote'
  | 'folder.browse'
  | 'folder.browseTitle'
  | 'folder.browseListAria'
  | 'folder.browseNote'
  | 'folder.browseFailed'
  | 'folder.chooseHere'
  | 'folder.up'
  | 'folder.home'
  | 'folder.refresh'
  | 'folder.loading'
  | 'folder.loadingState'
  | 'folder.loadError'
  | 'folder.refreshError'
  | 'folder.retry'
  | 'folder.retryDraft'
  | 'folder.discardDraft'
  | 'folder.conflictDetail'
  | 'folder.emptyDir'
  | 'group.create'
  | 'group.createTitle'
  | 'group.createPlaceholder'
  | 'group.createConfirm'
  | 'group.createCancel'
  | 'group.rename'
  | 'group.renameTitle'
  | 'group.renameConfirm'
  | 'group.delete'
  | 'group.deleteTitle'
  | 'group.deleteConfirm'
  | 'group.deleteCancel'
  | 'group.nameDuplicate'
  | 'group.nameReserved'
  | 'group.pin'
  | 'group.unpin'
  | 'group.pinned'
  | 'group.appearance'
  | 'group.appearanceTitle'
  | 'group.appearanceDone'
  | 'group.color'
  | 'group.colorDefault'
  | 'group.icon'
  | 'group.iconDefault'
  | 'group.iconCustom'
  | 'group.iconInvalid'
  | 'group.icon.section.common'
  | 'group.icon.section.lab'
  | 'group.icon.section.materials'
  | 'group.icon.section.characterization'
  | 'group.icon.section.devices'
  | 'group.icon.section.emoji'
  | 'color.red'
  | 'color.orange'
  | 'color.amber'
  | 'color.green'
  | 'color.teal'
  | 'color.blue'
  | 'color.indigo'
  | 'color.purple'
  | 'color.pink'
  | 'color.gray'
  | 'color.custom'
  | 'section.topLevel'
  | 'section.defaultWorkspace'
  | 'manual.saveError'
  | 'manual.conflict'
  | 'session.new'
  | 'session.rename'
  | 'session.archive'
  | 'session.fork'
  | 'session.renameTitle'
  | 'session.renamePlaceholder'
  | 'session.renameConfirm'
  | 'session.renameCancel'
  | 'session.renaming'
  | 'uncategorized'
  | 'empty.none'
  | 'empty.noWorkspaces'
  | 'close'
  | 'cancel'
  | 'confirm'
  | 'retry'
  | 'configUnavailable'
  | 'collapse'
  | 'expandMore'
  | 'newSession'
  | 'quick.alternate'
  | 'search.prompt'
  | 'search.keys'
  | 'search.recent'
  | 'search.workspace'
  | 'quick.combined'
  | 'quick.all'
  | 'quick.keys'
  | 'quick.title'
  | 'quick.tab.workspaces'
  | 'quick.tab.sessions'
  | 'quick.search.placeholder'
  | 'quick.search.sessions'
  | 'quick.empty.workspaces'
  | 'quick.action.newSession'
  | 'quick.action.running'
  | 'quick.action.noneRunning'
  | 'quick.empty.sessions'
  | 'quick.select.hint'
  | 'quick.hint'
  | 'tabs.aria'
  | 'tabs.close'
  | 'tabs.archive'
  | 'tabs.pin'
  | 'tabs.unpin'
  | 'tabs.pinned'
  | 'tabs.rename'
  | 'tabs.renameSession'
  | 'tabs.renamePlaceholder'
  | 'tabs.closeOthers'
  | 'tabs.closeRight'
  | 'tabs.dragHint'
  | 'config.open'
  | 'config.title'
  | 'config.tab.category'
  | 'config.tab.workspace'
  | 'config.tab.settings'
  | 'config.cat.name'
  | 'config.cat.nameHint'
  | 'config.cat.namePlaceholder'
  | 'config.cat.color'
  | 'config.cat.colorHint'
  | 'config.cat.icon'
  | 'config.cat.iconHint'
  | 'config.cat.iconChoose'
  | 'config.cat.iconDefault'
  | 'config.cat.preview'
  | 'config.cat.previewEmpty'
  | 'config.cat.create'
  | 'config.cat.creating'
  | 'config.cat.existing'
  | 'config.cat.empty'
  | 'config.cat.count'
  | 'config.cat.appearance'
  | 'config.cat.rename'
  | 'config.cat.delete'
  | 'config.cat.pin'
  | 'config.cat.unpin'
  | 'config.ws.name'
  | 'config.ws.nameHint'
  | 'config.ws.namePlaceholder'
  | 'config.ws.nameDuplicate'
  | 'config.ws.git'
  | 'config.ws.gitLabelHint'
  | 'config.ws.gitPlaceholder'
  | 'config.ws.gitHint'
  | 'config.ws.gitInvalid'
  | 'config.ws.category'
  | 'config.ws.categoryHint'
  | 'config.ws.categoryNone'
  | 'config.ws.folder'
  | 'config.ws.folderHint'
  | 'config.ws.folderEmpty'
  | 'config.ws.folderLocal'
  | 'config.ws.folderCloud'
  | 'config.ws.folderPathPlaceholder'
  | 'config.ws.folderGo'
  | 'config.ws.folderUp'
  | 'config.ws.folderQuick'
  | 'config.ws.folderHome'
  | 'config.ws.folderChildren'
  | 'config.ws.folderNoChildren'
  | 'config.ws.folderLoading'
  | 'config.ws.folderUse'
  | 'config.ws.folderPicked'
  | 'config.ws.folderClear'
  | 'config.ws.folderRegistered'
  | 'config.ws.folderTruncated'
  | 'config.ws.folderConnection'
  | 'config.ws.folderNoProfiles'
  | 'config.ws.folderNoSshPlugin'
  | 'config.ws.folderRegistering'
  | 'config.ws.folderRemoteHint'
  | 'config.ws.pathDuplicate'
  | 'config.ws.groupName'
  | 'config.ws.sources'
  | 'config.ws.child'
  | 'config.ws.parent'
  | 'config.ws.join'
  | 'config.ws.queue'
  | 'config.ws.new'
  | 'config.ws.gitPlan'
  | 'config.ws.make'
  | 'config.ws.help'
  | 'config.ws.bad'
  | 'config.ws.partial'
  | 'config.ws.limit'
  | 'config.ws.done'
  | 'config.ws.create'
  | 'config.ws.creating'
  | 'config.ws.folderParent'
  | 'config.ws.cloneTarget'
  | 'config.ws.cloning'
  | 'config.ws.footHint'
  | 'config.settings.unavailable'
  | 'iconPicker.title'
  | 'iconPicker.search'
  | 'iconPicker.searchPlaceholder'
  | 'iconPicker.noMatch'
  | 'iconPicker.preview'
  | 'iconPicker.section.host'
  | 'iconPicker.section.hostExtra'
  | 'iconPicker.section.line'
  | 'iconPicker.section.emoji'

export type WorkspaceGroupsDict = LocaleDictOf<'workspaceGroups'>

/** Simplified Chinese dictionary. */
export const zh: WorkspaceGroupsDict = {
  'section.workspaces': '工作区',
  'history.more': '展开其余 {n} 个会话',
  'history.less': '收起',
  'section.sessions': '会话',
  'search': '搜索',
  'search.placeholder': '搜索会话…',
  'search.clear': '清除',
  'search.noMatches': '没有匹配的会话',
  'search.unavailable': '搜索不可用',
  'search.pending': '搜索中…',
  'search.hasMore': '结果过多，请细化关键词',
  'search.results.aria': '搜索结果',
  'workspace.add': '添加工作区',
  'workspace.addBusy': '正在添加…',
  'workspace.addError': '添加失败',
  'workspace.addErrorTitle': '无法添加工作区',
  'workspace.rename': '重命名',
  'workspace.delete': '删除',
  'workspace.deleteTitle': '删除工作区',
  'workspace.deleteConfirm': '仅删除注册信息，目录与会话日志保留。确定删除？',
  'workspace.deleteCancel': '取消删除',
  'workspace.renaming': '重命名中…',
  'workspace.deleting': '删除中…',
  'workspace.renameTitle': '重命名工作区',
  'workspace.renamePlaceholder': '工作区名称',
  'workspace.renameConfirm': '重命名',
  'workspace.renameCancel': '取消',
  'workspace.moveOutOfGroup': '移出分组',
  'workspace.openInFolder': '在文件夹中打开',
  'workspace.openInFolderError': '打开文件夹失败',
  'folder.title': '多文件夹管理',
  'folder.manage': '管理文件夹…',
  'folder.listAria': '工作区文件夹',
  'folder.sectionList': '项目文件夹',
  'folder.sectionAdd': '添加文件夹',
  'folder.emptyHint': '还没有额外文件夹。下面挂一个目录，它的会话会独立运行，模型也能直接读到里面的文件。',
  'folder.mergeTitle': '新增总目录工作区',
  'folder.mergeAction': '新增总目录入口',
  'folder.mergeHint': '为上方文件夹创建链接总目录，并新增一个独立工作区入口。原文件夹、旧工作区和原会话均保留；不会迁移会话或删除旧入口。',
  'folder.mergeConfirm': '确认将上方列出的文件夹链接到总目录，并注册为独立工作区？旧工作区及会话仍在原处，新入口不包含旧会话。',
  'folder.mergeDone': '总目录工作区已就绪；旧工作区和会话保留在原处：',
  'folder.mergeRegistrationFailed': '总目录已创建，但工作区注册失败。保持名称和文件夹不变重试将复用该目录，不会迁移或删除旧工作区：',
  'folder.removeMemberPrompt': '解除关联后，此文件夹的工作区和会话会保留，并可重新作为独立入口显示（即使没有会话）。不会删除目录或迁移会话。',
  'folder.removeMissingPrompt': '仅移除此处的失效关联，不会重建工作区，也不会删除目录或会话。',
  'folder.mergeFailed': '生成总文件夹失败',
  'folder.base': '基础文件夹',
  'folder.setRoot': '设为根目录',
  'folder.rootBadge': '根目录',
  'folder.remove': '从工作区移除',
  'folder.add': '添加文件夹',
  'folder.done': '完成',
  'folder.duplicate': '该文件夹已在此工作区中',
  'folder.conflict': '文件夹已被另一个窗口修改，已同步为最新状态，本次修改未保存，请重试',
  'folder.removeError': '远程工作区删除失败',
  'folder.removeRemotePrompt': '“连工作区一起删”会删除远程记录，并尝试清理未被其他记录共用的工作区注册和本地镜像。会话可能从侧栏隐藏，聊天文件保留；不删除服务器上的原目录。',
  'folder.removeRemoteDelete': '连工作区一起删',
  'folder.removeRemoteOnly': '解除关联，保留工作区',
  'folder.addError': '添加文件夹失败',
  'folder.sessionError': '新建会话失败',
  'folder.saveError': '文件夹保存失败',
  'folder.notReady': '目录安全信息尚未加载，请重启 DSH 并刷新页面后重试',
  'folder.remoteSessionUnsupported': '当前 SSH 插件不完整支持子目录会话，请从远程工作区根目录打开会话。不会退回本地终端。',
  'folder.remoteHint': '输入一个文件夹名：本地使用 DSH 目录接口；远程使用 SSH 创建目录接口（远端同名目录已存在时复用）。SSH 不可用时不会在镜像里创建本地目录。',
  'folder.remoteNeedsSubpath': '远程工作区请用子目录方式添加文件夹',
  'folder.subpathLabel': '文件夹名称',
  'folder.subpathPlaceholder': '例如 data',
  'folder.addSubpath': '创建文件夹',
  'folder.subpathInvalid': '路径无效：请填工作区内的相对路径，不能用绝对路径或 ..',
  'folder.cloudSection': '云端文件夹',
  'folder.profileLabel': 'SSH 连接',
  'folder.remotePathLabel': '远端目录',
  'folder.remotePathPlaceholder': '例如 ~/projects/app',
  'folder.remotePathOrName': '例如 ~/projects/app，或新目录名',
  'folder.createAndAdd': '新建并添加',
  'folder.addKind': '云端添加方式',
  'folder.addKindSubfolder': '本项目子目录',
  'folder.addKindWorkspace': '独立云端工作区',
  'folder.cloudNoteSubfolder': '会在项目云端根目录下新建该目录并挂进来；不会注册第二个镜像工作区',
  'folder.cloudNoteBoth': '填绝对路径：新建一个云端工作区（带本地镜像）；只填名字：在项目云端根目录下新建该目录并挂进来',
  'folder.addRemote': '添加云端文件夹',
  'folder.noProfiles': '没有可用的 SSH 连接：请先在 remote-ssh 插件中配置连接',
  'folder.profilesError': '读取 SSH 连接失败',
  'folder.cloudTag': '云端',
  'folder.localTag': '本地',
  'folder.memberMissing': '该文件夹对应的独立工作区已不存在，请移除后重新添加',
  'folder.memberNested': '该目录本身已是一个含文件夹的项目，不能作为文件夹加入',
  'folder.alreadyRoot': '这就是项目的根目录，不能再作为一个文件夹加入',
  'folder.addAria': '添加文件夹的方式',
  'folder.tabLocal': '本地目录',
  'folder.tabCloud': '云端目录',
  'folder.pickLocal': '选择本地目录…',
  'folder.localNote': '在本机选一个目录，作为这个项目的文件夹',
  'folder.localIntoRemote': '这个项目在云端；本地目录会作为本地文件夹挂到这个项目里',
  'folder.cloudNote': '会为该远端目录建立本地镜像，并注册成一个工作区供会话使用',
  'folder.browse': '浏览…',
  'folder.browseTitle': '选择云端文件夹',
  'folder.browseListAria': '远端目录列表',
  'folder.browseNote': '只列出目录：点目录进入，用底部按钮选择当前目录。',
  'folder.browseFailed': '读取远端目录失败',
  'folder.chooseHere': '选择此目录',
  'folder.up': '上一级',
  'folder.home': '主目录',
  'folder.refresh': '刷新',
  'folder.loading': '正在读取远端目录…',
  'folder.loadingState': '正在读取文件夹配置…',
  'folder.loadError': '文件夹配置读取失败（未显示为空分组）',
  'folder.refreshError': '文件夹配置刷新失败，继续显示上次确认的配置',
  'folder.retry': '重试',
  'folder.retryDraft': '重新应用我的修改',
  'folder.discardDraft': '保留服务端版本',
  'folder.conflictDetail': '文件夹已被另一个窗口修改：下面是服务端当前版本；你未保存的修改仍保留在此处，可重新应用。',
  'folder.emptyDir': '这个目录下没有子目录',
  'group.create': '新建分组',
  'group.createTitle': '新建分组',
  'group.createPlaceholder': '分组名称',
  'group.createConfirm': '创建',
  'group.createCancel': '取消',
  'group.rename': '重命名分组',
  'group.renameTitle': '重命名分组',
  'group.renameConfirm': '重命名',
  'group.delete': '删除分组',
  'group.deleteTitle': '删除分组',
  'group.deleteConfirm': '删除后，该分组内的所有项目将移到顶层（不归组）。确定删除？',
  'group.deleteCancel': '取消删除',
  'group.nameDuplicate': '已存在同名分组',
  'group.nameReserved': '该名称不可用',
  'group.pin': '置顶分组',
  'group.unpin': '取消置顶',
  'group.pinned': '已置顶',
  'group.appearance': '颜色与图标…',
  'group.appearanceTitle': '分组外观',
  'group.appearanceDone': '完成',
  'group.color': '颜色',
  'group.colorDefault': '默认',
  'group.icon': '图标',
  'group.iconDefault': '默认图标',
  'group.iconCustom': '自定义字符',
  'group.iconInvalid': '图标需为预设图标或 1–4 个字符',
  'group.icon.section.common': '常用图标',
  'group.icon.section.lab': '实验操作',
  'group.icon.section.materials': '材料结构',
  'group.icon.section.characterization': '表征测试',
  'group.icon.section.devices': '功能器件',
  'group.icon.section.emoji': '常用表情',
  'color.red': '红色',
  'color.orange': '橙色',
  'color.amber': '琥珀',
  'color.green': '绿色',
  'color.teal': '青色',
  'color.blue': '蓝色',
  'color.indigo': '靛蓝',
  'color.purple': '紫色',
  'color.pink': '粉色',
  'color.gray': '灰色',
  'color.custom': '自定义颜色',
  'section.topLevel': '顶层项目',
  'section.defaultWorkspace': '默认工作区',
  'manual.saveError': '分组变更保存失败',
  'manual.conflict': '分组已被另一个窗口修改，已同步为最新状态，本次修改未保存，请重试',
  'session.new': '新建会话',
  'session.rename': '重命名会话',
  'session.archive': '归档',
  'session.fork': '派生',
  'session.renameTitle': '重命名会话',
  'session.renamePlaceholder': '会话名称',
  'session.renameConfirm': '重命名',
  'session.renameCancel': '取消',
  'session.renaming': '重命名中…',
  'uncategorized': '未分类',
  'empty.none': '暂无内容',
  'empty.noWorkspaces': '还没有工作区',
  'close': '关闭',
  'cancel': '取消',
  'confirm': '确定',
  'retry': '重试',
  'configUnavailable': '分组配置不可用',
  'collapse': '折叠',
  'expandMore': '展开全部',
  'newSession': '新建会话',
  'quick.alternate': '快速切换（备用）',
  'search.prompt': '搜索工作区、会话标题或消息正文…',
  'search.keys': '↑ ↓ 选择 · Enter 打开 · Esc 关闭',
  'search.recent': '最近会话',
  'search.workspace': '工作区搜索',
  'quick.combined': '搜索与快速切换',
  'quick.all': '全部',
  'quick.keys': '↑ ↓ 选择 · Enter 切换 · Shift + Enter 新建会话',
  'quick.title': '快速切换',
  'quick.tab.workspaces': '工作区',
  'quick.tab.sessions': '全部会话',
  'quick.search.placeholder': '搜索工作区…',
  'quick.search.sessions': '搜索会话…',
  'quick.empty.workspaces': '没有匹配的工作区',
  'quick.action.newSession': '新建会话',
  'quick.action.running': '切到运行中的会话',
  'quick.action.noneRunning': '没有正在运行的会话',
  'quick.empty.sessions': '还没有会话',
  'quick.select.hint': '在上方选择一个工作区',
  'quick.hint': 'Enter 打开/新建 · Esc 关闭',
  'tabs.aria': '已打开的会话',
  'tabs.close': '关闭标签',
  'tabs.archive': '归档',
  'tabs.pin': '固定标签',
  'tabs.unpin': '取消固定',
  'tabs.pinned': '已固定（关闭其他时保留）',
  'tabs.rename': '重命名标签',
  'tabs.renameSession': '重命名会话…',
  'tabs.renamePlaceholder': '标签名，留空恢复会话标题',
  'tabs.closeOthers': '关闭其他标签',
  'tabs.closeRight': '关闭右侧标签',
  'tabs.dragHint': '拖动可排序',
  'config.open': '工作区配置',
  'config.title': '工作区配置',
  'config.tab.category': '分组管理',
  'config.tab.workspace': '添加工作区',
  'config.tab.settings': '设置',
  'config.cat.name': '分类名称',
  'config.cat.nameHint': '不能和已有分类重名',
  'config.cat.namePlaceholder': '例如：临时项目',
  'config.cat.color': '颜色',
  'config.cat.colorHint': '可选，创建后可在外观里改',
  'config.cat.icon': '图标',
  'config.cat.iconHint': '默认文件夹；点「更换图标」按钮在弹出页里选',
  'config.cat.iconChoose': '更换图标',
  'config.cat.iconDefault': '默认图标',
  'config.cat.preview': '预览',
  'config.cat.previewEmpty': '新分类',
  'config.cat.create': '创建分类',
  'config.cat.creating': '创建中…',
  'config.cat.existing': '本机已有分类',
  'config.cat.empty': '还没有分类',
  'config.cat.count': '{n} 个工作区',
  'config.cat.appearance': '外观',
  'config.cat.rename': '重命名',
  'config.cat.delete': '删除',
  'config.cat.pin': '置顶',
  'config.cat.unpin': '取消置顶',
  'config.ws.name': '工作区名称',
  'config.ws.nameHint': '不能和已有工作区重名',
  'config.ws.namePlaceholder': '例如：models-v2',
  'config.ws.nameDuplicate': '已存在同名工作区',
  'config.ws.git': '或从 Git 仓库克隆',
  'config.ws.gitLabelHint': '填仓库地址，名称自动取仓库名',
  'config.ws.gitPlaceholder': 'https://github.com/owner/repo.git',
  'config.ws.gitHint': '支持 https://、ssh://、git@host:owner/repo.git。在名称框里粘 Git 地址会被识别出来，不会直接当成工作区名字；创建时把仓库克隆到所选文件夹下的同名子目录。',
  'config.ws.gitInvalid': '不是有效的 Git 地址：需要 https://、ssh:// 或 git@host:owner/repo.git',
  'config.ws.category': '归入分类',
  'config.ws.categoryHint': '输入或选择分类（可选）',
  'config.ws.categoryNone': '不归类',
  'config.ws.folder': '工作区文件夹',
  'config.ws.folderHint': '必选',
  'config.ws.folderEmpty': '尚未选择文件夹',
  'config.ws.folderLocal': '本地',
  'config.ws.folderCloud': '云端',
  'config.ws.folderPathPlaceholder': '输入或粘贴文件夹路径，回车前往',
  'config.ws.folderGo': '前往',
  'config.ws.folderUp': '上一级',
  'config.ws.folderQuick': '常用',
  'config.ws.folderHome': '主目录',
  'config.ws.folderChildren': '子文件夹',
  'config.ws.folderNoChildren': '这个文件夹下没有子文件夹',
  'config.ws.folderLoading': '读取中…',
  'config.ws.folderUse': '选择此文件夹',
  'config.ws.folderPicked': '已选：{path}',
  'config.ws.folderClear': '清除',
  'config.ws.folderRegistered': '已是工作区',
  'config.ws.folderTruncated': '只显示前 {n} 个文件夹',
  'config.ws.folderConnection': '连接',
  'config.ws.folderNoProfiles': '没有可用的 SSH 连接，请先在远程 SSH 设置里添加',
  'config.ws.folderNoSshPlugin': '远程 SSH 插件不可用，无法选择云端文件夹',
  'config.ws.folderRegistering': '登记中…',
  'config.ws.folderRemoteHint': '选择云端文件夹会立即把它登记为远程工作区',
  'config.ws.pathDuplicate': '该文件夹已经是工作区',
  'config.ws.groupName': '文件夹组名称',
  'config.ws.sources': '源文件夹',
  'config.ws.child': '文件夹名称或 Git 仓库地址',
  'config.ws.parent': '父目录',
  'config.ws.join': '加入列表',
  'config.ws.queue': '加入待克隆列表',
  'config.ws.new': '待新建',
  'config.ws.gitPlan': '待克隆',
  'config.ws.make': '创建文件夹组',
  'config.ws.help': '首个文件夹作为主目录。创建时才会新建目录或克隆仓库。',
  'config.ws.bad': '请输入单个有效的文件夹名称',
  'config.ws.partial': '已完成的目录会保留。重试时会跳过已完成的步骤。',
  'config.ws.limit': '最多可添加 17 个文件夹',
  'config.ws.done': '已创建',
  'config.ws.create': '创建工作区',
  'config.ws.creating': '创建中…',
  'config.ws.folderParent': '克隆到哪个文件夹（父目录）',
  'config.ws.cloneTarget': '将克隆到 {path}',
  'config.ws.cloning': '克隆中…',
  'config.ws.footHint': '填好名称并选好文件夹才能创建。',
  'config.settings.unavailable': '配置页暂不可用',
  'iconPicker.title': '选择图标',
  'iconPicker.search': '搜索图标',
  'iconPicker.searchPlaceholder': '搜索图标…',
  'iconPicker.noMatch': '没有匹配的图标',
  'iconPicker.preview': '已选',
  'iconPicker.section.host': '本机已有 · 宿主图标',
  'iconPicker.section.hostExtra': '扩充 · 宿主图标库',
  'iconPicker.section.line': '扩充 · 新画线性图标',
  'iconPicker.section.emoji': '本机已有 · Emoji',
}

/** English dictionary. */
export const en: WorkspaceGroupsDict = {
  'section.workspaces': 'Workspaces',
  'history.more': 'Show {n} more sessions',
  'history.less': 'Show less',
  'section.sessions': 'Sessions',
  'search': 'Search',
  'search.placeholder': 'Search sessions…',
  'search.clear': 'Clear',
  'search.noMatches': 'No matching sessions',
  'search.unavailable': 'Search unavailable',
  'search.pending': 'Searching…',
  'search.hasMore': 'Too many results — refine the query',
  'search.results.aria': 'Search results',
  'workspace.add': 'Add workspace',
  'workspace.addBusy': 'Adding…',
  'workspace.addError': 'Add failed',
  'workspace.addErrorTitle': 'Could not add workspace',
  'workspace.rename': 'Rename',
  'workspace.delete': 'Delete',
  'workspace.deleteTitle': 'Delete workspace',
  'workspace.deleteConfirm': 'Only the registration is removed; the directory and session logs stay. Delete?',
  'workspace.deleteCancel': 'Cancel delete',
  'workspace.renaming': 'Renaming…',
  'workspace.deleting': 'Deleting…',
  'workspace.renameTitle': 'Rename workspace',
  'workspace.renamePlaceholder': 'Workspace name',
  'workspace.renameConfirm': 'Rename',
  'workspace.renameCancel': 'Cancel',
  'workspace.moveOutOfGroup': 'Move out of group',
  'workspace.openInFolder': 'Open in folder',
  'workspace.openInFolderError': 'Could not open the folder',
  'folder.title': 'Folders',
  'folder.manage': 'Folders…',
  'folder.listAria': 'Workspace folders',
  'folder.sectionList': 'Project folders',
  'folder.sectionAdd': 'Add a folder',
  'folder.emptyHint': 'No extra folders yet. A folder added below runs its sessions on its own, so the agent can read the files inside it directly.',
  'folder.mergeTitle': 'Add a linked-folder workspace',
  'folder.mergeAction': 'Add a separate workspace entry',
  'folder.mergeHint': 'Links the folders above into one directory and adds a separate workspace entry. Original folders, workspaces and sessions stay in place; sessions are not migrated and old entries are not deleted.',
  'folder.mergeConfirm': 'Link the folders listed above into one directory and register a separate workspace? Existing workspaces and sessions stay in place. The new entry does not contain the old sessions.',
  'folder.mergeDone': 'Linked-folder workspace ready; existing workspaces and sessions stay in place: ',
  'folder.mergeRegistrationFailed': 'The linked directory was created, but workspace registration failed. Retrying with the same name and folders reuses it without migrating or deleting existing workspaces: ',
  'folder.removeMemberPrompt': 'Detaching keeps this folder’s workspace and sessions. It can appear as a separate entry again, even with no sessions. No directory is deleted and no sessions are migrated.',
  'folder.removeMissingPrompt': 'Remove only this stale association. This does not recreate the workspace or delete directories or sessions.',
  'folder.mergeFailed': 'Could not build the merged folder',
  'folder.base': 'Base folder',
  'folder.setRoot': 'Set as root',
  'folder.rootBadge': 'Root',
  'folder.remove': 'Remove from workspace',
  'folder.add': 'Add folder',
  'folder.done': 'Done',
  'folder.duplicate': 'That folder is already in this workspace',
  'folder.conflict': 'Folders changed in another window; synced to the latest state, this edit was not saved — please retry',
  'folder.removeError': 'Could not delete the remote workspace',
  'folder.removeRemotePrompt': '“Delete workspace too” deletes the remote record and attempts to clean up its workspace registration and local mirror unless shared by other records. Sessions may disappear from the sidebar, but chat files remain. The original directory on the server is not deleted.',
  'folder.removeRemoteDelete': 'Delete workspace too',
  'folder.removeRemoteOnly': 'Detach and keep workspace',
  'folder.addError': 'Could not add the folder',
  'folder.sessionError': 'Could not start a session',
  'folder.saveError': 'Could not save folders',
  'folder.notReady': 'Directory safety information is not loaded. Restart DSH and refresh the page before retrying.',
  'folder.remoteSessionUnsupported': 'This SSH plugin does not fully support subdirectory sessions. Start from the remote workspace root instead; no local terminal fallback is allowed.',
  'folder.remoteHint': 'Enter one folder name. Local workspaces use DSH; remote workspaces use SSH mkdir (existing remote directories are reused). Missing SSH never falls back to a local mirror write.',
  'folder.remoteNeedsSubpath': 'Remote workspaces take a subdirectory, not a picked folder',
  'folder.subpathLabel': 'Folder name',
  'folder.subpathPlaceholder': 'e.g. data',
  'folder.addSubpath': 'Create folder',
  'folder.subpathInvalid': 'Invalid path: use a relative path inside the workspace (no absolute paths, no ..)',
  'folder.cloudSection': 'Cloud folders',
  'folder.profileLabel': 'SSH connection',
  'folder.remotePathLabel': 'Remote directory',
  'folder.remotePathPlaceholder': 'e.g. ~/projects/app',
  'folder.remotePathOrName': 'e.g. ~/projects/app, or a new folder name',
  'folder.createAndAdd': 'Create and add',
  'folder.addKind': 'Cloud add mode',
  'folder.addKindSubfolder': 'Subfolder of this project',
  'folder.addKindWorkspace': 'Standalone cloud workspace',
  'folder.cloudNoteSubfolder': 'Creates that directory under this project’s remote root and attaches it; no second mirror workspace is registered',
  'folder.cloudNoteBoth': 'A path creates a new cloud workspace with its local mirror; a bare name creates that directory under this project’s remote root and attaches it',
  'folder.addRemote': 'Add cloud folder',
  'folder.noProfiles': 'No SSH connection available: configure one in the remote-ssh plugin first',
  'folder.profilesError': 'Could not read SSH connections',
  'folder.cloudTag': 'Cloud',
  'folder.localTag': 'Local',
  'folder.memberMissing': 'The standalone workspace behind this folder no longer exists. Remove the folder and add it again.',
  'folder.memberNested': 'That directory is a project with folders of its own, so it cannot join as a folder.',
  'folder.alreadyRoot': 'That is the root of this project, so it cannot join as a folder.',
  'folder.addAria': 'Ways to add a folder',
  'folder.tabLocal': 'Local directory',
  'folder.tabCloud': 'Cloud directory',
  'folder.pickLocal': 'Choose a local directory…',
  'folder.localNote': 'Pick a directory on this machine to use as a folder of this project',
  'folder.localIntoRemote': 'This project lives on the SSH host; a local directory joins it as a local folder',
  'folder.cloudNote': 'Mirrors that remote directory locally and registers a workspace for its sessions',
  'folder.browse': 'Browse…',
  'folder.browseTitle': 'Choose a cloud folder',
  'folder.browseListAria': 'Remote directory list',
  'folder.browseNote': 'Only directories are listed: enter one, then choose the current directory with the button below.',
  'folder.browseFailed': 'Could not read the remote directory',
  'folder.chooseHere': 'Choose this directory',
  'folder.up': 'Up',
  'folder.home': 'Home',
  'folder.refresh': 'Refresh',
  'folder.loading': 'Reading the remote directory…',
  'folder.loadingState': 'Reading folder configuration…',
  'folder.loadError': 'Could not read folder configuration (not shown as an empty grouping)',
  'folder.refreshError': 'Could not refresh folder configuration; showing the last confirmed state',
  'folder.retry': 'Retry',
  'folder.retryDraft': 'Reapply my changes',
  'folder.discardDraft': 'Keep server version',
  'folder.conflictDetail': 'Folders changed in another window. The server version is shown below; your unsaved changes are kept here and can be reapplied.',
  'folder.emptyDir': 'No subdirectories here',
  'group.create': 'New group',
  'group.createTitle': 'New group',
  'group.createPlaceholder': 'Group name',
  'group.createConfirm': 'Create',
  'group.createCancel': 'Cancel',
  'group.rename': 'Rename group',
  'group.renameTitle': 'Rename group',
  'group.renameConfirm': 'Rename',
  'group.delete': 'Delete group',
  'group.deleteTitle': 'Delete group',
  'group.deleteConfirm': 'Deleting removes this group; every project inside it moves to the top level (ungrouped). Delete?',
  'group.deleteCancel': 'Cancel delete',
  'group.nameDuplicate': 'A group with this name already exists',
  'group.nameReserved': 'This name is not available',
  'group.pin': 'Pin group',
  'group.unpin': 'Unpin group',
  'group.pinned': 'Pinned',
  'group.appearance': 'Color & icon…',
  'group.appearanceTitle': 'Group appearance',
  'group.appearanceDone': 'Done',
  'group.color': 'Color',
  'group.colorDefault': 'Default',
  'group.icon': 'Icon',
  'group.iconDefault': 'Default icon',
  'group.iconCustom': 'Custom character',
  'group.iconInvalid': 'Use a preset icon or 1–4 characters',
  'group.icon.section.common': 'Common icons',
  'group.icon.section.lab': 'Lab operations',
  'group.icon.section.materials': 'Material structures',
  'group.icon.section.characterization': 'Characterization',
  'group.icon.section.devices': 'Functional devices',
  'group.icon.section.emoji': 'Emoji',
  'color.red': 'Red',
  'color.orange': 'Orange',
  'color.amber': 'Amber',
  'color.green': 'Green',
  'color.teal': 'Teal',
  'color.blue': 'Blue',
  'color.indigo': 'Indigo',
  'color.purple': 'Purple',
  'color.pink': 'Pink',
  'color.gray': 'Gray',
  'color.custom': 'Custom color',
  'section.topLevel': 'Top-level projects',
  'section.defaultWorkspace': 'Default workspace',
  'manual.saveError': 'Could not save group changes',
  'manual.conflict': 'Groups changed in another window; synced to the latest state, this edit was not saved — please retry',
  'session.new': 'New Session',
  'session.rename': 'Rename session',
  'session.archive': 'Archive',
  'session.fork': 'Fork',
  'session.renameTitle': 'Rename session',
  'session.renamePlaceholder': 'Session name',
  'session.renameConfirm': 'Rename',
  'session.renameCancel': 'Cancel',
  'session.renaming': 'Renaming…',
  'uncategorized': 'Uncategorized',
  'empty.none': 'Nothing here',
  'empty.noWorkspaces': 'No workspaces yet',
  'close': 'Close',
  'cancel': 'Cancel',
  'confirm': 'Confirm',
  'retry': 'Retry',
  'configUnavailable': 'Grouping config unavailable',
  'collapse': 'Collapse',
  'expandMore': 'Show all',
  'newSession': 'New Session',
  'quick.alternate': 'Quick switch (alternate)',
  'search.prompt': 'Search workspaces, session titles or messages…',
  'search.keys': '↑ ↓ Select · Enter Open · Esc Close',
  'search.recent': 'Recent sessions',
  'search.workspace': 'Workspace search',
  'quick.combined': 'Search and switch',
  'quick.all': 'All',
  'quick.keys': '↑ ↓ Select · Enter Switch · Shift + Enter New session',
  'quick.title': 'Quick switch',
  'quick.tab.workspaces': 'Workspaces',
  'quick.tab.sessions': 'All sessions',
  'quick.search.placeholder': 'Search workspaces…',
  'quick.search.sessions': 'Search sessions…',
  'quick.empty.workspaces': 'No matching workspaces',
  'quick.action.newSession': 'New Session',
  'quick.action.running': 'Switch to running session',
  'quick.action.noneRunning': 'No running session',
  'quick.empty.sessions': 'No sessions yet',
  'quick.select.hint': 'Pick a workspace above',
  'quick.hint': 'Enter open/new · Esc close',
  'tabs.aria': 'Open sessions',
  'tabs.close': 'Close tab',
  'tabs.archive': 'Archive',
  'tabs.pin': 'Pin tab',
  'tabs.unpin': 'Unpin tab',
  'tabs.pinned': 'Pinned (kept by Close others)',
  'tabs.rename': 'Rename tab',
  'tabs.renameSession': 'Rename session…',
  'tabs.renamePlaceholder': 'Tab name — blank restores the session title',
  'tabs.closeOthers': 'Close other tabs',
  'tabs.closeRight': 'Close tabs to the right',
  'tabs.dragHint': 'Drag to reorder',
  'config.open': 'Workspace settings',
  'config.title': 'Workspace settings',
  'config.tab.category': 'Add category',
  'config.tab.workspace': 'Add workspace',
  'config.tab.settings': 'Settings',
  'config.cat.name': 'Category name',
  'config.cat.nameHint': 'Must differ from existing categories',
  'config.cat.namePlaceholder': 'e.g. Temporary project',
  'config.cat.color': 'Color',
  'config.cat.colorHint': 'Optional; change it later under Appearance',
  'config.cat.icon': 'Icon',
  'config.cat.iconHint': 'Folder by default; pick one in the popup behind "Change icon"',
  'config.cat.iconChoose': 'Change icon',
  'config.cat.iconDefault': 'Default icon',
  'config.cat.preview': 'Preview',
  'config.cat.previewEmpty': 'New category',
  'config.cat.create': 'Create category',
  'config.cat.creating': 'Creating…',
  'config.cat.existing': 'Categories on this machine',
  'config.cat.empty': 'No categories yet',
  'config.cat.count': '{n} workspaces',
  'config.cat.appearance': 'Appearance',
  'config.cat.rename': 'Rename',
  'config.cat.delete': 'Delete',
  'config.cat.pin': 'Pin',
  'config.cat.unpin': 'Unpin',
  'config.ws.name': 'Workspace name',
  'config.ws.nameHint': 'Must differ from existing workspaces',
  'config.ws.namePlaceholder': 'e.g. models-v2',
  'config.ws.nameDuplicate': 'A workspace with this name already exists',
  'config.ws.git': 'Or clone from a Git repository',
  'config.ws.gitLabelHint': 'Paste a repository URL to derive the name',
  'config.ws.gitPlaceholder': 'https://github.com/owner/repo.git',
  'config.ws.gitHint': 'Supports https://, ssh:// and git@host:owner/repo.git. A Git URL pasted into the name box is recognised, never taken as the workspace name; on create the repository is cloned into a new subfolder of the chosen folder.',
  'config.ws.gitInvalid': 'Not a valid Git URL: expected https://, ssh:// or git@host:owner/repo.git',
  'config.ws.category': 'Category',
  'config.ws.categoryHint': 'Type or select (optional)',
  'config.ws.categoryNone': 'No category',
  'config.ws.folder': 'Workspace folder',
  'config.ws.folderHint': 'Required',
  'config.ws.folderEmpty': 'No folder chosen yet',
  'config.ws.folderLocal': 'Local',
  'config.ws.folderCloud': 'Cloud',
  'config.ws.folderPathPlaceholder': 'Type or paste a folder path, Enter to go',
  'config.ws.folderGo': 'Go',
  'config.ws.folderUp': 'Up',
  'config.ws.folderQuick': 'Recent',
  'config.ws.folderHome': 'Home',
  'config.ws.folderChildren': 'Subfolders',
  'config.ws.folderNoChildren': 'No subfolders here',
  'config.ws.folderLoading': 'Loading…',
  'config.ws.folderUse': 'Use this folder',
  'config.ws.folderPicked': 'Chosen: {path}',
  'config.ws.folderClear': 'Clear',
  'config.ws.folderRegistered': 'Already a workspace',
  'config.ws.folderTruncated': 'Showing the first {n} folders',
  'config.ws.folderConnection': 'Connection',
  'config.ws.folderNoProfiles': 'No SSH connections yet; add one in the remote SSH settings first',
  'config.ws.folderNoSshPlugin': 'The remote SSH plugin is unavailable; cloud folders cannot be chosen',
  'config.ws.folderRegistering': 'Registering…',
  'config.ws.folderRemoteHint': 'Picking a cloud folder registers it as a remote workspace right away',
  'config.ws.pathDuplicate': 'This folder is already a workspace',
  'config.ws.groupName': 'Folder group name',
  'config.ws.sources': 'Source folders',
  'config.ws.child': 'Folder name or Git URL',
  'config.ws.parent': 'Parent directory',
  'config.ws.join': 'Add to list',
  'config.ws.queue': 'Queue clone',
  'config.ws.new': 'New folder',
  'config.ws.gitPlan': 'Clone',
  'config.ws.make': 'Create folder group',
  'config.ws.help': 'The first folder is the base. Creation and cloning begin when you create the group.',
  'config.ws.bad': 'Enter a valid folder name',
  'config.ws.partial': 'Created folders are kept. Retrying skips completed steps.',
  'config.ws.limit': 'At most 17 folders',
  'config.ws.done': 'Created',
  'config.ws.create': 'Create workspace',
  'config.ws.creating': 'Creating…',
  'config.ws.folderParent': 'Folder to clone into (parent)',
  'config.ws.cloneTarget': 'Will be cloned into {path}',
  'config.ws.cloning': 'Cloning…',
  'config.ws.footHint': 'Fill in a name and choose a folder to create.',
  'config.settings.unavailable': 'Settings are unavailable',
  'iconPicker.title': 'Choose icon',
  'iconPicker.search': 'Search icons',
  'iconPicker.searchPlaceholder': 'Search icons…',
  'iconPicker.noMatch': 'No matching icons',
  'iconPicker.preview': 'Selected',
  'iconPicker.section.host': 'Installed · Host icons',
  'iconPicker.section.hostExtra': 'Added · Host icon library',
  'iconPicker.section.line': 'Added · New linear icons',
  'iconPicker.section.emoji': 'Installed · Emoji',
}
