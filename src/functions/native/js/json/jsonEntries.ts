import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "jsonEntries",
    description: "Gets entries from a JSON variable",
    type: FunctionType.Getter,
    output: ArgType.Json,
    brackets: true,
    args: [
        {
            name: "variable",
            description: "The variable to get entries from",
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
            (value) => Object.entries(value as object) || [],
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
