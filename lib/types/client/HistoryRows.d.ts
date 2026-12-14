import { type ReactElement } from 'react';
import type { GroupsBrowserProps } from './contract.ts';
import type { SessionNode } from './tree.ts';
export declare function HistoryRows({ rows, current, now, t, children }: {
    rows: readonly SessionNode[];
    current: string | undefined;
    now: number;
    t: GroupsBrowserProps['t'];
    children: (row: SessionNode) => ReactElement;
}): import("react").JSX.Element;
