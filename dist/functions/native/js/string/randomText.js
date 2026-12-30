"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "randomText",
    description: "Returns one random value from the provided text choices",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: true,
    args: [
        {
            name: "choices",
            description: "The text values to choose from",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: true,
            save: false,
        },
    ],
    importFunctions: ["pickFromArray"],
    transpile(ctx, [choices]) {
        const code = this.code.fn(["f$pickFromArray", choices.code], (pickFromArray, choices) => pickFromArray(choices));
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=randomText.js.map