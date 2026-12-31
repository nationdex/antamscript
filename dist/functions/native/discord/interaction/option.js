"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "option",
    description: "Returns a slash command option value",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Unknown,
    brackets: false,
    args: [
        {
            name: "name",
            description: "The slash command option name",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
    ],
    transpile(ctx, [name]) {
        const code = this.code.fn([name.code, `${this.code.reserved("discord")}.interaction`], (optionName, interaction) => {
            if (!interaction ||
                typeof interaction !== "object" ||
                !("isChatInputCommand" in interaction) ||
                typeof interaction.isChatInputCommand !== "function" ||
                !interaction.isChatInputCommand()) {
                return null;
            }
            const data = "options" in interaction
                ? interaction.options.get(optionName)
                : null;
            return (data?.user ??
                data?.member ??
                data?.channel ??
                data?.role ??
                data?.attachment?.url ??
                data?.value ??
                null);
        });
        return this.successJSON(ctx, { json: code }, structure_1.ArgType.Unknown);
    },
});
//# sourceMappingURL=option.js.map