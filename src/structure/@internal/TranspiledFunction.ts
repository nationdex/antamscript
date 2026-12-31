import { inspect } from "util";
import { AntamFunction, FunctionOutputType, FunctionType } from "..";
import { FunctionNode, FunctionOperator, TextBehavior } from "../../core";
import { Node, Parser } from "../../core/Parser";
import { FunctionManager } from "../../managers";
import { ArgType, getArgName, IArg, UnwrapArgs } from "./Arg";
import { Code } from "./Code";
import { Context } from "./Context";
import { Return, ReturnType, ReturnValue } from "./Return";
import { AntamError, ErrorType } from "../antam/AntamError";
import { Transpiler } from "../../core/Transpiler";

export type WrappedCode = (args: unknown[]) => string;
export type WrappedConditionCode = (lhs: unknown, rhs: unknown) => string;

export interface ITranspiledFunction {
    node: FunctionNode;
    fields:
        null | (ITranspiledFunctionField | ITranspiledFunctionConditionField)[];
}

export interface ITranspiledFunctionField {
    code: string;
    arg: IArg;
    resolve: WrappedCode;
    /** Raw parsed AST nodes to re-transpile lazily. */
    nodes?: Node[];
}

export enum OperatorType {
    Eq = "==",
    NotEq = "!=",
    Lte = "<=",
    Gte = ">=",
    Gt = ">",
    Lt = "<",
    None = "unknown",
}

export const Operators = new Set<OperatorType>(
    Object.values(OperatorType) as OperatorType[],
);

export const Conditions: Record<OperatorType, WrappedConditionCode> = {
    unknown: (lhs) => `Boolean(${lhs})`,
    "!=": (lhs, rhs) =>
        Code.comparisonExpression([lhs, false], [rhs, false], "!=="),
    "==": (lhs, rhs) =>
        Code.comparisonExpression([lhs, false], [rhs, false], "=="),
    "<": (lhs, rhs) =>
        Code.comparisonExpression(
            [`Number(${lhs})`, false],
            [`Number(${rhs})`, false],
            "<",
        ),
    "<=": (lhs, rhs) =>
        Code.comparisonExpression(
            [`Number(${lhs})`, false],
            [`Number(${rhs})`, false],
            "<=",
        ),
    ">": (lhs, rhs) =>
        Code.comparisonExpression(
            [`Number(${lhs})`, false],
            [`Number(${rhs})`, false],
            ">",
        ),
    ">=": (lhs, rhs) =>
        Code.comparisonExpression(
            [`Number(${lhs})`, false],
            [`Number(${rhs})`, false],
            ">=",
        ),
};

export interface ITranspiledFunctionConditionField {
    code: string;
    arg: IArg;
    op: OperatorType;
    lhs: ITranspiledFunctionField;
    rhs?: ITranspiledFunctionField;
    resolve: WrappedConditionCode;
}

export interface IExtendedTranspiledFunction extends ITranspiledFunction {}

export type DebugFunction = (fn: string, ctx: Context, output: unknown) => void;

export class TranspiledFunction<T extends [...IArg[]] = IArg[]> {
    public static customDebug: DebugFunction = (fn, ctx, output) => {
        console.log(
            `[DEBUG] Function: \x1b[44;97m${fn}\x1b[0m -> \x1b[31m`,
            output,
            "\x1b[0m",
        );
    };
    public static setCustomDebug(fn: DebugFunction) {
        TranspiledFunction.customDebug = fn;
    }

    public readonly data: IExtendedTranspiledFunction;
    public readonly fn: AntamFunction<T>;

    /** `let x = ...;` statements for args with `save: true`. Emit before the function's code. */
    public readonly declarations: string[] = [];

    public code = Code;

    public constructor(raw: ITranspiledFunction) {
        this.fn = FunctionManager.get<T>(raw.node.name)!;
        this.data = {
            ...raw,
        };
    }

    public get hasFields() {
        return this.data.fields !== null;
    }

    public hasField(i: number) {
        return this.data.fields?.[i] != null;
    }

    public get display() {
        return this.data.node.raw;
    }

    /**
     * Resolves a single argument at the specified index.
     * @param n - The argument index to resolve
     * @returns The resolved field or undefined if not found
     */
    public resolveArg(
        n: number,
    ):
        | ITranspiledFunctionField
        | ITranspiledFunctionConditionField
        | undefined {
        return this.data.fields?.[n];
    }

