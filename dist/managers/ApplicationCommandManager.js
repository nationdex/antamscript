"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApplicationCommandManager = exports.ApplicationCommandRegistrationType = exports.RegistrationType = void 0;
const discord_js_1 = require("discord.js");
const Transpiler_1 = require("../core/Transpiler");
const structure_1 = require("../structure");
var RegistrationType;
(function (RegistrationType) {
    RegistrationType[RegistrationType["Global"] = 0] = "Global";
    RegistrationType[RegistrationType["Guild"] = 1] = "Guild";
    RegistrationType[RegistrationType["All"] = 2] = "All";
})(RegistrationType || (exports.RegistrationType = RegistrationType = {}));
exports.ApplicationCommandRegistrationType = RegistrationType;
class ApplicationCommandManager {
    client;
    commands = new discord_js_1.Collection();
    constructor(client) {
        this.client = client;
    }
    get count() {
        return this.commands.size;
    }
    add(...values) {
        for (const value of values) {
            if (Array.isArray(value)) {
                this.add(...value);
                continue;
            }
            const command = value;
            const json = "toJSON" in command.data ? command.data.toJSON() : command.data;
            if (!json.name) {
                throw new TypeError("Application command must have a name.");
            }
            if (typeof command.code !== "string" || command.code.length === 0) {
                throw new TypeError(`Application command "${json.name}" must have code.`);
            }
            command.transpiledPromise ??= Transpiler_1.Transpiler.transpile(command.code, {
                client: this.client,
                terminator: structure_1.Code.reservedNames.context,
                ignoreText: false,
                minify: true,
            });
            this.commands.set(json.name, command);
        }
    }
    get(name) {
        return this.commands.get(name);
    }
    get all() {
        return Array.from(this.commands.values());
    }
    toArray() {
        return this.all;
    }
    async transpileCommands(type) {
        for (const command of this.commands.values()) {
            const registrationType = command.type ?? exports.ApplicationCommandRegistrationType.Global;
            if (registrationType !== type &&
                registrationType !== exports.ApplicationCommandRegistrationType.All) {
                continue;
            }
            if (!command.transpiledPromise) {
                command.transpiledPromise = Transpiler_1.Transpiler.transpile(command.code, {
                    client: this.client,
                    terminator: structure_1.Code.reservedNames.context,
                    ignoreText: false,
                    minify: true,
                });
            }
            command.transpiled = await command.transpiledPromise;
        }
    }
    toJSON(type = exports.ApplicationCommandRegistrationType.Global) {
        const commands = [];
        for (const command of this.commands.values()) {
            const registrationType = command.type ?? exports.ApplicationCommandRegistrationType.Global;
            if (registrationType !== type &&
                registrationType !== exports.ApplicationCommandRegistrationType.All) {
                continue;
            }
            commands.push(command.data);
        }
        return commands;
    }
    async registerGlobal() {
        if (!this.commands.size)
            return;
        await this.transpileCommands(exports.ApplicationCommandRegistrationType.Global);
        this.client.events.load("AntamScriptNative", "interactionCreate");
        return this.client.application.commands.set(this.toJSON(exports.ApplicationCommandRegistrationType.Global));
    }
    async registerGuild(guild) {
        if (!this.commands.size)
            return;
        await this.transpileCommands(exports.ApplicationCommandRegistrationType.Guild);
        this.client.events.load("AntamScriptNative", "interactionCreate");
        return guild.commands.set(this.toJSON(exports.ApplicationCommandRegistrationType.Guild));
    }
}
exports.ApplicationCommandManager = ApplicationCommandManager;
//# sourceMappingURL=ApplicationCommandManager.js.map