import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "color",
    description:
        "Sets the embed color using an integer, hexadecimal value, CSS color name, or random",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "color",
            description:
                "The color as an integer, hexadecimal value, CSS color name, or random",
            type: ArgType.Color,
            required: true,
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
    transpile(ctx, [color, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                number,
                number | undefined | null,
            ]
        >(
            ["discord$embed", color.code, index.code],
            (embedFn, color, index) => {
                embedFn(
                    typeof index === "number" && index >= 0 ? index : 0,
                ).setColor(color);
            },
        );
        return this.success(ctx, "void", code);
    },
});
