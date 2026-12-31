import type { Guild } from "discord.js";
import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "randomChannelID",
    description:
        "Returns a random cached channel ID, optionally limited to a guild",
    type: FunctionType.Getter,
    output: ArgType.Snowflake,
    brackets: false,
    args: [
        {
            name: "guild ID",
            description: "The guild to choose a channel from",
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
        >([this.code.reserved("client"), `${guild.code}`], (client, target) => {
            const resolved =
                typeof target === "string"
                    ? client.guilds.cache.get(target)
                    : target;
            const channel = resolved
                ? resolved.channels.cache.random()
                : client.channels.cache.random();
            return channel?.id ?? null;
        });
        return this.success(ctx, ArgType.Snowflake, code);
    },
});
