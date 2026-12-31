import { Message } from "discord.js";
import type { AntamClient } from "../../../../core";
import {
    AllowedArgTypePreset,
    AntamFunction,
    ArgType,
    FunctionType,
} from "../../../../structure";

export default new AntamFunction({
    name: "mentioned",
    aliases: ["mentionedUser"],
    description: "Returns the mentioned users",
    type: FunctionType.Getter,
    output: ArgType.User,
    brackets: true,
    args: [
        {
            name: "index",
            description: "The index of the mentioned user to return",
            type: ArgType.Number,
            rest: false,
            allow: AllowedArgTypePreset.Number,
            save: false,
            required: true,
        },
        {
            name: "return author",
            description: "Returns the author if no user is mentioned",
            type: ArgType.Boolean,
            rest: false,
            allow: AllowedArgTypePreset.Boolean,
            save: false,
            required: false,
        },
    ],
    transpile(ctx, [i, rt]) {
        const code = this.code.fn<[Message | null, number, boolean]>(
            [`${this.code.reserved("discord")}.message`, i.code, rt.code],
            (message, index, returnAuthor) =>
                message?.mentions.users.at(index) ||
                (returnAuthor ? message?.author : null),
        );
        return this.success(ctx, ArgType.User, code);
    },
});
