import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "trim",
    description: "Removes leading and trailing whitespace from a string",
    type: FunctionType.Getter,
    output: ArgType.String,
    brackets: true,
    args: [
        {
            name: "string",
            description: "The string to trim",
            rest: true,
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            save: false,
        },
    ],

    transpile(ctx, [values]) {
        const code = this.code.fn<string>(
            [this.code.joinArguments(values.code)],
            (value) => value.trim(),
        );
        return this.success(ctx, ArgType.String, code);
    },
});
