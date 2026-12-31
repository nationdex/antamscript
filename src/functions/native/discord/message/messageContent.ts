import type { Channel, Message } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";
import type { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
    name: "messageContent",
    description: "Returns the original message content",
    type: FunctionType.Getter,
    output: ArgType.String,
    brackets: false,
    args: [
        {
            name: "channel ID",
            rest: false,
            required: true,
            description: "The channel to get the message from",
            type: ArgType.Channel,
            allow: [ArgType.Channel, ArgType.Snowflake],
            save: false,
        },
        {
            name: "message ID",
            description: "The message to get its content",
            rest: false,
            type: ArgType.Message,
            required: true,
            allow: [ArgType.Message, ArgType.Snowflake],
            save: false,
        },
    ],
    importFunctions: [
        ...getDiscordImportedFunctions("findMessageByID", "findChannel"),
        "predicateChannelByIDOrObj",
    ],
    transpile(ctx, [chnl, msg]) {
        const code = this.code.fn<
            [
                GetDiscordImportedFunctionType<"findMessageByID">,
                GetDiscordImportedFunctionType<"findChannel">,
                GetGlobalImportedFunctionType<"predicateChannelByIDOrObj">,
                AntamClient,
                Channel | string | null,
                Message | string,
                string,
            ]
        >(
            [
                "f$findMessageByID",
                "f$findChannel",
                "f$predicateChannelByIDOrObj",
                this.code.reserved("client"),
                `${chnl.code} || ${this.code.reserved("discord")}.channel`,
                msg.code,
                `${this.code.reserved("discord")}.message?.content ?? ""`,
            ],
            (
                findMessageByID,
                findChannel,
                predicate,
                client,
                channel,
                message,
                fallback,
            ) =>
                findMessageByID(
                    client,
                    findChannel(client, (candidate) =>
                        predicate(candidate, channel as Channel | string),
                    ) as Channel,
                    message,
                )?.content ?? fallback,
        );
        return this.success(ctx, ArgType.String, code);
    },
});
