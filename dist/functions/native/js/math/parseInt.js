"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "parseInt",
    description: "Parses a string or value as an integer with optional radix",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "value",
            description: "The value to parse as an integer",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "radix",
            description: "An integer between 2 and 36 that represents the radix",
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            required: false,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [value, radix]) {
        const code = this.code.fn([value.code, radix.code], (value, radix) => parseInt(value, radix || 10));
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=parseInt.js.map