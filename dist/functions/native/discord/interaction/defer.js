"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const imported_1 = require("../../../../discordjs/imported");
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "defer",
    description: "Defers an interaction reply and shows a loading state",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: false,
    importFunctions: [...(0, imported_1.getDiscordImportedFunctions)("deferInteraction")],
    transpile(ctx) {
        return this.success(ctx, "void", `await f$deferInteraction(${this.code.reserved("context")}, ${this.code.reserved("discord")}.interaction)`);
    },
});
//# sourceMappingURL=defer.js.map