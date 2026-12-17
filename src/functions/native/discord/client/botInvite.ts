import { OAuth2Scopes } from "discord.js";
import type { AntamClient } from "../../../../core";
import { AntamFunction, ArgType, FunctionType } from "../../../../structure";

export default new AntamFunction({
  name: "botInvite",
  description: "Returns an invite URL for the bot with bot and application command scopes",
  type: FunctionType.Getter,
  output: ArgType.URL,
  transpile(ctx) {
    const code = this.code.fn<[AntamClient, OAuth2Scopes, OAuth2Scopes]>(
      [
        this.code.reserved("client"),
        JSON.stringify(OAuth2Scopes.Bot),
        JSON.stringify(OAuth2Scopes.ApplicationsCommands),
      ],
      (client, botScope, applicationCommandsScope) =>
        new URL(client.generateInvite({ scopes: [botScope, applicationCommandsScope] })),
    );
    return this.success(ctx, ArgType.URL, code);
  },
});
