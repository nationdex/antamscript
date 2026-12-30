"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "uptime",
    aliases: ["botUptime", "clientUptime"],
    description: "Returns the bots uptime",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Number, `${this.code.reserved("client")}.uptime`);
    },
});
//# sourceMappingURL=uptime.js.map