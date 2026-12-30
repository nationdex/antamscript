"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "loop",
    description: "Executes given code for N times",
    brackets: true,
    type: structure_1.FunctionType.Scope,
    flags: structure_1.FunctionFlags.Experimental,
    output: "void",
    args: [
        {
            name: "times",
            description: "How many times to run the code",
            rest: false,
            required: true,
            type: structure_1.ArgType.Number,
            allow: [structure_1.ArgType.Number],
            save: false,
        },
        {
            name: "code",
            description: "The code to execute on each iteration",
            rest: false,
            required: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            raw: true,
            save: false,
        },
    ],
    async transpile(ctx, [times]) {
        const body = await this.transpileCodeArg(1, ctx);
        if (!body)
            return this.error(ctx, `"loop" failed to transpile code body`);
        const bodyCode = [body.declarations.join("\n"), body.code].filter(Boolean).join("\n");
        const loopCode = this.code.forLoop(times.code, bodyCode);
        return this.success(ctx, "void", loopCode);
    },
});
//# sourceMappingURL=loop.js.map