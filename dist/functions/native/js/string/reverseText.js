"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "reverseText",
    aliases: ["reverse"],
    description: "Returns the input text in reverse order",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "text",
            description: "The text to reverse",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [text]) {
        const code = this.code.fn([text.code], (text) => Array.from(text).reverse().join(""));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=reverseText.js.map