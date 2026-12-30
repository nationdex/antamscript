"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "toUpperCase",
    aliases: ["upper"],
    description: "Makes a string uppercase",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "string",
            description: "The string to turn uppercase",
            rest: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [values]) {
        const code = this.code.fn([this.code.joinArguments(values.code)], (value) => value.toUpperCase());
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=toUpperCase.js.map