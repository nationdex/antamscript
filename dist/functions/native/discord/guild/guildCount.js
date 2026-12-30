"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "guildCount",
    description: "Returns the number of guilds in the client's cache",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Number, `${this.code.reserved("client")}.guilds.cache.size`);
    },
});
//# sourceMappingURL=guildCount.js.map