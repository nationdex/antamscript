import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "image",
    description: "Sets the embed image",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "URL",
            description: "The image URL",
            type: ArgType.URL,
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
    transpile(ctx, [url, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                URL | string,
                number | undefined | null,
            ]
        >(["discord$embed", url.code, index.code], (embedFn, url, index) => {
            embedFn(
                typeof index === "number" && index >= 0 ? index : 0,
            ).setImage(url instanceof URL ? url.href : url);
        });
        return this.success(ctx, "void", code);
    },
});
