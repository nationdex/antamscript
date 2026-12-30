"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "bot",
    aliases: ["client"],
    description: "Returns the client user instance",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.User,
    transpile(ctx) {
        return this.success(ctx, structure_1.ArgType.User, `${this.code.reserved("client")}.user`);
    },
});
//# sourceMappingURL=bot.js.map