import { AntamFunction, ArgType } from "../../../../structure";
declare const _default: AntamFunction<[{
    name: string;
    description: string;
    type: ArgType.Channel;
    allow: (ArgType.String | ArgType.Channel | ArgType.Snowflake)[];
    required: false;
    rest: false;
    save: false;
}, {
    name: string;
    description: string;
    type: ArgType.Message;
    allow: (ArgType.String | ArgType.Snowflake | ArgType.Message)[];
    required: false;
    rest: false;
    save: false;
}]>;
export default _default;
//# sourceMappingURL=fetchMessage.d.ts.map