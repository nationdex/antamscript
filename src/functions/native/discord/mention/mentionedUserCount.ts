import { Message } from "discord.js";
import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "mentionedUserCount",
  aliases: ["mentionedUsersCount"],
  description: "Returns the mentioned user count",
  type: FunctionType.Getter,
  output: ArgType.Number,
  transpile(ctx) {
    const code = this.code.fn<Message | null>(
      [`${this.code.reserved("discord")}.message`],
      (message) => message?.mentions.users.size ?? 0,
    );
    return this.success(ctx, ArgType.Number, code);
  },
});
