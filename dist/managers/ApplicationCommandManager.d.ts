import type { ApplicationCommandDataResolvable, Guild, RESTPostAPIApplicationCommandsJSONBody, ContextMenuCommandBuilder, SlashCommandBuilder, SlashCommandOptionsOnlyBuilder, SlashCommandSubcommandsOnlyBuilder } from "discord.js";
import type { AntamClient } from "../core/AntamClient";
import type { TranspiledResult } from "../core/Transpiler";
export declare enum RegistrationType {
    Global = 0,
    Guild = 1,
    All = 2
}
export declare const ApplicationCommandRegistrationType: typeof RegistrationType;
export type ApplicationCommandRegistrationType = RegistrationType;
export interface IApplicationCommandData {
    data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder | SlashCommandSubcommandsOnlyBuilder | ContextMenuCommandBuilder | RESTPostAPIApplicationCommandsJSONBody;
    code?: string;
    type?: RegistrationType;
    independent?: boolean;
    path?: string | null;
    transpiled?: TranspiledResult | null;
    transpiledPromise?: Promise<TranspiledResult>;
}
export declare class ApplicationCommandManager {
    readonly client: AntamClient;
    private readonly commands;
    constructor(client: AntamClient);
    get count(): number;
    add(...values: (IApplicationCommandData | IApplicationCommandData[])[]): void;
    get(name: string): IApplicationCommandData | undefined;
    get all(): IApplicationCommandData[];
    toArray(): IApplicationCommandData[];
    private transpileCommands;
    toJSON(type?: ApplicationCommandRegistrationType): ApplicationCommandDataResolvable[];
    registerGlobal(): Promise<unknown>;
    registerGuild(guild: Guild): Promise<unknown>;
}
//# sourceMappingURL=ApplicationCommandManager.d.ts.map