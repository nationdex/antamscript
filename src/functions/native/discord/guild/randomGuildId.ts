import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "randomGuildId",
  description: "Returns a random guild ID from the client's guild cache",
  type: FunctionType.Getter,
  output: ArgType.Snowflake,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>(
      [this.code.reserved("client")],
      (client) => client.guilds.cache.random()?.id ?? null,
    );
    return this.success(ctx, ArgType.Snowflake, code);
  },
});
