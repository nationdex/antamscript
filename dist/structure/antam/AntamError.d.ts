import type { TranspiledFunction } from "../@internal/TranspiledFunction";
export type GetErrorArgs<T extends string> = T extends `${infer _L}$${infer _R}` ? [unknown, ...GetErrorArgs<_R>] : [];
export declare enum ErrorType {
    Custom = "$1",
    UnclosedArguments = "Function \"$1\" has an unclosed argument list",
    InvalidArgType = "Invalid argument \"$1\": expected $2, received $3",
    MissingArg = "Function \"$1\" is missing argument \"$2\"",
    MissingFields = "Function \"$1\" requires brackets",
    TooFewArgs = "Function \"$1\" expects at least $2 argument(s), but got $3",
    TooManyArgs = "Function \"$1\" expects at most $2 argument(s), but got $3",
    UnknownFunction = "Unknown function \"$1\"",
    UnknownFunctionAtPosition = "Unknown function at position $1: \"$2\"",
    RequiresArgumentsAtPosition = "Function \"$1\" requires arguments at position $2",
    TranspileError = "$1 at $2:$3 ($4)"
}
export type FunctionReference = TranspiledFunction<any> | {
    name?: string;
    display?: string;
    fn?: {
        name?: string;
    };
    data?: {
        name: string;
    };
} | string | null;
export type ErrorPhase = "parsing" | "transpilation" | "execution";
export interface ErrorLocation {
    offset: number;
    line: number;
    column: number;
}
export declare class AntamError<T extends ErrorType = ErrorType> extends Error {
    static readonly Regex: RegExp;
    readonly errorType: T;
    readonly fnRef: FunctionReference;
    readonly rawArgs: unknown[];
    phase?: ErrorPhase;
    location?: ErrorLocation;
    position?: number;
    constructor(fn: FunctionReference, type: T, ...args: GetErrorArgs<T>);
    static getFunctionDisplay(fn: FunctionReference): string | null;
    static make(fn: FunctionReference, type: ErrorType, ...args: unknown[]): string;
    static withContext(error: unknown, context: {
        phase: ErrorPhase;
        source?: string;
        position?: number;
    }): Error;
    private static phaseLabel;
    private static formatArgument;
}
//# sourceMappingURL=AntamError.d.ts.map