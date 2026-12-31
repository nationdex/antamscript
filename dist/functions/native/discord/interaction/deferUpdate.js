"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "deferUpdate",
    description: "Acknowledges a message component interaction without updating its message",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: false,
    importFunctions: [...(0, imported_1.getDiscordImportedFunctions)("deferInteractionUpdate")],
    transpile(ctx) {
        return this.success(ctx, "void", `await f$deferInteractionUpdate(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction)`);
    },
});
//# sourceMappingURL=deferUpdate.js.map