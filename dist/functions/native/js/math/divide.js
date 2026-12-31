"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "divide",
    description: "Divides the first number by the subsequent numbers",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    brackets: true,
    args: [
        {
            name: "numbers",
            description: "The numbers to divide",
            rest: true,
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            required: true,
            save: false,
        },
    ],
    transpile(ctx) {
        const args = this.resolveArgsFrom(0);
        const code = args.length
            ? args.map((arg) => arg.code).join(" / ")
            : "0";
        return this.success(ctx, structure_1.ArgType.Number, `(${code})`);
    },
});
//# sourceMappingURL=divide.js.map