import type { Channel } from "discord.js";
import type { AntamClient } from "../../../../core";
import type { GetDiscordImportedFunctionType } from "../../../../discordjs/imported";
import { getDiscordImportedFunctions } from "../../../../discordjs/imported";
import type { Context } from "../../../../structure";
import { AllowedArgTypePreset, AntamFunction, ArgType, FunctionType } from "../../../../structure";
import type { GetGlobalImportedFunctionType } from "../../../imported";

export default new AntamFunction({
  name: "sendMessage",
  aliases: ["channelSendMessage"],
  description: "Sends a message to a channel",
  type: FunctionType.Getter,
  output: [ArgType.Message, "void"],
  brackets: true,
  args: [
    {
      name: "channel",
      description: "The channel to send this message to",
      required: true,
      type: ArgType.Channel,
      rest: false,
      save: true,
      allow: [ArgType.Channel, ArgType.Snowflake],
    },
    {
      name: "content",
      description: "The content for the message",
      type: ArgType.String,
      rest: false,
      save: false,
      allow: AllowedArgTypePreset.String,
    },
    {
      name: "return message",
      description: "Whether to return the newly sent message",
      rest: false,
      type: ArgType.Boolean,
      allow: AllowedArgTypePreset.Boolean,
      save: false,
    },
  ],
  importFunctions: [
    ...getDiscordImportedFunctions("findChannel", "sendMessage"),
    "predicateChannelByIDOrObj",
  ],
  async transpile(ctx, [chnlID, content, returnMessage]) {
    const call = this.code.fn<
      [
        Context,
        GetDiscordImportedFunctionType<"sendMessage">,
        GetDiscordImportedFunctionType<"findChannel">,
        GetGlobalImportedFunctionType<"predicateChannelByIDOrObj">,
        AntamClient,
        Channel | string | null,
        string,
        boolean | undefined,
      ]
    >(
      [
        this.code.reserved("context"),
        "f$sendMessage",
        "f$findChannel",
        "f$predicateChannelByIDOrObj",
        this.code.reserved("client"),
        `${chnlID.variable}||null`,
        content.code,
        returnMessage.code,
      ],
      (
        context,
        sendMessage,
        findChannel,
        predicate,
        client,
        channel,
        messageContent,
        shouldReturnMessage,
      ) =>
        sendMessage(
          context,
          findChannel(client, (candidate) =>
            predicate(candidate, channel as Channel | string),
          ) as Channel,
          messageContent,
          shouldReturnMessage,
        ),
    );
    const code = `await ${call}`;
    return this.success(ctx, [ArgType.Message, "void"], code);
  },
});
