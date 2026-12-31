import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import { AntamFunction, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "deferUpdate",
    description:
        "Acknowledges a message component interaction without updating its message",
    type: FunctionType.Setter,
    output: "void",
    brackets: false,
    importFunctions: [...getDiscordImportedFunctions("deferInteractionUpdate")],
    transpile(ctx) {
        return this.success(
            ctx,
            "void",
            `await f$deferInteractionUpdate(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction)`,
        );
    },
});
