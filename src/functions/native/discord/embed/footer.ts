import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "footer",
    description: "Sets the embed footer",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "text",
            description: "The footer text",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "icon URL",
            description: "The footer icon URL",
            type: ArgType.URL,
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
    transpile(ctx, [text, iconURL, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                string,
                URL | string | undefined | null,
                number | undefined | null,
            ]
        >(
            ["discord$embed", text.code, iconURL.code, index.code],
            (embedFn, text, iconURL, index) => {
                embedFn(
                    typeof index === "number" && index >= 0 ? index : 0,
                ).setFooter({
                    text,
                    ...(iconURL instanceof URL
                        ? { iconURL: iconURL.href }
                        : typeof iconURL === "string" && iconURL !== ""
                          ? { iconURL }
                          : {}),
                });
            },
        );
        return this.success(ctx, "void", code);
    },
});
