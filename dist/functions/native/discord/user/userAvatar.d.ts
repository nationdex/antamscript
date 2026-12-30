import { AntamFunction, ArgType } from "../../../../structure";
declare const _default: AntamFunction<[{
    name: string;
    description: string;
    type: ArgType.User;
    allow: (ArgType.String | ArgType.User | ArgType.Snowflake)[];
    required: false;
    rest: false;
    save: false;
}, {
    name: string;
    description: string;
    type: ArgType.Number;
    allow: ArgType[];
    save: false;
    rest: false;
    required: false;
}]>;
export default _default;
//# sourceMappingURL=userAvatar.d.ts.map