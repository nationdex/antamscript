import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "jsonValues",
    description: "Gets values from a JSON variable",
    type: FunctionType.Getter,
    output: ArgType.Json,
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The variable to get values from",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],

    transpile(ctx, [variable]) {
        const code = this.code.fn<unknown>(
            [this.code.getEnvironment(variable.code)],
            (value) => Object.values(value as object) || [],
        );
        return this.successJSON(
            ctx,
            {
                json: code,
            },
            ArgType.Json,
        );
    },
});
