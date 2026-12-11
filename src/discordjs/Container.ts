import { Channel, EmbedBuilder, MessageFlags, MessageReplyOptions, TextChannel } from "discord.js";

import { Code } from "../structure";
import { Sendable } from "./typings";

export type DiscordContainer = Partial<{
  embeds: EmbedBuilder[];
  content: string;

  deleteIn: number;
  edit: boolean;

  channel: Channel;
  silent: boolean;
}>;

export type DiscordContainerMessageOptions = {
  content?: string;
  embeds?: EmbedBuilder[];
  flags?: MessageFlags.SuppressNotifications;
};

export function getDiscordContainerMessageOptions(
  container: DiscordContainer | undefined,
  content?: string,
): DiscordContainerMessageOptions {
  const resolvedContent = content ?? container?.content;

  return {
    flags: container?.silent ? MessageFlags.SuppressNotifications : undefined,
    content: resolvedContent?.trim() ? resolvedContent : undefined,
    embeds: container?.embeds ?? [],
  };
}

export function hasDiscordContainerMessage(options: DiscordContainerMessageOptions): boolean {
  return !!options.content?.trim() || !!options.embeds?.length;
}

type Tail<T extends any[]> = T extends [any, ...infer R] ? R : [];

type ContainerFunctionMap = {
  reset: (ctx: ContainerFunctionContext) => void;

  getOptions: <T = MessageReplyOptions>(ctx: ContainerFunctionContext, content?: string) => T;

  isValidMessage: (ctx: ContainerFunctionContext, options: MessageReplyOptions) => boolean;

  embed: (ctx: ContainerFunctionContext, index: number) => EmbedBuilder;

  content: (ctx: ContainerFunctionContext, value?: string) => string | undefined;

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
      : (...args: Tail<Parameters<ContainerFunctionMap[K]>>) => ReturnType<ContainerFunctionMap[K]>;
  };
};

export const containerFunctions = {
  reset: ({ container }) => {
    container.content = "";
    container.embeds = [];

    container.deleteIn = undefined;
    container.edit = undefined;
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

    const resolvedContent = content ?? container.content;

    return {
      flags: flags.length === 0 ? undefined : flags,
      content: resolvedContent?.trim() ? resolvedContent : undefined,
      embeds: container.embeds ?? [],
    } as T;
  },

  isValidMessage: ({}, options: MessageReplyOptions) => {
    return !!options.content?.trim() || !!options.embeds?.length;
  },

  embed: ({ container, djs }, index: number) => {
    if (!container.embeds) container.embeds = [];
    return (container.embeds[index] ??= new djs.EmbedBuilder());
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
      res = container.edit ? obj.edit(options as any) : (obj.channel as TextChannel).send(options);
    } else if (obj instanceof djs.BaseChannel && obj.isTextBased()) {
      res = (obj as TextChannel).send(options);
    } else if (obj instanceof djs.User) {
      res = obj.send(options);
    } else if (
      obj &&
      typeof (obj as { send?: unknown }).send === "function" &&
      (typeof (obj as { isTextBased?: unknown }).isTextBased !== "function" ||
        (obj as { isTextBased: () => boolean }).isTextBased())
    ) {
      res = (obj as TextChannel).send(options);
    } else {
      res = Promise.resolve(null);
    }

    const result = (await res.catch(() => {})) as T;

    if (container.deleteIn && result instanceof djs.Message) {
      setTimeout(() => {
        result.delete().catch(() => {});
      }, container.deleteIn);
    }

    cfns.reset();

    return result;
  },
} satisfies ContainerFunctionMap;

export type GetDiscordContainerFunctionType<Name extends keyof ContainerFunctionMap> =
  ContainerFunctionContext["cfns"][Name];

export const discordContainerFunctionsCode = Object.entries(containerFunctions)
  .map(([name, fn]) => {
    return fn
      .toString()
      .replace(
        /^(async\s*)?\(\s*\{[^}]*\}\s*(?:,\s*)?/,
        (_, asyncPrefix, comma) => `${asyncPrefix ?? ""}function discord$${name}(`,
      )
      .replace(/^\(/, `function discord$${name}(`)
      .replace(/\)\s*=>/, ")")
      .replaceAll("djs.", Code.module("discord.js") + ".")
      .replaceAll("cfns.", "discord$");
  })
  .join("\n");
