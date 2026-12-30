import { EventEmitter } from "node:events";
import { BaseCommand, type IBaseCommand } from "../structure/base/BaseCommand";
import type { AntamClient } from "../core/AntamClient";
export interface ICommandManagerEvents {
    update: [];
}
export declare abstract class BaseCommandManager<T extends string> extends EventEmitter {
    private readonly client;
    private readonly commands;
    private readonly paths;
    abstract readonly handlerName: string;
    protected constructor(client: AntamClient);
    refresh(): Promise<void>;
    load(directory: string): Promise<void>;
    add(...commands: (IBaseCommand<T> | BaseCommand<T>)[]): Promise<void>;
    get count(): number;
    get(type: T, filter?: (command: BaseCommand<T>) => boolean): BaseCommand<T>[];
    toArray(): BaseCommand<T>[];
    private addPath;
}
//# sourceMappingURL=BaseCommandManager.d.ts.map