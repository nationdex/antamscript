"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "startsWith",
    description: "Checks if a string starts with a substring",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "string",
            description: "The source string",
            rest: false,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
        {
            name: "match",
            description: "The substring to check",
            rest: false,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [str, match]) {
        const code = this.code.fn([match.code, str.code], (match, text) => text.startsWith(match));
        return this.success(ctx, structure_1.ArgType.Boolean, code);
    },
});
//# sourceMappingURL=startsWith.js.map