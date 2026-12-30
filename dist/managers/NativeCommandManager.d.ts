import type { AntamClient } from "../core/AntamClient";
import { BaseCommandManager } from "./BaseCommandManager";
import type { CommandType } from "../structure/base/BaseCommand";
export declare class NativeCommandManager extends BaseCommandManager<CommandType> {
    readonly handlerName = "AntamScriptNative";
    constructor(client: AntamClient);
}
//# sourceMappingURL=NativeCommandManager.d.ts.map