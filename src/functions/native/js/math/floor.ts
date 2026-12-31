import { AntamFunction, ArgType, FunctionType } from "../../../../structure";
export default new AntamFunction({
    name: "floor",
    description: "Rounds a number down to the nearest integer",
    type: FunctionType.Getter,
    output: ArgType.Number,
    brackets: true,
    args: [
        {
            name: "number",
            description: "The number to process",
            type: ArgType.Number,
            allow: [ArgType.Number],
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [value]) {
        const code = this.code.fn<number>([value.code], (value) =>
            Math.floor(value),
        );
        return this.success(ctx, ArgType.Number, code);
    },
});
