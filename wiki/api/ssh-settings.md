# ssh/settings

[调用说明](../../src/ssh/settings/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## contract

````ts
/**
 * Remote-SSH settings face — wire contract.
 *
 * The settings section is produced by this module and registered into the
 * shell's `settings.section` slot by the vendored remote-ssh client (see
 * scripts/build-remote-ssh-client.mjs). The module talks to the Host through
 * the SAME `/remote-ssh/api/*` JSON-RPC the vendored client uses: the merged
 * entry hands it the vendored client's own `api()` wrapper, so endpoint
 * names, envelopes and semantics stay byte-identical to upstream.
 *
 * Types below mirror the Host implementations in
 * vendor/dsh-remote-ssh/lib/index.js (api object around line 4641) and the
 * redacted profile projection (`publicProfiles`, line 37). They are a
 * compile-time description only; nothing here changes runtime behaviour.
 */
import type { ReactNode } from 'react';
/** Redacted connection profile (`publicProfiles`: password stripped, boolean kept). */
export interface RemoteSshProfile {
    id: string;
    name?: string;
    host: string;
    port?: number;
    user: string;
    authMethod?: 'key' | 'password';
    keyPath?: string;
    remoteRoot?: string;
    proxyJump?: string;
    passwordConfigured?: boolean;
}
/** One persisted remote workspace record (settingsFace.workspaces entry). */
export interface RemoteSshWorkspace {
    id: string;
    profileId: string;
    title?: string;
    remotePath?: string;
    mirrorPath?: string;
    shellWorkspaceId?: string;
    writeBack?: boolean;
    writeBackExclude?: string[];
    syncPaths?: string[];
    syncExclude?: string[];
    syncMaxBytes?: number;
}
/** One `~/.ssh/config` host entry (listSshConfigHosts projection). */
export interface SshConfigHost {
    name: string;
    hostName: string;
    port?: number;
    user?: string;
    identityFile?: string;
    proxyJump?: string;
}
/** Global preferences as rendered by the Host (getPrefs/savePrefs.prefs). */
export interface RemoteSshPrefs {
    nodePath?: string;
    writeBackFailure?: string;
    writeBackFreshness?: boolean;
    defaultSyncPaths?: string[];
    defaultSyncExclude?: string[];
    defaultSyncMaxBytes?: number;
}
/**
 * saveProfile body. Every field the vendored settings face sent is kept:
 * `name`, `host`, `port`, `user`, `authMethod`, `keyPath`, `password`,
 * `remoteRoot`, `proxyJump`. `port` is already an integer here (the form
 * rejects invalid values instead of letting the Host fall back to 22).
 */
export interface SaveProfilePayload {
    name: string;
    host: string;
    port: number;
    user: string;
    authMethod: 'key' | 'password';
    keyPath: string;
    password: string;
    remoteRoot: string;
    proxyJump: string;
}
/** updateWorkspaceGuards body: per-workspace write-back and sync scope. */
export interface UpdateWorkspaceGuardsPayload {
    id: string;
    writeBack: boolean;
    writeBackExclude: string[];
    syncPaths: string[];
    syncExclude: string[];
    /** Bytes; 0 = Host built-in default cap (the old face always sent this). */
    syncMaxBytes: number;
}
/** savePrefs body: global terminal / write-back / new-workspace defaults. */
export interface SavePrefsPayload {
    nodePath: string;
    writeBackFailure: 'error' | 'log';
    writeBackFreshness: boolean;
    defaultSyncPaths: string[];
    defaultSyncExclude: string[];
    defaultSyncMaxBytes: number;
}
export interface ListProfilesResponse {
    ok?: boolean;
    profiles?: RemoteSshProfile[];
    error?: string;
}
export interface SaveProfileResponse {
    ok?: boolean;
    id?: string;
    profiles?: RemoteSshProfile[];
    error?: string;
}
export interface TestConnectionResponse {
    ok?: boolean;
    warning?: string;
    stdout?: string;
    stderr?: string;
    error?: string;
    exitCode?: number;
    truncated?: boolean;
}
export interface DeleteProfileResponse {
    ok?: boolean;
    profiles?: RemoteSshProfile[];
    workspaces?: RemoteSshWorkspace[];
    error?: string;
}
export interface ListSshConfigHostsResponse {
    ok?: boolean;
    hosts?: SshConfigHost[];
    error?: string;
}
export interface ListWorkspacesResponse {
    ok?: boolean;
    workspaces?: RemoteSshWorkspace[];
    error?: string;
}
export interface UpdateWorkspaceGuardsResponse {
    ok?: boolean;
    workspaces?: RemoteSshWorkspace[];
    error?: string;
}
export interface SyncResponse {
    ok?: boolean;
    error?: string;
}
export interface DeleteWorkspaceResponse {
    ok?: boolean;
    workspaces?: RemoteSshWorkspace[];
    error?: string;
}
export interface GetPrefsResponse {
    ok?: boolean;
    prefs?: RemoteSshPrefs;
    deleteSync?: boolean;
    error?: string;
}
export interface SavePrefsResponse {
    ok?: boolean;
    prefs?: RemoteSshPrefs;
    error?: string;
}
/**
 * Typed view of the vendored client's `api(method, args)` wrapper. The
 * wrapper resolves to the Host's `value` object (which always carries its
 * own `ok` flag) or `{ ok: false, error }` for transport failures.
 */
export interface RemoteSshApi {
    (method: 'listProfiles'): Promise<ListProfilesResponse>;
    (method: 'saveProfile', args: SaveProfilePayload): Promise<SaveProfileResponse>;
    (method: 'testConnection', args: {
        id: string;
    }): Promise<TestConnectionResponse>;
    (method: 'deleteProfile', args: {
        id: string;
    }): Promise<DeleteProfileResponse>;
    (method: 'listSshConfigHosts'): Promise<ListSshConfigHostsResponse>;
    (method: 'listWorkspaces'): Promise<ListWorkspacesResponse>;
    (method: 'updateWorkspaceGuards', args: UpdateWorkspaceGuardsPayload): Promise<UpdateWorkspaceGuardsResponse>;
    (method: 'syncDown', args: {
        id: string;
    }): Promise<SyncResponse>;
    (method: 'syncUp', args: {
        id: string;
    }): Promise<SyncResponse>;
    (method: 'deleteWorkspace', args: {
        id: string;
    }): Promise<DeleteWorkspaceResponse>;
    (method: 'getPrefs'): Promise<GetPrefsResponse>;
    (method: 'savePrefs', args: SavePrefsPayload): Promise<SavePrefsResponse>;
}
/** Bind of the settings dictionary namespace (typed keys, `{name}` params). */
export type SettingsTranslate = (key: string, params?: Record<string, string | number>) => string;
/** Props the shell's `settings.section` renderer injects (locale `t` seat). */
export interface SettingsSectionProps {
    t?: SettingsTranslate;
}
/** Registration shape accepted by the slot renderer (function component). */
export type SettingsSectionComponent = (props: SettingsSectionProps) => ReactNode;
/** Runtime facts the merged client entry hands to the extracted factory. */
export interface RemoteSshClientCompose {
    /** Dictionary namespace the settings entry declares (`locale:` in the slot def). */
    readonly settingsNamespace: string;
    /** Build the settings section component around the vendored client's `api`. */
    createSettingsSection(deps: SettingsSectionDeps): SettingsSectionComponent;
}
/** Injected runtime services for the section (the vendored client's api wrapper). */
export interface SettingsSectionDeps {
    api: RemoteSshApi;
}
````

## i18n

````ts
/**
 * Remote-SSH settings dictionary.
 *
 * The section registers its OWN namespace `dsh-remote-ssh-settings` through
 * the shell locale service (the merged client entry calls
 * {@link registerSettingsLocale} inside `ctx.effect`). Registering a separate
 * namespace — instead of appending keys to the vendored plugin's
 * `dsh-remote-ssh` dictionaries at build time — keeps all new copy in source,
 * type-checked by the `SettingsKey` union, and lets the slot machinery inject
 * a typed `t` seat into the component (declared as `locale:` in the slot
 * registration). Existing upstream keys/namespace are untouched.
 */
import type { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client';
/** Namespace owned by this settings face. */
export declare const SETTINGS_NS = "dsh-remote-ssh-settings";
/** Chinese dictionary — the key set below is the single source of truth. */
export declare const zh: {
    readonly 'page.title': "Remote SSH";
    readonly 'page.subtitle': "管理远程连接与同步设置";
    readonly 'connection.sectionTitle': "我的连接";
    readonly 'connection.sectionSummary': "测试连接、查看当前连接的诊断信息";
    readonly 'connection.count': "{n} 个连接";
    readonly 'connection.empty': "还没有连接配置。在下方「添加连接」中新增。";
    readonly 'connection.test': "测试连接";
    readonly 'connection.testing': "测试中…";
    readonly 'connection.delete': "删除";
    readonly 'connection.authKey': "密钥认证";
    readonly 'connection.authPassword': "密码认证";
    readonly 'connection.passwordConfigured': "已保存密码";
    readonly 'connection.testOk': "连接成功";
    readonly 'connection.testWarn': "连接成功，但有警告：";
    readonly 'connection.testFail': "连接失败";
    readonly 'connection.diagnostics': "诊断输出";
    readonly 'connection.deleteTitle': "删除连接「{name}」？";
    readonly 'connection.deleteBody': "将同时移除该连接下的远程工作区条目和本地镜像映射；不会删除服务器上的文件。";
    readonly 'connection.deleted': "已删除连接「{name}」";
    readonly 'connection.deleteFail': "删除失败";
    readonly 'add.sectionTitle': "添加连接";
    readonly 'add.sectionSummary': "从系统 SSH 配置导入，或手动填写";
    readonly 'add.import': "从系统 SSH 配置导入…";
    readonly 'add.divider': "或手动添加";
    readonly 'add.name': "名称";
    readonly 'add.namePlaceholder': "如：我的超算";
    readonly 'add.host': "主机";
    readonly 'add.hostPlaceholder': "login.example.com";
    readonly 'add.port': "端口";
    readonly 'add.user': "用户名";
    readonly 'add.userPlaceholder': "your-username";
    readonly 'add.auth': "认证方式";
    readonly 'add.authKey': "SSH 密钥";
    readonly 'add.authPassword': "密码";
    readonly 'add.keyPath': "私钥路径";
    readonly 'add.keyPathPlaceholder': "~/.ssh/id_rsa（留空则使用 ssh-agent 或 SSH 配置）";
    readonly 'add.password': "密码";
    readonly 'add.passwordPlaceholder': "输入密码（不会写回浏览器存储）";
    readonly 'add.remoteRoot': "远程根目录";
    readonly 'add.remoteRootPlaceholder': "~/project";
    readonly 'add.moreOptions': "更多连接选项";
    readonly 'add.moreOptionsSummary': "跳板机 ProxyJump";
    readonly 'add.proxyJump': "跳板机 ProxyJump";
    readonly 'add.proxyJumpPlaceholder': "bastion.example.com";
    readonly 'add.submit': "添加连接";
    readonly 'add.submitting': "添加中…";
    readonly 'add.errHost': "请填写主机";
    readonly 'add.errUser': "请填写用户名";
    readonly 'add.errPort': "端口必须是 1–65535 的整数";
    readonly 'add.ok': "已添加连接「{name}」";
    readonly 'add.fail': "添加失败";
    readonly 'import.title': "从系统 SSH 配置导入";
    readonly 'import.loading': "正在读取 ~/.ssh/config…";
    readonly 'import.readFail': "读取 ~/.ssh/config 失败";
    readonly 'import.empty': "未在 ~/.ssh/config 中发现可用主机";
    readonly 'import.note': "仅列出 ~/.ssh/config 中带 HostName 的条目；这不是完整的 OpenSSH 配置语义。";
    readonly 'import.selectAll': "全选";
    readonly 'import.clearAll': "取消全选";
    readonly 'import.selectedCount': "已选 {n} / {total}";
    readonly 'import.submit': "导入所选连接";
    readonly 'import.importing': "导入中…（{done}/{total}）";
    readonly 'import.progress': "正在导入「{name}」…";
    readonly 'import.resultAllOk': "已导入 {ok} 个连接";
    readonly 'import.resultPartial': "成功 {ok} 个，失败 {fail} 个";
    readonly 'import.resultAllFail': "全部失败（{fail} 个）";
    readonly 'import.failedIntro': "以下主机未导入：";
    readonly 'import.noResult': "保存接口未返回结果";
    readonly 'import.retryFailed': "仅重试失败项（{n}）";
    readonly 'import.retrying': "重试中…（{done}/{total}）";
    readonly 'import.noneSelected': "请至少选择一个主机";
    readonly 'import.proxyJump': "跳板机 {target}";
    readonly 'import.close': "关闭";
    readonly 'import.authNote': "导入的连接固定使用密钥认证、远程根目录 ~；可在手动表单中补充密码或其它字段。";
    readonly 'workspace.sectionTitle': "远程工作区";
    readonly 'workspace.sectionSummary': "独立写回与同步配置";
    readonly 'workspace.empty': "还没有远程工作区。可在「添加工作区」中选择「远程目录」创建。";
    readonly 'workspace.expand': "展开配置";
    readonly 'workspace.collapse': "收起配置";
    readonly 'workspace.connection': "所属连接";
    readonly 'workspace.remotePath': "远程路径";
    readonly 'workspace.writeBack': "启用写回（把 agent 的 write/edit 同步到远端）";
    readonly 'workspace.writeBackExclude': "写回排除（逗号或换行分隔）";
    readonly 'workspace.writeBackExcludeHint': "这些路径的本地改动不会推回远端，例如 _patch/, *.log。";
    readonly 'workspace.syncPaths': "同步范围（逗号或换行分隔，留空 = 整树）";
    readonly 'workspace.syncPathsHint': "只同步这些子路径，例如 .dsh；留空 = 整树。";
    readonly 'workspace.syncExclude': "同步排除（逗号或换行分隔）";
    readonly 'workspace.syncExcludeHint': "拉取和推送时跳过这些路径，例如 data/, *.log；与写回排除用途不同。";
    readonly 'workspace.syncMaxBytes': "同步体积上限（GiB，留空 = 默认 2 GiB）";
    readonly 'workspace.unsaved': "未保存";
    readonly 'workspace.save': "保存该工作区设置";
    readonly 'workspace.saving': "保存中…";
    readonly 'workspace.saved': "该工作区设置已保存";
    readonly 'workspace.saveFail': "保存失败";
    readonly 'workspace.syncBlocked': "有未保存的设置，请先保存再拉取或推送。";
    readonly 'workspace.syncDown': "拉取";
    readonly 'workspace.syncUp': "推送";
    readonly 'workspace.syncing': "拉取中…";
    readonly 'workspace.pushing': "推送中…";
    readonly 'workspace.syncDone': "拉取完成";
    readonly 'workspace.syncFail': "拉取失败";
    readonly 'workspace.pushDone': "推送完成";
    readonly 'workspace.pushFail': "推送失败";
    readonly 'workspace.deleteTitle': "移除远程工作区「{title}」？";
    readonly 'workspace.deleteBody': "只移除本地记录与镜像映射，不会删除服务器上的目录或文件。";
    readonly 'workspace.deleted': "已移除远程工作区「{title}」";
    readonly 'workspace.deleteFail': "删除失败";
    readonly 'workspace.unknownProfile': "未知连接";
    readonly 'advanced.sectionTitle': "高级设置";
    readonly 'advanced.sectionSummary': "终端与写回、新工作区同步默认值";
    readonly 'advanced.terminalGroup': "终端与写回";
    readonly 'advanced.nodePath': "Node 绝对路径";
    readonly 'advanced.nodePathHint': "终端起不来时填写；留空自动解析。";
    readonly 'advanced.nodePathPlaceholder': "C:\\Program Files\\nodejs\\node.exe";
    readonly 'advanced.writeBackFailure': "写回推送失败时";
    readonly 'advanced.wbError': "让模型看见，工具报错";
    readonly 'advanced.wbLog': "只写日志";
    readonly 'advanced.writeBackFreshness': "推送前检查远端是否被改过（发现被改过就不推并报告）";
    readonly 'advanced.syncDefaultsGroup': "新工作区同步默认值";
    readonly 'advanced.syncDefaultsHint': "仅影响之后新建的远程工作区，不会覆盖已有工作区的独立设置。";
    readonly 'advanced.defaultSyncPaths': "默认同步范围（逗号或换行分隔，留空 = 整树）";
    readonly 'advanced.defaultSyncExclude': "默认同步排除（逗号或换行分隔）";
    readonly 'advanced.defaultSyncMaxBytes': "默认同步体积上限（GiB，留空 = 内置 2 GiB）";
    readonly 'advanced.save': "保存设置";
    readonly 'advanced.saving': "保存中…";
    readonly 'advanced.saved': "设置已保存";
    readonly 'advanced.saveFail': "保存失败";
    readonly 'common.cancel': "取消";
    readonly 'common.close': "关闭";
    readonly 'common.confirmDelete': "确认删除";
    readonly 'common.retry': "重试";
    readonly 'common.loading': "加载中…";
    readonly 'common.save': "保存";
    readonly 'common.error': "错误：";
    readonly 'common.warning': "警告：";
    readonly 'common.unknownError': "未知错误";
    readonly 'common.expand': "展开";
    readonly 'common.collapse': "收起";
};
/** Chinese key set; every call site is checked against it. */
export type SettingsKey = keyof typeof zh;
/** English dictionary — complete mirror of the Chinese key set. */
export declare const en: Record<SettingsKey, string>;
declare module '@deepseek-ai/dsh-client-ui-slots' {
    interface LocaleNamespaceMap {
        'dsh-remote-ssh-settings': SettingsKey;
    }
}
/**
 * Register both dictionaries for this namespace on the shell locale service.
 * Call inside `ctx.effect(...)` so the registration is disposed with the
 * plugin fiber. The typed `register` overload enforces zh/en key parity.
 */
export declare function registerSettingsLocale(locale: LocaleRuntime): () => void;
````

## index

````ts
import type { RemoteSshApi, SettingsSectionComponent } from './contract.ts';
/** Options handed to the extracted factory by the merged client entry. */
export interface CreateSettingsSectionOptions {
    api: RemoteSshApi;
}
/**
 * Build the settings section component around the injected API.
 * The returned component matches the shell's `settings.section` renderer
 * signature `(props: { t? }) => ReactNode`.
 */
export declare function createSettingsSection(options: CreateSettingsSectionOptions): SettingsSectionComponent;
````

## model

````ts
/**
 * Remote-SSH settings — pure model.
 *
 * Everything here is plain data transformation (no React, no DOM, no
 * imports from other plugin sources), so the real behaviour can be covered
 * by unit tests without mounting the shell:
 *
 * - connection form validation and the exact `saveProfile` payload
 * - `~/.ssh/config` import mapping, per-item outcomes, partial-failure counts
 *   and failed-only retry merges (the old face reported the selection size as
 *   "imported" regardless of each save result)
 * - per-workspace guard drafts, dirty detection, reload reconciliation and the
 *   exact `updateWorkspaceGuards` payload
 * - global preferences draft/payload/dirty/reconcile
 *
 * Field semantics and unit conversions are copied from the vendored client
 * (`splitList`, `bytesToGibText`, `gibTextToBytes`, `prefsForUi`) so the face
 * keeps the existing Host contract: lists accept comma/newline/semicolon,
 * the size cap is edited in GiB and stored in bytes, empty = Host default.
 */
import type { RemoteSshPrefs, RemoteSshProfile, RemoteSshWorkspace, SavePrefsPayload, SaveProfilePayload, SshConfigHost, TestConnectionResponse, UpdateWorkspaceGuardsPayload } from './contract.ts';
/** Controlled draft of the "add connection" form (all fields are strings). */
export interface ConnectionForm {
    name: string;
    host: string;
    port: string;
    user: string;
    authMethod: 'key' | 'password';
    keyPath: string;
    password: string;
    remoteRoot: string;
    proxyJump: string;
}
/** Values the vendored client used when opening/clearing the form. */
export declare const EMPTY_CONNECTION_FORM: ConnectionForm;
/** Fresh copy (never share the frozen constant with component state). */
export declare function emptyConnectionForm(): ConnectionForm;
/** Field-level issue; the component maps `messageKey` through `t`. */
export interface FormIssue {
    field: 'host' | 'user' | 'port';
    messageKey: 'add.errHost' | 'add.errUser' | 'add.errPort';
}
/**
 * Validate exactly what the Host requires (`host` + `user`) plus a real port
 * range. The Host would otherwise `parseInt(port) || 22`, silently turning a
 * typo into 22; the UI refuses it instead. Aliases, empty key paths and the
 * reliance on ssh-agent / ~/.ssh/config stay legal (the backend accepts them).
 */
export declare function validateConnectionForm(form: ConnectionForm): FormIssue[];
/** Whether the form can be submitted (callers still re-check on submit). */
export declare function isConnectionFormValid(form: ConnectionForm): boolean;
/**
 * Exact `saveProfile` body. Fields are passed through as typed by the user
 * (the Host trims/derives where it always did: name falls back to host, port
 * parsing is already done here, password only persists for password auth).
 */
export declare function toSaveProfilePayload(form: ConnectionForm): SaveProfilePayload;
/** `user@host:port` summary used by connection cards. */
export declare function profileSummary(profile: RemoteSshProfile): string;
/** Display name with the upstream `name || host` fallback. */
export declare function profileName(profile: RemoteSshProfile): string;
/** "comma or newline (or semicolon) separated" text → trimmed non-empty list. */
export declare function splitList(value: string | null | undefined): string[];
/** Byte count → GiB text (empty = Host built-in default cap). */
export declare function bytesToGibText(bytes: number | null | undefined): string;
/** GiB text → bytes; empty/invalid → 0 (= Host built-in default cap). */
export declare function gibTextToBytes(text: string | number | null | undefined): number;
/** Trimmed error text from an API envelope, else the caller's fallback. */
export declare function apiErrorMessage(value: {
    error?: string;
} | null | undefined, fallback: string): string;
export type TestStatus = 'success' | 'warning' | 'error';
/** Rendered shape of one connection test result. */
export interface ConnectionTestView {
    status: TestStatus;
    /** Localized status line (caller resolves the keys). */
    titleKey: 'connection.testOk' | 'connection.testWarn' | 'connection.testFail';
    /** Raw warning returned by the Host (successful connect with degraded key path). */
    warning: string;
    /** stdout for success, stderr/error text for failure. */
    detail: string;
}
/**
 * Map `testConnection` output to the card feedback. A successful probe that
 * carries `warning` stays a warning (never collapsed into a plain success).
 */
export declare function connectionTestView(result: TestConnectionResponse | null | undefined): ConnectionTestView;
/** Stable row key; same spelling the vendored importer used for selection. */
export declare function importHostKey(host: SshConfigHost): string;
/** Default selection: every discovered host (upstream opened all checked). */
export declare function selectAllHosts(hosts: SshConfigHost[]): Record<string, boolean>;
/** Toggle one selection key without mutating the previous map. */
export declare function toggleHostSelection(selected: Record<string, boolean>, key: string): Record<string, boolean>;
/** Selected hosts, in discovery order (never trusts map iteration order). */
export declare function selectedHosts(hosts: SshConfigHost[], selected: Record<string, boolean>): SshConfigHost[];
/** Count of checked rows. */
export declare function countSelected(selected: Record<string, boolean>): number;
/**
 * Exact import mapping kept from the vendored face: name, host, port, user,
 * keyPath (identityFile), proxyJump; key auth, empty password, remoteRoot ~.
 */
export declare function importProfilePayload(host: SshConfigHost): SaveProfilePayload;
/** One save attempt inside an import run. */
export interface ImportItemOutcome {
    key: string;
    name: string;
    hostName: string;
    ok: boolean;
    /** Host/transport error text (absent when ok). */
    error?: string;
    /** Synthesized reason when the call resolved without an envelope. */
    errorCode?: 'no-result';
}
/** Aggregated per-run statistics (never "selected size" as success count). */
export interface ImportSummary {
    outcomes: ImportItemOutcome[];
    okCount: number;
    failCount: number;
    failedHosts: SshConfigHost[];
}
/** Injected `saveProfile` port (the vendored api wrapper satisfies this). */
export type SaveProfileCall = (payload: SaveProfilePayload) => Promise<{
    ok?: boolean;
    error?: string;
} | null | undefined>;
/**
 * Import hosts one by one. Each item is checked individually:
 * - `ok: true` counts as success;
 * - `ok: false` (or any thrown request error) counts as failure with its reason;
 * - a missing envelope counts as failure (`errorCode: 'no-result'`) so a
 *   silent transport layer can never be reported as imported.
 *
 * Sequential on purpose: profile saves rewrite one settings table, and the
 * calls are cheap compared to SSH; this also keeps progress deterministic.
 */
export declare function runImport(hosts: SshConfigHost[], saveProfile: SaveProfileCall, options?: {
    onProgress?: (done: number, total: number, host: SshConfigHost) => void;
}): Promise<ImportSummary>;
/**
 * Fold a failed-only retry run into the previous summary: previously
 * successful items stay successes (they are never resubmitted), failed items
 * take the retry outcome.
 */
export declare function mergeImportRetry(previous: ImportSummary, retry: ImportSummary): ImportSummary;
/** Controlled draft of one workspace's write-back / sync settings. */
export interface GuardDraft {
    writeBack: boolean;
    writeBackExclude: string;
    syncPaths: string;
    syncExclude: string;
    syncMaxBytes: string;
}
/** Draft initialized from a persisted record (defaults match the Host). */
export declare function guardDraftFromWorkspace(workspace: RemoteSshWorkspace): GuardDraft;
/** Drafts + baselines keyed by workspace id. */
export declare function guardsFromWorkspaces(workspaces: RemoteSshWorkspace[]): Record<string, GuardDraft>;
/** Canonical signature: list formatting / "2" vs "2.0" must not look dirty. */
export declare function guardDraftSignature(draft: GuardDraft): string;
/** Whether the draft differs semantically from the persisted baseline. */
export declare function isGuardDraftDirty(draft: GuardDraft, baseline: GuardDraft): boolean;
/** Exact `updateWorkspaceGuards` body — always carries the target workspace id. */
export declare function toUpdateWorkspaceGuardsPayload(workspaceId: string, draft: GuardDraft): UpdateWorkspaceGuardsPayload;
/**
 * Reconcile drafts with a freshly persisted list. Dirty drafts survive a
 * reload (their baseline moves to the new server truth); clean drafts adopt
 * it. Records removed on the Host disappear. A draft with no baseline is
 * treated as dirty so an unrelated refresh can never wipe typed text.
 */
export declare function reconcileGuards(previousDrafts: Record<string, GuardDraft>, previousBaselines: Record<string, GuardDraft>, workspaces: RemoteSshWorkspace[]): {
    drafts: Record<string, GuardDraft>;
    baselines: Record<string, GuardDraft>;
};
/** Controlled draft of the advanced section. */
export interface PrefsDraft {
    nodePath: string;
    writeBackFailure: 'error' | 'log';
    writeBackFreshness: boolean;
    defaultSyncPaths: string;
    defaultSyncExclude: string;
    defaultSyncMaxBytes: string;
}
/** Host preferences → draft (same projection the vendored face used). */
export declare function prefsDraftFromApi(prefs: RemoteSshPrefs | null | undefined): PrefsDraft;
/** Canonical preference signature for dirty detection. */
export declare function prefsDraftSignature(draft: PrefsDraft): string;
/** Whether the advanced draft differs from the saved preferences. */
export declare function isPrefsDraftDirty(draft: PrefsDraft, baseline: PrefsDraft): boolean;
/** Exact `savePrefs` body (array conversions + GiB → bytes). */
export declare function toSavePrefsPayload(draft: PrefsDraft): SavePrefsPayload;
/**
 * Reconcile the advanced draft with a fresh `getPrefs` read: unsaved edits
 * survive, clean drafts adopt server truth. Baselines always follow the
 * server so the dirty badge compares against what is actually stored.
 */
export declare function reconcilePrefs(previousDraft: PrefsDraft | null, previousBaseline: PrefsDraft | null, serverDraft: PrefsDraft): {
    draft: PrefsDraft;
    baseline: PrefsDraft;
};
````

## styles

````ts
export declare const SETTINGS_CSS: string;
````

## ui

````ts
/**
 * Remote-SSH settings — presentational atoms.
 *
 * Every atom here is stateless: drafts, busy flags, confirmations and results
 * live in the root component (`index.tsx`), which keeps folding reversible and
 * guarantees that a collapse/refresh can never drop typed input.
 *
 * The atoms only use native elements plus React; the sole UI primitive this
 * face consumes is `Modal` (in `index.tsx`). Styling comes from
 * `.rsui-*` classes in `settings.css` (DSH theme tokens, light/dark aware).
 */
import type { ReactNode } from 'react';
/** Disclosure chevron; the rotation is a restrained CSS transition. */
export declare function ChevronIcon({ open }: {
    open: boolean;
}): import("react").JSX.Element;
/**
 * Feedback glyph. Icons never carry the only error signal: every feedback
 * block also renders a localized textual prefix (`common.error` /
 * `common.warning`) so colour-blind users get the same information.
 */
export declare function StatusIcon({ status }: {
    status: 'success' | 'warning' | 'error' | 'info';
}): import("react").JSX.Element;
export interface FieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    onBlur?: (() => void) | undefined;
    placeholder?: string | undefined;
    type?: 'text' | 'password' | undefined;
    autoComplete?: string | undefined;
    inputMode?: 'text' | 'numeric' | undefined;
    /** `data-rsui-field` hook consumed by preview/acceptance scripts. */
    dataField?: string | undefined;
    hint?: string | undefined;
    error?: string | undefined;
    mono?: boolean | undefined;
}
export declare function Field({ id, label, value, onChange, onBlur, placeholder, type, autoComplete, inputMode, dataField, hint, error, mono }: FieldProps): import("react").JSX.Element;
export interface TextAreaFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string | undefined;
    dataField?: string | undefined;
    hint?: string | undefined;
    rows?: number | undefined;
}
export declare function TextAreaField({ id, label, value, onChange, placeholder, dataField, hint, rows }: TextAreaFieldProps): import("react").JSX.Element;
export interface CheckFieldProps {
    id: string;
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    dataField?: string | undefined;
}
export declare function CheckField({ id, label, checked, onChange, dataField }: CheckFieldProps): import("react").JSX.Element;
export interface SelectFieldProps {
    id: string;
    label: string;
    value: string;
    options: ReadonlyArray<{
        value: string;
        label: string;
    }>;
    onChange: (value: string) => void;
    dataField?: string | undefined;
    hint?: string | undefined;
}
export declare function SelectField({ id, label, value, options, onChange, dataField, hint }: SelectFieldProps): import("react").JSX.Element;
export type NoticeTone = 'success' | 'warning' | 'error' | 'info';
export interface NoticeProps {
    tone?: NoticeTone | undefined;
    title: string;
    /** Localized textual prefix, e.g. `common.error` / `common.warning`. */
    prefix?: string | undefined;
    detail?: string | undefined;
    action?: ReactNode;
}
/**
 * Generic status/alert block. `role` follows the tone (`alert` for errors,
 * `status` otherwise) so screen readers announce failures without relying on
 * the red colour alone.
 */
export declare function Notice({ tone, title, prefix, detail, action }: NoticeProps): import("react").JSX.Element;
````
