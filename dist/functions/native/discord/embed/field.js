"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "field",
    aliases: ["addField"],
    description: "Adds a field to the embed",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: true,
    args: [
        {
            name: "name",
            description: "The field name",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "value",
            description: "The field value",
            type: structure_1.ArgType.String,
            allow: structure_1.AllowedArgTypePreset.String,
            required: true,
            rest: false,
            save: false,
        },
        {
            name: "inline",
            description: "Whether the field should be inline",
            type: structure_1.ArgType.Boolean,
            allow: structure_1.AllowedArgTypePreset.Boolean,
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
    transpile(ctx, [name, value, inline, index]) {
        ctx.flagDiscordContainerFunctions();
        const code = this.code.fn(["discord$embed", name.code, value.code, inline.code, index.code], (embedFn, name, value, inline, index) => {
            embedFn(typeof index === "number" && index >= 0 ? index : 0).addFields({
                name,
                value,
                ...(typeof inline === "boolean" ? { inline } : {}),
            });
        });
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=field.js.map