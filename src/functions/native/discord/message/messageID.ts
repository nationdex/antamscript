import type { Message } from "discord.js";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "messageID",
  description: "Returns the message's id",
  type: FunctionType.Getter,
  output: ArgType.Snowflake,
  transpile(ctx) {
    const code = this.code.fn<Message>(
      [`${this.code.reserved("discord")}.message`],
      (message) => message.id,
    );
    return this.success(ctx, ArgType.Snowflake, code);
  },
});
