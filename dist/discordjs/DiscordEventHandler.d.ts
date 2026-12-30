import { ClientEvents } from "discord.js";
import type { AntamClient } from "../core/AntamClient";
import { BaseEventHandler } from "../structure/base/BaseEventHandler";
export declare class DiscordEventHandler<T extends keyof ClientEvents> extends BaseEventHandler<ClientEvents, T> {
    register(client: AntamClient): void;
}
//# sourceMappingURL=DiscordEventHandler.d.ts.map