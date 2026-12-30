import type { AntamClient } from "../../core/AntamClient";
import type { AntamFunction } from "../@internal/AntamFunction";
import type { ICustomAntamFunction } from "./CustomAntamFunction";
import type { BaseEventHandler, IEvent } from "../base/BaseEventHandler";
import { DiscordEventHandler } from "../../discordjs/DiscordEventHandler";
import type { ClientEvents } from "discord.js";
export interface IAntamExtensionEvent<TArgs extends unknown[] = unknown[]> {
    name: string;
    description: string;
    listener: (this: AntamClient, ...args: TArgs) => void | Promise<void>;
}
export declare class AntamExtensionEventHandler<TArgs extends unknown[] = unknown[]> {
    readonly data: IAntamExtensionEvent<TArgs>;
    constructor(data: IAntamExtensionEvent<TArgs>);
    get name(): string;
    register(client: AntamClient): void;
}
export interface IAntamExtension {
    name: string;
    description: string;
    version: string;
    init(client: AntamClient): void | Promise<void>;
    functions?: ICustomAntamFunction[];
    nativeFunctions?: AntamFunction[];
    events?: Array<string | BaseEventHandler<any, any> | AntamExtensionEventHandler<any>>;
}
export declare abstract class AntamExtension implements IAntamExtension {
    name: string;
    description: string;
    version: string;
    functions: ICustomAntamFunction[];
    nativeFunctions: AntamFunction[];
    events: Array<string | BaseEventHandler<any, any> | AntamExtensionEventHandler<any>>;
    static CreateEventHandler<TArgs extends unknown[]>(event: IAntamExtensionEvent<TArgs>): AntamExtensionEventHandler<TArgs>;
    static CreateDiscordEventHandler<T extends keyof ClientEvents>(event: IEvent<ClientEvents, T>): DiscordEventHandler<T>;
    init(_client: AntamClient): void | Promise<void>;
    load(client: AntamClient): Promise<void>;
}
//# sourceMappingURL=AntamExtension.d.ts.map