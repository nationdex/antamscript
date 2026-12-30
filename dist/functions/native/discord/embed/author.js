"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "author",
    description: "Sets the embed author",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "name",
            description: "The author's name",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "url",
            description: "The author's hyperlink",
            type: structure_1.ArgType.URL,
            rest: false,
            save: false,
        },
        {
            name: "icon URL",
            description: "The author's icon URL",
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
    transpile(ctx, [name, url, iconURL, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", name.code, url.code, iconURL.code, index.code], (embedFn, name, url, iconURL, index) => {
            embedFn(typeof index === "number" && index >= 0 ? index : 0).setAuthor({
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
        });
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=author.js.map