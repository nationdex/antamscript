import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import { AntamFunction, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "defer",
    description: "Defers an interaction reply and shows a loading state",
    type: FunctionType.Setter,
    output: "void",
    brackets: false,
    importFunctions: [...getDiscordImportedFunctions("deferInteraction")],
    transpile(ctx) {
        return this.success(
            ctx,
            "void",
            `await f$deferInteraction(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction)`,
        );
    },
});
