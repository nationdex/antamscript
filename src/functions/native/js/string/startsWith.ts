import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "startsWith",
    description: "Checks if a string starts with a substring",
    type: FunctionType.Getter,
    output: ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "string",
            description: "The source string",
            rest: false,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
        {
            name: "match",
            description: "The substring to check",
            rest: false,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],
    transpile(ctx, [str, match]) {
        const code = this.code.fn<[string, string]>(
            [match.code, str.code],
            (match, text) => text.startsWith(match),
        );
        return this.success(ctx, ArgType.Boolean, code);
    },
});
