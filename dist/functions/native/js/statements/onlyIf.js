"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("../../../../core");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "onlyIf",
    description: "Stops execution if the condition is not matched",
    brackets: true,
    type: structure_1.FunctionType.Scope,
    output: "void",
    args: [
        {
            name: "condition",
            description: "The condition to evaluate",
            condition: true,
            rest: false,
            required: true,
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            save: false,
        },
        {
            name: "code",
            description: "The code to execute if the condition fails",
            rest: false,
            required: false,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            raw: true,
            save: false,
        },
    ],
    async transpile(ctx, [condition]) {
        let statements = "";
        if (this.hasField(1)) {
            const body = await this.transpileCodeArg(1, ctx, core_1.TextBehavior.Top);
            if (!body)
                return this.error(ctx, '"onlyIf" failed to transpile error code');
            statements = [...body.declarations, body.code]
                .filter((s) => s?.trim())
                .map((s) => `${s.trim()};`)
                .join("\n");
        }
        return this.success(ctx, "void", `if (!(${condition.code})) { ${statements}\nreturn ${this.code.reserved("context")}; }`);
    },
});
//# sourceMappingURL=onlyIf.js.map