"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "jsonKeys",
    description: "Gets keys from a JSON variable",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Json,
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The variable to get keys from",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [variable]) {
        const code = this.code.fn([this.code.getEnvironment(variable.code)], (value) => Object.keys(value) || []);
        return this.successJSON(ctx, {
            json: code,
        }, structure_1.ArgType.Json);
    },
});
//# sourceMappingURL=jsonKeys.js.map