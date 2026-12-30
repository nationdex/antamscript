"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "ternary",
    aliases: ["ifValue"],
    description: "Returns one of two values depending on a condition",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "condition",
            description: "The condition to evaluate",
            type: structure_1.ArgType.Boolean,
            allow: structure_1.AllowedArgTypePreset.Any,
            condition: true,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "true value",
            description: "The value to return when the condition is true",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "false value",
            description: "The value to return when the condition is false",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [condition, whenTrue, whenFalse]) {
        return this.success(ctx, structure_1.ArgType.Unknown, `(${condition.code} ? (${whenTrue.code}) : (${whenFalse.code}))`);
    },
});
//# sourceMappingURL=ternary.js.map