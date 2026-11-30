import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "botCount",
  description: "Returns the bot count of the bot",
  type: FunctionType.Getter,
  output: ArgType.Number,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>(
      [this.code.reserved("client")],
      (client) => client.users.cache.filter((user) => user.bot).size,
    );
    return this.success(ctx, ArgType.Number, code);
  },
});
