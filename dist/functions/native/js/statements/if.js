"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("../../../../core");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "if",
    description: "Executes one of two code blocks depending on a condition",
    brackets: true,
    type: structure_1.FunctionType.Scope,
    output: "void",
    args: [
        {
            name: "condition",
            description: "The condition to evaluate (truthy/falsy)",
            condition: true,
            rest: false,
            required: true,
            type: structure_1.ArgType.Unknown,
            allow: structure_1.AllowedArgTypePreset.Any,
            save: false,
        },
        {
            name: "then",
            description: "The code to run if the condition is truthy",
            rest: false,
            required: true,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            raw: true,
            save: false,
        },
        {
            name: "else",
            description: "The code to run if the condition is falsy",
            rest: false,
            required: false,
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            raw: true,
            save: false,
        },
    ],
    async transpile(ctx, [conditionArg]) {
        const thenBody = await this.transpileCodeArg(1, ctx, core_1.TextBehavior.Top);
        if (!thenBody)
            return this.error(ctx, `"if" failed to transpile then-branch`);
        const thenCode = [thenBody.declarations.join("\n"), thenBody.code]
            .filter(Boolean)
            .join("\n");
        let code = `if (${conditionArg.code}) { ${thenCode} }`;
        // Optional else branch
        if (this.hasField(2)) {
            const elseBody = await this.transpileCodeArg(2, ctx, core_1.TextBehavior.Top);
            if (elseBody) {
                const elseCode = [
                    elseBody.declarations.join("\n"),
                    elseBody.code,
                ]
                    .filter(Boolean)
                    .join("\n");
                if (elseCode.trim())
                    code += ` else { ${elseCode} }`;
            }
        }
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=if.js.map