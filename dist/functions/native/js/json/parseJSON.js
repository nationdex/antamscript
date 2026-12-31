"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "parseJSON",
    description: "Returns the JSON in parsed format",
    type: structure_1.FunctionType.Setter,
    output: structure_1.ArgType.Json,
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The variable which has json",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "space",
            description: "The space to use",
            type: structure_1.ArgType.Number,
            allow: structure_1.AllowedArgTypePreset.Number,
            rest: false,
            required: false,
            save: false,
        },
    ],
    transpile(ctx, [variable, spaces]) {
        return this.successJSON(ctx, {
            space: spaces.code == "undefined"
                ? undefined
                : spaces.code,
            json: this.code.getEnvironment(variable.code),
        }, structure_1.ArgType.Json);
    },
});
//# sourceMappingURL=parseJSON.js.map