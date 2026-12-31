import type { Guild } from "discord.js";
import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "guildChannelIDs",
    description:
        "Returns channel IDs from a guild's cache, or the current guild when omitted",
    type: FunctionType.Getter,
    output: ArgType.Json,
    brackets: false,
    args: [
        {
            name: "guild ID",
            description: "The guild whose cached channel IDs to return",
            type: ArgType.Guild,
            allow: [ArgType.Guild, ArgType.Snowflake, ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [guild]) {
        const code = this.code.fn<
            [AntamClient, string | Guild | null | undefined]
        >(
            [
                this.code.reserved("client"),
                `${guild.code} || ${this.code.reserved("discord")}.guild`,
            ],
            (client, target) => {
                const resolved =
                    typeof target === "string"
                        ? client.guilds.cache.get(target)
                        : target;
                return resolved
                    ? Array.from(resolved.channels.cache.keys())
                    : [];
            },
        );
        return this.successJSON(ctx, { json: code }, ArgType.Json);
    },
});
