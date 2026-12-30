"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Return = exports.ReturnType = void 0;
var ReturnType;
(function (ReturnType) {
    ReturnType[ReturnType["Error"] = 0] = "Error";
    ReturnType[ReturnType["Success"] = 1] = "Success";
    ReturnType[ReturnType["Return"] = 2] = "Return";
})(ReturnType || (exports.ReturnType = ReturnType = {}));
class Return {
    returnType;
    valueType;
    value;
    ctx;
    constructor(returnType, valueType, value, ctx) {
        this.returnType = returnType;
        this.valueType = valueType;
        this.value = value;
        this.ctx = ctx;
    }
    get error() {
        return this.returnType === ReturnType.Error;
    }
    get success() {
        return this.returnType === ReturnType.Success;
    }
    get return() {
        return this.returnType === ReturnType.Return;
    }
}
exports.Return = Return;
//# sourceMappingURL=Return.js.map