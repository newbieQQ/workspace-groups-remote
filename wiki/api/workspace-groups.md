# workspace/groups

[调用说明](../../src/workspace/groups/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## default-workspace

````ts
/**
 * Recognising the Host's own default workspace ("默认工作区").
 *
 * The workspace snapshot carries no `isDefault` flag, so the only Host-owned
 * signal is the one the Host itself uses: the registry title. Its
 * `workspaceDisplayTitle()` treats a title equal to `DEFAULT_WORKSPACE_DIRECTORY`
 * as "the default workspace" and swaps in a localized label. That constant lives
 * in the workspace-controller package, which this plugin must not import at
 * runtime (it is a client bundle), so the string is mirrored here.
 *
 * Two Host signals are combined:
 *  - the registry title (primary: exactly what the Host substitutes for);
 *  - the Host's own directory layout (`<Documents>/deepseek-harness/default-workspace`),
 *    which still identifies the workspace after the user renames it.
 * A user-created directory that merely happens to be called "default-workspace"
 * somewhere else on disk is NOT treated as the default workspace, and no single
 * directory name is used as the sole test.
 */
/** Directory name the Host uses for its default workspace (host mirror). */
export declare const DEFAULT_WORKSPACE_TITLE = "default-workspace";
/** The fields the identification needs from a workspace snapshot. */
export interface DefaultWorkspaceIdentity {
    /** Registry title (`WorkspaceView.title`). */
    title?: string | undefined;
    /** Absolute workspace directory (`WorkspaceView.path`). */
    path?: string | undefined;
}
/**
 * Whether a workspace snapshot is the Host's default workspace.
 * @param workspace - workspace snapshot (title is the primary signal, path the fallback).
 */
export declare function isDefaultWorkspace(workspace: DefaultWorkspaceIdentity): boolean;
````

## host-config

````ts
import { classify } from './matcher.ts';
import type { GroupsConfig } from './types.ts';
/** Default sidecar location: `$DSH_HOME/workspace-groups.yaml` (DSH_HOME falls back to ~/.dsh). */
export declare function defaultConfigPath(): string;
/** Parse + validate a raw sidecar document into a GroupsConfig (throws on malformed input). */
export declare function parseGroupsConfig(raw: unknown): GroupsConfig;
/**
 * Read + parse the sidecar config file. A missing file yields an empty config
 * (all workspaces fall into the uncategorized bucket); malformed YAML throws
 * so the operator sees the problem instead of silently ungrouping everything.
 */
export declare function readGroupsConfig(path: string): Promise<GroupsConfig>;
export { classify };
export type { GroupsConfig, GroupCategory, GroupRule } from './types.ts';
````

## host-manual

````ts
import { type ManualGroups } from './types.ts';
/** Default overlay location: `$DSH_HOME/workspace-groups.manual.json`. */
export declare function defaultManualPath(): string;
/**
 * Parse + shape-validate a raw overlay document into a ManualGroups.
 * Validates types only — category references are checked against the rule set
 * at the write boundary (validateManualGroups), because reads must tolerate
 * files written while the rule set was different.
 * @param raw - parsed JSON value.
 * @returns the normalized overlay.
 * @throws when the shape is malformed (non-mapping, bad names, duplicates,
 * the reserved uncategorized label, bad assignment/order values).
 */
export declare function parseManualGroups(raw: unknown): ManualGroups;
/**
 * Cross-validate a parsed overlay against the current rule categories
 * (write boundary only). Every assignment value must be `null`, a rule
 * display name, a manual category name, or the uncategorized label; order
 * keys must reference existing categories; renames/hides must reference
 * actual rule categories.
 * @param manual - parsed overlay.
 * @param ruleCategoryNames - current YAML rule category original names.
 * @throws when the overlay references categories that do not exist.
 */
export declare function validateManualGroups(manual: ManualGroups, ruleCategoryNames: readonly string[]): void;
/** Read + parse the overlay file. A missing file yields an empty overlay. */
export declare function readManualGroups(path: string): Promise<ManualGroups>;
/**
 * Atomically replace the overlay file: write a same-directory temp file,
 * fsync it, then rename over the target. A crash never leaves a torn JSON at
 * the real path (readers see either the old or the new file).
 * @param path - target file path.
 * @param manual - overlay to persist.
 */
export declare function writeManualGroups(path: string, manual: ManualGroups): Promise<void>;
````

## matcher

````ts
/**
 * Pure classification + ordering logic: decides which category a workspace
 * belongs to and how categories/workspaces are ordered. Shared by the host
 * half (validation) and the client half (tree derivation), so the semantics
 * can never drift between the config surface and the rendered tree.
 *
 * Category identity: a category's STABLE origin is its YAML rule category
 * name (or a manual-group name). Its DISPLAY key is what the tree renders and
 * what assignments reference — for rule categories that is the rename
 * override when present. Hidden rule categories are inert: workspaces that
 * would match them become top-level (ungrouped).
 */
import { type CategoryAppearance, type GroupCategory, type GroupsConfig, type ManualGroups } from './types.ts';
/** Classify a workspace by rules only; hidden categories are inert. */
export declare function classify(categories: readonly GroupCategory[], path: string, title: string): GroupCategory | undefined;
/** Display name of a rule category: the rename override when present. */
export declare function ruleDisplayName(manual: ManualGroups | undefined, originalName: string): string;
/** Whether a rule category has been hidden by a UI delete. */
export declare function isHiddenRule(manual: ManualGroups | undefined, originalName: string): boolean;
/** Presentation for a category display key, or undefined when unset. */
export declare function categoryAppearance(manual: ManualGroups | undefined, key: string): CategoryAppearance | undefined;
/** Whether a category display key is pinned. */
export declare function isCategoryPinned(manual: ManualGroups | undefined, key: string): boolean;
/**
 * Drop empty presentation fields: `undefined` values, `pinned: false`, `icon: ''`.
 * Returns undefined when nothing is left, so callers can delete the whole entry.
 */
export declare function pruneAppearance(value: CategoryAppearance): CategoryAppearance | undefined;
/** Rule category display names, in YAML render order (hidden ones excluded). */
export declare function ruleDisplayNames(categories: readonly GroupCategory[], manual: ManualGroups | undefined): string[];
/** Original YAML rule name whose display name equals `key` (undefined when none). */
export declare function originalRuleNameForDisplay(categories: readonly GroupCategory[], manual: ManualGroups | undefined, key: string): string | undefined;
/**
 * Effective category entries in display order: rule categories (YAML order,
 * hidden skipped, renamed applied) first, then manual-only groups in
 * creation order — unless `manual.categoryOrder` overrides the sequence.
 * Top-level (ungrouped) workspaces are never included; they render as
 * separate top-level rows after the group folders.
 *
 * The pin partition is part of DISPLAY ORDER, not a render-time concern:
 * pinned groups sort before unpinned ones *within* the manual order, and both
 * the tree and the drag-drop landing neighbours read this list, so they can
 * never disagree about what sits next to what.
 */
export interface EffectiveCategory {
    /** Display key (what the tree renders and assignments reference). */
    key: string;
    /** Origin: a YAML rule category or a manual group. */
    source: 'rule' | 'manual';
}
export declare function effectiveCategories(config: GroupsConfig, manual: ManualGroups | undefined): EffectiveCategory[];
/** Display keys of all effective categories (top-level workspaces excluded). */
export declare function displayCategoryKeys(config: GroupsConfig, manual: ManualGroups | undefined): string[];
/**
 * Resolve the category key a workspace renders under, or `undefined` when it
 * is top-level (ungrouped). Precedence: manual override (`null` = forced
 * top-level) → rule classification (hidden rules inert) → top-level.
 */
export declare function resolveCategory(config: GroupsConfig, manual: ManualGroups | undefined, workspaceId: string, path: string, title: string): string | undefined;
/** Whether a category key is a manual-only group (manageable via list). */
export declare function isManualOnlyCategory(config: GroupsConfig, manual: ManualGroups | undefined, key: string): boolean;
/**
 * Names that may not be used for a new/renamed group: the legacy reserved
 * label plus every current display key.
 */
export declare function takenCategoryNames(config: GroupsConfig, manual: ManualGroups | undefined): Set<string>;
/**
 * Order a bucket of workspace ids: the stored per-category order first
 * (filtered to actual members), then any remaining members in `fallback`
 * (host) order. Deterministic; the renderer never re-sorts on its own.
 */
export declare function orderedWorkspaceIds(manual: ManualGroups | undefined, categoryKey: string, members: readonly string[]): string[];
/** Move `id` before `beforeId` (undefined = append) within an ordered list. */
export declare function moveBefore(list: readonly string[], id: string, beforeId: string | undefined): string[];
/** Move `id` after `afterId` (undefined = append) within an ordered list. */
export declare function moveAfter(list: readonly string[], id: string, afterId: string | undefined): string[];
````

## types

````ts
/**
 * Shared config types for @dsh-xhl/workspace-groups. Pure types (zero runtime
 * deps) so both halves — the node half (sidecar YAML reading) and the
 * browser half (tree derivation) — compile against the same contract.
 */
/** One classification rule: any rule that matches places the workspace in the category. */
export interface GroupRule {
    /** Absolute path prefix match (normalized, case-sensitive). */
    pathPrefix?: string;
    /** Case-insensitive substring match against the workspace display title. */
    nameContains?: string;
    /** Case-insensitive substring match against the workspace directory basename. */
    basenameContains?: string;
    /** Exact absolute path match (normalized). */
    pathExact?: string;
}
/** One category folder in the sidebar tree. */
export interface GroupCategory {
    /** Display label of the category folder. */
    name: string;
    /** Rules; a workspace is classified here when ANY rule matches. */
    rules: GroupRule[];
}
/** Theme-safe palette id for a group's accent. */
export type GroupColor = 'red' | 'orange' | 'amber' | 'green' | 'teal' | 'blue' | 'indigo' | 'purple' | 'pink' | 'gray';
/** Whitelist shared by the host write-validation and the client picker. */
export declare const GROUP_COLORS: readonly GroupColor[];
/**
 * The original 50 Host presets (rendered from
 * `@deepseek-ai/dsh-client-ui-primitives`). Their order is frozen: saved
 * configs address icons by id, never by position.
 */
export declare const HOST_ICON_IDS: readonly ["folder", "workspace", "code", "plugin", "skill", "data", "database", "api", "plan", "goal", "light", "globe", "archive", "branch", "users", "clock", "shield", "checklist", "sparkle", "tree", "chat", "search", "settings", "document", "edit", "think", "agent", "browse", "context", "link", "share", "user", "send", "attachment", "download", "play", "design", "moon", "monitor", "gauge", "queue", "notes", "inspect", "help", "info", "alarm", "compare", "done", "pin", "microphone"];
/** Union of the frozen Host preset ids. */
export type HostIconId = (typeof HOST_ICON_IDS)[number];
/**
 * More Host outline glyphs the picker offers alongside the presets. They
 * already ship with the installed primitives package, so each id is the Host
 * glyph name without its `-outline` suffix.
 */
export declare const HOST_EXTRA_ICON_IDS: readonly ["terminal", "keyboard", "layers", "save", "copy", "refresh", "files-diff", "archive-check", "unarchive", "agents", "apps-add", "project-add", "flat-list", "quote", "screenshot", "window", "panel-left", "wifi", "remote-connection", "hub", "speaker", "like", "eye", "mail-read", "upload", "enhance", "sliders-two", "plugin-pinwheel", "warning-triangle", "trash", "right-up", "compact", "cursor", "drag-handle", "fullscreen", "check", "pause", "wrap-lines"];
/** Union of the extra Host glyph ids. */
export type HostExtraIconId = (typeof HOST_EXTRA_ICON_IDS)[number];
/**
 * Self-drawn linear icons for everyday categories (drawn in the client, in
 * the same 16x16 / 1.3 stroke language as the Host glyphs).
 */
export declare const LINE_ICON_IDS: readonly ["palette", "book", "home", "heart", "star", "camera", "chart", "music", "gamepad", "map-pin", "calendar", "bell", "rocket", "bulb", "leaf", "lock", "cloud", "health", "graduation", "briefcase", "wallet", "tag", "pen", "cup"];
/** Union of the self-drawn linear icon ids. */
export type LineIconId = (typeof LINE_ICON_IDS)[number];
/**
 * Every preset icon id, ordered by family: frozen Host presets, research,
 * extra Host glyphs, self-drawn linear. The picker sections follow this order.
 */
export declare const GROUP_ICON_IDS: readonly ["folder", "workspace", "code", "plugin", "skill", "data", "database", "api", "plan", "goal", "light", "globe", "archive", "branch", "users", "clock", "shield", "checklist", "sparkle", "tree", "chat", "search", "settings", "document", "edit", "think", "agent", "browse", "context", "link", "share", "user", "send", "attachment", "download", "play", "design", "moon", "monitor", "gauge", "queue", "notes", "inspect", "help", "info", "alarm", "compare", "done", "pin", "microphone", "test-tube", "flask", "pipette", "dropper", "stirrer", "hotplate", "centrifuge", "balance", "atom", "molecule", "lattice", "layered", "framework", "thin-film", "fiber", "hydrogel", "microscope", "xrd", "spectrum", "tensile", "electrode", "iv-curve", "illumination", "temperature", "humidity", "actuator", "flex-sensor", "battery", "terminal", "keyboard", "layers", "save", "copy", "refresh", "files-diff", "archive-check", "unarchive", "agents", "apps-add", "project-add", "flat-list", "quote", "screenshot", "window", "panel-left", "wifi", "remote-connection", "hub", "speaker", "like", "eye", "mail-read", "upload", "enhance", "sliders-two", "plugin-pinwheel", "warning-triangle", "trash", "right-up", "compact", "cursor", "drag-handle", "fullscreen", "check", "pause", "wrap-lines", "palette", "book", "home", "heart", "star", "camera", "chart", "music", "gamepad", "map-pin", "calendar", "bell", "rocket", "bulb", "leaf", "lock", "cloud", "health", "graduation", "briefcase", "wallet", "tag", "pen", "cup"];
/** Derived from the shared registry so host validation and UI cannot drift. */
export type GroupIconId = (typeof GROUP_ICON_IDS)[number];
/**
 * Presentation metadata for one group. Every field optional.
 *
 * The explicit `| undefined` on each field is what lets a UI patch clear a
 * value (`pruneAppearance` then drops it): under `exactOptionalPropertyTypes`
 * a bare `color?: GroupColor` would reject `{ color: undefined }`.
 */
export interface CategoryAppearance {
    /** Palette id; the CSS palette lives in styles.css `[data-wg-color]`. */
    color?: GroupColor | undefined;
    /** `GroupIconId` preset id, or a short glyph (1–4 Unicode code points, emoji/latin). */
    icon?: string | undefined;
    /** Pinned groups sort before unpinned ones (within the manual order). */
    pinned?: boolean | undefined;
}
/** The full sidecar configuration (mirrors workspace-groups.yaml). */
export interface GroupsConfig {
    /** Category folders, in render order. First match wins. */
    categories: GroupCategory[];
    /**
     * Runtime grouping overlay (manual groups + per-workspace overrides).
     * Optional: the YAML file itself never carries it — the host GET route
     * merges it from `workspace-groups.manual.json`, and the browser PUT route
     * replaces it whole.
     */
    manual?: ManualGroups;
}
/**
 * Runtime-managed grouping overlay: groups created in the sidebar UI plus
 * per-workspace category overrides and user-controlled ordering. Owned by the
 * plugin (JSON sidecar, `$DSH_HOME/workspace-groups.manual.json`), never
 * written back into the operator YAML.
 *
 * All new fields are optional for backward compatibility (files written by
 * older plugin versions keep working); rendering falls back to sensible
 * defaults when they are absent. Note that an older plugin version writes the
 * whole file back, which silently drops fields it does not know about — e.g.
 * `appearance` (group color / icon / pin) is lost after a downgrade.
 */
export interface ManualGroups {
    /**
     * Monotonic write counter, owned by the host (same contract as the folder
     * overlay): a PUT whose revision does not match the stored one is
     * rejected with 409 instead of silently overwriting another window's
     * edits. Absent in files written before revisions existed — read as 0.
     */
    revision?: number;
    /**
     * Manually created category folder names. These have no rules — they render
     * even while empty (a new group appears before anything is dragged into
     * it) and hold only workspaces assigned to them.
     */
    categories: string[];
    /**
     * Per-workspace category override, keyed by workspace id. Value is a
     * category display name (rule or manual), or `null` to force the workspace
     * into the uncategorized bucket even when a rule would match. An absent
     * key means "classify by rules".
     */
    assignments: Record<string, string | null>;
    /**
     * Display order of all category keys (rule display names + manual names).
     * The uncategorized bucket is never listed — it always renders last.
     * Absent = rule categories first (YAML order), manual groups appended in
     * creation order.
     */
    categoryOrder?: string[];
    /**
     * Per-category ordered workspace ids (user drag-reorder within a group).
     * Keyed by category display name; absent key = host registration order.
     */
    workspaceOrder?: Record<string, string[]>;
    /**
     * Rule category rename overrides: original YAML rule category name →
     * display name (UI rename of a rule group). Rules still classify by the
     * original name; only the rendered label/keys change.
     */
    renamed?: Record<string, string>;
    /**
     * Rule category original names hidden by a UI delete. Hidden rules are
     * inert: workspaces matching them become top-level (ungrouped).
     */
    hidden?: string[];
    /**
     * Per-group presentation, keyed by category DISPLAY name (same key space as
     * `categoryOrder`). Optional per field; an absent group has no presentation.
     * Dangling keys (a YAML category that no longer exists) are tolerated on read
     * and on write — see validateManualGroups.
     */
    appearance?: Record<string, CategoryAppearance>;
}
/**
 * Legacy label of the fallback bucket. The top-level (ungrouped) concept
 * replaced the rendered "未分类" bucket: workspaces in no group render as
 * top-level rows beside the group folders. The constant survives for data
 * compatibility (reserved name, assignment null marker).
 */
export declare const UNCATEGORIZED_LABEL = "\u672A\u5206\u7C7B";
/**
 * Reserved key under `workspaceOrder` holding the manual order of TOP-LEVEL
 * (ungrouped) project rows. Distinct from any real group display name (a group
 * may not be named this), so it can never collide; the top-level list's order
 * is preserved exactly like a group's, and top-level rows can be reordered by
 * dragging.
 */
export declare const TOP_LEVEL_ORDER_KEY = "__topLevel__";
/** Normalize a path for prefix matching: trailing slashes stripped. */
export declare function normalizePath(path: string): string;
````
