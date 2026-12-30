"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "letDivide",
    aliases: ["varDivide"],
    description: "Divides an existing variable by an amount",
    type: structure_1.FunctionType.Declaration,
    output: "void",
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The existing variable to update",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
            raw: true,
        },
        {
            name: "amount",
            description: "The number to apply",
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [variable, amount]) {
        const varName = this.code.unwrapString(variable.code);
        const id = ctx.scope.getVariableID(varName);
        if (id === undefined) {
            return this.error(ctx, `Variable "${varName}" is not defined`);
        }
        const code = this.code.escapeVariableName(id);
        return this.success(ctx, "void", `${code} /= Number(${amount.code})`);
    },
});
//# sourceMappingURL=letDivide.js.map