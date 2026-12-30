import { AntamFunction, IAntamFunction } from "../structure/@internal/AntamFunction";
import { Arrayable } from "../utils/typings";
import { IArg } from "../structure/@internal/Arg";
import { ISimplifiedFunctionDefination } from "../core";
export declare class FunctionManager {
    private static readonly Functions;
    static loadNative(): void;
    static load(provider: string, path: string): void;
    static load(path: string): void;
    static addMany(...fns: Arrayable<AntamFunction<any>>[]): void;
    static add(fn: AntamFunction<any>): void;
    static reload(): void;
    static get<T extends [...IArg[]] = IArg[]>(name: string): AntamFunction<T> | undefined;
    static toJSON(): IAntamFunction<IArg[]>[];
    static get raw(): ISimplifiedFunctionDefination[];
}
export declare function simplifyFunction(f: AntamFunction<any>): ISimplifiedFunctionDefination;
//# sourceMappingURL=FunctionManager.d.ts.map