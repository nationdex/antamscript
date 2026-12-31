"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "throw",
    description: "Throws an error with the given value",
    brackets: false,
    type: structure_1.FunctionType.Scope,
    output: "void",
    args: [
        {
            name: "error",
            description: "The error value to throw",
            rest: false,
            required: false,
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const code = `throw ${value?.code ?? "undefined"};`;
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=throw.js.map