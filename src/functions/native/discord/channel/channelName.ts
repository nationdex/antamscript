import type { Channel } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";
import type { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
    name: "channelName",
    description: "Returns the channel name",
    type: FunctionType.Getter,
    output: ArgType.String,
    brackets: false,
    args: [
        {
            name: "channel",
            description: "The channel ID",
            rest: false,
            type: ArgType.Channel,
            allow: [ArgType.Channel, ArgType.Snowflake],
            required: true,
            save: false,
        },
    ],
    importFunctions: [
        ...getDiscordImportedFunctions("findChannel"),
        "predicateChannelByIDOrObj",
    ],
    transpile(ctx, [chnl]) {
        const code = this.code.fn<
            [
                GetDiscordImportedFunctionType<"findChannel">,
                GetGlobalImportedFunctionType<"predicateChannelByIDOrObj">,
                AntamClient,
                Channel | string | null,
            ]
        >(
            [
                "f$findChannel",
                "f$predicateChannelByIDOrObj",
                this.code.reserved("client"),
                `${chnl.code} || ${this.code.reserved("discord")}.channel`,
            ],
            (findChannel, predicate, client, channel) =>
                (
                    findChannel(client, (candidate) =>
                        predicate(candidate, channel as Channel | string),
                    ) as (Channel & { name?: string }) | null
                )?.name ?? null,
        );
        return this.success(ctx, ArgType.Snowflake, code);
    },
});
