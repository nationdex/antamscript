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
    name: "while",
    description: "Executes given code while a condition is true",
    brackets: true,
    type: FunctionType.Scope,
    flags: FunctionFlags.Experimental,
    output: "void",
    args: [
        {
            name: "condition",
            description: "The condition to check before each iteration",
            condition: true,
            rest: false,
            required: true,
            type: ArgType.Unknown,
            allow: AllowedArgTypePreset.Any,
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
    ],

    async transpile(ctx: Context, [condition]) {
        const body = await this.transpileCodeArg(1, ctx, TextBehavior.Ignore);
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
