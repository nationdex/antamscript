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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TranspiledFunction = exports.Conditions = exports.Operators = exports.OperatorType = void 0;
const __1 = require("..");
const core_1 = require("../../core");
const managers_1 = require("../../managers");
const Arg_1 = require("./Arg");
const Code_1 = require("./Code");
const Return_1 = require("./Return");
const AntamError_1 = require("../antam/AntamError");
const Transpiler_1 = require("../../core/Transpiler");
var OperatorType;
(function (OperatorType) {
    OperatorType["Eq"] = "==";
    OperatorType["NotEq"] = "!=";
    OperatorType["Lte"] = "<=";
    OperatorType["Gte"] = ">=";
    OperatorType["Gt"] = ">";
    OperatorType["Lt"] = "<";
    OperatorType["None"] = "unknown";
})(OperatorType || (exports.OperatorType = OperatorType = {}));
exports.Operators = new Set(Object.values(OperatorType));
exports.Conditions = {
    unknown: (lhs) => `Boolean(${lhs})`,
    "!=": (lhs, rhs) => Code_1.Code.comparisonExpression([lhs, false], [rhs, false], "!=="),
    "==": (lhs, rhs) => Code_1.Code.comparisonExpression([lhs, false], [rhs, false], "=="),
    "<": (lhs, rhs) => Code_1.Code.comparisonExpression([`Number(${lhs})`, false], [`Number(${rhs})`, false], "<"),
    "<=": (lhs, rhs) => Code_1.Code.comparisonExpression([`Number(${lhs})`, false], [`Number(${rhs})`, false], "<="),
    ">": (lhs, rhs) => Code_1.Code.comparisonExpression([`Number(${lhs})`, false], [`Number(${rhs})`, false], ">"),
    ">=": (lhs, rhs) => Code_1.Code.comparisonExpression([`Number(${lhs})`, false], [`Number(${rhs})`, false], ">="),
};
class TranspiledFunction {
    static customDebug = (fn, ctx, output) => {
        console.log(`[DEBUG] Function: \x1b[44;97m${fn}\x1b[0m -> \x1b[31m`, output, "\x1b[0m");
    };
    static setCustomDebug(fn) {
        TranspiledFunction.customDebug = fn;
    }
    data;
    fn;
    /** `let x = ...;` statements for args with `save: true`. Emit before the function's code. */
    declarations = [];
    code = Code_1.Code;
    constructor(raw) {
        this.fn = managers_1.FunctionManager.get(raw.node.name);
        this.data = {
            ...raw,
        };
    }
    get hasFields() {
        return this.data.fields !== null;
    }
    hasField(i) {
        return this.data.fields?.[i] != null;
    }
    get display() {
        return this.data.node.raw;
    }
    /**
     * Resolves a single argument at the specified index.
     * @param n - The argument index to resolve
     * @returns The resolved field or undefined if not found
     */
    resolveArg(n) {
        return this.data.fields?.[n];
    }
    /**
     * Resolves multiple arguments within a range.
     * @param from - Starting index (inclusive)
     * @param to - Ending index (inclusive)
     * @returns Array of resolved fields within the range
     */
    resolveMultipleArgs(from, to) {
        if (from < 0 || to >= (this.data.fields?.length ?? 0) || from > to) {
            return [];
        }
        return this.data.fields.slice(from, to + 1);
    }
    /**
     * Resolves all remaining arguments starting from a given index.
     * @param from - Starting index (inclusive)
     * @returns Array of all fields from the starting index to the end
     */
    resolveArgsFrom(from) {
        if (from < 0 || !this.data.fields)
            return [];
        return this.data.fields.slice(from);
    }
    /**
     * Re-transpiles a deferred raw argument in place.
     * Returns `{ declarations, code }` — the declarations must be emitted
     * *inside* the block (e.g. the loop body), not hoisted to the outer scope.
     *
     * @param n - The argument index (must be a raw argument)
     * @param ctx - The current transpilation context
     */
    async transpileCodeArg(n, ctx, textBehavior = core_1.TextBehavior.Literal) {
        const field = this.data.fields?.[n];
        if (!field || !field.arg.raw || !field.nodes)
            return null;
        // Lazy import to avoid circular deps at module load time
        const { Transpiler } = await Promise.resolve().then(() => __importStar(require("../../core/Transpiler")));
        // @ts-ignore – access private helper
        const result = await Transpiler["execute"]({ ast: field.nodes, fns: new Set() }, ctx, textBehavior);
        return { declarations: [], code: result.code };
    }
    error(ctx, err) {
        if (typeof err === "string")
            err = new AntamError_1.AntamError(this, AntamError_1.ErrorType.Custom, err);
        return new Return_1.Return(Return_1.ReturnType.Error, "void", err, ctx);
    }
    async execute(ctx) {
        this.fn.importFunctions.forEach(([name, f]) => ctx.scope.addFunction(name, f));
        this.fn.importModules.forEach(([name, mod]) => ctx.scope.modules.set(name, mod));
        const resolved = await this.resolveArgs(ctx);
        if (!resolved.success)
            return resolved;
        return this.fn.transpile.call(this, ctx, resolved.value);
    }
    async resolveArgs(ctx) {
        const defs = this.fn.data.args ?? [];
        const args = [];
        if (!defs.length ||
            (this.fn.data.brackets === false && !this.hasFields))
            return this.unsafeSuccess(ctx, "void", args);
        for (let i = 0; i < defs.length; i++) {
            const def = defs[i];
            if (def.rest) {
                const rest = this.resolveArgsFrom(i).map((f) => f.code);
                args.push(this.pack(def, `[${rest.join(", ")}]`));
                break;
            }
            const field = this.resolveArg(i);
            if (!field) {
                if (def.required)
                    return this.error(ctx, new AntamError_1.AntamError(this, AntamError_1.ErrorType.MissingArg, this.fn.name, def.name));
                args.push(this.pack(def, "undefined"));
                continue;
            }
            args.push(this.pack(def, field.code));
        }
        return this.unsafeSuccess(ctx, "void", args);
    }
    /** save: true -> store code in a variable and expose `variable`; otherwise expose `code`. */
    pack(def, code) {
        if (!def.save)
            return { code };
        const variable = (0, Arg_1.getArgName)(def);
        this.declarations.push(`let ${variable} = ${code};`);
        return { variable };
    }
    successJSON(ctx, value, valueType) {
        ctx.scope.addFunction("successStrJSON", `(o, spaces) => { let objOrArray = (str) => /^\\[[\\s\\S]*\\]$/.test(str) || /^\\{[\\s\\S]*\\}$/.test(str); let str = JSON.stringify(o, (key, val) => (typeof val === "bigint" ? val.toString() : val), spaces); return !objOrArray(str) ? JSON.parse(str) /*! types :sob: */ : str; }`);
        ctx.scope.addFunction("successJSON", `(o) => { try { const parse = JSON.parse(o); return typeof parse == "object" && parse !== null ? parse : o; } catch { return o; } }`);
        return this.success(ctx, valueType ?? Arg_1.ArgType.Json, typeof value.json == "string"
            ? `f$${value.stringify ? "successStrJSON" : "successJSON"}(${value.json}, ${value.space}) `
            : JSON.stringify(value.json, (key, val) => typeof val === "bigint" ? val.toString() : val, value.space));
    }
    success(ctx, valueType, code = null) {
        const isScope = this.fn.data.type === __1.FunctionType.Scope;
        const wrap = (body) => this.fn.async || /\bawait\b/.test(body)
            ? `(await (async () => { ${body} })())`
            : `(() => { ${body} })()`;
        let out = valueType;
        let finalCode = code;
        if (!isScope) {
            if (this.isNegated()) {
                out = "void";
                if (!isScope)
                    finalCode = wrap(`${finalCode}; return;`);
            }
            else if (this.isCount() &&
                (valueType === Arg_1.ArgType.String ||
                    valueType === Arg_1.ArgType.Json ||
                    valueType === Arg_1.ArgType.Unknown)) {
                const separator = Code_1.Code.stringLiteral(this.countOperatorSplitter() ?? ",");
                out = Arg_1.ArgType.Number;
                finalCode = `f$countOperator(${finalCode}, ${separator})`;
                ctx.scope.addFunction("countOperator", `(arg, sep) => {
      const count = (v) => {
        if (v == null || v === "") return 0;
        if (Array.isArray(v)) return v.length;
        if (typeof v === "object") return Object.keys(v).length;
        return String(v).split(sep).length;
      };
      return typeof arg === "function" ? () => count(arg()) : count(arg);
    }`);
            }
            // Apply Type Caster operator ($&[type]) if present
            const castType = this.castType();
            if (castType !== undefined && !this.isNegated()) {
                out = castType;
                finalCode = Transpiler_1.Transpiler.castToType(castType, String(finalCode), ctx).code;
            }
            if (this.isDebug()) {
                ctx.scope.addFunction("debugFn", TranspiledFunction.customDebug.toString());
                const name = Code_1.Code.stringLiteral(this.display);
                const context = Code_1.Code.reserved("context");
                finalCode = wrap(`const out = ${finalCode}; f$debugFn(${name}, ${context}, out); return out;`);
            }
        }
        return new Return_1.Return(Return_1.ReturnType.Success, out, finalCode, ctx);
    }
    unsafeSuccess(ctx, valueType, value = null) {
        return new Return_1.Return(Return_1.ReturnType.Success, valueType, value, ctx);
    }
    return(ctx, valueType, value) {
        return new Return_1.Return(Return_1.ReturnType.Return, valueType, value, ctx);
    }
    isDebug() {
        return !!this.data.node.operators.find((o) => o.type == core_1.FunctionOperator.Debug);
    }
    isNegated() {
        return !!this.data.node.operators.find((o) => o.type == core_1.FunctionOperator.Negate);
    }
    isSilent() {
        return !!this.data.node.operators.find((o) => o.type == core_1.FunctionOperator.Silent);
    }
    isCount() {
        return !!this.data.node.operators.find((o) => o.type == core_1.FunctionOperator.Count);
    }
    countOperatorSplitter() {
        return (this.data.node.operators
            .find((o) => o.type == core_1.FunctionOperator.Count)
            ?.args?.[0].map((v) => v.raw)
            .join("") ?? null);
    }
    isCasted() {
        return !!this.data.node.operators.find((o) => o.type == core_1.FunctionOperator.Cast);
    }
    castType() {
        const rawType = this.data.node.operators
            .find((o) => o.type == core_1.FunctionOperator.Cast)
            ?.args?.[0]?.map((v) => v.raw)
            .join("")
            ?.trim();
        if (!rawType)
            return undefined;
        if (/^\d+$/.test(rawType)) {
            const num = Number(rawType);
            if (num in Arg_1.ArgType)
                return num;
        }
        const key = Object.keys(Arg_1.ArgType).find((k) => k.toLowerCase() === rawType.toLowerCase());
        if (key && typeof Arg_1.ArgType[key] === "number") {
            return Arg_1.ArgType[key];
        }
        return undefined;
    }
}
exports.TranspiledFunction = TranspiledFunction;
//# sourceMappingURL=TranspiledFunction.js.map