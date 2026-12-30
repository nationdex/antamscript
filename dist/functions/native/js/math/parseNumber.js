"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "parseNumber",
    aliases: ["toNumber"],
    description: "Converts a value to a number",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "value",
            description: "The value to convert to number",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const code = this.code.fn([value.code], (value) => Number(value));
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=parseNumber.js.map