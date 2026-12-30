import { EventEmitter } from "node:events";
import type { AntamExtension } from "../structure/antam/AntamExtension";
export declare class AntamExtensionManager extends EventEmitter {
    private readonly loaded;
    get size(): number;
    set(name: string, extension: AntamExtension): this;
    get(name: string): AntamExtension | undefined;
    has(name: string): boolean;
    delete(name: string): boolean;
    clear(): void;
    keys(): MapIterator<string>;
    values(): MapIterator<AntamExtension>;
    entries(): MapIterator<[string, AntamExtension]>;
    forEach(callbackfn: (value: AntamExtension, key: string, map: Map<string, AntamExtension>) => void, thisArg?: unknown): void;
    [Symbol.iterator](): MapIterator<[string, AntamExtension]>;
}
//# sourceMappingURL=AntamExtensionManager.d.ts.map