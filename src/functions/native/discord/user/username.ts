import type { User } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "username",
    description: "Returns a cached user's username",
    type: FunctionType.Getter,
    output: ArgType.String,
    brackets: false,
    args: [
        {
            name: "user ID",
            description:
                "The user ID, or the current message author when omitted",
            type: ArgType.User,
            allow: [ArgType.User, ArgType.Snowflake, ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: getDiscordImportedFunctions("findUserByID"),
    transpile(ctx, [user]) {
        const code = this.code.fn<
            [
                GetDiscordImportedFunctionType<"findUserByID">,
                AntamClient,
                string | User | undefined,
            ]
        >(
            [
                "f$findUserByID",
                this.code.reserved("client"),
                `${user.code} || ${this.code.reserved("discord")}.message.author`,
            ],
            (findUserByID, client, target) =>
                (target ? findUserByID(client, target) : null)?.username ?? "",
        );
        return this.success(ctx, ArgType.String, code);
    },
});
