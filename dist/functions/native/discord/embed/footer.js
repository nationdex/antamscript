"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "footer",
    description: "Sets the embed footer",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "text",
            description: "The footer text",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "icon URL",
            description: "The footer icon URL",
            type: structure_1.ArgType.URL,
            rest: false,
            save: false,
        },
        {
            name: "index",
            description: "The zero-based index of the embed",
            type: structure_1.ArgType.Number,
            allow: structure_1.AllowedArgTypePreset.Number,
            rest: false,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [text, iconURL, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", text.code, iconURL.code, index.code], (embedFn, text, iconURL, index) => {
            embedFn(typeof index === "number" && index >= 0 ? index : 0).setFooter({
                text,
                ...(iconURL instanceof URL
                    ? { iconURL: iconURL.href }
                    : typeof iconURL === "string" && iconURL !== ""
                        ? { iconURL }
                        : {}),
            });
        });
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=footer.js.map