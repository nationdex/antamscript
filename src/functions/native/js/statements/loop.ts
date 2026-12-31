import { TextBehavior } from "../../../../core";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    Context,
    FunctionFlags,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "loop",
    description: "Executes given code for N times",
    brackets: true,
    type: FunctionType.Scope,
    flags: FunctionFlags.Experimental,
    output: "void",
    args: [
        {
            name: "times",
            description: "How many times to run the code",
            rest: false,
            required: true,
            type: ArgType.Number,
            allow: [ArgType.Number],
            save: false,
        },
        {
            name: "code",
            description: "The code to execute on each iteration",
            rest: false,
            required: true,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            raw: true,
            save: false,
        },

        {
            name: "variable",
            description:
                "The variable name to use for the current iteration index",
            rest: false,
            required: false,
            type: ArgType.String,
            allow: [ArgType.String],
            raw: true,
            save: false,
        },

        {
            name: "ascending",
            description:
                "Whether the loop should count up (true) or down (false) (default: true)",
            rest: false,
            required: false,
            type: ArgType.Boolean,
            allow: [ArgType.Boolean],
            save: false,
        },
    ],

    async transpile(ctx: Context, [times, _, variable, ascending]) {
        const variableName = this.code.unwrapString(
            variable.code ?? this.code.randomVariable(),
        );
        const existingType = ctx.scope.getVariableType(variableName);
        if (existingType === "var") {
            return this.error(
                ctx,
                `Cannot redeclare variable "${variableName}" with let`,
            );
        }
        const alreadyDeclared = ctx.scope.getVariableID(variableName, "let");
        const id =
            alreadyDeclared ?? ctx.scope.registerVariable(variableName, "let");
        const loopVariable = this.code.escapeVariableName(id);

        const body = await this.transpileCodeArg(1, ctx, TextBehavior.Ignore);
        if (!body)
            return this.error(ctx, `"loop" failed to transpile code body`);

        const bodyCode = [...body.declarations, body.code]
            .filter((s) => s?.trim())
            .map((s) => `${s.trim()};`)
            .join("\n");

        const loopCode = this.code.forLoop(
            times.code,
            bodyCode,
            `(${ascending.code} ?? true)`,
            loopVariable,
        );
        return this.success(ctx, "void", loopCode);
    },
});
