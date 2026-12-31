"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
const imported_1 = require("../../../../discordjs/imported");
exports.default = new structure_1.AntamFunction({
    name: "interactionReply",
    description: "Replies to an interaction",
    type: structure_1.FunctionType.FunctionGetter,
    output: structure_1.ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "content",
            description: "The reply content",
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
    importFunctions: [...(0, imported_1.getDiscordImportedFunctions)("interactionReply")],
    transpile(ctx, [content, returnMessageID]) {
        return this.success(ctx, structure_1.ArgType.Unknown, `await f$interactionReply(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction, ${content.code}, ${returnMessageID.code})`);
    },
});
//# sourceMappingURL=interactionReply.js.map