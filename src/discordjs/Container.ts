import {
    ActionRowBuilder,
    ButtonBuilder,
    Channel,
    EmbedBuilder,
    MessageFlags,
    MessageReplyOptions,
    TextChannel,
} from "discord.js";
import type {
    AutocompleteInteraction,
    ButtonStyle,
    MessageActionRowComponentBuilder,
} from "discord.js";

import { Code } from "../structure";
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

export function getDiscordContainerMessageOptions(
    container: DiscordContainer | undefined,
    content?: string,
): DiscordContainerMessageOptions {
    const resolvedContent = content ?? container?.content;

    return {
        flags: container?.silent
            ? MessageFlags.SuppressNotifications
            : undefined,
        content: resolvedContent?.trim() ? resolvedContent : undefined,
        embeds: container?.embeds ?? [],
        components: container?.components?.length
            ? container.components
            : undefined,
    };
}

export function hasDiscordContainerMessage(
    options: DiscordContainerMessageOptions,
): boolean {
    return (
        !!options.content?.trim() ||
        !!options.embeds?.length ||
        !!options.components?.length
    );
}

type Tail<T extends any[]> = T extends [any, ...infer R] ? R : [];

type ContainerFunctionMap = {
    reset: (ctx: ContainerFunctionContext) => void;

    getOptions: <T = MessageReplyOptions>(
        ctx: ContainerFunctionContext,
        content?: string,
    ) => T;

    isValidMessage: (
        ctx: ContainerFunctionContext,
        options: MessageReplyOptions,
    ) => boolean;

    embed: (ctx: ContainerFunctionContext, index: number) => EmbedBuilder;

    addActionRow: (ctx: ContainerFunctionContext) => void;

    addButton: (
        ctx: ContainerFunctionContext,
        label: string,
        customId: string,
        style?: ButtonStyle | string | null,
        disabled?: boolean | null,
    ) => void;

    content: (
        ctx: ContainerFunctionContext,
        value?: string,
    ) => string | undefined;

    sendMessage: <T>(
        ctx: ContainerFunctionContext,
        obj: Sendable,
        content?: string,
    ) => Promise<T | null>;
};

type ContainerFunctionContext = {
    container: DiscordContainer;
    djs: typeof import("discord.js");

    cfns: {
        [K in keyof ContainerFunctionMap]: K extends "getOptions"
            ? <T = MessageReplyOptions>(content?: string) => T
            : (
                  ...args: Tail<Parameters<ContainerFunctionMap[K]>>
              ) => ReturnType<ContainerFunctionMap[K]>;
    };
};

