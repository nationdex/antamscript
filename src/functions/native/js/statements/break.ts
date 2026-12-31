import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    Code,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "break",
    description: "Breaks the current loop",
    type: FunctionType.Scope,
    output: "void",

    transpile(ctx) {
        const code = `break;`;
        return this.success(ctx, "void", code);
    },
});
