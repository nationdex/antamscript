import type { Channel } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import type { Context } from "../../../../structure";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "sendMessage",
    aliases: ["channelSendMessage"],
    description: "Sends a message to a channel",
    type: FunctionType.Getter,
    output: [ArgType.Message, ArgType.Snowflake, "void"],
    brackets: true,
    args: [
        {
            name: "channel ID",
            description: "The channel to send this message to",
            required: true,
            type: ArgType.Channel,
            rest: false,
            save: false,
            allow: [ArgType.Channel, ArgType.Snowflake],
        },
        {
            name: "content",
            description: "The content for the message",
            type: ArgType.String,
            rest: false,
            save: false,
            allow: AllowedArgTypePreset.String,
        },
        {
            name: "return message ID",
            description:
                "Whether to return the message id of the newly sent message",
            rest: false,
            type: ArgType.Boolean,
            allow: AllowedArgTypePreset.Boolean,
            save: false,
        },
    ],
    importFunctions: getDiscordImportedFunctions(
        "findChannelByID",
        "sendMessage",
    ),
    async transpile(ctx, [chnlID, content, returnMessageID]) {
        ctx.flagDiscordContainerFunctions();
        const call = this.code.fn<
            [
                Context,
                GetDiscordImportedFunctionType<"sendMessage">,
                GetDiscordImportedFunctionType<"findChannelByID">,
                AntamClient,
                Channel | string | null | undefined,
                string | undefined,
                boolean | undefined,
            ]
        >(
            [
                this.code.reserved("context"),
                "f$sendMessage",
                "f$findChannelByID",
                this.code.reserved("client"),
                chnlID.code,
                content.code,
                returnMessageID.code,
            ],
            (
                context,
                sendMessage,
                findChannelByID,
                client,
                channel,
                messageContent,
                shouldReturnMessageID,
            ) => {
                const resolvedChannel =
                    typeof channel === "string"
                        ? findChannelByID(client, channel)
                        : (channel ?? null);
                return sendMessage(
                    context,
                    resolvedChannel as Channel,
                    messageContent,
                    shouldReturnMessageID,
                );
            },
        );
        const code = `await ${call}`;
        return this.success(
            ctx,
            [ArgType.Message, ArgType.Snowflake, "void"],
            code,
        );
    },
});
