import type { Guild } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";
import type { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
    name: "guildBotCount",
    description: "Returns the bot count in a guild",
    type: FunctionType.Getter,
    output: ArgType.Number,
    brackets: false,
    args: [
        {
            name: "guild",
            description: "The guild ID",
            rest: false,
            type: ArgType.Guild,
            allow: [ArgType.Guild, ArgType.Snowflake],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...getDiscordImportedFunctions("findGuild"),
        "predicateGuildByIDOrObj",
    ],
    transpile(ctx, [guild]) {
        const code = this.code.fn<
            [
                GetDiscordImportedFunctionType<"findGuild">,
                GetGlobalImportedFunctionType<"predicateGuildByIDOrObj">,
                AntamClient,
                Guild | string | null,
            ]
        >(
            [
                "f$findGuild",
                "f$predicateGuildByIDOrObj",
                this.code.reserved("client"),
                `${guild.code} || ${this.code.reserved("discord")}.guild`,
            ],
            (findGuild, predicate, client, guild) =>
                findGuild(client, (candidate) =>
                    predicate(candidate, guild as Guild | string),
                )?.members.cache.filter(
                    (member) =>
                        (member as typeof member & { bot?: boolean }).bot,
                ).size ?? 0,
        );
        return this.success(ctx, ArgType.Number, code);
    },
});
