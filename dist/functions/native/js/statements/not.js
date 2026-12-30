"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "not",
    description: "Logical NOT (inverts a condition)",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "condition",
            description: "The condition to invert",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            condition: true,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [condition]) {
        const code = this.code.fn([condition.code], (condition) => !condition);
        return this.success(ctx, structure_1.ArgType.Boolean, code);
    },
});
//# sourceMappingURL=not.js.map