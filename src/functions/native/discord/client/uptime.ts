import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "uptime",
  aliases: ["botUptime", "clientUptime"],
  description: "Returns the bots uptime",
  type: FunctionType.Getter,
  output: ArgType.Number,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>(
      [this.code.reserved("client")],
      (client) => client.uptime,
    );
    return this.success(ctx, ArgType.Number, code);
  },
});
