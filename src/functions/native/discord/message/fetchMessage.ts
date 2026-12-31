import type { Channel, Message } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import type { Context } from "../../../../structure";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "fetchMessage",
    description: "Fetches a message from a channel",
    type: FunctionType.Getter,
    output: ArgType.Message,
    brackets: true,
    args: [
        {
            name: "channel",
            description: "The channel containing the message",
            type: ArgType.Channel,
            allow: [ArgType.Channel, ArgType.Snowflake, ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
        {
            name: "message",
            description: "The message to fetch",
            type: ArgType.Message,
            allow: [ArgType.Message, ArgType.Snowflake, ArgType.String],
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: getDiscordImportedFunctions(
        "findChannelByID",
        "fetchMessage",
    ),
    async transpile(ctx, [channel, message]) {
        const call = this.code.fn<
            [
                Context,
                GetDiscordImportedFunctionType<"findChannelByID">,
                GetDiscordImportedFunctionType<"fetchMessage">,
                AntamClient,
                string | Channel | null | undefined,
                Channel | null,
                string | Message | null | undefined,
            ]
        >(
            [
                this.code.reserved("context"),
                "f$findChannelByID",
                "f$fetchMessage",
                this.code.reserved("client"),
                channel.code,
                `${this.code.reserved("discord")}.channel`,
                `${message.code} ?? ${this.code.reserved("discord")}.message`,
            ],
            async (
                context,
                findChannelByID,
                fetchMessage,
                client,
                channelInput,
                currentChannel,
                target,
            ) => {
                const resolvedChannel = channelInput
                    ? findChannelByID(client, channelInput)
                    : currentChannel;
                const fetched = await fetchMessage(resolvedChannel, target);
                if (!fetched)
                    return context.customError(
                        "Unable to resolve a message in that channel",
                    );
                return fetched;
            },
        );
        return this.success(ctx, ArgType.Message, `await ${call}`);
    },
});
