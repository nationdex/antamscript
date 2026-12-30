"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AntamFunction = exports.FunctionType = exports.FunctionFlags = void 0;
const imported_1 = require("../../functions/imported");
var FunctionFlags;
(function (FunctionFlags) {
    FunctionFlags[FunctionFlags["Experimental"] = 0] = "Experimental";
    FunctionFlags[FunctionFlags["Deprecated"] = 1] = "Deprecated";
    FunctionFlags[FunctionFlags["CustomFunction"] = 2] = "CustomFunction";
})(FunctionFlags || (exports.FunctionFlags = FunctionFlags = {}));
var FunctionType;
(function (FunctionType) {
    FunctionType[FunctionType["Scope"] = 0] = "Scope";
    FunctionType[FunctionType["Getter"] = 1] = "Getter";
    FunctionType[FunctionType["Setter"] = 2] = "Setter";
    FunctionType[FunctionType["Function"] = 3] = "Function";
    FunctionType[FunctionType["FunctionGetter"] = 4] = "FunctionGetter";
    FunctionType[FunctionType["ScopeGetter"] = 5] = "ScopeGetter";
    FunctionType[FunctionType["Declaration"] = 6] = "Declaration";
})(FunctionType || (exports.FunctionType = FunctionType = {}));
class AntamFunction {
    data;
    async;
    path;
    category = null;
    constructor(data) {
        this.data = data;
        // @ts-ignore
        this.async = data.transpile[Symbol.toStringTag] === "AsyncFunction";
        if (this.data.args)
            this.data.args = this.data.args.map((arg) => ({
                condition: false,
                raw: false,
                required: false,
                ...arg,
            }));
    }
    get name() {
        return this.data.name;
    }
    get transpile() {
        return this.data.transpile;
    }
    get importFunctions() {
        return (this.data.importFunctions?.map((x) => Array.isArray(x)
            ? [x[0], typeof x[1] === "string" ? x[1] : `(${x[1].toString()})`]
            : (() => {
                const imported = (0, imported_1.getGlobalImportedFunctions)(x);
                const found = imported[0];
                if (!found)
                    throw new Error(`Global import function "${x}" not found`);
                return [found[0], `(${found[1].toString()})`];
            })()) ?? []);
    }
    get importModules() {
        const modules = [];
        const askedFor = this.data.importModule ?? [];
        for (const mod of askedFor) {
            if (typeof mod === "string")
                modules.push([mod, `require("${mod}")`]);
            else
                modules.push([mod[0], `(${mod[0].toString()})`]);
        }
        return modules;
    }
}
exports.AntamFunction = AntamFunction;
//# sourceMappingURL=AntamFunction.js.map