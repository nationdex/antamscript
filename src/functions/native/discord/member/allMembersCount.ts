import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "allMembersCount",
  aliases: ["membersCount"],
  description: "Returns the sum of member counts across cached guilds",
  type: FunctionType.Getter,
  output: ArgType.Number,
  transpile(ctx) {
    const code = this.code.fn<AntamClient>([this.code.reserved("client")], (client) =>
      client.guilds.cache.reduce((count, guild) => count + guild.memberCount, 0),
    );
    return this.success(ctx, ArgType.Number, code);
  },
});
