"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "addActionRow",
    description: "Starts a new legacy message action row for subsequent buttons",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: false,
    importFunctions: [],
    transpile(ctx) {
        ctx.flagDiscordContainerFunctions();
        return this.success(ctx, "void", `discord$addActionRow()`);
    },
});
//# sourceMappingURL=addActionRow.js.map