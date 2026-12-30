"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_path_1 = require("node:path");
const generateMetadata_1 = __importDefault(require("./utils/generateMetadata"));
(0, generateMetadata_1.default)((0, node_path_1.join)(__dirname, "functions/native"), (0, node_path_1.join)(__dirname, "events/native"));
//# sourceMappingURL=docgen.js.map