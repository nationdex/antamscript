"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Scope = void 0;
class Scope {
    name;
    functions = new Map();
    modules = new Map();
    variableIDs = {
        var: {},
        let: {},
    };
    #variableCounter = 0;
    #environment = {};
    constructor(data) {
        this.name = data.name;
    }
    addFunction(name, f, overwrite = false) {
        if (!overwrite && this.functions.has(name))
            return;
        this.functions.set(name, f);
    }
    scopeFunctions() {
        return Array.from(this.functions.entries())
            .map(([name, f]) => `const f$${name} = ${f};`)
            .join("\n");
    }
    scopeModules() {
        const modules = Array.from(this.modules.entries());
        return modules
            .map(([id, mod]) => {
            const name = `mod_${id.replace(/[^A-Za-z0-9_$]/g, "_")}`;
            return `var ${name} = ${mod};`;
        })
            .join("\n");
    }
    registerVariable(name, type = "var") {
        let id = this.getVariableID(name);
        if (id === undefined) {
            id = this.#variableCounter++;
            this.variableIDs[type][name] = id;
        }
        return id;
    }
    getVariableID(name, type) {
        if (type)
            return name in this.variableIDs[type]
                ? this.variableIDs[type][name]
                : undefined;
        // try finding in both (var > let)
        return (this.getVariableID(name, "var") ?? this.getVariableID(name, "let"));
    }
    getVariableType(name) {
        if (name in this.variableIDs.var)
            return "var";
        if (name in this.variableIDs.let)
            return "let";
        return undefined;
    }
    deleteVariable(varName, type) {
        if (type) {
            delete this.variableIDs[type][varName];
        }
        else {
            this.deleteVariable(varName, "var");
            this.deleteVariable(varName, "let");
        }
    }
    setEnvironment(key, value) {
        if (Array.isArray(key)) {
            Scope.transverseSet(this.#environment, value, ...key);
        }
        else {
            this.#environment[key] = value;
        }
    }
    getEnvironment(...keys) {
        return Scope.transverseGet(this.#environment, ...keys);
    }
    deleteEnvironment(key) {
        delete this.#environment[key];
    }
    clone(cloneEnv = false) {
        const scope = new Scope({
            name: this.name,
        });
        this.functions.forEach((f, name) => {
            scope.addFunction(name, f);
        });
        this.modules.forEach((mod, name) => {
            scope.modules.set(name, mod);
        });
        if (cloneEnv)
            for (const [key, value] of Object.entries(this.#environment)) {
                scope.setEnvironment(key, value);
            }
        scope.variableIDs = {
            var: { ...this.variableIDs.var },
            let: { ...this.variableIDs.let },
        };
        scope.#variableCounter = this.#variableCounter;
        return scope;
    }
    toJSON() {
        return {
            name: this.name,
            functions: Object.fromEntries(this.functions.entries()),
            variables: {
                var: { ...this.variableIDs.var },
                let: { ...this.variableIDs.let },
            },
        };
    }
    static globalScope() {
        return new Scope({
            name: "global",
        });
    }
    static transverseGet(obj, ...args) {
        if (!obj)
            return obj;
        for (const key of args) {
            if (!(key in obj))
                return undefined;
            obj = obj[key];
            if (typeof obj !== "object" || obj === null)
                break;
        }
        return obj;
    }
    static transverseSet(obj, value, ...args) {
        if (!obj)
            return obj;
        const lastKey = args.pop();
        if (!lastKey)
            return obj;
        for (const key of args) {
            if (!(key in obj))
                return obj;
            obj = obj[key];
            if (typeof obj !== "object" || obj === null)
                return obj;
        }
        // @ts-ignore
        return (obj[lastKey] = value);
    }
}
exports.Scope = Scope;
//# sourceMappingURL=Scope.js.map