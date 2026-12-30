import { Channel, Guild } from "discord.js";
import type { TranspiledResultRunData } from "../core/Transpiler";
export type GlobalImportedFunction = (typeof GlobalImportedFunctions)[keyof typeof GlobalImportedFunctions];
export type GlobalFunctionsNames = keyof typeof GlobalImportedFunctions;
export declare const GlobalImportedFunctions: {
    readonly eval: (code: string, data: TranspiledResultRunData, minify: boolean, doNotRun?: boolean) => Promise<unknown>;
    readonly random: (a?: number, b?: number, decimals?: boolean) => number;
    readonly pickFromArray: (arr: any[]) => any;
    readonly isValidJSON: (json: string) => boolean;
    readonly parseJSON: (str: unknown, parseNull?: boolean) => any;
    readonly predicateChannelByNameOrObj: (channel: Channel, chnl: string | Channel) => boolean;
    readonly predicateChannelByIDOrObj: (channel: Channel, chnl: string | Channel) => boolean;
    readonly predicateGuildByNameOrObj: (guild: Guild, g: string | Guild) => boolean;
    readonly predicateGuildByIDOrObj: (guild: Guild, g: string | Guild) => boolean;
};
export declare function getGlobalImportedFunctions(...names: GlobalFunctionsNames[]): [string, GlobalImportedFunction][];
export type GetGlobalImportedFunctionType<Name extends GlobalFunctionsNames> = (typeof GlobalImportedFunctions)[Name];
//# sourceMappingURL=imported.d.ts.map