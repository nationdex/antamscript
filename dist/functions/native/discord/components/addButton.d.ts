import { ButtonStyle } from "discord.js";
import { AntamFunction, ArgType } from "../../../../structure";
declare const _default: AntamFunction<[{
    name: string;
    description: string;
    type: ArgType.String;
    allow: ArgType[];
    required: true;
    rest: false;
    save: false;
}, {
    name: string;
    description: string;
    type: ArgType.String;
    allow: ArgType[];
    required: true;
    rest: false;
    save: false;
}, {
    name: string;
    description: string;
    type: ArgType.Enum;
    enum: typeof ButtonStyle;
    rest: false;
    save: false;
}, {
    name: string;
    description: string;
    type: ArgType.Boolean;
    allow: ArgType[];
    rest: false;
    save: false;
}]>;
export default _default;
//# sourceMappingURL=addButton.d.ts.map