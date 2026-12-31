import type { Guild } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";
import type { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
    name: "guildID",
    description: "Returns the guild ID, or an empty string in direct messages",
    type: FunctionType.Getter,
    output: ArgType.Snowflake,
    brackets: false,
    args: [
        {
            name: "name",
            description: "The guild name to get id",
            rest: false,
            type: ArgType.Guild,
            allow: [ArgType.Guild, ArgType.Snowflake],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...getDiscordImportedFunctions("findGuild"),
        "predicateGuildByNameOrObj",
    ],
    transpile(ctx, [name]) {
        const code = this.code.fn<
            [
                GetDiscordImportedFunctionType<"findGuild">,
                GetGlobalImportedFunctionType<"predicateGuildByNameOrObj">,
                AntamClient,
                Guild | string | null,
            ]
        >(
            [
                "f$findGuild",
                "f$predicateGuildByNameOrObj",
                this.code.reserved("client"),
                `${name.code} || ${this.code.reserved("discord")}.guild`,
            ],
            (findGuild, predicate, client, guild) =>
                findGuild(client, (candidate) =>
                    predicate(candidate, guild as Guild | string),
                )?.id ?? null,
        );
        return this.success(ctx, ArgType.Snowflake, code);
    },
});
