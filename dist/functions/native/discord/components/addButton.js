"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "addButton",
    description: "Adds a legacy message button",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "custom ID",
            description: "The interaction custom ID",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "label",
            description: "The button label (1 to 80 characters)",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "style",
            description: "Button style: primary, secondary, success, or danger (defaults to primary)",
            type: structure_1.ArgType.Enum,
            enum: discord_js_1.ButtonStyle,
            rest: false,
            save: false,
        },
        {
            name: "disabled",
            description: "Whether the button is disabled",
            type: structure_1.ArgType.Boolean,
            allow: structure_1.AllowedArgTypePreset.Boolean,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [customId, label, style, disabled]) {
        ctx.flagDiscordContainerFunctions();
        return this.success(ctx, "void", `discord$addButton(${label.code}, ${customId.code}, ${style.code}, ${disabled.code})`);
    },
});
//# sourceMappingURL=addButton.js.map