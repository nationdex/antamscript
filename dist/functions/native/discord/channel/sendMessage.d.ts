import { AntamFunction, ArgType } from "../../../../structure";
declare const _default: AntamFunction<[{
    name: string;
    description: string;
    required: true;
    type: ArgType.Channel;
    rest: false;
    save: false;
    allow: (ArgType.Channel | ArgType.Snowflake)[];
}, {
    name: string;
    description: string;
    type: ArgType.String;
    rest: false;
    save: false;
    allow: ArgType[];
}, {
    name: string;
    description: string;
    rest: false;
    type: ArgType.Boolean;
    allow: ArgType[];
    save: false;
}]>;
export default _default;
//# sourceMappingURL=sendMessage.d.ts.map