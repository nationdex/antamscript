"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
const imported_1 = require("../../../../discordjs/imported");
exports.default = new structure_1.AntamFunction({
    name: "interactionUpdate",
    description: "Updates the message for a message component interaction",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "content",
            description: "The updated message content",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [...(0, imported_1.getDiscordImportedFunctions)("interactionUpdate")],
    transpile(ctx, [content]) {
        return this.success(ctx, "void", `await f$interactionUpdate(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction, ${content.code})`);
    },
});
//# sourceMappingURL=interactionUpdate.js.map