# workspace/history

[调用说明](../../src/workspace/history/README.md) · [模块目录](../Home.md)

由 pnpm run docs:api 从 TypeScript 声明生成。每段对应一个独立模块，路径相对于原文件。

## HistoryRows

````ts
import { type ReactElement } from 'react';
import type { GroupsBrowserProps } from '../ui/contract.ts';
import type { SessionNode } from '../sidebar/tree.ts';
export declare function HistoryRows({ rows, current, now, t, children }: {
    rows: readonly SessionNode[];
    current: string | undefined;
    now: number;
    t: GroupsBrowserProps['t'];
    children: (row: SessionNode) => ReactElement;
}): import("react").JSX.Element;
````

## history

````ts
import type { SessionNode } from '../sidebar/tree.ts';
export declare function recentSessions(rows: readonly SessionNode[], current: string | undefined, now: number): readonly SessionNode[];
````
