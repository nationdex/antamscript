import { AntamClient } from "../core/AntamClient";
type RegisteredEventHandler = {
    name: string;
    data: {
        name: string;
        description: string;
    };
    register(client: AntamClient): void;
};
export declare const NativeEventName = "AntamScriptNative";
export declare class EventsManager {
    private readonly client;
    static readonly Loaded: Partial<Record<string, Record<string, RegisteredEventHandler>>>;
    private events;
    constructor(client: AntamClient);
    register(name: string, event: RegisteredEventHandler): void;
    static loadNative(): void;
    load(name: string, ...events: (string | string[])[]): void;
    static load(name: string, path: string): void;
    static toJSON(name: string): {
        name: string;
        description: string;
    }[];
    has(handler: string, type: any): boolean;
}
export {};
//# sourceMappingURL=EventsManager.d.ts.map