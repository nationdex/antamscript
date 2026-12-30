import type { Message, User, Guild, BaseChannel, Channel, MessageComponentInteraction } from "discord.js";
export interface IDiscordContext {
    message: Message;
    args: string[];
    user: User;
    guild: Guild | null;
    channel: Channel | null;
    interaction?: MessageComponentInteraction;
}
export type PartialDiscordContext = Partial<IDiscordContext>;
export type Sendable = {} | Message | User | BaseChannel | Guild;
//# sourceMappingURL=typings.d.ts.map