import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "log",
    description: "Logs to the console",
    type: FunctionType.Getter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "content",
            description: "The content to turn log",
            rest: true,
            type: ArgType.Unknown,
            allow: AllowedArgTypePreset.Any,
            required: true,
            save: false,
        },
    ],

    transpile(ctx, [value]) {
        const code = this.code.fn<[unknown[]]>([value.code], (values) =>
            console.log(...values),
        );
        return this.success(ctx, "void", code);
    },
});
