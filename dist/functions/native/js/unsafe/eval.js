"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "eval",
    aliases: ["antamEval"],
    description: "Transpiles and runs AntamScript code at runtime",
    brackets: true,
    type: structure_1.FunctionType.Getter,
    flags: structure_1.FunctionFlags.Experimental,
    output: structure_1.ArgType.Unknown,
    args: [
        {
            name: "code",
            description: "AntamScript code to transpile and execute",
            rest: false,
            required: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            save: false,
        },
    ],
    importFunctions: ["eval"],
    transpile(ctx, [code]) {
        const call = this.code.fn(["f$eval", code.code, this.code.reserved("data")], (evaluate, source, data) => evaluate(source, data, false));
        return this.success(ctx, structure_1.ArgType.Unknown, `await ${call}`);
    },
});
//# sourceMappingURL=eval.js.map