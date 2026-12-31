// import { Container } from "../../discordjs/Container";
import type { DiscordContainer } from "../../discordjs/Container";
import { Scope } from "./Scope";
import { AntamError, ErrorType, type GetErrorArgs } from "../antam/AntamError";

export interface IContext {
    scope: Scope | "global";
}

export class Context {
    public scope: Scope;

    #returned: unknown;
    public content: string = "";
    public ephemeral = false;
    public interactionResponseSent = false;
    public discordContainer?: DiscordContainer;
    // public discordContainer = new Container(this);
    public discordContainerFunctions: boolean = false;

    constructor(data: IContext) {
        this.scope = data.scope == "global" ? Scope.globalScope() : data.scope;
    }

    public flagDiscordContainerFunctions() {
        this.discordContainerFunctions = true;
        return this;
    }

    public return(value: unknown) {
        this.#returned = value;
        return this;
    }

    public returned<V>() {
        return this.#returned as V;
    }

    public error<T extends ErrorType>(
        type: T,
        ...args: GetErrorArgs<T>
    ): never {
        throw new AntamError(null, type, ...args);
    }

    public customError(err: Error | string): never {
        if (typeof err === "string") {
            throw new AntamError(null, ErrorType.Custom, err);
        }
        throw err;
    }

    public clone() {
        return new Context({
            scope: this.scope.clone(),
        })
            .setEphemeral(this.ephemeral)
            .setInteractionResponseSent(this.interactionResponseSent);
    }

    public setEphemeral(ephemeral: boolean) {
        this.ephemeral = ephemeral;
        return this;
    }

    public setInteractionResponseSent(sent: boolean) {
        this.interactionResponseSent = sent;
        return this;
    }

    public toJSON() {
        return {
            scope: this.scope.toJSON(),
            content: this.content,
        };
    }
}
