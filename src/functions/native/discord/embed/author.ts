import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "author",
    description: "Sets the embed author",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "name",
            description: "The author's name",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "url",
            description: "The author's hyperlink",
            type: ArgType.URL,
            rest: false,
            save: false,
        },
        {
            name: "icon URL",
            description: "The author's icon URL",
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
    transpile(ctx, [name, url, iconURL, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                string,
                URL | string | undefined | null,
                URL | string | undefined | null,
                number | undefined | null,
            ]
        >(
            ["discord$embed", name.code, url.code, iconURL.code, index.code],
            (embedFn, name, url, iconURL, index) => {
                embedFn(
                    typeof index === "number" && index >= 0 ? index : 0,
                ).setAuthor({
                    name,
                    ...(url instanceof URL
                        ? { url: url.href }
                        : typeof url === "string" && url !== ""
                          ? { url }
                          : {}),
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
