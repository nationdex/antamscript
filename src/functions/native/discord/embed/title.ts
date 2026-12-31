import { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AntamFunction,
    FunctionType,
    ArgType,
    AllowedArgTypePreset,
} from "../../../../structure";

export default new AntamFunction({
    name: "title",
    description: "Adds an embed title",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "title",
            rest: false,
            required: true,
            description: "Adds a title to the embed",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
            save: false,
        },
        {
            name: "hyperlink",
            description: "The hyperlink of the title",
            rest: false,
            type: ArgType.URL,
            required: false,
            save: false,
        },
        {
            name: "index",
            description: "The index of the embed",
            rest: false,
            type: ArgType.Number,
            required: false,
            allow: AllowedArgTypePreset.Number,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [title, hyperlink, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                string,
                URL | string | undefined | null,
                number | undefined | null,
            ]
        >(
            ["discord$embed", title.code, hyperlink.code, index.code],
            (embedFn, title, hyperlink, index) => {
                const embed = embedFn(
                    typeof index == "number" && index > 0 ? index : 0,
                ).setTitle(title);
                if (hyperlink instanceof URL) {
                    embed.setURL(hyperlink.href);
                } else if (typeof hyperlink == "string" && hyperlink !== "") {
                    embed.setURL(hyperlink);
                }
                return embed;
            },
        );
        return this.success(ctx, ArgType.String, code);
    },
});
