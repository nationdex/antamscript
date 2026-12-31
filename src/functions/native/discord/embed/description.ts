import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "description",
    description: "Sets the embed description",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "description",
            description: "The embed description",
            type: ArgType.String,
            allow: AllowedArgTypePreset.String,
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
    transpile(ctx, [description, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                string,
                number | undefined | null,
            ]
        >(
            ["discord$embed", description.code, index.code],
            (embedFn, description, index) => {
                embedFn(
                    typeof index === "number" && index >= 0 ? index : 0,
                ).setDescription(description);
            },
        );
        return this.success(ctx, "void", code);
    },
});
