"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "ceil",
    description: "Rounds a number up to the nearest integer",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "number",
            description: "The number to process",
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const code = this.code.fn([value.code], (value) => Math.ceil(value));
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=ceil.js.map