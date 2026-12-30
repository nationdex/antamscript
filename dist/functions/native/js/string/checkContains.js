"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "checkContains",
    aliases: ["includes"],
    description: "Checks if a string contains a substring",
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
            name: "matches",
            description: "The substring to search for",
            rest: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [str, matches]) {
        const code = this.code.fn([matches.code, str.code], (values, text) => values.some((match) => text.includes(match)));
        return this.success(ctx, structure_1.ArgType.Boolean, code);
    },
});
//# sourceMappingURL=checkContains.js.map