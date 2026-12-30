"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "min",
    description: "Returns the smallest of the provided numbers",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "numbers",
            description: "The numbers to compare",
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            required: true,
            rest: true,
            save: false,
        },
    ],
    transpile(ctx) {
        const args = this.resolveArgsFrom(0);
        const code = this.code.fn(args.map((arg) => arg.code), (...values) => Math.min(...values));
        return this.success(ctx, structure_1.ArgType.Number, code);
    },
});
//# sourceMappingURL=min.js.map