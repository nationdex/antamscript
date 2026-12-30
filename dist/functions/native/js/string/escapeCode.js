"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "escapeCode",
    aliases: ["esc"],
    description: "Escapes code",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "text",
            description: "The text to escape",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: true,
            save: false,
            raw: true,
        },
    ],
    transpile(ctx, [text]) {
        return this.success(ctx, structure_1.ArgType.String, this.code.joinArguments(text.code));
    },
});
//# sourceMappingURL=escapeCode.js.map