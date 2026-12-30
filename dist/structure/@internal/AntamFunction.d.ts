import { GlobalFunctionsNames } from "../../functions/imported";
import { Arrayable, EnumLike } from "../../utils/typings";
import { ArgType, IArg, UnwrapArgs } from "./Arg";
import { Context } from "./Context";
import { Return } from "./Return";
import { TranspiledFunction } from "./TranspiledFunction";
export declare enum FunctionFlags {
    Experimental = 0,
    Deprecated = 1,
    CustomFunction = 2
}
export type FunctionOutputType<E = any> = Arrayable<ArgType | EnumLike<E> | "void"> | "void";
export declare enum FunctionType {
    Scope = 0,
    Getter = 1,
    Setter = 2,
    Function = 3,
    FunctionGetter = 4,
    ScopeGetter = 5,
    Declaration = 6
}
export type AntamFunctionTranspiler<T extends [...IArg[]]> = (this: TranspiledFunction<T>, ctx: Context, args: UnwrapArgs<T>) => Promise<Return> | Return;
export interface IAntamFunction<T extends [...IArg[]]> {
    name: string;
    aliases?: string[];
    description: string;
    type: FunctionType;
    flags?: FunctionFlags;
    args?: [...T];
    output: FunctionOutputType;
    importFunctions?: ([string, Function] | GlobalFunctionsNames)[];
    importModule?: ([string, Function] | string)[];
    /**
     * If `undefined`, function has no brackets.
     *
     * If `false`, function can have brackets.
     *
     * If `true`, function must have brackets.
     */
    brackets?: boolean;
    transpile: AntamFunctionTranspiler<T>;
}
export declare class AntamFunction<T extends [...IArg[]] = IArg[]> {
    readonly data: IAntamFunction<T>;
    readonly async: boolean;
    path: string;
    category: string[] | null;
    constructor(data: IAntamFunction<T>);
    get name(): string;
    get transpile(): AntamFunctionTranspiler<T>;
    get importFunctions(): [string, string][];
    get importModules(): [string, string][];
}
//# sourceMappingURL=AntamFunction.d.ts.map