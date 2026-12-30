"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "allMembersCount",
    aliases: ["membersCount"],
    description: "Returns the sum of member counts across cached guilds",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Number, `${this.code.reserved("client")}.guilds.cache.reduce((count, guild) => count + guild.memberCount, 0)`);
    },
});
//# sourceMappingURL=allMembersCount.js.map