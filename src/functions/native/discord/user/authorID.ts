import type { Message } from "discord.js";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "authorID",
  aliases: ["userID"],
  description: "Returns the message author's ID",
  type: FunctionType.Getter,
  output: ArgType.Snowflake,
  transpile(ctx) {
    const code = this.code.fn<Message>(
      [`${this.code.reserved("discord")}.message`],
      (message) => message.author.id,
    );
    return this.success(ctx, ArgType.Snowflake, code);
  },
});
