import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "bot",
  aliases: ["client"],
  description: "Returns the client user instance",
  type: FunctionType.Getter,
  output: ArgType.User,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>([this.code.reserved("client")], (client) => client.user);
    return this.success(ctx, ArgType.User, code);
  },
});
