import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "field",
    aliases: ["addField"],
    description: "Adds a field to the embed",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "name",
            description: "The field name",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "value",
            description: "The field value",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "inline",
            description: "Whether the field should be inline",
            type: ArgType.Boolean,
            allow: AllowedArgTypePreset.Boolean,
            rest: false,
            save: false,
        },
        {
            name: "index",
            description: "The zero-based index of the embed",
            type: ArgType.Number,
            allow: AllowedArgTypePreset.Number,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [name, value, inline, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                string,
                string,
                boolean | undefined | null,
                number | undefined | null,
            ]
        >(
            ["discord$embed", name.code, value.code, inline.code, index.code],
            (embedFn, name, value, inline, index) => {
                embedFn(
                    typeof index === "number" && index >= 0 ? index : 0,
                ).addFields({
                    name,
                    value,
                    ...(typeof inline === "boolean" ? { inline } : {}),
                });
            },
        );
        return this.success(ctx, "void", code);
    },
});
