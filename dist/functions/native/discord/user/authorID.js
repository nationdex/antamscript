"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "authorID",
    aliases: ["userID"],
    description: "Returns the message author's ID",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Snowflake,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Snowflake, `${this.code.reserved("discord")}.message.author.id`);
    },
});
//# sourceMappingURL=authorID.js.map