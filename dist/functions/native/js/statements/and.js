"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "and",
    description: "Logical AND across two or more conditions",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "conditions",
            description: "The conditions to evaluate with AND",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            condition: true,
            required: true,
            rest: true,
            save: false,
        },
    ],
    transpile(ctx, [conditions]) {
        const code = this.code.fn([conditions.code], (conditions) => conditions?.every((condition) => Boolean(condition)) ?? false);
        return this.success(ctx, structure_1.ArgType.Boolean, code);
    },
});
//# sourceMappingURL=and.js.map