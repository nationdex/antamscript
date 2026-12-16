import type { User } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import {
  AllowedArgTypePreset,
  AntamFunction,
  ArgType,
  FunctionType,
} from "../../../../structure";

export default new AntamFunction({
  name: "userAvatar",
  description: "Returns a cached user's Discord avatar",
  type: FunctionType.Getter,
  output: ArgType.String,
  brackets: false,
  args: [
    {
      name: "user ID",
      description: "The user ID, or the current message author when omitted",
      type: ArgType.User,
      allow: [ArgType.User, ArgType.Snowflake, ArgType.String],
      required: false,
      rest: false,
      save: false,
    },
    {
      name: "size",
      description: "The size of the avatar",
      type: ArgType.Number,
      allow: AllowedArgTypePreset.Number,
      save: false,
      rest: false,
      required: false,
    },
  ],
  importFunctions: getDiscordImportedFunctions("findUserByID"),
  transpile(ctx, [user, size]) {
    const code = this.code.fn<
      [
        GetDiscordImportedFunctionType<"findUserByID">,
        AntamClient,
        string | User | undefined,
        number,
      ]
    >(
      [
        "f$findUserByID",
        this.code.reserved("client"),
        `${user.code} || ${this.code.reserved("discord")}.message.author`,
        `${size.code} || 1024`,
      ],
      (findUserByID, client, target, size) =>
        (target ? findUserByID(client, target) : null)?.avatarURL({ size }) ??
        "",
    );
    return this.success(ctx, ArgType.String, code);
  },
});
