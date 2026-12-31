import { AntamFunction, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "ephemeral",
    description: "Makes the interaction response visible only to its author",
    type: FunctionType.Setter,
    output: "void",
    brackets: false,
    transpile(ctx) {
        return this.success(
            ctx,
            "void",
            `${this.code.reserved("context")}.ephemeral = true`,
        );
    },
});