    /**
     * Resolves multiple arguments within a range.
     * @param from - Starting index (inclusive)
     * @param to - Ending index (inclusive)
     * @returns Array of resolved fields within the range
     */
    public resolveMultipleArgs(
        from: number,
        to: number,
    ): (ITranspiledFunctionField | ITranspiledFunctionConditionField)[] {
        if (from < 0 || to >= (this.data.fields?.length ?? 0) || from > to) {
            return [];
        }
        return this.data.fields!.slice(from, to + 1);
    }

    /**
     * Resolves all remaining arguments starting from a given index.
     * @param from - Starting index (inclusive)
     * @returns Array of all fields from the starting index to the end
     */
    public resolveArgsFrom(
        from: number,
    ): (ITranspiledFunctionField | ITranspiledFunctionConditionField)[] {
        if (from < 0 || !this.data.fields) return [];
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
    public async transpileCodeArg(
        n: number,
        ctx: Context,
        textBehavior: TextBehavior = TextBehavior.Literal,
    ): Promise<{ declarations: string[]; code: string } | null> {
        const field = this.data.fields?.[n] as
            ITranspiledFunctionField | undefined;
        if (!field || !field.arg.raw || !field.nodes) return null;

        // Lazy import to avoid circular deps at module load time
        const { Transpiler } = await import("../../core/Transpiler");
        // @ts-ignore – access private helper
        const result = await Transpiler["execute"](
            { ast: field.nodes, fns: new Set() },
            ctx,
            textBehavior,
        );

        return { declarations: [], code: result.code };
    }

    public error(ctx: Context, err: Error | string): Return<ReturnType.Error> {
        if (typeof err === "string")
            err = new AntamError(this, ErrorType.Custom, err);
        return new Return(ReturnType.Error, "void", err, ctx);
    }

    public async execute(ctx: Context): Promise<Return> {
        this.fn.importFunctions.forEach(([name, f]) =>
            ctx.scope.addFunction(name, f),
        );
        this.fn.importModules.forEach(([name, mod]) =>
            ctx.scope.modules.set(name, mod),
        );
        const resolved = await this.resolveArgs(ctx);
        if (!resolved.success) return resolved;
        return this.fn.transpile.call(
            this,
            ctx,
            resolved.value as UnwrapArgs<T>,
        );
    }

    private async resolveArgs(ctx: Context): Promise<Return> {
        const defs = this.fn.data.args ?? [];
        const args: { variable?: string; code?: string }[] = [];

        if (
            !defs.length ||
            (this.fn.data.brackets === false && !this.hasFields)
        )
            return this.unsafeSuccess(
                ctx,
                "void",
                args as unknown as UnwrapArgs<T>,
            );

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
                    return this.error(
                        ctx,
                        new AntamError(
                            this,
                            ErrorType.MissingArg,
                            this.fn.name,
                            def.name,
                        ),
                    );
                args.push(this.pack(def, "undefined"));
                continue;
            }
            args.push(this.pack(def, field.code));
        }

