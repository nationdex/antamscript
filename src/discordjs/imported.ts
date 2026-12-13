import type { Channel, Guild, GuildMember, Message, User } from "discord.js";
import type { AntamClient } from "../core";
import type { Context } from "../structure";
import type { Sendable } from "./typings";

type ImportedFunction = (typeof ImportedDiscordFunctions)[keyof typeof ImportedDiscordFunctions];

export const ImportedDiscordFunctions = {
  findChannelByID: (client: AntamClient, idOrChannel: string | Channel) => {
    if (!idOrChannel) return null;
    return (
      client.channels.cache.get(typeof idOrChannel === "string" ? idOrChannel : idOrChannel.id) ||
      null
    );
  },
  findUserByID: (client: AntamClient, idOrUser: string | User) => {
    return client.users.cache.get(typeof idOrUser === "string" ? idOrUser : idOrUser.id) || null;
  },
  findGuildByID: (client: AntamClient, idOrGuild: string | Guild) => {
    return (
      client.guilds.cache.get(typeof idOrGuild === "string" ? idOrGuild : idOrGuild.id) || null
    );
  },
  findMessageByID: (client: AntamClient, channel: Channel, idOrMessage: string | Message) => {
    return channel && channel.isTextBased()
      ? channel.messages.cache.get(
          typeof idOrMessage === "string" ? idOrMessage : idOrMessage.id,
        ) || null
      : null;
  },
  fetchMessage: async (
    channel: Channel | null,
    idOrMessage: string | Message | null | undefined,
  ) => {
    if (!idOrMessage) return null;
    if (typeof idOrMessage !== "string") return idOrMessage;
    if (!channel?.isTextBased() || !("messages" in channel)) return null;
    return channel.messages.fetch(idOrMessage);
  },

  findChannel: (client: AntamClient, predicate: (channel: Channel) => boolean) => {
    return client.channels.cache.find(predicate) || null;
  },
  findUser: (client: AntamClient, predicate: (user: User) => boolean) => {
    return client.users.cache.find(predicate) || null;
  },
  findGuild: (client: AntamClient, predicate: (guild: Guild) => boolean) => {
    return client.guilds.cache.find(predicate) || null;
  },

  resolveUser: (
    client: AntamClient,
    value: User | GuildMember | string | null | undefined,
  ): User | null => {
    if (!value) return null;
    if (typeof value === "string") {
      const normalized = value
        .trim()
        .replace(/^<@!?(\d+)>$/, "$1")
        .replace(/^@/, "");
      if (!normalized) return null;
      const byId = client.users.cache.get(normalized);
      if (byId) return byId;
      const lowered = normalized.toLowerCase();
      return (
        client.users.cache.find(
          (user) =>
            user.username.toLowerCase() === lowered ||
            user.globalName?.toLowerCase() === lowered ||
            user.tag.toLowerCase() === lowered,
        ) ?? null
      );
    }
    return "user" in value ? value.user : value;
  },

  snowflake: (client: AntamClient, snowflake: string, parseAs: "channel" | "user" | "guild") => {
    switch (parseAs) {
      case "channel":
        return client.channels.cache.get(snowflake) || null;
      case "user":
        return client.users.cache.get(snowflake) || null;
      case "guild":
        return client.guilds.cache.get(snowflake) || null;
      default:
        return null;
    }
  },

  sendMessage: async (
    ctx: Context,
    channel: Sendable,
    content?: string,
    returnMessageID: boolean = false,
  ) => {
    if (!channel) return ctx.customError("Channel not found");
    if (
      "isTextBased" in channel &&
      typeof channel.isTextBased === "function" &&
      !channel.isTextBased()
    ) {
      return ctx.customError("Channel is not text-based");
    }

    // @ts-expect-error will be defined at transpilation
    const fn = discord$sendMessage as (
      channel: Sendable,
      content?: string,
    ) => Promise<Message | null>;
    return fn(channel, content).then((message: Message | null) => {
      if (returnMessageID) {
        return message?.id ?? undefined;
      }
      return undefined;
    });
  },
} as const;

export function getDiscordImportedFunctions(...names: (keyof typeof ImportedDiscordFunctions)[]) {
  const functions: [string, ImportedFunction][] = [];
  for (const name of names) {
    if (name in ImportedDiscordFunctions) {
      functions.push([name, ImportedDiscordFunctions[name]]);
    }
  }
  return functions;
}

export type GetDiscordImportedFunctionType<Name extends keyof typeof ImportedDiscordFunctions> =
  (typeof ImportedDiscordFunctions)[Name];
