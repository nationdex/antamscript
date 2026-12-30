import type { CommandType, IBaseCommand } from "../structure/base/BaseCommand";
export declare class FileReader {
    static read<T extends string = CommandType>(path: string): IBaseCommand<T>[];
    private static parseAntamScript;
}
//# sourceMappingURL=FileReader.d.ts.map