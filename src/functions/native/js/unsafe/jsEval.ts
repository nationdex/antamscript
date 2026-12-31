import type { TranspiledResultRunData } from "../../../../core/Transpiler";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionFlags,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "jsEval",
    aliases: ["js"],
    description: "Evaluates JavaScript code at runtime",
    brackets: true,
    type: FunctionType.Getter,
    flags: FunctionFlags.Experimental,
    output: ArgType.Unknown,
    args: [
        {
            name: "code",
            description: "JavaScript code to evaluate",
            rest: true,
            required: true,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            save: false,
        },
    ],

    importFunctions: [
        [
            "jsEval",
            (code: string, data: TranspiledResultRunData) => {
                const evaluate = new Function(
                    `return eval(${JSON.stringify(code)})`,
                );
                return evaluate.call(data);
            },
        ],
    ],
    transpile(ctx, [code]) {
        const call = this.code.fn<
            [
                (code: string, data: TranspiledResultRunData) => unknown,
                string,
                TranspiledResultRunData,
            ]
        >(
            [
                "f$jsEval",
                this.code.joinArguments(code.code),
                this.code.reserved("data"),
            ],
            (evaluate, source, data) => evaluate(source, data),
        );
        return this.success(ctx, ArgType.Unknown, call);
    },
});
