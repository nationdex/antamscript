import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionFlags,
    FunctionType,
} from "../../../../structure";
import type { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
    name: "eval",
    aliases: ["antamEval"],
    description: "Transpiles and runs AntamScript code at runtime",
    brackets: true,
    type: FunctionType.Getter,
    flags: FunctionFlags.Experimental,
    output: ArgType.Unknown,
    args: [
        {
            name: "code",
            description: "AntamScript code to transpile and execute",
            rest: false,
            required: true,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            save: false,
        },
    ],

    importFunctions: ["eval"],
    transpile(ctx, [code]) {
        const call = this.code.fn<
            [
                GetGlobalImportedFunctionType<"eval">,
                string,
                Parameters<GetGlobalImportedFunctionType<"eval">>[1],
            ]
        >(
            ["f$eval", code.code, this.code.reserved("data")],
            (evaluate, source, data) => evaluate(source, data, false),
        );
        return this.success(ctx, ArgType.Unknown, `await ${call}`);
    },
});
