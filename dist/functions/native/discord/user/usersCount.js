"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "usersCount",
    description: "Returns the number of users in the client's user cache",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Number,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Number, `${this.code.reserved("client")}.users.cache.size`);
    },
});
//# sourceMappingURL=usersCount.js.map