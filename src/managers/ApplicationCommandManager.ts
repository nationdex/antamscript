import type {
    ApplicationCommandDataResolvable,
    Guild,
    RESTPostAPIApplicationCommandsJSONBody,
    ContextMenuCommandBuilder,
    SlashCommandBuilder,
    SlashCommandOptionsOnlyBuilder,
    SlashCommandSubcommandsOnlyBuilder,
} from "discord.js";
import { Collection } from "discord.js";
import type { AntamClient } from "../core/AntamClient";
import { Transpiler } from "../core/Transpiler";
import type { TranspiledResult } from "../core/Transpiler";
import { Code } from "../structure";

export enum RegistrationType {
    Global,
    Guild,
    All,
}

export const ApplicationCommandRegistrationType = RegistrationType;
export type ApplicationCommandRegistrationType = RegistrationType;

export interface IApplicationCommandData {
    data:
        | SlashCommandBuilder
        | SlashCommandOptionsOnlyBuilder
        | SlashCommandSubcommandsOnlyBuilder
        | ContextMenuCommandBuilder
        | RESTPostAPIApplicationCommandsJSONBody;
    code?: string;
    type?: RegistrationType;
    independent?: boolean;
    path?: string | null;
    transpiled?: TranspiledResult | null;
    transpiledPromise?: Promise<TranspiledResult>;
}

export class ApplicationCommandManager {
    private readonly commands = new Collection<
        string,
        IApplicationCommandData
    >();

    public constructor(public readonly client: AntamClient) {}

    public get count(): number {
        return this.commands.size;
    }

    public add(
        ...values: (IApplicationCommandData | IApplicationCommandData[])[]
    ): void {
        for (const value of values) {
            if (Array.isArray(value)) {
                this.add(...value);
                continue;
            }
            const command = value;
            const json =
                "toJSON" in command.data ? command.data.toJSON() : command.data;
            if (!json.name) {
                throw new TypeError("Application command must have a name.");
            }
            if (typeof command.code !== "string" || command.code.length === 0) {
                throw new TypeError(
                    `Application command "${json.name}" must have code.`,
                );
            }
            command.transpiledPromise ??= Transpiler.transpile(command.code, {
                client: this.client,
                terminator: Code.reservedNames.context,
                ignoreText: false,
                minify: true,
            });
            this.commands.set(json.name, command);
        }
    }

    public get(name: string): IApplicationCommandData | undefined {
        return this.commands.get(name);
    }

    public get all(): IApplicationCommandData[] {
        return Array.from(this.commands.values());
    }

    public toArray(): IApplicationCommandData[] {
        return this.all;
    }

    private async transpileCommands(
        type: ApplicationCommandRegistrationType,
    ): Promise<void> {
        for (const command of this.commands.values()) {
            const registrationType =
                command.type ?? ApplicationCommandRegistrationType.Global;
            if (
                registrationType !== type &&
                registrationType !== ApplicationCommandRegistrationType.All
            ) {
                continue;
            }
            if (!command.transpiledPromise) {
                command.transpiledPromise = Transpiler.transpile(
                    command.code!,
                    {
                        client: this.client,
                        terminator: Code.reservedNames.context,
                        ignoreText: false,
                        minify: true,
                    },
                );
            }
            command.transpiled = await command.transpiledPromise;
        }
    }

    public toJSON(
        type: ApplicationCommandRegistrationType = ApplicationCommandRegistrationType.Global,
    ): ApplicationCommandDataResolvable[] {
        const commands: ApplicationCommandDataResolvable[] = [];

        for (const command of this.commands.values()) {
            const registrationType =
                command.type ?? ApplicationCommandRegistrationType.Global;
            if (
                registrationType !== type &&
                registrationType !== ApplicationCommandRegistrationType.All
            ) {
                continue;
            }
            commands.push(command.data as ApplicationCommandDataResolvable);
        }

        return commands;
    }

    public async registerGlobal(): Promise<unknown> {
        if (!this.commands.size) return;
        await this.transpileCommands(ApplicationCommandRegistrationType.Global);
        this.client.events.load("AntamScriptNative", "interactionCreate");
        return this.client.application.commands.set(
            this.toJSON(ApplicationCommandRegistrationType.Global),
        );
    }

    public async registerGuild(guild: Guild): Promise<unknown> {
        if (!this.commands.size) return;
        await this.transpileCommands(ApplicationCommandRegistrationType.Guild);
        this.client.events.load("AntamScriptNative", "interactionCreate");
        return guild.commands.set(
            this.toJSON(ApplicationCommandRegistrationType.Guild),
        );
    }
}
