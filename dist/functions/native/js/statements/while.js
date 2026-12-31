"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("../../../../core");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "while",
    description: "Executes given code while a condition is true",
    brackets: true,
    type: structure_1.FunctionType.Scope,
    flags: structure_1.FunctionFlags.Experimental,
    output: "void",
    args: [
        {
            name: "condition",
            description: "The condition to check before each iteration",
            condition: true,
            rest: false,
            required: true,
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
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
    async transpile(ctx, [condition]) {
        const body = await this.transpileCodeArg(1, ctx, core_1.TextBehavior.Ignore);
        if (!body)
            return this.error(ctx, `"while" failed to transpile code body`);
        const bodyCode = [...body.declarations, body.code]
            .filter((s) => s?.trim())
            .map((s) => `${s.trim()};`)
            .join("\n");
        const whileCode = this.code.while(condition.code, bodyCode);
        return this.success(ctx, "void", whileCode);
    },
});
//# sourceMappingURL=while.js.map