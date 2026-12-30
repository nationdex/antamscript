"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "image",
    description: "Sets the embed image",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "URL",
            description: "The image URL",
            type: structure_1.ArgType.URL,
            required: true,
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
    transpile(ctx, [url, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", url.code, index.code], (embedFn, url, index) => {
            embedFn(typeof index === "number" && index >= 0 ? index : 0).setImage(url instanceof URL ? url.href : url);
        });
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=image.js.map