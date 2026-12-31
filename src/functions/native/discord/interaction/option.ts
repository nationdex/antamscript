import { Interaction } from "discord.js";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "option",
    description: "Returns a slash command option value",
    type: FunctionType.Getter,
    output: ArgType.Unknown,
    brackets: false,
    args: [
        {
            name: "name",
            description: "The slash command option name",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [name]) {
        const code = this.code.fn<[string, Interaction]>(
            [name.code, `${this.code.reserved("discord")}.interaction`],
            (optionName, interaction) => {
                if (
                    !interaction ||
                    typeof interaction !== "object" ||
                    !("isChatInputCommand" in interaction) ||
                    typeof interaction.isChatInputCommand !== "function" ||
                    !interaction.isChatInputCommand()
                ) {
                    return null;
                }
                const data =
                    "options" in interaction
                        ? interaction.options.get(optionName)
                        : null;
                return (
                    data?.user ??
                    data?.member ??
                    data?.channel ??
                    data?.role ??
                    data?.attachment?.url ??
                    data?.value ??
                    null
                );
            },
        );
        return this.successJSON(ctx, { json: code }, ArgType.Unknown);
    },
});
