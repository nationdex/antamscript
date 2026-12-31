import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";

export default new AntamFunction({
    name: "interactionReply",
    description: "Replies to an interaction",
    type: FunctionType.FunctionCall,
    output: ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "content",
            description: "The reply content",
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
    importFunctions: [...getDiscordImportedFunctions("interactionReply")],
    transpile(ctx, [content, returnMessageID]) {
        return this.success(
            ctx,
            ArgType.Unknown,
            `await f$interactionReply(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction, ${content.code}, ${returnMessageID.code})`,
        );
    },
});
