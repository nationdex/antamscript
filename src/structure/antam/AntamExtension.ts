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

export class AntamExtensionEventHandler<TArgs extends unknown[] = unknown[]> {
    public constructor(public readonly data: IAntamExtensionEvent<TArgs>) {}

    public get name(): string {
        return this.data.name;
    }

    public register(client: AntamClient): void {
        client.extensions.on(this.name, this.data.listener.bind(client));
    }
}

export interface IAntamExtension {
    name: string;
    description: string;
    version: string;
    init(client: AntamClient): void | Promise<void>;
    functions?: ICustomAntamFunction[];
    nativeFunctions?: AntamFunction[];
    events?: Array<
        string | BaseEventHandler<any, any> | AntamExtensionEventHandler<any>
    >;
}

export abstract class AntamExtension implements IAntamExtension {
    public name: string = "AntamExtension";
    public description: string = "";
    public version: string = "1.0.0";
    public functions: ICustomAntamFunction[] = [];
    public nativeFunctions: AntamFunction[] = [];
    public events: Array<
        string | BaseEventHandler<any, any> | AntamExtensionEventHandler<any>
    > = [];

    public static CreateEventHandler<TArgs extends unknown[]>(
        event: IAntamExtensionEvent<TArgs>,
    ): AntamExtensionEventHandler<TArgs> {
        return new AntamExtensionEventHandler(event);
    }

    public static CreateDiscordEventHandler<T extends keyof ClientEvents>(
        event: IEvent<ClientEvents, T>,
    ): DiscordEventHandler<T> {
        return new DiscordEventHandler(event);
    }

    public init(_client: AntamClient): void | Promise<void> {}

    public async load(client: AntamClient): Promise<void> {
        if (this.functions.length) {
            await client.functions.add(...this.functions);
        }

        if (this.nativeFunctions.length) {
            client.functions.addNative(...this.nativeFunctions);
        }

        for (const event of this.events) {
            if (typeof event === "string") {
                client.events.load(this.name, event);
            } else if (event instanceof AntamExtensionEventHandler) {
                event.register(client);
            } else {
                client.events.register(this.name, event);
                client.events.load(this.name, event.name as string);
            }
        }

        await this.init(client);
    }
}
