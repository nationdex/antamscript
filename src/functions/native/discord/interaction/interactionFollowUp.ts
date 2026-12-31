import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";
import type { Context } from "../../../../structure";
import type {
    GetDiscordImportedFunctionType,
    InteractionResponseContext,
} from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";

export default new AntamFunction({
    name: "interactionFollowUp",
    description: "Sends a follow-up message to an interaction",
    type: FunctionType.FunctionCall,
    output: [ArgType.Snowflake, "void"],
    brackets: false,
    args: [
        {
            name: "content",
            description: "The follow-up content",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "return message ID",
            description: "Whether to return the sent message ID",
            type: ArgType.Boolean,
            allow: AllowedArgTypePreset.Boolean,
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [...getDiscordImportedFunctions("interactionFollowUp")],
    async transpile(ctx, [content, returnMessageID]) {
        ctx.flagDiscordContainerFunctions();
        const call = this.code.fn<
            [
                Context,
                GetDiscordImportedFunctionType<"interactionFollowUp">,
                InteractionResponseContext | undefined,
                string | undefined,
                boolean | undefined,
            ]
        >(
            [
                this.code.reserved("context"),
                "f$interactionFollowUp",
                `${this.code.reserved("discord")}.interaction`,
                content?.code ?? "undefined",
                returnMessageID?.code ?? "undefined",
            ],
            (
                context,
                sendFollowUp,
                interaction,
                messageContent,
                shouldReturnMessageID,
            ) =>
                sendFollowUp(
                    context,
                    interaction,
                    messageContent ?? context.content,
                    shouldReturnMessageID ?? false,
                ),
        );
        return this.success(ctx, [ArgType.Snowflake, "void"], `await ${call}`);
    },
});
