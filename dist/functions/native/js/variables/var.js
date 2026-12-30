"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "var",
    description: "Declares or updates transpiled variable",
    type: structure_1.FunctionType.Declaration,
    output: structure_1.ArgType.Unknown,
    brackets: true,
    args: [
        {
            name: "name",
            description: "The variable name",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
            raw: true,
        },
        {
            name: "value",
            description: "The value to store",
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [name, value]) {
        const varName = this.code.unwrapString(name.code);
        const existingType = ctx.scope.getVariableType(varName);
        if (existingType === "let") {
            return this.error(ctx, `Cannot redeclare block-scoped variable "${varName}" with var`);
        }
        const alreadyDeclared = ctx.scope.getVariableID(varName, "var");
        const id = alreadyDeclared ?? ctx.scope.registerVariable(varName, "var");
        const code = this.code.declare(id, value?.code, alreadyDeclared === undefined ? "var" : null);
        return this.success(ctx, structure_1.ArgType.Unknown, code);
    },
});
//# sourceMappingURL=var.js.map