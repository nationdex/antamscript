"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "argCount",
    aliases: ["argsCount"],
    description: "Counts the number of args in a message",
    type: structure_1.FunctionType.Getter,
    brackets: false,
    args: [
        {
            name: "text",
            description: "Text to count arguments",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: true,
        },
    ],
    output: structure_1.ArgType.Number,
    importFunctions: [
        [
            "argCount",
            (text) => {
                if (!text)
                    return 0;
                if (Array.isArray(text))
                    return text.length;
                return text.trim().split(/ +/).filter(Boolean).length;
            },
        ],
    ],
    transpile(ctx, [text]) {
        const code = this.code.fn([
            "f$argCount",
            text.variable,
            `${this.code.reserved("discord")}.args`,
        ], (count, text, args) => count(text ?? args));
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=argCount.js.map