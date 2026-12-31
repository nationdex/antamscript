"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "continue",
    description: "Continues to the next iteration of the current loop",
    type: structure_1.FunctionType.Scope,
    output: "void",
    transpile(ctx) {
        const code = `continue;`;
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=continue.js.map