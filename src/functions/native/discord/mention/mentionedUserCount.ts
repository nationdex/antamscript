import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
    name: "mentionedUserCount",
    aliases: ["mentionedUsersCount"],
    description: "Returns the mentioned user count",
    type: FunctionType.Getter,
    output: ArgType.Number,
    transpile(ctx) {
        return this.success(
            ctx,
            ArgType.Number,
            `${this.code.reserved("discord")}.message?.mentions.users.size ?? 0`,
        );
    },
});
