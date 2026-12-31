import { Client, ClientEvents, ClientOptions, IntentsBitField } from "discord.js";
import type { Message } from "discord.js";
import { CustomFunctionManager, AntamExtensionManager, EventsManager, NativeCommandManager, ApplicationCommandManager } from "../managers";
import type { AntamExtension } from "../structure/antam/AntamExtension";
import { TranspiledResult } from "./Transpiler";
import { DebugFunction } from "../structure/@internal/TranspiledFunction";
export interface IRawAntamClientOptions extends ClientOptions {
    commands?: string;
    functions?: string;
    prefixes?: string[];
    prefixCaseInsensitive?: boolean;
    events?: (keyof ClientEvents)[];
    mobile?: boolean;
    allowBots?: boolean;
    token?: string;
    extensions?: AntamExtension[];
    customDebug?: DebugFunction;
}
export interface IAntamClientOptions extends Omit<IRawAntamClientOptions, "prefixes"> {
    prefixes: TranspiledResult[];
}
export declare class AntamClient extends Client<true> {
    #private;
    options: (Omit<ClientOptions, "intents"> & {
        intents: IntentsBitField;
    }) & IAntamClientOptions;
    readonly events: EventsManager;
    readonly commands: NativeCommandManager;
    readonly applicationCommands: ApplicationCommandManager;
    readonly functions: CustomFunctionManager;
    readonly extensions: AntamExtensionManager;
    [x: PropertyKey]: unknown;
    constructor(options: IRawAntamClientOptions);
    get<T>(key: string): T;
    get version(): string;
    getPrefix(message: Message): Promise<string | null>;
    login(token?: string | undefined): Promise<string>;
}
//# sourceMappingURL=AntamClient.d.ts.map