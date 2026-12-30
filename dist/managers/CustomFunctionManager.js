"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
            const mod = await Promise.resolve(`${(0, node_path_1.resolve)(file)}`).then(s => __importStar(require(s)));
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