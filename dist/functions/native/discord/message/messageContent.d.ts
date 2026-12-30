import { AntamFunction, ArgType } from "../../../../structure";
declare const _default: AntamFunction<[{
    name: string;
    rest: false;
    required: true;
    description: string;
    type: ArgType.Channel;
    allow: (ArgType.Channel | ArgType.Snowflake)[];
    save: false;
}, {
    name: string;
    description: string;
    rest: false;
    type: ArgType.Message;
    required: true;
    allow: (ArgType.Snowflake | ArgType.Message)[];
    save: false;
}]>;
export default _default;
//# sourceMappingURL=messageContent.d.ts.map