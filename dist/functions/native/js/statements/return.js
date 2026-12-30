"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "return",
    description: "Immediately stops execution and returns a value from the current code block or custom function",
    brackets: false,
    type: structure_1.FunctionType.Scope,
    output: "void",
    args: [
        {
            name: "value",
            description: "The value to return",
            rest: false,
            required: false,
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const context = structure_1.Code.reserved("context");
        const val = value?.code ?? "undefined";
        const code = `return ${context}.return(${val});`;
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=return.js.map