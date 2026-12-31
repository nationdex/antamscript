import { ButtonStyle } from "discord.js";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "addButton",
    description: "Adds a legacy message button",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "custom ID",
            description: "The interaction custom ID",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "label",
            description: "The button label (1 to 80 characters)",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },

        {
            name: "style",
            description:
                "Button style: primary, secondary, success, or danger (defaults to primary)",
            type: ArgType.Enum,
            enum: ButtonStyle,
            rest: false,
            save: false,
        },
        {
            name: "disabled",
            description: "Whether the button is disabled",
            type: ArgType.Boolean,
            allow: AllowedArgTypePreset.Boolean,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [customId, label, style, disabled]) {
        ctx.flagDiscordContainerFunctions();

        return this.success(
            ctx,
            "void",
            `discord$addButton(${label.code}, ${customId.code}, ${style.code}, ${disabled.code})`,
        );
    },
});
