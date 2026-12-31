"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
const imported_1 = require("../../../../discordjs/imported");
exports.default = new structure_1.AntamFunction({
    name: "interactionFollowUp",
    description: "Sends a follow-up message to an interaction",
    type: structure_1.FunctionType.FunctionGetter,
    output: [structure_1.ArgType.Snowflake, "void"],
    brackets: false,
    args: [
        {
            name: "content",
            description: "The follow-up content",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "return message ID",
            description: "Whether to return the sent message ID",
            type: structure_1.ArgType.Boolean,
            allow: structure_1.AllowedArgTypePreset.Boolean,
            required: false,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [...(0, imported_1.getDiscordImportedFunctions)("interactionFollowUp")],
    async transpile(ctx, [content, returnMessageID]) {
        ctx.flagDiscordContainerFunctions();
        const call = this.code.fn([
            this.code.reserved("context"),
            "f$interactionFollowUp",
            `${this.code.reserved("discord")}.interaction`,
            content?.code ?? "undefined",
            returnMessageID?.code ?? "undefined",
        ], (context, sendFollowUp, interaction, messageContent, shouldReturnMessageID) => sendFollowUp(context, interaction, messageContent ?? context.content, shouldReturnMessageID ?? false));
        return this.success(ctx, [structure_1.ArgType.Snowflake, "void"], `await ${call}`);
    },
});
//# sourceMappingURL=interactionFollowUp.js.map