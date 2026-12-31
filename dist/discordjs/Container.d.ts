import { ActionRowBuilder, Channel, EmbedBuilder, MessageFlags, MessageReplyOptions } from "discord.js";
import type { ButtonStyle, MessageActionRowComponentBuilder } from "discord.js";
import { Sendable } from "./typings";
export type DiscordContainer = Partial<{
    embeds: EmbedBuilder[];
    components: ActionRowBuilder<MessageActionRowComponentBuilder>[];
    content: string;
    deleteIn: number;
    edit: boolean;
    update: boolean;
    followUp: boolean;
    ephemeral: boolean;
    forceNewActionRow: boolean;
    channel: Channel;
    silent: boolean;
}>;
export type DiscordContainerMessageOptions = {
    content?: string;
    embeds?: EmbedBuilder[];
    components?: ActionRowBuilder<MessageActionRowComponentBuilder>[];
    flags?: MessageFlags.SuppressNotifications;
};
export declare function getDiscordContainerMessageOptions(container: DiscordContainer | undefined, content?: string): DiscordContainerMessageOptions;
export declare function hasDiscordContainerMessage(options: DiscordContainerMessageOptions): boolean;
type Tail<T extends any[]> = T extends [any, ...infer R] ? R : [];
type ContainerFunctionMap = {
    reset: (ctx: ContainerFunctionContext) => void;
    getOptions: <T = MessageReplyOptions>(ctx: ContainerFunctionContext, content?: string) => T;
    isValidMessage: (ctx: ContainerFunctionContext, options: MessageReplyOptions) => boolean;
    embed: (ctx: ContainerFunctionContext, index: number) => EmbedBuilder;
    addActionRow: (ctx: ContainerFunctionContext) => void;
    addButton: (ctx: ContainerFunctionContext, label: string, customId: string, style?: ButtonStyle | string | null, disabled?: boolean | null) => void;
    content: (ctx: ContainerFunctionContext, value?: string) => string | undefined;
    sendMessage: <T>(ctx: ContainerFunctionContext, obj: Sendable, content?: string) => Promise<T | null>;
};
type ContainerFunctionContext = {
    container: DiscordContainer;
    djs: typeof import("discord.js");
    cfns: {
        [K in keyof ContainerFunctionMap]: K extends "getOptions" ? <T = MessageReplyOptions>(content?: string) => T : (...args: Tail<Parameters<ContainerFunctionMap[K]>>) => ReturnType<ContainerFunctionMap[K]>;
    };
};
export declare const containerFunctions: {
    reset: ({ container }: ContainerFunctionContext) => void;
    getOptions: <T = MessageReplyOptions>({ container, djs }: ContainerFunctionContext, content?: string) => T;
    isValidMessage: ({}: ContainerFunctionContext, options: MessageReplyOptions) => boolean;
    embed: ({ container, djs }: ContainerFunctionContext, index: number) => EmbedBuilder;
    addActionRow: ({ container }: ContainerFunctionContext) => void;
    addButton: ({ container, djs }: ContainerFunctionContext, label: string, customId: string, style: string | ButtonStyle | null | undefined, disabled: boolean | null | undefined) => void;
    content: ({ container }: ContainerFunctionContext, value?: string) => string | undefined;
    sendMessage: <T>({ container, cfns, djs }: ContainerFunctionContext, obj: Sendable, content?: string) => Promise<T | null>;
};
export type GetDiscordContainerFunctionType<Name extends keyof ContainerFunctionMap> = ContainerFunctionContext["cfns"][Name];
export declare const discordContainerFunctionsCode: string;
export {};
//# sourceMappingURL=Container.d.ts.map