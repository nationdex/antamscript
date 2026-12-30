import { EnumLike, GetEnum, MarkNullableType, MarkRestType } from "../../utils/typings";
import { FunctionOutputType } from "./AntamFunction";
import type { Channel, Guild, Message, User } from "discord.js";
export declare enum ArgType {
    Unknown = 0,
    String = 1,
    Number = 2,
    Boolean = 3,
    Json = 4,
    Enum = 5,
    User = 6,
    Channel = 7,
    Guild = 8,
    Snowflake = 9,
    Message = 10,
    URL = 11,
    Date = 12,
    Color = 13,
    Time = 14
}
export declare const AllowedArgTypePreset: {
    String: ArgType[];
    Any: ArgType[];
    Boolean: ArgType[];
    Snowflake: ArgType[];
    Number: ArgType[];
};
export interface IArg<Name extends string = string, Type extends ArgType = ArgType, Required extends boolean = boolean, Rest extends boolean = boolean, Enum extends EnumLike = EnumLike, Save extends boolean = boolean, Raw extends boolean = boolean> {
    readonly name: Name;
    description: string;
    type: Type;
    enum?: Enum;
    condition?: boolean;
    /**
     * Preserve the argument's source instead of transpiling it as an expression.
     */
    raw?: Raw;
    /**
     * Defaults to current arg type
     */
    allow?: FunctionOutputType;
    /**
     * Defaults to `false`.
     */
    required?: Required;
    /**
     * Whether this argument is an array of values.
     */
    rest: Rest;
    /** Whether to save it in the variable */
    save: Save;
}
export type GetArgType<T extends ArgType, Enum extends EnumLike, Raw extends boolean = false> = Raw extends true ? string : T extends ArgType.Number ? number : T extends ArgType.String ? string : T extends ArgType.Unknown ? unknown : T extends ArgType.Boolean ? boolean : T extends ArgType.Enum ? GetEnum<Enum> : T extends ArgType.Json ? Record<string, unknown> : T extends ArgType.User ? User : T extends ArgType.Channel ? Channel : T extends ArgType.Guild ? Guild : T extends ArgType.Snowflake ? string : T extends ArgType.Message ? Message : T extends ArgType.URL ? globalThis.URL : T extends ArgType.Date ? globalThis.Date : T extends ArgType.Color ? number : T extends ArgType.Time ? number : null;
export type UnwrapArgType<T> = T extends IArg<any, infer Type, infer Required, infer Rest, infer Enum, boolean, infer Raw> ? MarkRestType<MarkNullableType<GetArgType<Type, Enum, Raw>, Required, Rest>, Rest> : never;
export type UnwrapArgsType<T> = T extends [infer L, ...infer R] ? [UnwrapArgType<L>, ...UnwrapArgType<R>] : [];
type MarkRestName<T extends string, B extends boolean> = B extends true ? `rest$_${T}` : `unrest$_${T}`;
type MarkNullableName<T extends string, Req extends boolean> = Req extends true ? `$nullnt$${T}` : `$nullable$${T}`;
export type UnwrapArgName<T> = T extends IArg<infer Name, any, infer Required, infer Rest, any> ? `$a${string}$_${MarkRestName<MarkNullableName<Name, Required>, Rest>}` : never;
export type UnwrapArgsName<T> = T extends [infer L, ...infer R] ? [UnwrapArgName<L>, ...UnwrapArgsName<R>] : [];
export type UnwrapArg<T> = T extends IArg<any, any, any, any, any, infer Save> ? {
    variable: Save extends true ? UnwrapArgName<T> : never;
    code: Save extends false ? string : never;
} : never;
export type UnwrapArgs<T> = T extends [infer L, ...infer R] ? [UnwrapArg<L>, ...UnwrapArgs<R>] : [];
export declare function getArgName(arg: IArg): string;
export {};
//# sourceMappingURL=Arg.d.ts.map