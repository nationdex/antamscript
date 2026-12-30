"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "replace",
    description: "Replaces the first occurrence of a substring in a string",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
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
            name: "search",
            description: "The substring to search for",
            rest: false,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
        {
            name: "replacement",
            description: "The string to replace the match with",
            rest: false,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [str, search, replacement]) {
        const code = this.code.fn([str.code, search.code, replacement.code], (text, search, replacement) => text.replace(search, replacement));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=replace.js.map