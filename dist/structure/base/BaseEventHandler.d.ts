import { GatewayIntentsString } from "discord.js";
import type { AntamClient } from "../../core/AntamClient";
export type AssertArgs<T> = T extends unknown[] ? T : never;
export interface IEvent<Events, T extends keyof Events> {
    name: T;
    description: string;
    listener: (this: AntamClient, ...args: AssertArgs<Events[T]>) => Promise<void> | void;
    intents?: GatewayIntentsString[];
    deprecated?: boolean;
}
export declare class BaseEventHandler<Events = Record<string, unknown[]>, T extends keyof Events = keyof Events> {
    readonly data: IEvent<Events, T>;
    constructor(data: IEvent<Events, T>);
    get listener(): (this: AntamClient, ...args: AssertArgs<Events[T]>) => Promise<void> | void;
    get description(): string;
    get name(): T;
    register(client: AntamClient): void;
}
//# sourceMappingURL=BaseEventHandler.d.ts.map