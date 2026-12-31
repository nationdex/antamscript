import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "replace",
    description: "Replaces the first occurrence of a substring in a string",
    type: FunctionType.Getter,
    output: ArgType.String,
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
            name: "search",
            description: "The substring to search for",
            rest: false,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
        {
            name: "replacement",
            description: "The string to replace the match with",
            rest: false,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],

    transpile(ctx, [str, search, replacement]) {
        const code = this.code.fn<[string, string, string]>(
            [str.code, search.code, replacement.code],
            (text, search, replacement) => text.replace(search, replacement),
        );
        return this.success(ctx, ArgType.String, code);
    },
});
