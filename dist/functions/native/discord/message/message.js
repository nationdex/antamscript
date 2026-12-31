"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "message",
    description: "Returns all command arguments or one argument by zero-based index",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: false,
    args: [
        {
            name: "index",
            description: "Zero-based argument index",
            type: structure_1.ArgType.Number,
            allow: structure_1.AllowedArgTypePreset.Number,
            required: false,
            rest: false,
            save: true,
        },
        {
            name: "end index",
            description: "The end index",
            rest: false,
            type: structure_1.ArgType.Number,
            allow: structure_1.AllowedArgTypePreset.Number,
            required: false,
            save: true,
        },
    ],
    transpile(ctx, [index, endIndex]) {
        const code = this.code.fn([
            index.variable,
            endIndex.variable,
            `${this.code.reserved("discord")}.args`,
        ], (start, end, args) => typeof start === "number"
            ? typeof end === "number"
                ? args.slice(start, end).join(" ")
                : args[start]
            : args.join(" "));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=message.js.map