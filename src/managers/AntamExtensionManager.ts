import { EventEmitter } from "node:events";
import type { AntamExtension } from "../structure/antam/AntamExtension";

export class AntamExtensionManager extends EventEmitter {
    private readonly loaded = new Map<string, AntamExtension>();

    public get size(): number {
        return this.loaded.size;
    }

    public set(name: string, extension: AntamExtension): this {
        this.loaded.set(name, extension);
        return this;
    }

    public get(name: string): AntamExtension | undefined {
        return this.loaded.get(name);
    }

    public has(name: string): boolean {
        return this.loaded.has(name);
    }

    public delete(name: string): boolean {
        return this.loaded.delete(name);
    }

    public clear(): void {
        this.loaded.clear();
    }

    public keys(): MapIterator<string> {
        return this.loaded.keys();
    }

    public values(): MapIterator<AntamExtension> {
        return this.loaded.values();
    }

    public entries(): MapIterator<[string, AntamExtension]> {
        return this.loaded.entries();
    }

    public forEach(
        callbackfn: (
            value: AntamExtension,
            key: string,
            map: Map<string, AntamExtension>,
        ) => void,
        thisArg?: unknown,
    ): void {
        this.loaded.forEach(callbackfn, thisArg);
    }

    public [Symbol.iterator](): MapIterator<[string, AntamExtension]> {
        return this.loaded[Symbol.iterator]();
    }
}
