"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "parseFloat",
    description: "Parses a string or value as a floating point number",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "value",
            description: "The value to parse as a float",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const code = this.code.fn([value.code], (value) => parseFloat(value));
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=parseFloat.js.map