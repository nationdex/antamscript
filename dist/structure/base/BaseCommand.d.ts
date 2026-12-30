import type { ClientEvents } from "discord.js";
import { TranspiledResult } from "../../core/Transpiler";
export type CommandType = keyof ClientEvents;
export interface IBaseCommand<T extends string = CommandType> {
    [key: string]: unknown;
    type: T;
    code: string;
    name?: string;
    aliases?: string[];
    allowBots?: boolean;
    nameCaseInsensitive?: boolean;
    path?: string;
    unloadable?: boolean;
}
export declare class BaseCommand<T extends string = CommandType> {
    readonly data: IBaseCommand<T>;
    transpiled: TranspiledResult | null;
    constructor(data: IBaseCommand<T>);
    get name(): string;
    get type(): T;
    setTranspiled(transpiled: TranspiledResult | null): void;
    setPath(path: string): void;
    validate(): void;
}
//# sourceMappingURL=BaseCommand.d.ts.map