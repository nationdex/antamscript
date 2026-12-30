"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "title",
    description: "Adds an embed title",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "title",
            rest: false,
            required: true,
            description: "Adds a title to the embed",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            save: false,
        },
        {
            name: "hyperlink",
            description: "The hyperlink of the title",
            rest: false,
            type: structure_1.ArgType.URL,
            required: false,
            save: false,
        },
        {
            name: "index",
            description: "The index of the embed",
            rest: false,
            type: structure_1.ArgType.Number,
            required: false,
            allow: structure_1.AllowedArgTypePreset.Number,
            save: false,
        },
    ],
    importFunctions: [],
    transpile(ctx, [title, hyperlink, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", title.code, hyperlink.code, index.code], (embedFn, title, hyperlink, index) => {
            const embed = embedFn(typeof index == "number" && index > 0 ? index : 0).setTitle(title);
            if (hyperlink instanceof URL) {
                embed.setURL(hyperlink.href);
            }
            else if (typeof hyperlink == "string" && hyperlink !== "") {
                embed.setURL(hyperlink);
            }
            return embed;
        });
        return this.success(ctx, structure_1.ArgType.String, code);
    },
});
//# sourceMappingURL=title.js.map