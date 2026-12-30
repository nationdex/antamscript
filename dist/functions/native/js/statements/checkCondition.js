"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "checkCondition",
    description: "Evaluates a condition and returns a boolean",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "condition",
            description: "The condition to evaluate",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            condition: true,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [condition]) {
        const code = this.code.fn([condition.code], (condition) => Boolean(condition));
        return this.success(ctx, structure_1.ArgType.Boolean, code);
    },
});
//# sourceMappingURL=checkCondition.js.map