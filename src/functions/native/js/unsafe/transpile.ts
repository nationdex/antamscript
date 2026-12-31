import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionFlags,
    FunctionType,
} from "../../../../structure";
import type { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
    name: "transpile",
    description: "Transpiles AntamScript code at runtime",
    brackets: true,
    type: FunctionType.Getter,
    flags: FunctionFlags.Experimental,
    output: ArgType.Unknown,
    args: [
        {
            name: "minify",
            description: "Whether to minify the transpiled code",
            required: true,
            type: ArgType.Boolean,
            save: true,
            rest: false,
        },
        {
            name: "code",
            description: "AntamScript code to transpile and execute",
            rest: true,
            required: true,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            save: false,
            raw: false,
        },
    ],

    importFunctions: ["eval"],
    transpile(ctx, [minify, code]) {
        const result = this.code.fn<
            [
                GetGlobalImportedFunctionType<"eval">,
                string,
                Parameters<GetGlobalImportedFunctionType<"eval">>[1],
                boolean,
            ]
        >(
            [
                "f$eval",
                this.code.joinArguments(code.code),
                this.code.reserved("data"),
                minify.variable,
            ],
            async (evaluate, source, data, minify) =>
                evaluate(source, data, minify, true),
        );
        const codeResult = `(await ${result})[${minify.variable} ? "minifiedCode" : "code"]`;
        return this.success(ctx, ArgType.Unknown, codeResult);
    },
});
