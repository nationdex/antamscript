"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "break",
    description: "Breaks the current loop",
    type: structure_1.FunctionType.Scope,
    output: "void",
    transpile(ctx) {
        const code = `break;`;
        return this.success(ctx, "void", code);
    },
});
//# sourceMappingURL=break.js.map