"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseCommandManager = void 0;
const node_events_1 = require("node:events");
const node_path_1 = require("node:path");
const BaseCommand_1 = require("../structure/base/BaseCommand");
const FileReader_1 = require("../core/FileReader");
const readdir_1 = __importDefault(require("../utils/readdir"));
const Transpiler_1 = require("../core/Transpiler");
const structure_1 = require("../structure");
class BaseCommandManager extends node_events_1.EventEmitter {
    client;
    commands = new Map();
    paths = new Set();
    constructor(client) {
        super();
        this.client = client;
    }
    async refresh() {
        for (const [type, commands] of this.commands) {
            const retained = commands.filter((command) => !command.data.unloadable);
            if (retained.length)
                this.commands.set(type, retained);
            else
                this.commands.delete(type);
        }
        for (const directory of this.paths) {
            for (const file of (0, readdir_1.default)(directory).filter((entry) => /\.(?:js|ts)$/.test(entry))) {
                const path = (0, node_path_1.resolve)(file);
                const resolved = require.resolve(path);
                delete require.cache[resolved];
            }
            await this.load(directory);
        }
    }
    async load(directory) {
        const resolvedDirectory = (0, node_path_1.resolve)(directory);
        this.paths.add(resolvedDirectory);
        for (const file of (0, readdir_1.default)(resolvedDirectory).filter((entry) => /\.(?:js|ts|ass)$/.test(entry))) {
            const path = (0, node_path_1.resolve)(file);
            const commands = FileReader_1.FileReader.read(path);
            await this.addPath(true, path, ...commands);
        }
    }
    add(...commands) {
        return this.addPath(false, undefined, ...commands);
    }
    get count() {
        let count = 0;
        for (const commands of this.commands.values())
            count += commands.length;
        return count;
    }
    get(type, filter) {
        const commands = this.commands.get(type) ?? [];
        return filter ? commands.filter(filter) : [...commands];
    }
    toArray() {
        return Array.from(this.commands.values()).flat();
    }
    async addPath(unloadable, path, ...commands) {
        for (const input of commands) {
            const command = input instanceof BaseCommand_1.BaseCommand
                ? input
                : new BaseCommand_1.BaseCommand({ ...input, path });
            if (path)
                command.setPath(path);
            command.validate();
            if (!this.client.events.has(this.handlerName, command.type)) {
                console.warn(`Command uses event "${command.type}", but no "${this.handlerName}" listener is registered.`);
            }
            command.data.unloadable = unloadable;
            const transpiled = await Transpiler_1.Transpiler.transpile(command.data.code, {
                client: this.client,
                terminator: structure_1.Code.reservedNames.context,
                ignoreText: false,
                minify: true,
            });
            command.setTranspiled(transpiled);
            const group = this.commands.get(command.type) ?? [];
            group.push(command);
            this.commands.set(command.type, group);
        }
        this.emit("update");
    }
}
exports.BaseCommandManager = BaseCommandManager;
//# sourceMappingURL=BaseCommandManager.js.map