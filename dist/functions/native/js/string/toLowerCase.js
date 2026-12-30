"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "toLowerCase",
    aliases: ["lower"],
    description: "Makes a string lowercase",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "string",
            description: "The string to turn lowercase",
            rest: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [values]) {
        const code = this.code.fn([this.code.joinArguments(values.code)], (value) => value.toLowerCase());
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=toLowerCase.js.map