import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

type MessageArgs = [number | undefined, number | undefined, string[]];

export default new AntamFunction({
    name: "message",
    description:
        "Returns all command arguments or one argument by zero-based index",
    type: FunctionType.Getter,
    output: ArgType.String,
    brackets: false,
    args: [
        {
            name: "index",
            description: "Zero-based argument index",
            type: ArgType.Number,
            allow: AllowedArgTypePreset.Number,
            required: false,
            rest: false,
            save: true,
        },
        {
            name: "end index",
            description: "The end index",
            rest: false,
            type: ArgType.Number,
            allow: AllowedArgTypePreset.Number,
            required: false,
            save: true,
        },
    ],
    transpile(ctx, [index, endIndex]) {
        const code = this.code.fn<MessageArgs>(
            [
                index.variable,
                endIndex.variable,
                `${this.code.reserved("discord")}.args`,
            ],
            (start, end, args) =>
                typeof start === "number"
                    ? typeof end === "number"
                        ? args.slice(start, end).join(" ")
                        : args[start]
                    : args.join(" "),
        );
        return this.success(ctx, ArgType.String, code);
    },
});