        return this.unsafeSuccess(
            ctx,
            "void",
            args as unknown as UnwrapArgs<T>,
        );
    }

    /** save: true -> store code in a variable and expose `variable`; otherwise expose `code`. */
    private pack(def: IArg, code: string) {
        if (!def.save) return { code };
        const variable = getArgName(def);
        this.declarations.push(`let ${variable} = ${code};`);
        return { variable };
    }

    public successJSON(
        ctx: Context,
        value: {
            json: Record<string, unknown> | string;
            space?: number;
            stringify?: boolean;
        },
        valueType?: FunctionOutputType,
    ) {
        ctx.scope.addFunction(
            "successStrJSON",
            `(o, spaces) => { let objOrArray = (str) => /^\\[[\\s\\S]*\\]$/.test(str) || /^\\{[\\s\\S]*\\}$/.test(str); let str = JSON.stringify(o, (key, val) => (typeof val === "bigint" ? val.toString() : val), spaces); return !objOrArray(str) ? JSON.parse(str) /*! types :sob: */ : str; }`,
        );
        ctx.scope.addFunction(
            "successJSON",
            `(o) => { try { const parse = JSON.parse(o); return typeof parse == "object" && parse !== null ? parse : o; } catch { return o; } }`,
        );
        return this.success(
            ctx,
            valueType ?? ArgType.Json,
            typeof value.json == "string"
                ? `f$${value.stringify ? "successStrJSON" : "successJSON"}(${value.json}, ${value.space}) `
                : JSON.stringify(
                      value.json,
                      (key, val) =>
                          typeof val === "bigint" ? val.toString() : val,
                      value.space,
                  ),
        );
    }

    public success(
        ctx: Context,
        valueType: FunctionOutputType,
        code: ReturnValue<ReturnType.Success> = null,
    ) {
        const isScope = this.fn.data.type === FunctionType.Scope;
        const wrap = (body: string) =>
            this.fn.async || /\bawait\b/.test(body)
                ? `(await (async () => { ${body} })())`
                : `(() => { ${body} })()`;

        let out = valueType;
        let finalCode = code as string | null;
        if (!isScope) {
            if (this.isNegated()) {
                out = "void";
                if (!isScope) finalCode = wrap(`${finalCode}; return;`);
            } else if (
                this.isCount() &&
                (valueType === ArgType.String ||
                    valueType === ArgType.Json ||
                    valueType === ArgType.Unknown)
            ) {
                const separator = Code.stringLiteral(
                    this.countOperatorSplitter() ?? ",",
                );
                out = ArgType.Number;
                finalCode = `f$countOperator(${finalCode}, ${separator})`;
                ctx.scope.addFunction(
                    "countOperator",
                    `(arg, sep) => {
      const count = (v) => {
        if (v == null || v === "") return 0;
        if (Array.isArray(v)) return v.length;
        if (typeof v === "object") return Object.keys(v).length;
        return String(v).split(sep).length;
      };
      return typeof arg === "function" ? () => count(arg()) : count(arg);
    }`,
                );
            }

            // Apply Type Caster operator ($&[type]) if present
            const castType = this.castType();
            if (castType !== undefined && !this.isNegated()) {
                out = castType;
                finalCode = Transpiler.castToType(
                    castType,
                    String(finalCode),
                    ctx,
                ).code;
            }

            if (this.isDebug()) {
                ctx.scope.addFunction(
                    "debugFn",
                    TranspiledFunction.customDebug.toString(),
                );
                const name = Code.stringLiteral(this.display);
                const context = Code.reserved("context");
                finalCode = wrap(
                    `const out = ${finalCode}; f$debugFn(${name}, ${context}, out); return out;`,
                );
            }
        }

        return new Return(ReturnType.Success, out, finalCode, ctx);
    }

    public unsafeSuccess(
        ctx: Context,
        valueType: FunctionOutputType,
        value: ReturnValue<ReturnType.Success> = null,
    ) {
        return new Return(ReturnType.Success, valueType, value, ctx);
    }

    public return(
        ctx: Context,
        valueType: FunctionOutputType,
        value: ReturnValue<ReturnType.Return>,
    ) {
        return new Return(ReturnType.Return, valueType, value, ctx);
    }

    public isDebug() {
        return !!this.data.node.operators.find(
            (o) => o.type == FunctionOperator.Debug,
        );
    }

    public isNegated() {
        return !!this.data.node.operators.find(
            (o) => o.type == FunctionOperator.Negate,
        );
    }

    public isSilent() {
        return !!this.data.node.operators.find(
            (o) => o.type == FunctionOperator.Silent,
        );
    }

    public isCount() {
        return !!this.data.node.operators.find(
            (o) => o.type == FunctionOperator.Count,
        );
    }

    public countOperatorSplitter() {
        return (
            this.data.node.operators
                .find((o) => o.type == FunctionOperator.Count)
                ?.args?.[0].map((v) => v.raw)
                .join("") ?? null
        );
    }

    public isCasted() {
        return !!this.data.node.operators.find(
            (o) => o.type == FunctionOperator.Cast,
        );
    }

    public castType(): ArgType | undefined {
        const rawType = this.data.node.operators
            .find((o) => o.type == FunctionOperator.Cast)
            ?.args?.[0]?.map((v) => v.raw)
            .join("")
            ?.trim();
        if (!rawType) return undefined;

        if (/^\d+$/.test(rawType)) {
            const num = Number(rawType);
            if (num in ArgType) return num as ArgType;
        }

        const key = Object.keys(ArgType).find(
            (k) => k.toLowerCase() === rawType.toLowerCase(),
        );
        if (key && typeof (ArgType as any)[key] === "number") {
            return (ArgType as any)[key] as ArgType;
        }

        return undefined;
    }
}
