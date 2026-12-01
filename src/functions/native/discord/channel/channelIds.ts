import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "channelIds",
  description: "Returns all channel IDs in the client's channel cache",
  type: FunctionType.Getter,
  output: ArgType.Json,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>([this.code.reserved("client")], (client) =>
      Array.from(client.channels.cache.keys()),
    );
    return this.successJSON(ctx, { json: code }, ArgType.Json);
  },
});
