"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
__exportStar(require("./@internal/AntamFunction"), exports);
__exportStar(require("./@internal/Arg"), exports);
__exportStar(require("./@internal/Code"), exports);
__exportStar(require("./@internal/Context"), exports);
__exportStar(require("./@internal/Return"), exports);
__exportStar(require("./@internal/Scope"), exports);
__exportStar(require("./base/BaseCommand"), exports);
__exportStar(require("./base/BaseEventHandler"), exports);
__exportStar(require("./antam/AntamError"), exports);
__exportStar(require("./antam/AntamExtension"), exports);
__exportStar(require("./antam/CustomAntamFunction"), exports);
//# sourceMappingURL=index.js.map