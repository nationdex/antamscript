import { AntamFunction, ArgType } from "../../../../structure";
declare const _default: AntamFunction<[{
    name: string;
    description: string;
    required: true;
    type: ArgType.Boolean;
    save: true;
    rest: false;
}, {
    name: string;
    description: string;
    rest: true;
    required: true;
    type: ArgType.String;
    allow: ArgType[];
    save: false;
    raw: false;
}]>;
export default _default;
//# sourceMappingURL=transpile.d.ts.map