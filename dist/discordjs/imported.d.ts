import { type Channel, type CommandInteraction, type Guild, type GuildMember, type Message, type MessageComponentInteraction, type User } from "discord.js";
import type { AntamClient } from "../core";
import type { Context } from "../structure";
import type { Sendable } from "./typings";
type ImportedFunction = (typeof ImportedDiscordFunctions)[keyof typeof ImportedDiscordFunctions];
export type InteractionResponseContext = CommandInteraction | MessageComponentInteraction;
export declare const ImportedDiscordFunctions: {
    readonly deferInteraction: (ctx: Context, interaction: InteractionResponseContext | undefined) => Promise<undefined>;
    readonly deferInteractionUpdate: (ctx: Context, interaction: InteractionResponseContext | undefined) => Promise<undefined>;
    readonly interactionReply: (ctx: Context, interaction: InteractionResponseContext | undefined, content: string, returnMessageID: boolean) => Promise<string | null>;
    readonly interactionFollowUp: (ctx: Context, interaction: InteractionResponseContext | undefined, content: string | undefined, returnMessageID: boolean) => Promise<string | null>;
    readonly interactionUpdate: (ctx: Context, interaction: InteractionResponseContext | undefined, content: string) => Promise<undefined>;
    readonly findChannelByID: (client: AntamClient, idOrChannel: string | Channel) => Channel | null;
    readonly findUserByID: (client: AntamClient, idOrUser: string | User) => User | null;
    readonly findGuildByID: (client: AntamClient, idOrGuild: string | Guild) => Guild | null;
    readonly findMessageByID: (client: AntamClient, channel: Channel, idOrMessage: string | Message) => Message<boolean> | null;
    readonly fetchMessage: (channel: Channel | null, idOrMessage: string | Message | null | undefined) => Promise<Message<boolean> | null>;
    readonly findChannel: (client: AntamClient, predicate: (channel: Channel) => boolean) => Channel | null;
    readonly findUser: (client: AntamClient, predicate: (user: User) => boolean) => User | null;
    readonly findGuild: (client: AntamClient, predicate: (guild: Guild) => boolean) => Guild | null;
    readonly resolveUser: (client: AntamClient, value: User | GuildMember | string | null | undefined) => User | null;
    readonly snowflake: (client: AntamClient, snowflake: string, parseAs: "channel" | "user" | "guild") => Channel | Guild | User | null;
    readonly sendMessage: (ctx: Context, channel: Sendable, content?: string, returnMessageID?: boolean) => Promise<string | undefined>;
};
export declare function getDiscordImportedFunctions(...names: (keyof typeof ImportedDiscordFunctions)[]): [string, ImportedFunction][];
export type GetDiscordImportedFunctionType<Name extends keyof typeof ImportedDiscordFunctions> = (typeof ImportedDiscordFunctions)[Name];
export {};
//# sourceMappingURL=imported.d.ts.map