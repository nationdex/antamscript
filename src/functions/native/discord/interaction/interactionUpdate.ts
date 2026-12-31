import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";

export default new AntamFunction({
    name: "interactionUpdate",
    description: "Updates the message for a message component interaction",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "content",
            description: "The updated message content",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [...getDiscordImportedFunctions("interactionUpdate")],
    transpile(ctx, [content]) {
        return this.success(
            ctx,
            "void",
            `await f$interactionUpdate(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction, ${content.code})`,
        );
    },
});
