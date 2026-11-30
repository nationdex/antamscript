import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "guildCount",
  description: "Returns the number of guilds in the client's cache",
  type: FunctionType.Getter,
  output: ArgType.Number,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>(
      [this.code.reserved("client")],
      (client) => client.guilds.cache.size,
    );
    return this.success(ctx, ArgType.Number, code);
  },
});
