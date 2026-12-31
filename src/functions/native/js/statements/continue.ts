import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    Code,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "continue",
    description: "Continues to the next iteration of the current loop",
    type: FunctionType.Scope,
    output: "void",

    transpile(ctx) {
        const code = `continue;`;
        return this.success(ctx, "void", code);
    },
});
