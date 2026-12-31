"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AntamClient = void 0;
const discord_js_1 = require("discord.js");
const managers_1 = require("../managers");
const structure_1 = require("../structure");
const Transpiler_1 = require("./Transpiler");
const TranspiledFunction_1 = require("../structure/@internal/TranspiledFunction");
class AntamClient extends discord_js_1.Client {
    events = new managers_1.EventsManager(this);
    commands = new managers_1.NativeCommandManager(this);
    applicationCommands = new managers_1.ApplicationCommandManager(this);
    functions = new managers_1.CustomFunctionManager(this);
    extensions = new managers_1.AntamExtensionManager();
    #initialization;
    constructor(options) {
        super({
            partials: [
                discord_js_1.Partials.Channel,
                discord_js_1.Partials.GuildMember,
                discord_js_1.Partials.GuildScheduledEvent,
                discord_js_1.Partials.Message,
                discord_js_1.Partials.Reaction,
                discord_js_1.Partials.ThreadMember,
                discord_js_1.Partials.User,
            ],
            ...options,
        });
        this.#initialization = this.#init(options);
    }
    async #init(raw) {
        if (this.options.mobile) {
            Reflect.set(discord_js_1.DefaultWebSocketManagerOptions.identifyProperties, "browser", "Discord iOS");
        }
        if (this.options.customDebug) {
            TranspiledFunction_1.TranspiledFunction.setCustomDebug(this.options.customDebug);
        }
        managers_1.FunctionManager.loadNative();
        managers_1.EventsManager.loadNative();
        if (this.options.events?.length) {
            this.events.load(managers_1.NativeEventName, this.options.events);
        }
        for (const extension of raw.extensions ?? []) {
            await extension.load(this);
            if (this.extensions.has(extension.name)) {
                console.warn(`"${extension.name}" is already loaded, overwriting.`);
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
            this.options.prefixes.push(await Transpiler_1.Transpiler.transpile(prefix, {
                client: this,
                terminator: "$ctx.content",
                ignoreText: false,
                minify: true,
            }));
        }
    }
    get(key) {
        return this[key];
    }
    get version() {
        return require("../../package.json").version;
    }
    async getPrefix(message) {
        await this.#initialization;
        for (const prefixCode of this.options.prefixes) {
            const resolved = await prefixCode.run({
                ctx: new structure_1.Context({ scope: structure_1.Scope.globalScope() }),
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
            if (resolved === null || resolved === undefined)
                continue;
            const prefix = String(resolved);
            const content = this.options.prefixCaseInsensitive
                ? message.content.toLowerCase()
                : message.content;
            const candidate = this.options.prefixCaseInsensitive
                ? prefix.toLowerCase()
                : prefix;
            if (content.startsWith(candidate))
                return prefix;
        }
        return null;
    }
    login(token) {
        return this.#initialization
            .then(() => super.login(token ?? this.options.token))
            .then(async (login) => {
            await this.applicationCommands.registerGlobal();
            return login;
        });
    }
}
exports.AntamClient = AntamClient;
//# sourceMappingURL=AntamClient.js.map