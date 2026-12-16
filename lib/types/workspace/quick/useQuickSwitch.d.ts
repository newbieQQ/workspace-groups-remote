import type { WorkspaceGroupsKey } from '../ui/locales.ts';
type Row = {
    id: string;
    keys: string[];
    aria?: string;
    issue?: string | null;
    conflicts?: string[];
};
type Binding = {
    code: string;
    modifiers: string[];
};
export interface SidebarShortcuts {
    catalog: {
        getSnapshot(): readonly Row[];
        subscribe(listener: () => void): () => void;
    };
    register(command: {
        id: string;
        label: () => string;
        aliases: string[];
        defaults: Record<string, Binding>;
        regions: string[];
        modals: string[];
        resolve(ctx: {
            modal: string | null;
            region: string;
        }): {
            status: 'pass';
        } | {
            status: 'handled';
            run(): void;
        };
    }): () => void;
}
export declare function useQuickSwitch(service?: SidebarShortcuts, t?: (key: WorkspaceGroupsKey) => string): readonly [boolean, import("react").Dispatch<import("react").SetStateAction<boolean>>, {
    text: string;
    aria: string | undefined;
}, {
    text: string;
    aria: string | undefined;
}];
export declare function quickSwitchTrigger(open: boolean, aria?: string): {
    'aria-keyshortcuts': string | undefined;
    'aria-expanded': boolean;
    'aria-controls': string | undefined;
};
export {};
