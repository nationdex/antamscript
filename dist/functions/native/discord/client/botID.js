"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "botID",
    aliases: ["clientID"],
    description: "Returns the client's id",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Snowflake,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Snowflake, `${this.code.reserved("client")}.user.id`);
    },
});
//# sourceMappingURL=botID.js.map