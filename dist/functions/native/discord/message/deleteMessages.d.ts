import { AntamFunction, ArgType } from "../../../../structure";
declare const _default: AntamFunction<[{
    name: string;
    description: string;
    type: ArgType.Channel;
    allow: (ArgType.String | ArgType.Channel | ArgType.Snowflake)[];
    required: true;
    rest: false;
    save: false;
}, {
    name: string;
    description: string;
    type: ArgType.Message;
    allow: (ArgType.String | ArgType.Snowflake | ArgType.Message)[];
    required: true;
    rest: true;
    save: false;
}]>;
export default _default;
//# sourceMappingURL=deleteMessages.d.ts.map