"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "delete",
    description: "Deletes a variable",
    type: structure_1.FunctionType.Declaration,
    output: "void",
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
    ],
    transpile(ctx, [name]) {
        const varName = this.code.unwrapString(name.code);
        const id = ctx.scope.getVariableID(varName);
        if (id === undefined) {
            return this.error(ctx, `Variable "${varName}" is not defined`);
        }
        const code = `${this.code.escapeVariableName(id)} = undefined;`;
        ctx.scope.deleteVariable(varName);
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=delete.js.map