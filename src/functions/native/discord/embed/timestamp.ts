import type { GetDiscordContainerFunctionType } from "../../../../discordjs/Container";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "timestamp",
    description: "Sets the embed timestamp, or the current time when omitted",
    type: FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "date",
            description: "A date or epoch milliseconds",
            type: ArgType.Date,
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
    transpile(ctx, [date, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn<
            [
                GetDiscordContainerFunctionType<"embed">,
                Date | string | number | undefined | null,
                number | undefined | null,
            ]
        >(["discord$embed", date.code, index.code], (embedFn, date, index) => {
            const timestamp =
                date === undefined || date === null || date === ""
                    ? new Date()
                    : date instanceof Date
                      ? date
                      : new Date(date);
            embedFn(
                typeof index === "number" && index >= 0 ? index : 0,
            ).setTimestamp(timestamp);
        });
        return this.success(ctx, "void", code);
    },
});
