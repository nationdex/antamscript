"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomAntamFunction = void 0;
const AntamFunction_1 = require("../@internal/AntamFunction");
const Arg_1 = require("../@internal/Arg");
class CustomAntamFunction {
    data;
    transpiled;
    constructor(data) {
        this.data = data;
        if (!Array.isArray(data.args))
            data.args = [];
    }
    asAntamFunction() {
        const fn = this;
        return new AntamFunction_1.AntamFunction({
            name: this.data.name,
            description: "Custom function",
            type: AntamFunction_1.FunctionType.FunctionCall,
            output: Arg_1.ArgType.Unknown,
            args: this.data.args?.length
                ? this.data.args.map((x, i) => ({
                    name: typeof x === "string" ? x : x.name,
                    rest: typeof x === "string" ? false : !!x.rest,
                    condition: typeof x === "string" ? false : !!x.condition,
                    type: typeof x === "string"
                        ? Arg_1.ArgType.String
                        : ((typeof x.type === "number" &&
                            x.type in Arg_1.ArgType
                            ? x.type
                            : Arg_1.ArgType[x.type]) ??
                            Arg_1.ArgType.String),
                    required: typeof x === "string"
                        ? true
                        : (x.required ?? true),
                    raw: typeof x === "string"
                        ? false
                        : (x.raw ?? false),
                    allow: typeof x === "string"
                        ? Arg_1.AllowedArgTypePreset.Any
                        : (x.allow ?? Arg_1.AllowedArgTypePreset.Any),
                    save: true,
                    description: `${i} arg`,
                }))
                : undefined,
            brackets: this.data.brackets ??
                (this.data.args?.length ? true : undefined),
            flags: AntamFunction_1.FunctionFlags.CustomFunction,
            importFunctions: [
                [
                    "customFunction",
                    async (data, fn, ...args) => {
                        const clonedCtx = data.ctx.clone();
                        for (const arg of args)
                            clonedCtx.scope.setEnvironment(arg[0], arg[1]);
                        await fn({
                            ctx: clonedCtx,
                            client: data.client,
                            command: data.command,
                            discord: data.discord,
                            transpiler: data.transpiler,
                        });
                        const returned = clonedCtx.returned();
                        return returned !== undefined
                            ? returned
                            : clonedCtx.content;
                    },
                ],
            ],
            async transpile(ctx, args) {
                if (!fn.transpiled) {
                    throw new Error(`Custom function "${fn.data.name}" has not been transpiled yet.`);
                }
                const argPairs = (fn.data.args ?? []).map((x, i) => {
                    const argName = typeof x === "string" ? x : x.name;
                    const field = args[i];
                    const value = field?.variable ?? "undefined";
                    return `[${JSON.stringify(argName)}, ${value}]`;
                });
                const scopeFnName = `__customFn_${fn.data.name}__`;
                ctx.scope.addFunction(scopeFnName, `(${fn.transpiled.code})`);
                const call = `await f$customFunction(${this.code.reserved("data")}, f$${scopeFnName}, ${argPairs.join(", ")})`;
                return this.success(ctx, Arg_1.ArgType.Unknown, call);
            },
        });
    }
}
exports.CustomAntamFunction = CustomAntamFunction;
//# sourceMappingURL=CustomAntamFunction.js.map