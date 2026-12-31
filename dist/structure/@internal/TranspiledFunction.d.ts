import { AntamFunction, FunctionOutputType } from "..";
import { FunctionNode, TextBehavior } from "../../core";
import { Node } from "../../core/Parser";
import { ArgType, IArg } from "./Arg";
import { Code } from "./Code";
import { Context } from "./Context";
import { Return, ReturnType, ReturnValue } from "./Return";
export type WrappedCode = (args: unknown[]) => string;
export type WrappedConditionCode = (lhs: unknown, rhs: unknown) => string;
export interface ITranspiledFunction {
    node: FunctionNode;
    fields: null | (ITranspiledFunctionField | ITranspiledFunctionConditionField)[];
}
export interface ITranspiledFunctionField {
    code: string;
    arg: IArg;
    resolve: WrappedCode;
    /** Raw parsed AST nodes to re-transpile lazily. */
    nodes?: Node[];
}
export declare enum OperatorType {
    Eq = "==",
    NotEq = "!=",
    Lte = "<=",
    Gte = ">=",
    Gt = ">",
    Lt = "<",
    None = "unknown"
}
export declare const Operators: Set<OperatorType>;
export declare const Conditions: Record<OperatorType, WrappedConditionCode>;
export interface ITranspiledFunctionConditionField {
    code: string;
    arg: IArg;
    op: OperatorType;
    lhs: ITranspiledFunctionField;
    rhs?: ITranspiledFunctionField;
    resolve: WrappedConditionCode;
}
export interface IExtendedTranspiledFunction extends ITranspiledFunction {
}
export type DebugFunction = (fn: string, ctx: Context, output: unknown) => void;
export declare class TranspiledFunction<T extends [...IArg[]] = IArg[]> {
    static customDebug: DebugFunction;
    static setCustomDebug(fn: DebugFunction): void;
    readonly data: IExtendedTranspiledFunction;
    readonly fn: AntamFunction<T>;
    /** `let x = ...;` statements for args with `save: true`. Emit before the function's code. */
    readonly declarations: string[];
    code: typeof Code;
    constructor(raw: ITranspiledFunction);
    get hasFields(): boolean;
    hasField(i: number): boolean;
    get display(): string;
    /**
     * Resolves a single argument at the specified index.
     * @param n - The argument index to resolve
     * @returns The resolved field or undefined if not found
     */
    resolveArg(n: number): ITranspiledFunctionField | ITranspiledFunctionConditionField | undefined;
    /**
     * Resolves multiple arguments within a range.
     * @param from - Starting index (inclusive)
     * @param to - Ending index (inclusive)
     * @returns Array of resolved fields within the range
     */
    resolveMultipleArgs(from: number, to: number): (ITranspiledFunctionField | ITranspiledFunctionConditionField)[];
    /**
     * Resolves all remaining arguments starting from a given index.
     * @param from - Starting index (inclusive)
     * @returns Array of all fields from the starting index to the end
     */
    resolveArgsFrom(from: number): (ITranspiledFunctionField | ITranspiledFunctionConditionField)[];
    /**
     * Re-transpiles a deferred raw argument in place.
     * Returns `{ declarations, code }` — the declarations must be emitted
     * *inside* the block (e.g. the loop body), not hoisted to the outer scope.
     *
     * @param n - The argument index (must be a raw argument)
     * @param ctx - The current transpilation context
     */
    transpileCodeArg(n: number, ctx: Context, textBehavior?: TextBehavior): Promise<{
        declarations: string[];
        code: string;
    } | null>;
    error(ctx: Context, err: Error | string): Return<ReturnType.Error>;
    execute(ctx: Context): Promise<Return>;
    private resolveArgs;
    /** save: true -> store code in a variable and expose `variable`; otherwise expose `code`. */
    private pack;
    successJSON(ctx: Context, value: {
        json: Record<string, unknown> | string;
        space?: number;
        stringify?: boolean;
    }, valueType?: FunctionOutputType): Return<ReturnType.Success, import("../../utils/typings").Arrayable<ArgType | "void" | import("../../utils/typings").EnumLike<any>>>;
    success(ctx: Context, valueType: FunctionOutputType, code?: ReturnValue<ReturnType.Success>): Return<ReturnType.Success, import("../../utils/typings").Arrayable<ArgType | "void" | import("../../utils/typings").EnumLike<any>>>;
    unsafeSuccess(ctx: Context, valueType: FunctionOutputType, value?: ReturnValue<ReturnType.Success>): Return<ReturnType.Success, import("../../utils/typings").Arrayable<ArgType | "void" | import("../../utils/typings").EnumLike<any>>>;
    return(ctx: Context, valueType: FunctionOutputType, value: ReturnValue<ReturnType.Return>): Return<ReturnType.Return, import("../../utils/typings").Arrayable<ArgType | "void" | import("../../utils/typings").EnumLike<any>>>;
    isDebug(): boolean;
    isNegated(): boolean;
    isSilent(): boolean;
    isCount(): boolean;
    countOperatorSplitter(): string | null;
    isCasted(): boolean;
    castType(): ArgType | undefined;
}
//# sourceMappingURL=TranspiledFunction.d.ts.map