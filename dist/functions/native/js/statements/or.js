"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "or",
    description: "Logical OR across two or more conditions",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "conditions",
            description: "The conditions to evaluate with OR",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            condition: true,
            required: true,
            rest: true,
            save: false,
        },
    ],
    transpile(ctx, [conditions]) {
        const code = this.code.fn([conditions.code], (conditions) => conditions?.some((condition) => Boolean(condition)) ?? false);
        return this.success(ctx, structure_1.ArgType.Boolean, code);
    },
});
//# sourceMappingURL=or.js.map