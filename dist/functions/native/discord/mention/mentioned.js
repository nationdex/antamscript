"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const structure_1 = require("../../../../structure");
exports.default = new structure_1.AntamFunction({
    name: "mentioned",
    aliases: ["mentionedUser"],
    description: "Returns the mentioned users",
    type: structure_1.FunctionType.Getter,
    output: structure_1.ArgType.User,
    brackets: true,
    args: [
        {
            name: "index",
            description: "The index of the mentioned user to return",
            type: structure_1.ArgType.Number,
            rest: false,
            allow: structure_1.AllowedArgTypePreset.Number,
            save: false,
            required: true,
        },
        {
            name: "return author",
            description: "Returns the author if no user is mentioned",
            type: structure_1.ArgType.Boolean,
            rest: false,
            allow: structure_1.AllowedArgTypePreset.Boolean,
            save: false,
            required: false,
        },
    ],
    transpile(ctx, [i, rt]) {
        const code = this.code.fn([`${this.code.reserved("discord")}.message`, i.code, rt.code], (message, index, returnAuthor) => message?.mentions.users.at(index) ||
            (returnAuthor ? message?.author : null));
        return this.success(ctx, structure_1.ArgType.User, code);
    },
});
//# sourceMappingURL=mentioned.js.map