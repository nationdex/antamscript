"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "get",
    description: "Gets the value of a variable",
    type: structure_1.FunctionType.Getter,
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
    ],
    transpile(ctx, [name]) {
        const varName = this.code.unwrapString(name.code);
        const id = ctx.scope.getVariableID(varName);
        if (id === undefined) {
            return this.error(ctx, `Variable "${varName}" is not defined`);
        }
        const code = this.code.escapeVariableName(id);
        return this.success(ctx, structure_1.ArgType.Unknown, code);
    },
});
//# sourceMappingURL=get.js.map