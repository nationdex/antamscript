"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = readdir;
const fs_1 = require("fs");
const path_1 = require("path");
function readdir(path) {
    const arr = new Array();
    path = (0, path_1.resolve)(path);
    for (const file of (0, fs_1.readdirSync)(path)) {
        const p = (0, path_1.join)(path, file);
        const stats = (0, fs_1.lstatSync)(p);
        if (stats.isDirectory())
            arr.push(...readdir(p));
        else
            arr.push(p);
    }
    return arr;
}
//# sourceMappingURL=readdir.js.map