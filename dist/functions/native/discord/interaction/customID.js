"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "customID",
    description: "Returns the custom ID of the current message component interaction",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.String,
    brackets: false,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.String, `${this.code.reserved("discord")}.interaction?.customId ?? ""`);
    },
});
//# sourceMappingURL=customID.js.map