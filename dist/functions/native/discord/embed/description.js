"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "description",
    description: "Sets the embed description",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "description",
            description: "The embed description",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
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
    transpile(ctx, [description, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", description.code, index.code], (embedFn, description, index) => {
            embedFn(typeof index === "number" && index >= 0 ? index : 0).setDescription(description);
        });
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=description.js.map