import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "usersCount",
  description: "Returns the number of users in the client's user cache",
  type: FunctionType.Getter,
  output: ArgType.Number,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>(
      [this.code.reserved("client")],
      (client) => client.users.cache.size,
    );
    return this.success(ctx, ArgType.Number, code);
  },
});
