import type { Channel, Message } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import type { Context } from "../../../../structure";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "deleteMessages",
    aliases: ["deleteMessage"],
    description: "Deletes a message",
    type: FunctionType.Getter,
    output: ArgType.Number,
    brackets: true,
    args: [
        {
            name: "channel",
            description: "The channel containing the message",
            type: ArgType.Channel,
            allow: [ArgType.Channel, ArgType.Snowflake, ArgType.String],
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "messages",
            description: "The messages to delete",
            type: ArgType.Message,
            allow: [ArgType.Message, ArgType.Snowflake, ArgType.String],
            required: true,
            rest: true,
            save: false,
        },
    ],
    importFunctions: getDiscordImportedFunctions(
        "findChannelByID",
        "fetchMessage",
    ),
    async transpile(ctx, [channel, messages]) {
        const call = this.code.fn<
            [
                Context,
                GetDiscordImportedFunctionType<"findChannelByID">,
                GetDiscordImportedFunctionType<"fetchMessage">,
                AntamClient,
                string | Channel | null | undefined,
                Channel | null,
                (string | Message | null | undefined)[],
            ]
        >(
            [
                this.code.reserved("context"),
                "f$findChannelByID",
                "f$fetchMessage",
                this.code.reserved("client"),
                channel.code,
                `${this.code.reserved("discord")}.channel`,
                `${messages.code} || []`,
            ],
            async (
                context,
                findChannelByID,
                fetchMessage,
                client,
                channelInput,
                currentChannel,
                targets,
            ) => {
                const resolvedChannel = channelInput
                    ? findChannelByID(client, channelInput)
                    : currentChannel;
                let count = 0;
                for (const target of targets) {
                    const fetched = await fetchMessage(resolvedChannel, target);
                    if (fetched) {
                        await fetched
                            .delete()
                            .then(() => count++)
                            .catch(() => {});
                    }
                }
                return count;
            },
        );
        return this.success(ctx, "void", `await ${call}`);
    },
});
