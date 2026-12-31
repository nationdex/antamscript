"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "ephemeral",
    description: "Makes the interaction response visible only to its author",
    type: structure_1.FunctionType.Setter,
    output: "void",
    brackets: false,
    transpile(ctx) {
        return this.success(ctx, "void", `${this.code.reserved("context")}.ephemeral = true`);
    },
});
//# sourceMappingURL=ephemeral.js.map