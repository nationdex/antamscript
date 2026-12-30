import { FunctionOutputType } from "./AntamFunction";
import { Context } from "./Context";
export declare enum ReturnType {
    Error = 0,
    Success = 1,
    Return = 2
}
export type ReturnValue<T extends ReturnType> = T extends ReturnType.Error ? Error : T extends ReturnType.Success ? unknown : T extends ReturnType.Return ? Context : never;
export declare class Return<T extends ReturnType = ReturnType, V extends FunctionOutputType = FunctionOutputType> {
    readonly returnType: T;
    readonly valueType: V;
    readonly value: ReturnValue<T>;
    readonly ctx: Context;
    constructor(returnType: T, valueType: V, value: ReturnValue<T>, ctx: Context);
    get error(): boolean;
    get success(): boolean;
    get return(): boolean;
}
//# sourceMappingURL=Return.d.ts.map