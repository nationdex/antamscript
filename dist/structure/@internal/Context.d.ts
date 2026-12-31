import type { DiscordContainer } from "../../discordjs/Container";
import { Scope } from "./Scope";
import { ErrorType, type GetErrorArgs } from "../antam/AntamError";
export interface IContext {
    scope: Scope | "global";
}
export declare class Context {
    #private;
    scope: Scope;
    content: string;
    ephemeral: boolean;
    interactionResponseSent: boolean;
    discordContainer?: DiscordContainer;
    discordContainerFunctions: boolean;
    constructor(data: IContext);
    flagDiscordContainerFunctions(): this;
    return(value: unknown): this;
    returned<V>(): V;
    error<T extends ErrorType>(type: T, ...args: GetErrorArgs<T>): never;
    customError(err: Error | string): never;
    clone(): Context;
    setEphemeral(ephemeral: boolean): this;
    setInteractionResponseSent(sent: boolean): this;
    toJSON(): {
        scope: import("./Scope").ScopeJSON;
        content: string;
    };
}
//# sourceMappingURL=Context.d.ts.map