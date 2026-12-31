"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomFunctionManager = void 0;
const Transpiler_1 = require("../core/Transpiler");
const FunctionManager_1 = require("./FunctionManager");
const CustomAntamFunction_1 = require("../structure/antam/CustomAntamFunction");
const readdir_1 = __importDefault(require("../utils/readdir"));
const node_path_1 = require("node:path");
class CustomFunctionManager {
    client;
    functions = new Map();
    constructor(client) {
        this.client = client;
    }
    addNative(...functions) {
        FunctionManager_1.FunctionManager.addMany(...functions);
    }
    async add(...fns) {
        const results = [];
        for (const data of fns) {
            const existing = this.functions.get(data.name);
            if (existing) {
                console.warn(`"${data.name}" is already registered, overwriting.`);
            }
            const fn = await this.transpileAndRegister(data);
            results.push(fn);
        }
        return results;
    }
    async load(directory) {
        const results = [];
        const files = (0, readdir_1.default)((0, node_path_1.resolve)(directory)).filter((f) => /\.(?:js|ts)$/.test(f));
        for (const file of files) {
            const mod = require((0, node_path_1.resolve)(file));
            const exported = mod?.default ?? mod;
            const defs = Array.isArray(exported) ? exported : [exported];
            for (const def of defs) {
                if (!def?.name || !def?.code) {
                    console.warn(`Skipping "${file}", missing "name" or "code".`);
                    continue;
                }
                def.path ??= (0, node_path_1.resolve)(file);
                const loaded = await this.add(def);
                results.push(...loaded);
            }
        }
        return results;
    }
    async transpileAndRegister(data, overwrite = true) {
        const fn = new CustomAntamFunction_1.CustomAntamFunction(data);
        fn.transpiled = await Transpiler_1.Transpiler.transpile(data.code, {
            minify: true,
            ignoreText: false,
        });
        this.functions.set(data.name, fn);
        if (overwrite) {
            // @ts-ignore
            FunctionManager_1.FunctionManager["Functions"]?.delete(data.name);
        }
        FunctionManager_1.FunctionManager.add(fn.asAntamFunction());
        return fn;
    }
}
exports.CustomFunctionManager = CustomFunctionManager;
//# sourceMappingURL=CustomFunctionManager.js.map