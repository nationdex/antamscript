"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "randomUserId",
    description: "Returns a random user ID from the client's user cache",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.Snowflake,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.Snowflake, `${this.code.reserved("client")}.users.cache.random()?.id ?? null`);
    },
});
//# sourceMappingURL=randomUserID.js.map