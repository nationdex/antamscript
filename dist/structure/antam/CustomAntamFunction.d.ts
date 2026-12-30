import { TranspiledResult } from "../../core/Transpiler";
import { AntamFunction } from "../@internal/AntamFunction";
import { ArgType, IArg } from "../@internal/Arg";
export interface ICustomAntamFunctionArg {
    name: string;
    type: ArgType;
    allow?: ArgType[];
    required?: boolean;
    rest?: boolean;
    condition?: boolean;
    raw?: boolean;
}
export interface ICustomAntamFunction {
    name: string;
    args?: Array<string | ICustomAntamFunctionArg>;
    brackets?: boolean;
    code: string;
    path?: string;
}
export declare class CustomAntamFunction {
    readonly data: ICustomAntamFunction;
    transpiled?: TranspiledResult;
    constructor(data: ICustomAntamFunction);
    asAntamFunction(): AntamFunction<IArg<string, ArgType, boolean, boolean, import("../../utils/typings").EnumLike, boolean, boolean>[]>;
}
//# sourceMappingURL=CustomAntamFunction.d.ts.map