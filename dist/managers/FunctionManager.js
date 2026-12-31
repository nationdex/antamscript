"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FunctionManager = void 0;
exports.simplifyFunction = simplifyFunction;
const node_v8_1 = require("node:v8");
const readdir_1 = __importDefault(require("../utils/readdir"));
const core_1 = require("../core");
const enum_1 = require("../utils/enum");
const node_path_1 = require("node:path");
class FunctionManager {
    static Functions = new Map();
    static loadNative() {
        FunctionManager.load("AntamScript", (0, node_path_1.join)(__dirname, "..", "functions/native"));
    }
    static load(provider, path) {
        if (!path)
            return this.load("Unknown", provider);
        const overrideAttempts = new Array();
        const loader = new Array();
        for (const file of (0, readdir_1.default)(path).filter((x) => x.endsWith(".js") ||
            (x.endsWith(".ts") && !x.endsWith(".d.ts")))) {
            const req = require(file).default;
            req.path = file;
            const category = (0, node_path_1.relative)(path, file).split("\\").slice(0, -1);
            req.category = category;
            if (this.Functions.has(req.name)) {
                overrideAttempts.push(req.name);
                continue;
            }
            loader.push(req);
        }
        this.addMany(loader);
        if (overrideAttempts.length !== 0)
            console.warn(`${provider} | Attempted to override the following ${overrideAttempts.length} functions: ${overrideAttempts.join(", ")}`);
    }
    static addMany(...fns) {
        for (let i = 0, len = fns.length; i < len; i++) {
            const fn = fns[i];
            if (Array.isArray(fn))
                this.addMany(...fn);
            else
                this.Functions.set(fn.name, fn);
        }
        this.reload();
    }
    static add(fn) {
        return this.addMany(fn);
    }
    static reload() {
        core_1.Parser["setFunctions"](this.raw);
    }
    static get(name) {
        return this.Functions.get(name);
    }
    static toJSON() {
        return Array.from(this.Functions.values()).map((x) => {
            const d = { ...x.data, category: x.category };
            Reflect.deleteProperty(d, "transpile");
            Reflect.deleteProperty(d, "importFunctions");
            const data = (0, node_v8_1.deserialize)(new Uint8Array((0, node_v8_1.serialize)(d)));
            data.args?.map((x) => {
                if (x.enum)
                    x.enum = (0, enum_1.enumToArray)(x.enum);
            });
            return data;
        });
    }
    static get raw() {
        return Array.from(this.Functions).map((x) => simplifyFunction(x[1]));
    }
}
exports.FunctionManager = FunctionManager;
function simplifyFunction(f) {
    const { data } = f;
    return {
        name: data.name,
        aliases: data.aliases ?? [],
        params: data.brackets ?? undefined,
    };
}
//# sourceMappingURL=FunctionManager.js.map