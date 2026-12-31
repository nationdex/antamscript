"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "jsEval",
    aliases: ["js"],
    description: "Evaluates JavaScript code at runtime",
    brackets: true,
    type: structure_1.FunctionType.Getter,
    flags: structure_1.FunctionFlags.Experimental,
    output: structure_1.ArgType.Unknown,
    args: [
        {
            name: "code",
            description: "JavaScript code to evaluate",
            rest: true,
            required: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            save: false,
        },
    ],
    importFunctions: [
        [
            "jsEval",
            (code, data) => {
                const evaluate = new Function(`return eval(${JSON.stringify(code)})`);
                return evaluate.call(data);
            },
        ],
    ],
    transpile(ctx, [code]) {
        const call = this.code.fn([
            "f$jsEval",
            this.code.joinArguments(code.code),
            this.code.reserved("data"),
        ], (evaluate, source, data) => evaluate(source, data));
        return this.success(ctx, structure_1.ArgType.Unknown, call);
    },
});
//# sourceMappingURL=jsEval.js.map