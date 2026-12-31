import {
    Client,
    ClientEvents,
    ClientOptions,
    DefaultWebSocketManagerOptions,
    IntentsBitField,
    Partials,
} from "discord.js";
import { createRequire } from "node:module";
import type { Message } from "discord.js";
import {
    CustomFunctionManager,
    AntamExtensionManager,
    EventsManager,
    FunctionManager,
    NativeCommandManager,
    NativeEventName,
    ApplicationCommandManager,
} from "../managers";
import { Context, Scope } from "../structure";
import type { AntamExtension } from "../structure/antam/AntamExtension";
import { TranspiledResult, Transpiler } from "./Transpiler";
import {
    DebugFunction,
    TranspiledFunction,
} from "../structure/@internal/TranspiledFunction";

export interface IRawAntamClientOptions extends ClientOptions {
    commands?: string;
    functions?: string;
    prefixes?: string[];
    prefixCaseInsensitive?: boolean;
    events?: (keyof ClientEvents)[];
    mobile?: boolean;
    allowBots?: boolean;
    token?: string;
    extensions?: AntamExtension[];
    customDebug?: DebugFunction;
}

export interface IAntamClientOptions extends Omit<
    IRawAntamClientOptions,
    "prefixes"
> {
    prefixes: TranspiledResult[];
}

export class AntamClient extends Client<true> {
    declare public options: (Omit<ClientOptions, "intents"> & {
        intents: IntentsBitField;
    }) &
        IAntamClientOptions;

    public readonly events = new EventsManager(this);
    public readonly commands = new NativeCommandManager(this);
    public readonly applicationCommands = new ApplicationCommandManager(this);
    public readonly functions = new CustomFunctionManager(this);
    public readonly extensions = new AntamExtensionManager();
    readonly #initialization: Promise<void>;

    [x: PropertyKey]: unknown;

    public constructor(options: IRawAntamClientOptions) {
        super({
            partials: [
                Partials.Channel,
                Partials.GuildMember,
                Partials.GuildScheduledEvent,
                Partials.Message,
                Partials.Reaction,
                Partials.ThreadMember,
                Partials.User,
            ],
            ...options,
        });

        this.#initialization = this.#init(options);
    }

    async #init(raw: IRawAntamClientOptions) {
        if (this.options.mobile) {
            Reflect.set(
                DefaultWebSocketManagerOptions.identifyProperties,
                "browser",
                "Discord iOS",
            );
        }

        if (this.options.customDebug) {
            TranspiledFunction.setCustomDebug(this.options.customDebug);
        }

        FunctionManager.loadNative();
        EventsManager.loadNative();

        if (this.options.events?.length) {
            this.events.load(NativeEventName, this.options.events);
        }

        for (const extension of raw.extensions ?? []) {
            await extension.load(this);
            if (this.extensions.has(extension.name)) {
                console.warn(
                    `"${extension.name}" is already loaded, overwriting.`,
                );
            }
            this.extensions.set(extension.name, extension);
        }

        if (this.options.functions) {
            await this.functions.load(this.options.functions);
        }

        if (this.options.commands) {
            await this.commands.load(this.options.commands);
        }

        this.options.prefixes = [];
        for (const prefix of raw.prefixes ?? []) {
            this.options.prefixes.push(
                await Transpiler.transpile(prefix, {
                    client: this,
                    terminator: "$ctx.content",
                    ignoreText: false,
                    minify: true,
                }),
            );
        }
    }

    get<T>(key: string) {
        return this[key] as T;
    }

    public get version() {
        return require("../../package.json").version as string;
    }

    public async getPrefix(message: Message): Promise<string | null> {
        await this.#initialization;

        for (const prefixCode of this.options.prefixes) {
            const resolved = await prefixCode.run({
                ctx: new Context({ scope: Scope.globalScope() }),
                client: this,
                command: null,
                discord: {
                    message,
                    user: message.author,
                    guild: message.guild,
                    channel: message.channel.isDMBased()
                        ? null
                        : message.channel,
                },
            });

            if (resolved === null || resolved === undefined) continue;
            const prefix = String(resolved);
            const content = this.options.prefixCaseInsensitive
                ? message.content.toLowerCase()
                : message.content;
            const candidate = this.options.prefixCaseInsensitive
                ? prefix.toLowerCase()
                : prefix;
            if (content.startsWith(candidate)) return prefix;
        }

        return null;
    }

    override login(token?: string | undefined): Promise<string> {
        return this.#initialization
            .then(() => super.login(token ?? this.options.token))
            .then(async (login) => {
                await this.applicationCommands.registerGlobal();
                return login;
            });
    }
}