export const containerFunctions = {
    reset: ({ container }) => {
        container.content = "";
        container.embeds = [];
        container.components = [];

        container.deleteIn = undefined;
        container.edit = undefined;
        container.update = undefined;
        container.followUp = undefined;
        container.ephemeral = false;
        container.forceNewActionRow = false;
        container.channel = undefined;
        container.silent = false;
    },

    getOptions: <T = MessageReplyOptions>(
        { container, djs }: ContainerFunctionContext,
        content?: string,
    ): T => {
        const flags = new Array<MessageFlags>();

        if (container.silent) {
            flags.push(djs.MessageFlags.SuppressNotifications);
        }
        if (container.ephemeral) {
            flags.push(djs.MessageFlags.Ephemeral);
        }

        const resolvedContent = content ?? container.content;

        return {
            flags: flags.length === 0 ? undefined : flags,
            content: resolvedContent?.trim() ? resolvedContent : undefined,
            embeds: container.embeds ?? [],
            components: container.components?.length
                ? container.components
                : undefined,
        } as T;
    },

    isValidMessage: ({}, options: MessageReplyOptions) => {
        return (
            !!options.content?.trim() ||
            !!options.embeds?.length ||
            !!options.components?.length
        );
    },

    embed: ({ container, djs }, index: number) => {
        if (!container.embeds) container.embeds = [];
        return (container.embeds[index] ??= new djs.EmbedBuilder());
    },

    addActionRow: ({ container }) => {
        container.forceNewActionRow = true;
    },

    addButton: ({ container, djs }, label, customId, style, disabled) => {
        if (!label.trim() || label.length > 80) {
            throw new Error("Button labels must contain 1 to 80 characters.");
        }
        if (!customId || customId.length > 100) {
            throw new Error(
                "Button custom IDs must contain 1 to 100 characters.",
            );
        }

        let buttonStyle: ButtonStyle;
        if (typeof style === "string")
            switch (style?.toLowerCase() ?? "primary") {
                case "primary":
                    buttonStyle = djs.ButtonStyle.Primary;
                    break;
                case "secondary":
                    buttonStyle = djs.ButtonStyle.Secondary;
                    break;
                case "success":
                    buttonStyle = djs.ButtonStyle.Success;
                    break;
                case "danger":
                    buttonStyle = djs.ButtonStyle.Danger;
                    break;
                default:
                    throw new Error(
                        "Button style must be primary, secondary, success, or danger.",
                    );
            }
        else {
            buttonStyle = style ?? djs.ButtonStyle.Primary;
        }

        container.components ??= [];
        let row = container.components.at(-1);
        if (!row || row.components.length >= 5 || container.forceNewActionRow) {
            if (container.components.length >= 5) {
                if (
                    container.forceNewActionRow &&
                    row &&
                    row.components.length < 5
                ) {
                    throw new Error(
                        "A Discord message cannot contain more than 5 action rows.",
                    );
                }
                throw new Error(
                    "A Discord message cannot contain more than 25 buttons.",
                );
            }
            row = new djs.ActionRowBuilder<ButtonBuilder>();
            container.components.push(row);
        }
        container.forceNewActionRow = false;

        row.addComponents(
            new djs.ButtonBuilder()
                .setLabel(label)
                .setCustomId(customId)
                .setStyle(buttonStyle)
                .setDisabled(disabled === true),
        );
    },

    content: ({ container }, value?: string) => {
        container.content = value || undefined;
        return container.content;
    },

    sendMessage: async <T>(
        { container, cfns, djs }: ContainerFunctionContext,
        obj: Sendable,
        content?: string,
    ): Promise<T | null> => {
        if (content !== undefined) {
            container.content = content || undefined;
        }

        let res: Promise<unknown>;

        const options = cfns.getOptions<MessageReplyOptions>();

        if (!cfns.isValidMessage(options)) {
            cfns.reset();
            return null;
        }

        if (container.channel && container.channel.isTextBased()) {
            res = (container.channel as TextChannel).send(options);
        } else if (obj instanceof djs.Message) {
            res = container.edit
                ? obj.edit(options as any)
                : (obj.channel as TextChannel).send(options);
        } else if (obj instanceof djs.BaseInteraction) {
            if (obj.isRepliable()) {
                res = obj[
                    (container.followUp
                        ? "followUp"
                        : obj.deferred || obj.replied
                          ? "editReply"
                          : container.update
                            ? "update"
                            : "reply") as "reply"
                ](options as any);
            } else {
                throw new TypeError("Interaction cannot be replied to.");
            }
        } else if (obj instanceof djs.BaseChannel && obj.isTextBased()) {
            res = (obj as TextChannel).send(options);
        } else if (obj instanceof djs.User) {
            res = obj.send(options);
        } else if (
            obj &&
            typeof (obj as { send?: unknown }).send === "function" &&
            (typeof (obj as { isTextBased?: unknown }).isTextBased !==
                "function" ||
                (obj as { isTextBased: () => boolean }).isTextBased())
        ) {
            res = (obj as TextChannel).send(options);
        } else {
            res = Promise.resolve(null);
        }

        const result = (await res) as T;

        if (container.deleteIn && result instanceof djs.Message) {
            setTimeout(() => {
                result.delete().catch(() => {});
            }, container.deleteIn);
        }

        cfns.reset();

        return result;
    },
} satisfies ContainerFunctionMap;

export type GetDiscordContainerFunctionType<
    Name extends keyof ContainerFunctionMap,
> = ContainerFunctionContext["cfns"][Name];

export const discordContainerFunctionsCode = Object.entries(containerFunctions)
    .map(([name, fn]) => {
        return fn
            .toString()
            .replace(
                /^(async\s*)?\(\s*\{[^}]*\}\s*(?:,\s*)?/,
                (_, asyncPrefix, comma) =>
                    `${asyncPrefix ?? ""}function discord$${name}(`,
            )
            .replace(/^\(/, `function discord$${name}(`)
            .replace(/\)\s*=>/, ")")
            .replaceAll("djs.", Code.module("discord.js") + ".")
            .replaceAll("cfns.", "discord$");
    })
    .join("\n");
