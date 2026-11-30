import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "ping",
  description: "Returns the bot's WebSocket heartbeat latency in milliseconds",
  type: FunctionType.Getter,
  output: ArgType.Number,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>(
      [this.code.reserved("client")],
      (client) => client.ws.ping,
    );
    return this.success(ctx, ArgType.Number, code);
  },
});
