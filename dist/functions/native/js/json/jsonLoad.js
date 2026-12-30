"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "jsonLoad",
    aliases: ["loadJSON"],
    description: "Loads JSON to an env variable",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The variable to load json to",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "json",
            description: "The value to store",
            type: structure_1.ArgType.Json,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [variable, json]) {
        const code = this.code.setEnvironment(variable.code, json.code);
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=jsonLoad.js.map