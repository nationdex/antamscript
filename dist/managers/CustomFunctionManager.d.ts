import { CustomAntamFunction, type ICustomAntamFunction } from "../structure/antam/CustomAntamFunction";
import { AntamClient } from "../core";
import type { AntamFunction } from "../structure/@internal/AntamFunction";
export declare class CustomFunctionManager {
    private readonly client;
    private readonly functions;
    constructor(client: AntamClient);
    addNative(...functions: AntamFunction[]): void;
    add(...fns: ICustomAntamFunction[]): Promise<CustomAntamFunction[]>;
    load(directory: string): Promise<CustomAntamFunction[]>;
    private transpileAndRegister;
}
//# sourceMappingURL=CustomFunctionManager.d.ts.map