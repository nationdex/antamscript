"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "color",
    description: "Sets the embed color using an integer, hexadecimal value, CSS color name, or random",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "color",
            description: "The color as an integer, hexadecimal value, CSS color name, or random",
            type: structure_1.ArgType.Color,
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
    transpile(ctx, [color, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", color.code, index.code], (embedFn, color, index) => {
            embedFn(typeof index === "number" && index >= 0 ? index : 0).setColor(color);
        });
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=color.js.map