import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "checkCondition",
    description: "Evaluates a condition and returns a boolean",
    type: FunctionType.Getter,
    output: ArgType.Boolean,
    brackets: true,
    args: [
        {
            name: "condition",
            description: "The condition to evaluate",
            type: ArgType.Unknown,
            allow: AllowedArgTypePreset.Any,
            condition: true,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [condition]) {
        const code = this.code.fn<unknown>([condition.code], (condition) =>
            Boolean(condition),
        );
        return this.success(ctx, ArgType.Boolean, code);
    },
});
