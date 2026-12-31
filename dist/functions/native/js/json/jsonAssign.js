"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "jsonAssign",
    aliases: ["jsonCombine"],
    description: "Combines multiple JSON objects into a single JSON object",
    type: structure_1.FunctionType.Setter,
    output: [structure_1.ArgType.Json, "void"],
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The variable that holds the target object",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
            rest: false,
        },
        {
            name: "other variable",
            description: "The variable to load the result to",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
            rest: false,
        },
        {
            name: "objects",
            description: "The objects from which to copy properties",
            type: structure_1.ArgType.Json,
            required: true,
            rest: true,
            save: false,
        },
    ],
    importFunctions: [
        [
            "jsonAssign",
            (json, objs) => Object.assign(json, ...objs),
        ],
    ],
    transpile(ctx, [variable, other, objects]) {
        const assigned = this.code.fn([
            "f$jsonAssign",
            `${this.code.getEnvironment(variable.code)} || {}`,
            objects.code,
        ], (assign, json, values) => assign(json, values));
        const code = this.code.setEnvironment(other.code, assigned);
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=jsonAssign.js.map