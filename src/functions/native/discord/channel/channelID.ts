import { Channel } from "discord.js";
import { AntamClient } from "../../../../core";
import {
    getDiscordImportedFunctions,
    GetDiscordImportedFunctionType,
} from "../../../../discordjs/imported";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";
import { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
    name: "channelID",
    description: "Returns the channel's id",
    type: FunctionType.Getter,
    output: ArgType.Snowflake,
    brackets: false,
    args: [
        {
            name: "name",
            description: "The channel name to get the channel",
            rest: false,
            type: ArgType.Channel,
            allow: [ArgType.Channel, ArgType.String],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...getDiscordImportedFunctions("findChannel"),
        "predicateChannelByNameOrObj",
    ],
    transpile(ctx, [name]) {
        const code = this.code.fn<
            [
                GetDiscordImportedFunctionType<"findChannel">,
                GetGlobalImportedFunctionType<"predicateChannelByNameOrObj">,
                AntamClient,
                Channel,
            ]
        >(
            [
                "f$findChannel",
                "f$predicateChannelByNameOrObj",
                this.code.reserved("client"),
                `${name.code} ?? ${this.code.reserved("discord")}.channel`,
            ],
            (f, predicate, client, chnl) => {
                return (
                    f(client, (channel) => predicate(channel, chnl))?.id ?? null
                );
            },
        );
        return this.success(ctx, ArgType.Snowflake, code);
    },
});
