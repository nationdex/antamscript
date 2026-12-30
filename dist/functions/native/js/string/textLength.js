"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "textLength",
    aliases: ["charCount"],
    description: "Returns the character count of a string",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "string",
            description: "The string to get the length of",
            rest: false,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const code = `${value.code}.length`;
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=textLength.js.map