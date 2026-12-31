"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "transpile",
    description: "Transpiles AntamScript code at runtime",
    brackets: true,
    type: structure_1.FunctionType.Getter,
    flags: structure_1.FunctionFlags.Experimental,
    output: structure_1.ArgType.Unknown,
    args: [
        {
            name: "minify",
            description: "Whether to minify the transpiled code",
            required: true,
            type: structure_1.ArgType.Boolean,
            save: true,
            rest: false,
        },
        {
            name: "code",
            description: "AntamScript code to transpile and execute",
            rest: true,
            required: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            save: false,
            raw: false,
        },
    ],
    importFunctions: ["eval"],
    transpile(ctx, [minify, code]) {
        const result = this.code.fn([
            "f$eval",
            this.code.joinArguments(code.code),
            this.code.reserved("data"),
            minify.variable,
        ], async (evaluate, source, data, minify) => evaluate(source, data, minify, true));
        const codeResult = `(await ${result})[${minify.variable} ? "minifiedCode" : "code"]`;
        return this.success(ctx, structure_1.ArgType.Unknown, codeResult);
    },
});
//# sourceMappingURL=transpile.js.map