import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    Code,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "throw",
    description: "Throws an error with the given value",
    brackets: false,
    type: FunctionType.Scope,
    output: "void",
    args: [
        {
            name: "error",
            description: "The error value to throw",
            rest: false,
            required: false,
            type: ArgType.Unknown,
            allow: AllowedArgTypePreset.Any,
            save: false,
        },
    ],

    transpile(ctx, [value]) {
        const code = `throw ${value?.code ?? "undefined"};`;
        return this.success(ctx, "void", code);
    },
});
