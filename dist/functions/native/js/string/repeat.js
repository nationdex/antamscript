"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "repeat",
    description: "Repeats text the requested number of times",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "text",
            description: "The text to repeat",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "amount",
            description: "How many times to repeat the text",
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [text, amount]) {
        const code = this.code.fn([text.code, amount.code], (text, amount) => text.repeat(Math.floor(amount)));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=repeat.js.map