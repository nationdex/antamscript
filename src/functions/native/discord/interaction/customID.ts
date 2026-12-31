import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "customID",
    description:
        "Returns the custom ID of the current message component interaction",
    type: FunctionType.Getter,
    output: ArgType.String,
    brackets: false,
    transpile(ctx) {
        return this.success(
            ctx,
            ArgType.String,
            `${this.code.reserved("discord")}.interaction?.customId ?? ""`,
        );
    },
});
